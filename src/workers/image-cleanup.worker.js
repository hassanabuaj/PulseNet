import "dotenv/config";

import { Worker } from "bullmq";

import { queueConnection }
    from "../config/queue.js";

import { deleteImage }
    from "../infrastructure/storage.adapter.js";

const worker = new Worker(

    "image-cleanup",

    async job => {

        if (job.name !== "delete-image") {
            throw new Error("Unknown job type");
        }

        const { key } = job.data;

        console.log("Deleting image:", key);

        await deleteImage(key);

        console.log("Image deleted successfully");
    },

    {
        connection: queueConnection,
        concurrency: 3
    }
);

worker.on("completed", job => {

    console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, error) => {

    console.error(
        `Job ${job?.id} failed:`,
        error.message
    );
});

worker.on("error", error => {

    console.error("Worker error:", error.message);
});

async function shutdown() {

    await worker.close();

    process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

console.log("Image cleanup worker started");