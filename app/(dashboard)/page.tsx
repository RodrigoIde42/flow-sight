"use client";

import BalanceTrend from "@/components/overview/balance-trend";
import { KpiCards, KpiCardsSkeleton } from "@/components/overview/kpi-cards";
import RecentTransactions from "@/components/overview/recent-transactions";
import SpendingByCategory from "@/components/overview/spending-by-category";
import UpcomingBills from "@/components/overview/upcoming-bills";
import { Skeleton } from "@/components/ui/skeleton";
import useGetOverview from "@/features/overview/api/use-get-overview";

export default function OverviewPage() {
	const { data, isLoading, isError } = useGetOverview();

	return (
		<div className="space-y-6">
			{isLoading ? (
				<KpiCardsSkeleton />
			) : isError || !data ? (
				<p className="rounded-2xl border border-border bg-card p-5 text-sm text-destructive">
					Couldn't load your overview. Try refreshing the page.
				</p>
			) : (
				<KpiCards data={data} />
			)}

			<BalanceTrend />

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
				{data ? (
					<>
						<RecentTransactions transactions={data.recentTransactions} />
						<SpendingByCategory categories={data.spendingByCategory} />
						<UpcomingBills bills={data.upcomingBills} />
					</>
				) : (
					[0, 1, 2].map((i) => (
						<Skeleton key={i} className="h-64 rounded-2xl" />
					))
				)}
			</div>
		</div>
	);
}
