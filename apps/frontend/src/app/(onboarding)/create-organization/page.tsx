"use client";

import { ROOT_URL } from "@/root.url";
import { type FormEvent, useState } from "react";
import Button from "@/_components/ui/button";
import TextInput, { TextArea } from "@/_components/ui/text-field";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/api/auth.api";
import "./create-organization.css";

const Organization = () => {
	const [orgName, setOrgName] = useState("");
	const [orgDescription, setOrgDescription] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	const router = useRouter();

	const handleLogout = async () => {
		setIsLoggingOut(true);
		try {
			await logout();
		} catch {
			setError("Could not reach the server. You have been signed out of this page.");
		} finally {
			router.replace("/");
			setIsLoggingOut(false);
		}
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setSuccessMessage("");

		if (!orgName.trim()) {
			setError("Organization name is required.");
			return;
		}

		setIsSubmitting(true);

		try {
			const response = await fetch(`${ROOT_URL}/organization`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					orgName: orgName.trim(),
					orgDescription: orgDescription.trim() || undefined,
				}),
			});

			if (!response.ok) {
				throw new Error("Failed to create organization");
			}

			const data = await response.json();

			router.push(`/o/${data.orgId}`);
		} catch (submitError) {
			setError(
				submitError instanceof Error
					? submitError.message
					: "Something went wrong while creating the organization.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<main className="organization-page">
			<Link
				className="organization-page__brand"
				href="/"
				aria-label="Shipyard home">
				<span className="organization-page__brand-mark" aria-hidden="true">
					S
				</span>
				<span>shipyard</span>
			</Link>
			<button
				className="organization-page__logout"
				type="button"
				onClick={handleLogout}
				disabled={isLoggingOut}>
				{isLoggingOut ? "Logging out…" : "Log out"}
			</button>

			<section className="organization-card" aria-labelledby="organization-title">
				<div className="organization-card__intro">
					<span className="organization-card__eyebrow">YOUR WORKSPACE</span>
					<h1 className="organization-card__title" id="organization-title">
						Create your organization
					</h1>
					<p className="organization-card__description">
						Bring your team and projects together in one shared space.
					</p>
				</div>

				<form className="organization-form" onSubmit={handleSubmit}>
					<div className="organization-form__field">
						<label
							className="organization-form__label"
							htmlFor="organization">
							Organization name
						</label>

						<TextInput
							id="organization"
							placeholder="e.g. Acme Studio"
							value={orgName}
							onChange={(event) => setOrgName(event.target.value)}
							required
							disabled={isSubmitting}
						/>
					</div>

					<div className="organization-form__field">
						<label
							className="organization-form__label"
							htmlFor="description">
							Description <span className="organization-form__optional">Optional</span>
						</label>

						<TextArea
							id="description"
							placeholder="What does your team work on?"
							value={orgDescription}
							onChange={(event) =>
								setOrgDescription(event.target.value)
							}
							disabled={isSubmitting}
						/>
					</div>

					{error && (
						<p
							className="organization-form__message organization-form__message--error"
							role="alert">
							{error}
						</p>
					)}
					{successMessage && (
						<p className="organization-form__message" role="status">
							{successMessage}
						</p>
					)}

					<Button
						className="organization-form__submit"
						type="submit"
						disabled={isSubmitting}>
						{isSubmitting ? "Creating..." : "Create organization"}
						<span aria-hidden="true">→</span>
					</Button>
				</form>
			</section>
			<p className="organization-page__footer">
				A great place to get work done together.
			</p>
		</main>
	);
};

export default Organization;
