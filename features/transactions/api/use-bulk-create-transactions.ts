import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<
	(typeof client.api.transactions)["bulk-create"]["$post"]
>;
type RequestType = InferRequestType<
	(typeof client.api.transactions)["bulk-create"]["$post"]
>["json"];

export default function useBulkCreateTransactions() {
	const queryClient = useQueryClient();

	const mutation = useMutation<ResponseType, Error, RequestType>({
		mutationFn: async (json) => {
			const response = await client.api.transactions["bulk-create"].$post({
				json,
			});

			if (!response.ok) {
				throw new Error("Failed to create transactions");
			}

			return await response.json();
		},
		onSuccess: () => {
			toast.success("Transactions created");
			queryClient.invalidateQueries({ queryKey: ["transactions"] });
			queryClient.invalidateQueries({ queryKey: ["summary"] });
			queryClient.invalidateQueries({ queryKey: ["overview"] });
		},
		onError: () => {
			toast.error("Failed to create transactions");
		},
	});

	return mutation;
}
