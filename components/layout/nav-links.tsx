"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ROUTES } from "@/components/layout/nav-routes";
import { cn } from "@/lib/utils";

type Props = {
	onNavigate?: () => void;
};

export default function NavLinks({ onNavigate }: Props) {
	const pathname = usePathname();

	return (
		<nav className="flex flex-col gap-y-1.5">
			{NAV_ROUTES.map(({ href, label, icon: Icon }) => {
				const isActive = pathname === href;
				return (
					<Link
						key={href}
						href={href}
						onClick={onNavigate}
						aria-current={isActive ? "page" : undefined}
						className={cn(
							"flex items-center gap-x-4 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
							isActive
								? "bg-sidebar-accent text-sidebar-accent-foreground"
								: "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
						)}
					>
						<Icon className="size-5 shrink-0" />
						{label}
					</Link>
				);
			})}
		</nav>
	);
}
