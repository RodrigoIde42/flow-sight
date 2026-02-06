"use client";

import { Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { transactions as transactionsSchema } from "@/db/schema";
import useSelectAccount from "@/features/accounts/hooks/use-select-account";
import useBulkCreateTransactions from "@/features/transactions/api/use-bulk-create-transactions";
import useBulkDeleteTransactions from "@/features/transactions/api/use-bulk-delete-transactions";
import useGetTransactions from "@/features/transactions/api/use-get-transactions";
import { useNewTransaction } from "@/features/transactions/hooks/use-new-transaction";
import { columns } from "./columns";
import ImportCard from "./import-card";
import UploadButton from "./upload-button";

enum VARIANTS {
	LIST = "LIST",
	IMPORT = "IMPORT",
}

const INITIAL_IMPORT_RESULTS = {
	data: [],
	errors: [],
	meta: {},
};

export default function TransactionsPage() {
	const [AccountDialog, confirm] = useSelectAccount();
	const [variant, setVariant] = useState<VARIANTS>(VARIANTS.LIST);
	const [importResults, setImportResults] = useState(INITIAL_IMPORT_RESULTS);

	const onUpload = (results: typeof INITIAL_IMPORT_RESULTS) => {
		setImportResults(results);
		setVariant(VARIANTS.IMPORT);
	};

	const onCancelImport = () => {
		setImportResults(INITIAL_IMPORT_RESULTS);
		setVariant(VARIANTS.LIST);
	};

	const newTransaction = useNewTransaction();
	const createTransactions = useBulkCreateTransactions();
	const deleteTransactions = useBulkDeleteTransactions();
	const transactionsQuery = useGetTransactions();
	const transactions = transactionsQuery.data || [];

	const isDisabled =
		transactionsQuery.isLoading || deleteTransactions.isPending;

	const onSubmitImport = async (
		values: (typeof transactionsSchema.$inferInsert)[],
	) => {
		const accountId = await confirm();

		if (!accountId) {
			return toast.error("Please select an account to continue.");
		}

		const data = values.map((value) => ({
			...value,
			accountId: accountId as string,
		}));

		createTransactions.mutate(data, {
			onSuccess: () => {
				onCancelImport();
			},
		});
	};

	if (transactionsQuery.isLoading) {
		return (
			<div className="max-w-screen-2xl mx-auto w-full pb-10 -mt-24">
				<Card className="border-none drop-shadow-sm">
					<CardHeader>
						<Skeleton className="h-8 w-48" />
					</CardHeader>
					<CardContent>
						<div className="h-[500px] w-full flex items-center justify-center">
							<Loader2 className="size-6 text-slate-300 animate-spin" />
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (variant === VARIANTS.IMPORT) {
		return (
			<>
				<AccountDialog />
				<ImportCard
					data={importResults.data}
					onCancel={onCancelImport}
					onSubmit={onSubmitImport}
				/>
			</>
		);
	}

	return (
		<div className="max-w-screen-2xl mx-auto w-full pb-10 -mt-24">
			<Card className="border-none drop-shadow-sm">
				<CardHeader className="flex lg:grid gap-y-2 flex-col lg:flex-row">
					<CardTitle className="text-xl line-clamp-1">
						Transactions History
					</CardTitle>
					<CardAction className="flex flex-col lg:flex-row items-center gap-y-2 gap-x-2 w-full">
						<Button
							onClick={newTransaction.onOpen}
							size="sm"
							className="w-full lg:w-auto"
						>
							<Plus className="size-4" />
							Add new
						</Button>
						<UploadButton onUpload={onUpload} />
					</CardAction>
				</CardHeader>
				<CardContent>
					<DataTable
						columns={columns}
						data={transactions}
						filterKey="payee"
						onDelete={(row) => {
							const ids = row.map((r) => r.original.id);
							deleteTransactions.mutate({ ids });
						}}
						disabled={isDisabled}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
