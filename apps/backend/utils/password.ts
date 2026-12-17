import crypto from "crypto";
import argon2 from "argon2";

//converts a plain text password to hash
export function hashPassword(password: string) {
	return crypto.createHash("sha256").update(password).digest("hex");
}

//check whether the login password matches the stored hash
export async function verifyPassoword(password: string, hashpassword: string) {
	return await argon2.verify(hashpassword, password);
}
