import * as likeService
    from "../services/like.service.js";

export async function likePost(req, res) {
    const result = await likeService.likePost(
        req.params.postId,
        req.user.id
    );

    res.status(200).json({
        success: true,
        data: result
    });
}

export async function unlikePost(req, res) {
    const result = await likeService.unlikePost(
        req.params.postId,
        req.user.id
    );

    res.status(200).json({
        success: true,
        data: result
    });
}

export async function getLikesCount(req, res) {
    const result = await likeService.getLikesCount(
        req.params.postId
    );

    res.status(200).json({
        success: true,
        data: result
    });
}

export async function checkUserLike(req, res) {
    const result = await likeService.checkUserLike(
        req.params.postId,
        req.user.id
    );

    res.status(200).json({
        success: true,
        data: result
    });
}
