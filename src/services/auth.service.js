import bcrypt from "bcrypt";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../utils/token.js";
import * as userRepository
    from "../repositories/user.repository.js";

import { AppError } from "../errors/app.error.js";
import * as sessionRepository
    from "../repositories/session.repository.js";

export async function register(data) {
    const { username, email, password } = data;

    const existingEmail =
        await userRepository.findUserByEmail(email);

    if (existingEmail) {
        throw new AppError("Email already exists", 409);
    }

    const existingUsername =
        await userRepository.findUserByUsername(username);

    if (existingUsername) {
        throw new AppError("Username already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    try {
        return await userRepository.createUser(
            username,
            email,
            passwordHash
        );

    } catch (error) {
        if (error.code === "23505") {
            throw new AppError(
                "Email or username already exists",
                409
            );
        }

        throw error;
    }
}

export async function login(data) {

    const { email, password } = data;

    const user =
        await userRepository.findUserByEmail(email);

    if (!user) {
        throw new AppError(
            "Invalid credentials",
            401
        );
    }

    const validPassword = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!validPassword) {
        throw new AppError(
            "Invalid credentials",
            401
        );
    }

    const accessToken = generateAccessToken(user.id);

    const refreshToken = generateRefreshToken(user.id);

    const payload = verifyRefreshToken(refreshToken);

    await sessionRepository.createSession(
        payload.jti,
        user.id
    );

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    };
}

export async function refresh(refreshToken) {

    if (!refreshToken) {
        throw new AppError(
            "Refresh token required",
            401
        );
    }

    let payload;

    try {

        payload = verifyRefreshToken(refreshToken);

    } catch {

        throw new AppError(
            "Invalid or expired refresh token",
            401
        );
    }

    const user = await userRepository.findUserById(
        payload.sub
    );

    if (!user) {
        throw new AppError("User not found", 401);
    }

    const newAccessToken =
        generateAccessToken(user.id);

    const newRefreshToken =
        generateRefreshToken(user.id);

    const newPayload =
        verifyRefreshToken(newRefreshToken);

    const rotated =
        await sessionRepository.rotateSession(
            payload.jti,
            newPayload.jti,
            user.id
        );

    if (!rotated) {
        throw new AppError(
            "Session expired or revoked",
            401
        );
    }

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
}

export async function logout(refreshToken) {

    if (!refreshToken) {
        return;
    }

    let payload;

    try {

        payload = verifyRefreshToken(refreshToken);

    } catch {

        return;
    }

    await sessionRepository.deleteSession(
        payload.jti
    );
}