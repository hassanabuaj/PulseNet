import bcrypt from "bcrypt";
import { createAccessToken } from "../utils/token.js";
import * as userRepository
    from "../repositories/user.repository.js";

import { AppError } from "../errors/app.error.js";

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

    const user = await userRepository.findUserByEmail(email);

    if (!user) {
        throw new AppError("Invalid credentials", 401);
    }

    const validPassword = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!validPassword) {
        throw new AppError("Invalid credentials", 401);
    }

    return {
        accessToken: createAccessToken(user.id),
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    };
}