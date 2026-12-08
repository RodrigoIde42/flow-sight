"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import Brand from "@/components/layout/brand";
import NavLinks from "@/components/layout/nav-links";
import StatusCard from "@/components/layout/status-card";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

export default function MobileNav() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="lg:hidden"
					aria-label="Open navigation"
				>
					<Menu className="size-5" />
				</Button>
			</SheetTrigger>
			<SheetContent
				side="left"
				className="flex w-72 flex-col bg-sidebar px-5 py-8"
			>
				<SheetTitle className="sr-only">Navigation</SheetTitle>
				<div className="px-2">
					<Brand />
				</div>
				<div className="mt-10 flex-1">
					<NavLinks onNavigate={() => setIsOpen(false)} />
				</div>
				<StatusCard />
			</SheetContent>
		</Sheet>
	);
}
