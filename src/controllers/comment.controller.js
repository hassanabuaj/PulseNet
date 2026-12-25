import * as commentService
    from "../services/comment.service.js";

export async function createComment(req, res) {
    const comment = await commentService.createComment(
        req.params.postId,
        req.user.id,
        req.body
    );

    res.status(201).json({
        success: true,
        data: comment
    });
}

export async function getCommentsByPost(req, res) {
    const comments = await commentService.getCommentsByPost(
        req.params.postId
    );

    res.status(200).json({
        success: true,
        data: comments
    });
}

export async function getCommentById(req, res) {
    const comment = await commentService.getCommentById(
        req.params.commentId
    );

    res.status(200).json({
        success: true,
        data: comment
    });
}

export async function updateComment(req, res) {
    const comment = await commentService.updateComment(
        req.params.commentId,
        req.user.id,
        req.body
    );

    res.status(200).json({
        success: true,
        data: comment
    });
}

export async function deleteComment(req, res) {
    await commentService.deleteComment(
        req.params.commentId,
        req.user.id
    );

    res.status(204).send();
}
