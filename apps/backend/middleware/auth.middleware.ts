import type { RequestHandler } from "express";
import { verifyAccessToken } from "../utils/jwt";

export const authenticate: RequestHandler = (req, res, next) => {
	try {
		const accessToken = req.cookies?.accessToken;

		if (!accessToken) {
			return res.status(401).json({
				message: "Authentication required",
			});
		}

		const decoded = verifyAccessToken(accessToken);

		if (
			typeof decoded === "string" ||
			decoded.tokenUse !== "access" ||
			typeof decoded.userId !== "string"
		) {
			return res.status(401).json({
				message: "Invalid access token",
			});
		}

		res.locals.userId = decoded.userId;

		next();
	} catch {
		return res.status(401).json({
			message: "Invalid or expired access token",
		});
	}
};
