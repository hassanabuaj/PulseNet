import { withTransaction } from "../utils/transaction.js";
import { AppError } from "../errors/app.error.js";
import { pool } from "../config/database.js";

export async function createComment(
    postId,
    userId,
    content,
    parentCommentId = null
) {
    return withTransaction(async client => {
        const post = await client.query(
            `SELECT id FROM posts
             WHERE id = $1 FOR UPDATE`,
            [postId]
        );

        if (!post.rowCount) {
            throw new AppError("Post not found", 404);
        }

        if (parentCommentId) {
            const parent = await client.query(
                `SELECT id FROM comments
                 WHERE id = $1 AND post_id = $2`,
                [parentCommentId, postId]
            );

            if (!parent.rowCount) {
                throw new AppError(
                    "Parent comment not found",
                    404
                );
            }
        }

        const result = await client.query(
            `INSERT INTO comments
             (post_id, author_id, content, parent_comment_id)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [postId, userId, content, parentCommentId]
        );

        await client.query(
            `UPDATE posts
             SET comments_count = comments_count + 1
             WHERE id = $1`,
            [postId]
        );

        return result.rows[0];
    });
}

export async function getCommentsByPostId(postId) {
    const result = await pool.query(
        `SELECT
            c.*,
            u.username,
            u.avatar_url
         FROM comments c
         JOIN users u ON u.id = c.author_id
         WHERE c.post_id = $1
         ORDER BY c.created_at ASC, c.id ASC`,
        [postId]
    );

    return result.rows;
}

export async function findCommentById(id) {
    const result = await pool.query(
        "SELECT * FROM comments WHERE id = $1",
        [id]
    );

    return result.rows[0] ?? null;
}

export async function updateComment(id, authorId, content) {
    const result = await pool.query(
        `UPDATE comments
         SET content = $3
         WHERE id = $1 AND author_id = $2
         RETURNING *`,
        [id, authorId, content]
    );

    return result.rows[0] ?? null;
}

export async function deleteComment(id, authorId) {
    const result = await pool.query(
        `DELETE FROM comments
         WHERE id = $1 AND author_id = $2
         RETURNING *`,
        [id, authorId]
    );

    return result.rows[0] ?? null;
}