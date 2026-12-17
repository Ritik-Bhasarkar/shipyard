import crypto from "crypto";
import argon2 from "argon2";

// Store user passwords with Argon2; refresh-token hashes use a separate fast digest.
export function hashPassword(password: string) {
	return argon2.hash(password);
}

export function hashToken(token: string) {
	return crypto.createHash("sha256").update(token).digest("hex");
}

export async function verifyPassword(password: string, passwordHash: string) {
	return argon2.verify(passwordHash, password);
}
