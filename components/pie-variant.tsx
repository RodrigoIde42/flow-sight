import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CategoryTooltip } from "@/components/category-tooltip";
import { formatPercentage } from "@/lib/utils";

const COLORS = ["#0062FF", "#12C6FF", "#FF647F", "#FF9354"];

type Props = {
	data: {
		name: string;
		value: number;
	}[];
};

export const PieVariant = ({ data }: Props) => {
	const total = data.reduce((acc, cur) => acc + cur.value, 0);

	const coloredData = data.map((item, index) => ({
		...item,
		fill: COLORS[index % COLORS.length],
	}));

	return (
		<ResponsiveContainer width="100%" height={350}>
			<PieChart>
				<Legend
					layout="horizontal"
					verticalAlign="bottom"
					align="right"
					iconType="circle"
					content={({ payload }: any) => {
						const sorted = [...payload].sort(
							(a, b) => b.payload.value - a.payload.value,
						);

						return (
							<ul className="flex flex-col space-y-2">
								{sorted.map((entry: any, _: number) => {
									const percent = total === 0 ? 0 : entry.payload.value / total;

									return (
										<li
											key={`item-${entry.value}`}
											className="flex items-center space-x-2"
										>
											<span
												className="size-2 rounded-full"
												style={{
													backgroundColor: entry.color,
												}}
											/>
											<div className="space-x-1">
												<span className="text-sm text-muted-foreground">
													{entry.value}
												</span>
												<span className="text-sm">
													{formatPercentage(percent * 100)}
												</span>
											</div>
										</li>
									);
								})}
							</ul>
						);
					}}
				/>
				<Tooltip content={<CategoryTooltip />} />
				<Pie
					data={coloredData}
					cx="50%"
					cy="50%"
					outerRadius={90}
					innerRadius={60}
					paddingAngle={2}
					dataKey="value"
					labelLine={false}
				/>
			</PieChart>
		</ResponsiveContainer>
	);
};
