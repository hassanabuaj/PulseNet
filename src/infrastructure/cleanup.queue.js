import { Queue } from "bullmq";

import { queueConnection }
    from "../config/queue.js";

export const cleanupQueue = new Queue(
    "image-cleanup",
    {
        connection: queueConnection
    }
);

export async function scheduleImageDeletion(key) {

    return cleanupQueue.add(
        "delete-image",

        {
            key
        },

        {
            attempts: 5,

            backoff: {
                type: "exponential",
                delay: 1000
            },

            removeOnComplete: {
                count: 100
            },

            removeOnFail: {
                count: 1000
            }
        }
    );
}