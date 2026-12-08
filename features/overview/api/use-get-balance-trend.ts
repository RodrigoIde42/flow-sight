import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { client } from "@/lib/hono";

export type TrendRange = "1M" | "3M" | "6M" | "1Y";

export default function useGetBalanceTrend(range: TrendRange) {
	return useQuery({
		queryKey: ["overview", "trend", range],
		queryFn: async () => {
			const response = await client.api.overview.trend.$get({
				query: { range },
			});

			if (!response.ok) {
				throw new Error("Failed to fetch balance trend");
			}

			const { data } = await response.json();
			return data;
		},
		placeholderData: keepPreviousData,
	});
}
