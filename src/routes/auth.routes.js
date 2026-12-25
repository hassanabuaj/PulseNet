import { Router } from "express";

import * as authController
    from "../controllers/auth.controller.js";

import { validate }
    from "../middlewares/validate.middleware.js";

import {
    registerSchema,
    loginSchema
} from "../schemas/auth.schema.js";
import { rateLimit }
    from "../middlewares/rate-limit.middleware.js";

const router = Router();

router.post(
    "/register",
    validate(registerSchema),
    authController.register
);



router.post(
    "/login",

    rateLimit({
        prefix: "login",
        limit: 5,
        windowSeconds: 60
    }),

    validate(loginSchema),

    authController.login
);

router.post(
    "/refresh",
    authController.refresh
);

router.post(
    "/logout",
    authController.logout
);

export default router;
