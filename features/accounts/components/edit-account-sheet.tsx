import { Loader2 } from "lucide-react";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import useEditAccount from "@/features/accounts/api/use-edit-account";
import useGetAccount from "@/features/accounts/api/use-get-account";
import AccountForm, {
	type AccountFormValues,
} from "@/features/accounts/components/account-form";
import { useOpenAccount } from "@/features/accounts/hooks/use-open-accounts";
import useConfirm from "@/hooks/use-confirm";
import {
	convertAmountFromMiliunits,
	convertAmountToMiliunits,
} from "@/lib/utils";
import useDeleteAccount from "../api/use-delete-account";

function toRequest(values: AccountFormValues) {
	const balance = values.currentBalance?.trim();
	return {
		name: values.name,
		currentBalance: balance
			? convertAmountToMiliunits(Number.parseFloat(balance))
			: undefined,
	};
}

export default function EditAccountSheet() {
	const { isOpen, onClose, id } = useOpenAccount();

	const [ConfirmDialog, confirm] = useConfirm(
		"Are you sure?",
		"You are about to delete this account.",
	);

	const accountQuery = useGetAccount(id);
	const editMutation = useEditAccount(id);
	const deleteMutation = useDeleteAccount(id);

	const isPending = editMutation.isPending || deleteMutation.isPending;

	const isLoading = accountQuery.isLoading;

	const onSubmit = (values: AccountFormValues) => {
		editMutation.mutate(toRequest(values), {
			onSuccess: () => {
				onClose();
			},
		});
	};

	const onDelete = async () => {
		const ok = await confirm();

		if (ok) {
			deleteMutation.mutate(undefined, {
				onSuccess: () => {
					onClose();
				},
			});
		}
	};

	const defaultValues = accountQuery.data
		? {
				name: accountQuery.data.name,
				currentBalance: convertAmountFromMiliunits(
					accountQuery.data.currentBalance,
				).toString(),
			}
		: { name: "", currentBalance: "" };

	return (
		<>
			<ConfirmDialog />
			<Sheet open={isOpen} onOpenChange={onClose}>
				<SheetContent className="space-y-4">
					<SheetHeader>
						<SheetTitle>Edit Account</SheetTitle>
						<SheetDescription>Edit an existing account.</SheetDescription>
					</SheetHeader>
					{isLoading ? (
						<div className="absolute inset-0 flex items-center justify-center">
							<Loader2 className="size-4 text-muted-foreground animate-spin" />
						</div>
					) : (
						<AccountForm
							id={id}
							onSubmit={onSubmit}
							disabled={isPending}
							defaultValues={defaultValues}
							onDelete={onDelete}
						/>
					)}
				</SheetContent>
			</Sheet>
		</>
	);
}
