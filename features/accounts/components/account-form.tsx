import { zodResolver } from "@hookform/resolvers/zod";
import { Trash } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";
import AmountInput from "@/components/amount-input";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { insertAccountsSchema } from "@/db/schema";

const formSchema = insertAccountsSchema
	.pick({ name: true })
	.extend({ currentBalance: z.string().optional() });

export type AccountFormValues = z.input<typeof formSchema>;
type FormValues = AccountFormValues;

type Props = {
	id?: string;
	defaultValues?: FormValues;
	onSubmit: (values: FormValues) => void;
	onDelete?: () => void;
	disabled?: boolean;
};

export default function AccountForm({
	id,
	defaultValues,
	onSubmit,
	onDelete,
	disabled,
}: Props) {
	const form = useForm<FormValues>({
		resolver: zodResolver(formSchema),
		defaultValues: defaultValues,
	});

	const handleSubmit = (values: FormValues) => {
		onSubmit(values);
	};

	const handleDelete = () => {
		onDelete?.();
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleSubmit)}
				className="space-y-4 px-4"
			>
				<FormField
					name="name"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Name</FormLabel>
							<FormControl>
								<Input
									disabled={disabled}
									placeholder="e.g. Cash, Bank, Credit Card"
									{...field}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
				<FormField
					name="currentBalance"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Current balance</FormLabel>
							<FormControl>
								<AmountInput
									{...field}
									value={field.value ?? ""}
									disabled={disabled}
									placeholder="0.00"
									showTypeHint={false}
								/>
							</FormControl>
							<FormDescription>
								What your bank shows for this account today. Your transactions
								are counted from it.
							</FormDescription>
						</FormItem>
					)}
				/>
				<Button className="w-full" disabled={disabled}>
					{id ? "Save changes" : "Create account"}
				</Button>
				{!!id && (
					<Button
						type="button"
						disabled={disabled}
						onClick={handleDelete}
						className="w-full"
						variant="outline"
					>
						<Trash className="size-4 mr-2" />
						Delete account
					</Button>
				)}
			</form>
		</Form>
	);
}
