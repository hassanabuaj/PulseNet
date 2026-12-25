import { Router } from "express";
import { z } from "zod";

import * as postController
    from "../controllers/post.controller.js";

import { authenticate }
    from "../middlewares/auth.middleware.js";

import { validate }
    from "../middlewares/validate.middleware.js";

import { AppError } from "../errors/app.error.js";

import {
    createPostSchema,
    updatePostSchema
} from "../schemas/post.schema.js";

import { upload } from "../middlewares/upload.middleware.js";
import { rateLimit }
    from "../middlewares/rate-limit.middleware.js";
    
const router = Router();

router.use(authenticate);

router.param("id", (req, res, next, id) => {
    if (!z.string().uuid().safeParse(id).success) {
        return next(new AppError("Invalid post ID", 400));
    }

    next();
});

router.get("/", postController.getPosts);

router.post(
    "/",

    rateLimit({
        prefix: "create-post",
        limit: 10,
        windowSeconds: 60,
        keyGenerator: req => req.user.id
    }),

    upload.single("image"),

    validate(createPostSchema),

    postController.createPost
);

router.patch(
    "/:id",
    validate(updatePostSchema),
    postController.updatePost
);

router.delete(
    "/:id",
    postController.deletePost
);

export default router;