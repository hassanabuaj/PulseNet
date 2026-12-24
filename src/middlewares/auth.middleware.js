import jwt from "jsonwebtoken";
import { AppError } from "../errors/app.error.js";

export function authenticate(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        return next(
            new AppError("Authentication required", 401)
        );
    }

    const token = authorization.split(" ")[1];

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET,
            { algorithms: ["HS256"] }
        );

        if (
            payload.type !== "access" ||
            typeof payload.sub !== "string"
        ) {
            throw new Error("Invalid token payload");
        }

        req.user = {
            id: payload.sub
        };

        next();

    } catch {
        next(new AppError("Invalid or expired token", 401));
    }
}