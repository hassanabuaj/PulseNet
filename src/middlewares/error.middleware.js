import { AppError } from "../errors/app.error.js";

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const isOperational = err instanceof AppError;

    const statusCode = isOperational
        ? err.statusCode
        : 500;

    const message = isOperational
        ? err.message
        : "Internal server error";

    if (!isOperational) {
        console.error(req.requestId, err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        requestId: req.requestId
    });
}