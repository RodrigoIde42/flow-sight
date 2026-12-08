"use client";

import { Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import useGetOverview from "@/features/overview/api/use-get-overview";

/** Sidebar footer card that reflects the month-end forecast. */
export default function StatusCard() {
	const { data } = useGetOverview();

	if (!data) return null;

	const onTrack = data.forecast.onTrack;
	const TrendIcon = onTrack ? TrendingUp : TrendingDown;

	return (
		<div className="rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
			<div className="flex items-start justify-between">
				<Sparkles className="size-5 text-chart-3" />
				<TrendIcon
					className={
						onTrack ? "size-5 text-success" : "size-5 text-destructive"
					}
				/>
			</div>
			<p className="mt-2 text-sm font-semibold text-foreground">
				{onTrack ? "Stay on track!" : "Heads up!"}
			</p>
			<p className="text-sm text-muted-foreground">
				{onTrack
					? "You're doing great this month."
					: "Your balance may go negative by the end of the month."}
			</p>
		</div>
	);
}
