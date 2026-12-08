import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<
	(typeof client.api.categories)[":id"]["$delete"]
>;

export default function useDeleteCategory(id?: string) {
	const queryClient = useQueryClient();

	const mutation = useMutation<ResponseType, Error>({
		mutationFn: async () => {
			const response = await client.api.categories[":id"].$delete({
				param: { id },
			});
			return await response.json();
		},
		onSuccess: () => {
			toast.success("Category deleted");
			queryClient.invalidateQueries({ queryKey: ["category", { id }] });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["transactions"] });
			queryClient.invalidateQueries({ queryKey: ["summary"] });
			queryClient.invalidateQueries({ queryKey: ["overview"] });
		},
		onError: () => {
			toast.error("Failed to delete category");
		},
	});

	return mutation;
}
