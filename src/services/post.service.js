import * as postRepository
    from "../repositories/post.repository.js";

import { AppError } from "../errors/app.error.js";

import { processImage } from "./image.service.js";

import {
    uploadImage,
    deleteImage,
    getImageUrl,
    getKeyFromUrl
} from "../infrastructure/storage.adapter.js";

import {
    getCache,
    setCache
} from "./cache.service.js";

import {
    getFeedCacheKey,
    invalidateFeed
} from "../utils/feed-cache.js";
import { scheduleImageDeletion }
    from "../infrastructure/cleanup.queue.js";

export async function createPost(userId, data, file) {

    let uploadedImage = null;
    let post;

    try {

        if (file) {

            const processedImage = await processImage(file);

            uploadedImage = await uploadImage(processedImage);

        }

        post = await postRepository.createPost(
            userId,
            data.content,
            uploadedImage?.url ?? null
        );

    } catch (error) {

        if (uploadedImage) {

            try {

                await deleteImage(uploadedImage.key);

            } catch (cleanupError) {

                console.error(
                    "Image cleanup failed:",
                    cleanupError
                );

            }

        }

        throw error;
    }

    await invalidateFeed();

    return attachSignedImageUrl(post);
}

export async function getPosts(userId) {

    let cacheKey = null;

    try {

        cacheKey = await getFeedCacheKey(userId);

    } catch (error) {

        console.error(
            "Cache key failed:",
            error.message
        );
    }

    let posts = cacheKey
        ? await getCache(cacheKey)
        : null;

    if (posts === null) {

        console.log("Cache MISS");

        posts = await postRepository.getPosts(userId);

        if (cacheKey) {
            await setCache(cacheKey, posts, 60);
        }

    } else {

        console.log("Cache HIT");
    }

    return Promise.all(
        posts.map(post => attachSignedImageUrl(post))
    );
}

async function verifyOwnership(postId, userId) {
    const post =
        await postRepository.findPostById(postId);

    if (!post) {
        throw new AppError("Post not found", 404);
    }

    if (post.author_id !== userId) {
        throw new AppError("Access denied", 403);
    }

    return post;
}

export async function updatePost(postId, userId, data) {
    await verifyOwnership(postId, userId);

    const post = await postRepository.updatePost(
        postId,
        userId,
        data.content
    );

    if (!post) {
        throw new AppError("Post not found", 404);
    }

    await invalidateFeed();
    return attachSignedImageUrl(updatedPost);
}

export async function deletePost(postId, userId) {

    await verifyOwnership(postId, userId);

    const deletedPost =
        await postRepository.deletePost(
            postId,
            userId
        );

    if (!deletedPost) {
        throw new AppError(
            "Post not found",
            404
        );
    }

    await invalidateFeed();

    if (deletedPost.image_url) {

        try {

            const key = getKeyFromUrl(
                deletedPost.image_url
            );

            await scheduleImageDeletion(key);

        } catch (error) {

            console.error(
                "Failed to schedule image deletion:",
                error.message
            );
        }
    }
}

async function attachSignedImageUrl(post) {

    if (!post.image_url) {
        return post;
    }

    const key = getKeyFromUrl(post.image_url);

    const signedUrl = await getImageUrl(key);

    return {
        ...post,
        image_url: signedUrl
    };
}