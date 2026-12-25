import { Router } from "express";
import { z } from "zod";

import * as commentController
    from "../controllers/comment.controller.js";

import { authenticate }
    from "../middlewares/auth.middleware.js";

import { validate }
    from "../middlewares/validate.middleware.js";

import { rateLimit }
    from "../middlewares/rate-limit.middleware.js";

import { asyncHandler }
    from "../utils/async-handler.js";

import { AppError } from "../errors/app.error.js";

import {
    createCommentSchema,
    updateCommentSchema
} from "../schemas/comment.schema.js";

const router = Router();


router.param("postId", (req, res, next, postId) => {

    if (!z.string().uuid().safeParse(postId).success) {
        return next(new AppError("Invalid post ID", 400));
    }

    next();
});


router.param("commentId", (req, res, next, commentId) => {

    if (!z.string().uuid().safeParse(commentId).success) {
        return next(new AppError("Invalid comment ID", 400));
    }

    next();
});




router.post(
    "/posts/:postId/comments",

    authenticate,

    rateLimit({
        prefix: "create-comment",
        limit: 30,
        windowSeconds: 60,
        keyGenerator: req => req.user.id
    }),

    validate(createCommentSchema),

    asyncHandler(commentController.createComment)
);



router.get(
    "/posts/:postId/comments",
    asyncHandler(commentController.getCommentsByPost)
);




router.get(
    "/comments/:commentId",
    asyncHandler(commentController.getCommentById)
);




router.patch(
    "/comments/:commentId",
    authenticate,
    validate(updateCommentSchema),
    asyncHandler(commentController.updateComment)
);




router.delete(
    "/comments/:commentId",
    authenticate,
    asyncHandler(commentController.deleteComment)
);


export default router;