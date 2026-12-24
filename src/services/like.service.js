import * as postRepository
    from "../repositories/post.repository.js";

import * as likeRepository
    from "../repositories/like.repository.js";

import { AppError } from "../errors/app.error.js";

async function ensurePostExists(postId) {
    const post = await postRepository.findPostById(postId);

    if (!post) {
        throw new AppError("Post not found", 404);
    }

    return post;
}

export async function likePost(postId, userId) {
    await ensurePostExists(postId);

    return likeRepository.addLike(userId, postId);
}

export async function unlikePost(postId, userId) {
    await ensurePostExists(postId);

    return likeRepository.removeLike(userId, postId);
}

export async function getLikesCount(postId) {
    await ensurePostExists(postId);

    const likesCount = await likeRepository.getLikesCount(postId);

    return { likes_count: likesCount };
}

export async function checkUserLike(postId, userId) {
    await ensurePostExists(postId);

    const isLikedByMe =
        await likeRepository.isLikedByUser(userId, postId);

    return { is_liked_by_me: isLikedByMe };
}
