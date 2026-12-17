import { Router } from "express";

import {
	registerUserController,
	loginUserController,
	refreshUserTokensController,
	logoutUserController,
} from "../controllers/auth.controller";

import { validateBody } from "../middleware/validation.middleware";

import { registerSchema, loginSchema } from "validation";

const router = Router();

router.post("/register", validateBody(registerSchema), registerUserController);

router.post("/login", validateBody(loginSchema), loginUserController);

router.post("/refresh", refreshUserTokensController);

router.post("/logout", logoutUserController);

export default router;
