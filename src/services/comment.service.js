import * as postRepository
    from "../repositories/post.repository.js";

import * as commentRepository
    from "../repositories/comment.repository.js";

import { AppError } from "../errors/app.error.js";
import { invalidateFeed }
    from "../utils/feed-cache.js";

async function ensurePostExists(postId) {
    const post = await postRepository.findPostById(postId);

    if (!post) {
        throw new AppError("Post not found", 404);
    }

    return post;
}

async function ensureCommentExists(commentId) {
    const comment =
        await commentRepository.findCommentById(commentId);

    if (!comment) {
        throw new AppError("Comment not found", 404);
    }

    return comment;
}

export async function createComment(
        postId,
        userId,
        data
    ) {

        const comment =
            await commentRepository.createComment(
                postId,
                userId,
                data.content,
                data.parent_comment_id ?? null
            );

        await invalidateFeed();

    return comment;
}

export async function getCommentsByPost(postId) {
    await ensurePostExists(postId);

    return commentRepository.getCommentsByPostId(postId);
}

export async function getCommentById(commentId) {
    return ensureCommentExists(commentId);
}

export async function updateComment(commentId, userId, data) {
    const comment = await ensureCommentExists(commentId);

    if (comment.author_id !== userId) {
        throw new AppError("Access denied", 403);
    }

    const updatedComment =
        await commentRepository.updateComment(
            commentId,
            userId,
            data.content
        );

    if (!updatedComment) {
        throw new AppError("Comment not found", 404);
    }

    return updatedComment;
}

export async function deleteComment(
    commentId,
    userId
) {

    const result =
        await commentRepository.deleteComment(
            commentId,
            userId
        );

    await invalidateFeed();

    return result;
}
