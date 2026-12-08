import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
	title: string;
	icon: LucideIcon;
	href?: string;
	action?: React.ReactNode;
	className?: string;
	children: React.ReactNode;
};

/** Card shell shared by the overview widgets: icon + title, optional "See all". */
export default function OverviewCard({
	title,
	icon: Icon,
	href,
	action,
	className,
	children,
}: Props) {
	return (
		<section
			className={cn(
				"flex flex-col rounded-2xl border border-border bg-card p-5",
				className,
			)}
		>
			<header className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
				<h2 className="flex items-center gap-x-3 whitespace-nowrap text-lg font-semibold">
					<Icon className="size-5 text-muted-foreground" />
					{title}
				</h2>
				{action}
				{href && (
					<Link
						href={href}
						className="flex shrink-0 items-center gap-x-1 whitespace-nowrap text-sm font-medium text-info hover:underline"
					>
						See all
						<ArrowRight className="size-4" />
					</Link>
				)}
			</header>
			{children}
		</section>
	);
}
