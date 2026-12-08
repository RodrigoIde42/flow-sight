"use client";

import { format, parseISO } from "date-fns";
import { ChartNoAxesCombined, Loader2 } from "lucide-react";
import { useState } from "react";
import {
	Area,
	CartesianGrid,
	ComposedChart,
	Line,
	ReferenceDot,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import OverviewCard from "@/components/overview/overview-card";
import useGetBalanceTrend, {
	type TrendRange,
} from "@/features/overview/api/use-get-balance-trend";
import { cn, formatCompactCurrency, formatCurrency } from "@/lib/utils";

const RANGES: TrendRange[] = ["1M", "3M", "6M", "1Y"];
const LINE_COLOR = "var(--color-chart-1)";

type Point = { date: string; balance: number | null; forecast: number | null };

function TrendTooltip({
	active,
	payload,
}: {
	active?: boolean;
	payload?: { payload: Point }[];
}) {
	const point = payload?.[0]?.payload;
	if (!active || !point) return null;

	const isForecast = point.balance === null;
	const value = point.balance ?? point.forecast ?? 0;

	return (
		<div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
			<p className="text-muted-foreground">
				{format(parseISO(point.date), "MMM d, yyyy")}
			</p>
			<p className="font-medium">
				{formatCurrency(value)}
				{isForecast && (
					<span className="ml-1 text-muted-foreground">(forecast)</span>
				)}
			</p>
		</div>
	);
}

function EndLabel({
	viewBox,
	value,
}: {
	viewBox?: { x: number; y: number };
	value: string;
}) {
	if (!viewBox) return null;
	const width = value.length * 7.5 + 28;
	const x = viewBox.x - width + 12;
	const y = viewBox.y - 44;
	return (
		<g>
			<rect
				x={x}
				y={y}
				width={width}
				height={28}
				rx={8}
				fill="var(--color-popover)"
				stroke="var(--color-border)"
			/>
			<circle cx={x + 12} cy={y + 14} r={4} fill={LINE_COLOR} />
			<text
				x={x + 22}
				y={y + 18.5}
				fill="var(--color-foreground)"
				fontSize={13}
				fontWeight={500}
			>
				{value}
			</text>
		</g>
	);
}

export default function BalanceTrend() {
	const [range, setRange] = useState<TrendRange>("1M");
	const { data, isLoading, isFetching } = useGetBalanceTrend(range);

	const points = data ?? [];
	const last = points[points.length - 1];
	const hasForecast = last?.forecast != null;
	const endValue = last ? (last.forecast ?? last.balance) : null;
	const showDailyTicks = range === "1M";

	const rangeToggle = (
		<div className="flex items-center gap-x-1 rounded-xl bg-secondary/60 p-1">
			{RANGES.map((r) => (
				<button
					key={r}
					type="button"
					onClick={() => setRange(r)}
					aria-pressed={range === r}
					className={cn(
						"rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
						range === r
							? "bg-accent text-foreground"
							: "text-muted-foreground hover:text-foreground",
					)}
				>
					{r}
				</button>
			))}
		</div>
	);

	return (
		<OverviewCard
			title="Balance Trend"
			icon={ChartNoAxesCombined}
			action={rangeToggle}
		>
			<div className="mb-2 flex items-center justify-end gap-x-4 text-sm text-muted-foreground">
				{isFetching && !isLoading && (
					<Loader2 className="size-4 animate-spin" />
				)}
				<span className="flex items-center gap-x-2">
					<span className="size-2.5 rounded-full bg-chart-1" />
					Balance
				</span>
				<span className="flex items-center gap-x-2">
					<span className="w-4 border-t-2 border-dashed border-chart-1" />
					Forecast
				</span>
			</div>
			<div className="h-72">
				{isLoading ? (
					<div className="flex h-full items-center justify-center">
						<Loader2 className="size-6 animate-spin text-muted-foreground" />
					</div>
				) : points.length === 0 ? (
					<div className="flex h-full items-center justify-center text-sm text-muted-foreground">
						No transactions yet. Add or import some to see your balance trend.
					</div>
				) : (
					<ResponsiveContainer width="100%" height="100%">
						<ComposedChart
							data={points}
							margin={{ top: 40, right: 16, left: 0, bottom: 0 }}
						>
							<defs>
								<linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stopColor={LINE_COLOR} stopOpacity={0.3} />
									<stop
										offset="100%"
										stopColor={LINE_COLOR}
										stopOpacity={0.02}
									/>
								</linearGradient>
							</defs>
							<CartesianGrid
								stroke="var(--color-border)"
								vertical
								horizontal={false}
							/>
							<XAxis
								dataKey="date"
								tickLine={false}
								axisLine={{ stroke: "var(--color-border)" }}
								tick={{ fill: "var(--color-muted-foreground)", fontSize: 13 }}
								tickFormatter={(value: string) =>
									format(parseISO(value), showDailyTicks ? "MMM d" : "MMM")
								}
								minTickGap={showDailyTicks ? 48 : 32}
								interval="preserveStartEnd"
								tickMargin={10}
							/>
							<YAxis
								tickLine={false}
								axisLine={false}
								width={72}
								tick={{ fill: "var(--color-muted-foreground)", fontSize: 13 }}
								tickFormatter={formatCompactCurrency}
								domain={[
									(min: number) => Math.min(0, Math.floor(min / 1000) * 1000),
									(max: number) => Math.ceil(max / 1000) * 1000,
								]}
								tickCount={6}
							/>
							<Tooltip
								content={<TrendTooltip />}
								cursor={{ stroke: "var(--color-border)" }}
							/>
							<Area
								type="monotone"
								dataKey="balance"
								stroke={LINE_COLOR}
								strokeWidth={2.5}
								fill="url(#balanceFill)"
								connectNulls={false}
								dot={false}
								activeDot={{ r: 4 }}
								isAnimationActive={false}
							/>
							<Line
								type="monotone"
								dataKey="forecast"
								stroke={LINE_COLOR}
								strokeWidth={2.5}
								strokeDasharray="7 7"
								dot={false}
								activeDot={{ r: 4 }}
								connectNulls={false}
								isAnimationActive={false}
							/>
							{last && endValue !== null && (
								<ReferenceDot
									x={last.date}
									y={endValue}
									r={6}
									fill={LINE_COLOR}
									stroke="var(--color-card)"
									strokeWidth={2}
									label={
										hasForecast ? (
											<EndLabel value={formatCurrency(endValue)} />
										) : undefined
									}
								/>
							)}
						</ComposedChart>
					</ResponsiveContainer>
				)}
			</div>
		</OverviewCard>
	);
}
