import jwt from "jsonwebtoken";
import crypto from "crypto";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export function generateAccessToken(userId: string) {
	return jwt.sign({ userId, tokenUse: "access" }, ACCESS_SECRET, {
		expiresIn: "15m",
	});
}

export function generateRefreshToken(userId: string) {
	return jwt.sign(
		{ userId, tokenUse: "refresh", jti: crypto.randomUUID() },
		REFRESH_SECRET,
		{
			expiresIn: "7d",
		},
	);
}

export function verifyAccessToken(token: string) {
	return jwt.verify(token, ACCESS_SECRET);
}

export function verifyRefreshToken(token: string) {
	return jwt.verify(token, REFRESH_SECRET);
}
