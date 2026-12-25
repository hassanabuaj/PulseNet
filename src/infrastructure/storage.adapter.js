import { randomUUID } from "node:crypto";

import {
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { storage } from "../config/storage.js";

const BUCKET = process.env.S3_BUCKET;
const ENDPOINT = process.env.S3_ENDPOINT;

// Upload image
export async function uploadImage(buffer) {
    const key = `posts/${randomUUID()}.webp`;

    const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: "image/webp"
    });

    await storage.send(command);

    return {
        key,
        url: `${ENDPOINT}/${BUCKET}/${key}`
    };
}

// Get signed image URL
export async function getImageUrl(key) {
    const command = new GetObjectCommand({
        Bucket: BUCKET,
        Key: key
    });

    return getSignedUrl(storage, command, {
        expiresIn: 900
    });
}

// Delete image
export async function deleteImage(key) {
    const command = new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: key
    });

    await storage.send(command);
}

// Extract key from URL
export function getKeyFromUrl(url) {
    const parsedUrl = new URL(url);
    const endpointUrl = new URL(ENDPOINT);

    const prefix = `/${BUCKET}/posts/`;

    if (
        parsedUrl.origin !== endpointUrl.origin ||
        !parsedUrl.pathname.startsWith(prefix)
    ) {
        throw new Error("Invalid storage URL");
    }

    return decodeURIComponent(
        parsedUrl.pathname.slice(BUCKET.length + 2)
    );
}