import { z } from "zod";

export const createPostSchema = z.object({
    content: z.string()
        .trim()
        .min(1)
        .max(2000)
});

export const updatePostSchema = createPostSchema;