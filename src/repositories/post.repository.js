import { pool } from "../config/database.js";

export async function createPost(
    authorId,
    content,
    imageUrl = null
) {

    const result = await pool.query(

        `
        INSERT INTO posts (
            author_id,
            content,
            image_url
        )
        VALUES ($1, $2, $3)
        RETURNING *
        `,

        [
            authorId,
            content,
            imageUrl
        ]

    );

    return result.rows[0];
}

export async function findPostById(id) {
    const result = await pool.query(
        "SELECT * FROM posts WHERE id = $1",
        [id]
    );

    return result.rows[0] ?? null;
}

export async function getPosts(userId) {
    const result = await pool.query(
        `SELECT
            p.*,
            u.username,
            u.avatar_url,
            EXISTS (
                SELECT 1
                FROM post_likes pl
                WHERE pl.post_id = p.id
                  AND pl.user_id = $1
            ) AS is_liked_by_me
         FROM posts p
         JOIN users u ON u.id = p.author_id
         ORDER BY p.created_at DESC, p.id DESC
         LIMIT 20`,
        [userId]
    );

    return result.rows;
}

export async function updatePost(id, authorId, content) {
    const result = await pool.query(
        `UPDATE posts
         SET content = $3, updated_at = NOW()
         WHERE id = $1 AND author_id = $2
         RETURNING *`,
        [id, authorId, content]
    );

    return result.rows[0] ?? null;
}

export async function deletePost(id, authorId) {
    const result = await pool.query(
        `DELETE FROM posts
         WHERE id = $1 AND author_id = $2
         RETURNING *`,
        [id, authorId]
    );

    return result.rows[0] ?? null;
}