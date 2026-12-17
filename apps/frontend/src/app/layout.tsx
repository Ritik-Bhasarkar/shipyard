import type { Metadata } from "next";
import "./globals.css";
import "@/_components/ui/ui.css";

export const metadata: Metadata = {
	title: "Shipyard — Team workspace",
	description: "Bring your team’s ideas, plans, and projects together.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
