import * as postRepository
    from "../repositories/post.repository.js";

import { AppError } from "../errors/app.error.js";

export async function createPost(userId, data) {
    return postRepository.createPost(
        userId,
        data.content
    );
}

export async function getPosts(userId) {
    return postRepository.getPosts(userId);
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

    return post;
}

export async function deletePost(postId, userId) {
    await verifyOwnership(postId, userId);

    const post = await postRepository.deletePost(
        postId,
        userId
    );

    if (!post) {
        throw new AppError("Post not found", 404);
    }
}