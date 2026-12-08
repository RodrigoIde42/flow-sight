"use client";

import { ClerkLoaded, ClerkLoading, UserButton, useUser } from "@clerk/nextjs";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Filters } from "@/components/filters";
import MobileNav from "@/components/layout/mobile-nav";
import { NAV_ROUTES } from "@/components/layout/nav-routes";
import { cn } from "@/lib/utils";

function greeting(date: Date) {
	const hour = date.getHours();
	if (hour < 12) return "Good morning";
	if (hour < 18) return "Good afternoon";
	return "Good evening";
}

export default function TopBar() {
	const pathname = usePathname();
	const { user, isLoaded } = useUser();
	// The greeting and month depend on the browser's clock, and this layout is
	// prerendered at build time: render them after mount to avoid a mismatch.
	const [isMounted, setIsMounted] = useState(false);
	useEffect(() => setIsMounted(true), []);

	const isOverview = pathname === "/";
	const route = NAV_ROUTES.find((r) => r.href === pathname);
	const now = new Date();

	const title = isOverview
		? `${greeting(now)}${isLoaded && user?.firstName ? `, ${user.firstName}` : ""}!`
		: (route?.label ?? "FlowSight");
	const subtitle = isOverview
		? `Here's your financial overview for ${format(now, "MMMM")}.`
		: route?.description;

	return (
		<header className="flex flex-col gap-y-4 px-4 pt-6 pb-6 lg:px-8 lg:pt-10">
			<div className="flex items-start justify-between gap-x-4">
				<div className="flex items-start gap-x-2">
					<MobileNav />
					<div>
						<h1
							className={cn(
								"text-2xl font-semibold tracking-tight lg:text-4xl",
								isOverview && !isMounted && "invisible",
							)}
						>
							{isOverview && !isMounted ? "Hello!" : title}
						</h1>
						{subtitle && (
							<p
								className={cn(
									"mt-1 text-sm text-muted-foreground lg:text-lg",
									isOverview && !isMounted && "invisible",
								)}
							>
								{isOverview && !isMounted ? "Loading your overview." : subtitle}
							</p>
						)}
					</div>
				</div>
				<div className="flex items-center">
					<ClerkLoaded>
						<UserButton appearance={{ elements: { avatarBox: "size-11" } }} />
					</ClerkLoaded>
					<ClerkLoading>
						<Loader2 className="size-8 animate-spin text-muted-foreground" />
					</ClerkLoading>
				</div>
			</div>
			{pathname === "/transactions" && <Filters />}
		</header>
	);
}
