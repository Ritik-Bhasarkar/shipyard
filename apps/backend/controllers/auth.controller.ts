import type { Request, Response } from "express";
import {
	registerUser,
	loginUser,
	refreshAuth,
	logoutUser,
} from "../services/auth.service";

const cookieOptions = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "lax" as const,
};

const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export async function registerUserController(req: Request, res: Response) {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				message: "Email and password are required",
			});
		}

		const user = await registerUser(email, password);

		return res.status(201).json({
			message: "Registration successful",
			user,
		});
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === "Email already registered"
		) {
			return res.status(409).json({
				message: error.message,
			});
		}
		return res.status(500).json({
			message: "Something went wrong",
		});
	}
}

export async function loginUserController(req: Request, res: Response) {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				message: "Email and password are required",
			});
		}

		const result = await loginUser(email, password);

		res.cookie("accessToken", result.accesToken, {
			...cookieOptions,
			maxAge: ACCESS_TOKEN_MAX_AGE,
		});

		res.cookie("refreshToken", result.refreshToken, {
			...cookieOptions,
			maxAge: REFRESH_TOKEN_MAX_AGE,
		});

		return res.status(200).json({
			message: "Login successful",
			user: result.user,
		});
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === "Invalid email or password"
		) {
			return res.status(401).json({
				message: error.message,
			});
		}

		return res.status(500).json({
			message: "Something went wrong",
		});
	}
}


export async function refreshUserTokensController(req: Request, res: Response) {
	try {
		const refreshToken = req.cookies?.refreshToken;

		if (!refreshToken) {
			return res.status(401).json({
				message: "Refresh token not found",
			});
		}

		const result = await refreshAuth(refreshToken);

		res.cookie("accessToken", result.accessToken, {
			...cookieOptions,
			maxAge: ACCESS_TOKEN_MAX_AGE,
		});

		res.cookie("refreshToken", result.refreshToken, {
			...cookieOptions,
			maxAge: REFRESH_TOKEN_MAX_AGE,
		});

		return res.status(200).json({
			message: "Token refreshed successfully",
		});
	} catch (error) {
		return res.status(401).json({
			message: "Invalid or expired refresh token",
		});
	}
}

export async function logoutUserController(req: Request, res: Response) {
	try {
		const refreshToken = req.cookies?.refreshToken;

		if (refreshToken) {
			await logoutUser(refreshToken);
		}

		res.clearCookie("accessToken", cookieOptions);
		res.clearCookie("refreshToken", cookieOptions);

		return res.status(200).json({
			message: "Logged out successfully",
		});
	} catch (error) {
		return res.status(500).json({
			message: "Something went wrong",
		});
	}
}
