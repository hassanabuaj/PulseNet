import { AppError } from "../errors/app.error.js";
import multer from "multer";
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof multer.MulterError) {

    const statusCode =
        err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    return res.status(statusCode).json({
        success: false,
        message: err.message
    });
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