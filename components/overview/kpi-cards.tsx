"use client";

import { format } from "date-fns";
import {
	ArrowDown,
	ArrowUp,
	Check,
	Info,
	ShoppingCart,
	TrendingUp,
	TriangleAlert,
	WalletCards,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Overview } from "@/features/overview/api/use-get-overview";
import { cn, formatCurrency } from "@/lib/utils";

function Change({
	value,
	goodWhen,
}: {
	value: number;
	goodWhen: "up" | "down";
}) {
	const isUp = value >= 0;
	const isGood = goodWhen === "up" ? isUp : !isUp;
	const Arrow = isUp ? ArrowUp : ArrowDown;
	const rounded = Math.round(Math.abs(value));

	return (
		<p className="flex items-center gap-x-1.5 text-sm text-muted-foreground">
			<span
				className={cn(
					"flex items-center gap-x-1 rounded-md px-1.5 py-0.5 font-medium",
					isGood
						? "bg-success/10 text-success"
						: "bg-destructive/10 text-destructive",
				)}
			>
				<Arrow className="size-3.5" />
				{goodWhen === "up" && isUp ? "+" : ""}
				{rounded}%
			</span>
			vs last month
		</p>
	);
}

function KpiCard({
	className,
	children,
}: {
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<section
			className={cn(
				"relative flex min-h-40 flex-col justify-between gap-y-3 rounded-2xl border border-border bg-card p-5",
				className,
			)}
		>
			{children}
		</section>
	);
}

function IconBadge({ icon: Icon }: { icon: typeof WalletCards }) {
	return (
		<span className="flex size-12 items-center justify-center rounded-full bg-secondary">
			<Icon className="size-6 text-muted-foreground" />
		</span>
	);
}

export function KpiCards({ data }: { data: Overview }) {
	const monthName = format(new Date(data.month), "MMMM");
	const { onTrack } = data.forecast;

	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
			<KpiCard>
				<div className="flex items-start justify-between">
					<div className="space-y-2">
						<h2 className="text-muted-foreground">Current Balance</h2>
						<p className="text-3xl font-semibold tracking-tight">
							{formatCurrency(data.balance.current)}
						</p>
					</div>
					<IconBadge icon={WalletCards} />
				</div>
				<Change value={data.balance.change} goodWhen="up" />
			</KpiCard>

			<KpiCard
				className={cn(
					"border-l-4",
					onTrack ? "border-l-success" : "border-l-destructive",
				)}
			>
				<div className="flex items-start justify-between gap-x-2">
					<h2 className="flex items-center gap-x-2 font-medium">
						<TrendingUp className="size-5 text-muted-foreground" />
						Month Forecast
					</h2>
					<span
						className={cn(
							"flex items-center gap-x-1 rounded-full px-3 py-1 text-sm font-medium",
							onTrack
								? "bg-success/15 text-success"
								: "bg-destructive/15 text-destructive",
						)}
					>
						{onTrack ? "On track" : "At risk"}
						{onTrack ? (
							<Check className="size-4" />
						) : (
							<TriangleAlert className="size-4" />
						)}
					</span>
				</div>
				<p className="text-3xl font-semibold tracking-tight">
					{formatCurrency(data.forecast.monthEnd)}
				</p>
				<p className="flex items-center gap-x-1.5 text-sm text-muted-foreground">
					left at the end of {monthName}
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger aria-label="How the forecast works">
								<Info className="size-4" />
							</TooltipTrigger>
							<TooltipContent className="max-w-64">
								Your current balance plus the income and spending a typical
								month still has to bring, based on your last six complete
								months.
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</p>
			</KpiCard>

			<KpiCard className="md:col-span-2 xl:col-span-1">
				<div className="flex items-start justify-between">
					<div className="space-y-2">
						<h2 className="text-muted-foreground">This Month's Spending</h2>
						<p className="text-3xl font-semibold tracking-tight">
							{formatCurrency(data.spending.thisMonth)}
						</p>
					</div>
					<IconBadge icon={ShoppingCart} />
				</div>
				{data.spending.thisMonth === 0 ? (
					<p className="text-sm text-muted-foreground">
						No spending in {monthName} yet
						{data.lastTransactionDate &&
							` · last transaction ${format(new Date(data.lastTransactionDate), "MMM d")}`}
					</p>
				) : (
					<Change value={data.spending.change} goodWhen="down" />
				)}
			</KpiCard>
		</div>
	);
}

export function KpiCardsSkeleton() {
	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
			{[0, 1, 2].map((i) => (
				<div
					key={i}
					className="min-h-40 space-y-4 rounded-2xl border border-border bg-card p-5"
				>
					<Skeleton className="h-5 w-32" />
					<Skeleton className="h-9 w-44" />
					<Skeleton className="h-5 w-36" />
				</div>
			))}
		</div>
	);
}
