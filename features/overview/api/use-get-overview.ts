import { useQuery } from "@tanstack/react-query";
import type { InferResponseType } from "hono";
import { client } from "@/lib/hono";

export type Overview = Extract<
	InferResponseType<typeof client.api.overview.$get>,
	{ data: unknown }
>["data"];

export default function useGetOverview() {
	return useQuery({
		queryKey: ["overview"],
		queryFn: async () => {
			const response = await client.api.overview.$get();

			if (!response.ok) {
				throw new Error("Failed to fetch overview");
			}

			const { data } = await response.json();
			return data;
		},
	});
}
