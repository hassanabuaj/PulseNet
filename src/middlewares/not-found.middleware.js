import { AppError } from "../errors/app.error.js";

export function notFound(req, res, next) {
    next(new AppError("Route not found", 404));
}