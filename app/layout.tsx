import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "FlowSight",
	description:
		"A personal-finance app that looks forward, not just back: track spending and forecast your cash flow.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<ClerkProvider
			afterSignOutUrl="/"
			appearance={{
				variables: {
					colorBackground: "#161b26",
					colorText: "#f1f3f7",
					colorTextSecondary: "#9aa3b5",
					colorPrimary: "#4ade80",
					colorTextOnPrimaryBackground: "#052e16",
					colorInputBackground: "#1e2431",
					colorInputText: "#f1f3f7",
					colorNeutral: "#ffffff",
					borderRadius: "0.75rem",
				},
			}}
		>
			<html lang="en" className="dark">
				<body
					className={`${geistSans.variable} ${geistMono.variable} antialiased`}
				>
					<QueryProvider>
						<Toaster />
						{children}
					</QueryProvider>
				</body>
			</html>
		</ClerkProvider>
	);
}
