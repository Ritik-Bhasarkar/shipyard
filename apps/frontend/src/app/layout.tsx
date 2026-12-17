import type { Metadata } from "next";
import "./globals.css";
import "@/_components/ui/ui.css";

export const metadata: Metadata = {
	title: "Shipyard - Kandan Board",
	description: "Shipping products needs a yard to document",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
