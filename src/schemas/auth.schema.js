import { z } from "zod";

export const registerSchema = z.object({
    username: z.string()
        .trim()
        .min(3)
        .max(30),

    email: z.string()
        .trim()
        .email()
        .max(255)
        .transform(value => value.toLowerCase()),

    password: z.string()
        .min(8)
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password is too long"
        )
});

export const loginSchema = z.object({
    email: z.string()
        .trim()
        .email()
        .transform(value => value.toLowerCase()),

    password: z.string().min(1)
});