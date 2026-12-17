"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/_components/ui/button";
import TextInput from "@/_components/ui/text-field";
import { login, register } from "@/lib/api/auth.api";
import "./auth.css";

type AuthMode = "login" | "register";

export default function Home() {
	const [mode, setMode] = useState<AuthMode>("login");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const router = useRouter();
	const isRegistering = mode === "register";

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		try {
			if (isRegistering) {
				await register(email.trim(), password);
			}
			await login(email.trim(), password);
			router.push("/create-organization");
		} catch (submitError) {
			setError(
				submitError instanceof Error
					? submitError.message
					: "Unable to sign in. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<main className="auth-page">
			<header className="auth-header">
				<a className="auth-brand" href="/" aria-label="Shipyard home">
					<span className="auth-brand__mark" aria-hidden="true">S</span>
					<span>shipyard</span>
				</a>
				<p className="auth-header__prompt">
					{isRegistering ? "Already have an account?" : "New to Shipyard?"}{" "}
					<button
						type="button"
						className="auth-text-button"
						onClick={() => {
							setMode(isRegistering ? "login" : "register");
							setError("");
						}}>
						{isRegistering ? "Log in" : "Create an account"}
					</button>
				</p>
			</header>

			<div className="auth-layout">
				<section className="auth-story" aria-label="Shipyard workspace">
					<div className="auth-story__topline">
						<span className="auth-story__sparkle" aria-hidden="true">✳</span>
						<span>MAKE SPACE FOR GREAT WORK</span>
					</div>
					<h1>Good work<br />starts together.</h1>
					<p>One shared space for the ideas, plans, and projects that move your team forward.</p>
					<div className="workspace-art" aria-hidden="true">
						<div className="workspace-art__toolbar">
							<span className="workspace-art__dot" />
							<span className="workspace-art__dot" />
							<span className="workspace-art__dot" />
							<span className="workspace-art__toolbar-title">Product launch</span>
							<span className="workspace-art__avatar">M</span>
						</div>
						<div className="workspace-art__board">
							<div className="workspace-art__column">
								<strong>UP NEXT</strong>
								<div className="workspace-art__note workspace-art__note--yellow">Sketch the first idea</div>
								<div className="workspace-art__note workspace-art__note--pink">Ask the team</div>
							</div>
							<div className="workspace-art__column">
								<strong>IN PROGRESS</strong>
								<div className="workspace-art__note workspace-art__note--blue">Make it simple</div>
								<div className="workspace-art__note workspace-art__note--green">Share a draft</div>
							</div>
							<div className="workspace-art__column workspace-art__column--last">
								<strong>READY</strong>
								<div className="workspace-art__note workspace-art__note--orange">Ship the good stuff</div>
							</div>
						</div>
						<span className="workspace-art__cursor">↖ <small>you</small></span>
					</div>
					<div className="auth-story__footnote">
						<span className="auth-story__avatars"><i>A</i><i>J</i><i>K</i></span>
						<span>Better ideas happen when they’re shared.</span>
					</div>
				</section>

				<section className="auth-panel" aria-labelledby="auth-title">
					<div className="auth-panel__heading">
						<span className="auth-panel__eyebrow">YOUR WORKSPACE AWAITS</span>
						<h2 id="auth-title">{isRegistering ? "Create your account" : "Welcome back"}</h2>
						<p>{isRegistering ? "Start bringing your team’s work together." : "Pick up right where your team left off."}</p>
					</div>

					<form className="auth-form" onSubmit={handleSubmit}>
						<div className="auth-form__field">
							<label htmlFor="email">Work email</label>
							<TextInput
								id="email"
								name="email"
								type="email"
								autoComplete="email"
								placeholder="you@company.com"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								required
								disabled={isSubmitting}
							/>
						</div>
						<div className="auth-form__field">
							<div className="auth-form__label-row">
								<label htmlFor="password">Password</label>
								{isRegistering && <span>At least 8 characters</span>}
							</div>
							<TextInput
								id="password"
								name="password"
								type="password"
								autoComplete={isRegistering ? "new-password" : "current-password"}
								placeholder="Enter your password"
								minLength={isRegistering ? 8 : undefined}
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								required
								disabled={isSubmitting}
							/>
						</div>
						{error && <p className="auth-form__error" role="alert">{error}</p>}
						<Button className="auth-form__submit" type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Please wait…" : isRegistering ? "Create account" : "Log in"}
							<span aria-hidden="true">→</span>
						</Button>
					</form>
					<p className="auth-panel__legal">
						By continuing, you agree to Shipyard’s <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.
					</p>
				</section>
			</div>
			<footer className="auth-footer"><span>© 2026 Shipyard</span><span>Thoughtfully made for teams.</span></footer>
		</main>
	);
}
