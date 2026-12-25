import sharp from "sharp";

import { fileTypeFromBuffer } from "file-type";

import { AppError } from "../errors/app.error.js";


export async function processImage(file) {

    if (!file?.buffer) {
        throw new AppError("Image is required", 400);
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (file.size >= 5 * 1024 * 1024) {
        throw new AppError(
            "Image must be under 5MB",
            400
        );
    }

    try {

        const type = await fileTypeFromBuffer(file.buffer);

        if (!type || !allowedTypes.includes(type.mime)) {
            throw new AppError("Invalid image type", 400);
        }

        return await sharp(file.buffer, {
            limitInputPixels: 40000000
        })
            .rotate()
            .resize({
                width: 1200,
                withoutEnlargement: true
            })
            .webp({
                quality: 80
            })
            .toBuffer();

    } catch (error) {

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError("Invalid or corrupted image", 400);

    }
}