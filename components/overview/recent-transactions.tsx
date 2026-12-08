import { format } from "date-fns";
import { Repeat } from "lucide-react";
import CategoryIcon from "@/components/overview/category-icon";
import OverviewCard from "@/components/overview/overview-card";
import type { Overview } from "@/features/overview/api/use-get-overview";
import { cn, formatCurrency } from "@/lib/utils";

type Props = { transactions: Overview["recentTransactions"] };

export default function RecentTransactions({ transactions }: Props) {
	return (
		<OverviewCard
			title="Recent Transactions"
			icon={Repeat}
			href="/transactions"
		>
			{transactions.length === 0 ? (
				<p className="text-sm text-muted-foreground">No transactions yet.</p>
			) : (
				<ul className="space-y-4">
					{transactions.map((transaction) => {
						const isIncome = transaction.amount >= 0;
						return (
							<li key={transaction.id} className="flex items-center gap-x-3">
								<CategoryIcon
									labels={[transaction.category, transaction.payee]}
									isIncome={isIncome}
								/>
								<div className="min-w-0 flex-1">
									<p className="truncate font-medium">{transaction.payee}</p>
									<p className="truncate text-sm text-muted-foreground">
										{format(new Date(transaction.date), "MMM d")}
										{transaction.category && ` · ${transaction.category}`}
									</p>
								</div>
								<p
									className={cn(
										"shrink-0 font-semibold",
										isIncome ? "text-success" : "text-destructive",
									)}
								>
									{isIncome ? "+" : "-"}
									{formatCurrency(Math.abs(transaction.amount))}
								</p>
							</li>
						);
					})}
				</ul>
			)}
		</OverviewCard>
	);
}
