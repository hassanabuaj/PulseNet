import * as postService from "../services/post.service.js";

export async function createPost(req, res) {
    const post = await postService.createPost(
        req.user.id,
        req.body
    );

    res.status(201).json({
        success: true,
        data: post
    });
}

export async function getPosts(req, res) {
    const posts = await postService.getPosts(req.user.id);

    res.status(200).json({
        success: true,
        data: posts
    });
}

export async function updatePost(req, res) {
    const post = await postService.updatePost(
        req.params.id,
        req.user.id,
        req.body
    );

    res.status(200).json({
        success: true,
        data: post
    });
}

export async function deletePost(req, res) {
    await postService.deletePost(
        req.params.id,
        req.user.id
    );

    res.status(204).send();
}