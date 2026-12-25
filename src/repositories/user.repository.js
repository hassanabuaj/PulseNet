import { pool } from "../config/database.js";

export async function findUserByEmail(email) {
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );

    return result.rows[0] ?? null;
}

export async function findUserByUsername(username) {
    const result = await pool.query(
        "SELECT id FROM users WHERE username = $1",
        [username]
    );

    return result.rows[0] ?? null;
}

export async function createUser(
    username,
    email,
    passwordHash
) {
    const result = await pool.query(
        `INSERT INTO users
         (username, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, username, email, created_at`,
        [username, email, passwordHash]
    );

    return result.rows[0];
}

export async function findUserById(userId) {

    const result = await pool.query(
        `
        SELECT id, username, email, avatar_url
        FROM users
        WHERE id = $1
        `,
        [userId]
    );

    return result.rows[0] || null;
}