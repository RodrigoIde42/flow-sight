"use client";

import { ChartPie } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import OverviewCard from "@/components/overview/overview-card";
import type { Overview } from "@/features/overview/api/use-get-overview";
import { wholePercentages } from "@/lib/overview/calculations";
import { formatCurrency } from "@/lib/utils";

const COLORS = [
	"var(--color-chart-1)",
	"var(--color-chart-2)",
	"var(--color-chart-3)",
	"var(--color-chart-4)",
];

type Props = { categories: Overview["spendingByCategory"] };

export default function SpendingByCategory({ categories }: Props) {
	const total = categories.reduce((sum, category) => sum + category.value, 0);
	const percentages = wholePercentages(categories.map((c) => c.value));

	return (
		<OverviewCard title="Spending by Category" icon={ChartPie}>
			{categories.length === 0 ? (
				<p className="text-sm text-muted-foreground">
					No spending recorded this month.
				</p>
			) : (
				<div className="flex flex-col items-center gap-y-3">
					<div className="flex w-full items-center gap-x-6">
						<div className="size-36 shrink-0">
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={categories}
										dataKey="value"
										nameKey="name"
										innerRadius="62%"
										outerRadius="100%"
										paddingAngle={1}
										stroke="none"
										isAnimationActive={false}
									>
										{categories.map((category, index) => (
											<Cell
												key={category.name}
												fill={COLORS[index % COLORS.length]}
											/>
										))}
									</Pie>
								</PieChart>
							</ResponsiveContainer>
						</div>
						<ul className="min-w-0 flex-1 space-y-2.5">
							{categories.map((category, index) => (
								<li
									key={category.name}
									className="flex items-center gap-x-3 text-sm"
								>
									<span
										className="size-2.5 shrink-0 rounded-full"
										style={{ background: COLORS[index % COLORS.length] }}
									/>
									<span className="flex-1 truncate">{category.name}</span>
									<span className="text-muted-foreground">
										{percentages[index]}%
									</span>
								</li>
							))}
						</ul>
					</div>
					<p className="text-sm text-muted-foreground">
						{formatCurrency(total)} total
					</p>
				</div>
			)}
		</OverviewCard>
	);
}
