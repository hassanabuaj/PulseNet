import "dotenv/config";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export function generateAccessToken(userId) {

    return jwt.sign(
        {
            sub: userId,
            type: "access"
        },
        process.env.JWT_ACCESS_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "15m"
        }
    );
}

export function generateRefreshToken(userId) {

    return jwt.sign(
        {
            sub: userId,
            type: "refresh"
        },
        process.env.JWT_REFRESH_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "7d",
            jwtid: randomUUID()
        }
    );
}

export function verifyAccessToken(token) {

    const payload = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET,
        { algorithms: ["HS256"] }
    );

    if (
        payload.type !== "access" ||
        typeof payload.sub !== "string"
    ) {
        throw new Error("Invalid access token");
    }

    return payload;
}

export function verifyRefreshToken(token) {

    const payload = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET,
        { algorithms: ["HS256"] }
    );

    if (
        payload.type !== "refresh" ||
        typeof payload.sub !== "string" ||
        typeof payload.jti !== "string"
    ) {
        throw new Error("Invalid refresh token");
    }

    return payload;
}