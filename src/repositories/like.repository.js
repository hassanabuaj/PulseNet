import { withTransaction } from "../utils/transaction.js";
import { AppError } from "../errors/app.error.js";
import { pool } from "../config/database.js";

export async function addLike(userId, postId) {
    return withTransaction(async client => {
        const post = await client.query(
            `SELECT id FROM posts
             WHERE id = $1 FOR UPDATE`,
            [postId]
        );

        if (!post.rowCount) {
            throw new AppError("Post not found", 404);
        }

        const result = await client.query(
            `INSERT INTO post_likes (user_id, post_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING
             RETURNING post_id`,
            [userId, postId]
        );

        if (result.rowCount > 0) {
            await client.query(
                `UPDATE posts
                 SET likes_count = likes_count + 1
                 WHERE id = $1`,
                [postId]
            );
        }

        const updated = await client.query(
            `SELECT likes_count FROM posts WHERE id = $1`,
            [postId]
        );

        return {
            is_liked_by_me: true,
            likes_count: updated.rows[0].likes_count
        };
    });
}

export async function removeLike(userId, postId) {
    return withTransaction(async client => {
        const post = await client.query(
            `SELECT id FROM posts
             WHERE id = $1 FOR UPDATE`,
            [postId]
        );

        if (!post.rowCount) {
            throw new AppError("Post not found", 404);
        }

        const result = await client.query(
            `DELETE FROM post_likes
             WHERE user_id = $1 AND post_id = $2
             RETURNING post_id`,
            [userId, postId]
        );

        if (result.rowCount > 0) {
            await client.query(
                `UPDATE posts
                 SET likes_count = GREATEST(likes_count - 1, 0)
                 WHERE id = $1`,
                [postId]
            );
        }

        const updated = await client.query(
            `SELECT likes_count FROM posts WHERE id = $1`,
            [postId]
        );

        return {
            is_liked_by_me: false,
            likes_count: updated.rows[0].likes_count
        };
    });
}

export async function getLikesCount(postId) {
    const result = await pool.query(
        "SELECT likes_count FROM posts WHERE id = $1",
        [postId]
    );

    return result.rows[0]?.likes_count ?? 0;
}

export async function isLikedByUser(userId, postId) {
    const result = await pool.query(
        `SELECT EXISTS (
            SELECT 1
            FROM post_likes
            WHERE user_id = $1 AND post_id = $2
         ) AS is_liked`,
        [userId, postId]
    );

    return result.rows[0].is_liked;
}