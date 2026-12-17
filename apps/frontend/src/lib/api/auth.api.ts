import { ROOT_URL } from "@/root.url";

export interface AuthUser {
	userId: string;
	email: string;
}

interface AuthResponse {
	message?: string;
	user?: AuthUser;
}

async function authRequest(path: string, init?: RequestInit): Promise<AuthResponse> {
	const response = await fetch(`${ROOT_URL}/auth/${path}`, {
		...init,
		credentials: "include",
		headers: {
			"Content-Type": "application/json",
			...init?.headers,
		},
	});
	const data = (await response.json().catch(() => ({}))) as AuthResponse;

	if (!response.ok) {
		throw new Error(data.message || "Something went wrong. Please try again.");
	}

	return data;
}

export async function register(email: string, password: string) {
	return authRequest("register", {
		method: "POST",
		body: JSON.stringify({ email, password }),
	});
}

export async function login(email: string, password: string) {
	return authRequest("login", {
		method: "POST",
		body: JSON.stringify({ email, password }),
	});
}

export async function logout() {
	return authRequest("logout", { method: "POST" });
}

export async function refreshSession() {
	return authRequest("refresh", { method: "POST" });
}
