import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import useCreateAccount from "@/features/accounts/api/use-create-account";
import AccountForm, {
	type AccountFormValues,
} from "@/features/accounts/components/account-form";
import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { convertAmountToMiliunits } from "@/lib/utils";

function toRequest(values: AccountFormValues) {
	const balance = values.currentBalance?.trim();
	return {
		name: values.name,
		currentBalance: balance
			? convertAmountToMiliunits(Number.parseFloat(balance))
			: undefined,
	};
}

export default function NewAccountSheet() {
	const { isOpen, onClose } = useNewAccount();

	const mutation = useCreateAccount();

	const onSubmit = (values: AccountFormValues) => {
		mutation.mutate(toRequest(values), {
			onSuccess: () => {
				onClose();
			},
		});
	};

	return (
		<Sheet open={isOpen} onOpenChange={onClose}>
			<SheetContent className="space-y-4">
				<SheetHeader>
					<SheetTitle>New Account</SheetTitle>
					<SheetDescription>
						Create a new account to track your transactions.
					</SheetDescription>
				</SheetHeader>
				<AccountForm
					onSubmit={onSubmit}
					disabled={mutation.isPending}
					defaultValues={{ name: "", currentBalance: "" }}
				/>
			</SheetContent>
		</Sheet>
	);
}
