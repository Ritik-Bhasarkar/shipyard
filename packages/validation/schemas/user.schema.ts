import { z } from "zod";

export const registerSchema = z.object({
	email: z.string().trim().email("Invalid email address").toLowerCase(),
	password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
	email: z.string().trim().email("Invalid email address").toLowerCase(),
	password: z.string().min(1, "Password is required"),
});

export type RegisterUserProps = z.infer<typeof registerSchema>;
export type LoginUserProps = z.infer<typeof loginSchema>;
