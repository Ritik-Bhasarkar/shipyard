import argon2 from "argon2";


//converts a plain text password to hash
export async function hashpassword(password: string) {
	return await argon2.hash(password, {
		type: argon2.argon2id,
	});
}

//check whether the login password matches the stored hash
export async function verifyPassoword(password: string, hashpassword: string) {
	return await argon2.verify(hashpassword, password);
}
