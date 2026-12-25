import { ListObjectsV2Command } from "@aws-sdk/client-s3";

import { storage } from "../src/config/storage.js";

async function testConnection() {

    try {

        const result = await storage.send(
            new ListObjectsV2Command({
                Bucket: process.env.S3_BUCKET
            })
        );

        console.log("S3 connection successful");

        console.log("Objects:", result.Contents || []);

    } catch (error) {

        console.error("S3 connection failed:", error);
        process.exitCode = 1;

    }
}

testConnection();