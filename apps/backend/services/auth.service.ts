import { prisma } from "db/client";
import { hashPassword, hashToken, verifyPassword } from "../utils/password";
import {
	generateAccessToken,
	generateRefreshToken,
	verifyRefreshToken,
} from "../utils/jwt";

const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;

export async function registerUser(email: string, password: string) {
	const existingUser = await prisma.user.findUnique({ where: { email } });

	if (existingUser) {
		throw new Error("Email already registered");
	}

	const passwordHash = await hashPassword(password);

	const user = await prisma.user.create({
		data: {
			email,
			password: passwordHash,
		},
		select: {
			userId: true,
			email: true,
			createdAt: true,
		},
	});

	return user;
}

export async function loginUser(email: string, password: string) {
	const user = await prisma.user.findUnique({ where: { email } });

	if (!user || !(await verifyPassword(password, user.password))) {
		throw new Error("Invalid email or password");
	}

	const accesToken = generateAccessToken(user.userId);
	const refreshToken = generateRefreshToken(user.userId);

	await prisma.refreshToken.create({
		data: {
			tokenHash: hashToken(refreshToken),
			userId: user.userId,
			expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY),
		},
	});
	return {
		user: {
			userId: user.userId,
			email: user.email,
		},
		accesToken,
		refreshToken,
	};
}

export async function refreshAuth(refreshToken: string) {
	//Verify JWT signature and expiration

	const decoded = verifyRefreshToken(refreshToken);

	//Validate payload
	if (
		typeof decoded === "string" ||
		decoded.tokenUse !== "refresh" ||
		typeof decoded.userId !== "string"
	) {
		throw new Error("Invalid refresh token");
	}

	const oldTokenHash = hashToken(refreshToken);

	const existingToken = await prisma.refreshToken.findUnique({
		where: { tokenHash: oldTokenHash },
	});

	// Validate database record
	if (
		!existingToken ||
		existingToken.revokedAt ||
		existingToken.expiresAt <= new Date() ||
		existingToken.userId !== decoded.userId
	) {
		throw new Error("Refresh token expired or revoked");
	}

	const newAccessToken = generateAccessToken(existingToken.userId);
	const newRefreshToken = generateRefreshToken(existingToken.userId);

	// Rotate refresh token inside transaction
	await prisma.$transaction(async (tx) => {
		const revoked = await tx.refreshToken.updateMany({
			where: {
				tokenId: existingToken.tokenId,
				revokedAt: null,
				expiresAt: { gt: new Date() },
			},
			data: { revokedAt: new Date() },
		});

		if (revoked.count !== 1) {
			throw new Error("Refresh token already used");
		}

		await tx.refreshToken.create({
			data: {
				tokenHash: hashToken(newRefreshToken),
				userId: existingToken.userId,
				expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY),
			},
		});
	});

	return {
		accessToken: newAccessToken,
		refreshToken: newRefreshToken,
	};
}

export async function logoutUser(refreshToken: string) {
	const tokenHash = hashToken(refreshToken);

	await prisma.refreshToken.updateMany({
		where: {
			tokenHash,
			revokedAt: null,
		},
		data: {
			revokedAt: new Date(),
		},
	});

	return { message: "Logged out successfully" };
}
