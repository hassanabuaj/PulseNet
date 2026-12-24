import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export function createAccessToken(userId) {
    return jwt.sign(
        { sub: userId, type: "access" },
        process.env.JWT_ACCESS_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "15m"
        }
    );
}

export function createRefreshToken(userId) {
    return jwt.sign(
        { sub: userId, type: "refresh" },
        process.env.JWT_REFRESH_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "7d",
            jwtid: randomUUID()
        }
    );
}