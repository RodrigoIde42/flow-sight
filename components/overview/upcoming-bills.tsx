import { CalendarDays } from "lucide-react";
import CategoryIcon from "@/components/overview/category-icon";
import OverviewCard from "@/components/overview/overview-card";
import type { Overview } from "@/features/overview/api/use-get-overview";
import { formatCurrency } from "@/lib/utils";

function dueLabel(days: number) {
	if (days <= 0) return "Due today";
	if (days === 1) return "Due tomorrow";
	return `Due in ${days} days`;
}

type Props = { bills: Overview["upcomingBills"] };

export default function UpcomingBills({ bills }: Props) {
	return (
		<OverviewCard title="Upcoming Bills" icon={CalendarDays}>
			{bills.length === 0 ? (
				<p className="text-sm text-muted-foreground">
					No bills due in the next 30 days.
				</p>
			) : (
				<ul className="space-y-4">
					{bills.map((bill) => (
						<li
							key={`${bill.name}-${bill.dueDate}`}
							className="flex items-center gap-x-3"
						>
							<CategoryIcon labels={[bill.name, bill.category]} />
							<div className="min-w-0 flex-1">
								<p className="truncate font-medium">{bill.name}</p>
								<p className="text-sm text-muted-foreground">
									{dueLabel(bill.daysUntilDue)}
								</p>
							</div>
							<p className="shrink-0 font-semibold">
								{formatCurrency(bill.amount)}
							</p>
						</li>
					))}
				</ul>
			)}
		</OverviewCard>
	);
}
