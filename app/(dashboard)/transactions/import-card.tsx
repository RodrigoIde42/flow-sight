import { parseISO } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	parseImportAmount,
	parseImportDate,
} from "@/features/transactions/lib/parse-import";
import { convertAmountToMiliunits } from "@/lib/utils";
import ImportTable from "./import-table";

const requiredOptions = ["amount", "date", "payee"];

export type ImportedTransaction = {
	amount: number;
	date: string;
	payee: string;
};

interface SelectedColumnsState {
	[key: string]: string | null;
}

type Props = {
	data: string[][];
	onCancel: () => void;
	onSubmit: (data: ImportedTransaction[]) => void;
};

export default function ImportCard({ data, onCancel, onSubmit }: Props) {
	const [selectedColumns, setSelectedColumns] = useState<SelectedColumnsState>(
		{},
	);

	const headers = data[0];
	const body = data.slice(1);

	const onTableHeadSelectChange = (
		columnIndex: number,
		value: string | null,
	) => {
		setSelectedColumns((prev) => {
			const newSelectedColumns = { ...prev };

			for (const key in newSelectedColumns) {
				if (newSelectedColumns[key] === value) {
					newSelectedColumns[key] = null;
				}
			}

			if (value === "skip") {
				value = null;
			}

			newSelectedColumns[`column_${columnIndex}`] = value;
			return newSelectedColumns;
		});
	};

	const progress = Object.values(selectedColumns).filter(Boolean).length;

	const handleContinue = () => {
		// Map each selected column ("amount" | "date" | "payee") to its index.
		const columnFor: Record<string, number> = {};
		for (const [key, value] of Object.entries(selectedColumns)) {
			if (value) columnFor[value] = Number(key.split("_")[1]);
		}

		const valid: ImportedTransaction[] = [];
		const invalidRows: number[] = [];

		body.forEach((row, index) => {
			// Papaparse yields [""] for blank lines, usually the last one.
			if (row.every((cell) => !cell?.trim())) return;

			const amount = parseImportAmount(row[columnFor.amount]);
			const date = parseImportDate(row[columnFor.date]);
			const payee = row[columnFor.payee]?.trim();

			if (amount === null || date === null || !payee) {
				invalidRows.push(index + 2); // +1 for the header, +1 for 1-based
				return;
			}

			valid.push({
				amount: convertAmountToMiliunits(amount),
				// Local midnight, like the transaction form. A bare "yyyy-MM-dd"
				// would be read as UTC midnight: the previous day in UTC-3.
				date: parseISO(date).toISOString(),
				payee,
			});
		});

		if (invalidRows.length > 0) {
			const shown = invalidRows.slice(0, 5).join(", ");
			const more =
				invalidRows.length > 5 ? ` and ${invalidRows.length - 5} more` : "";
			toast.warning(
				`Skipped ${invalidRows.length} row(s) with an unreadable amount, date or payee: line ${shown}${more}.`,
			);
		}

		if (valid.length === 0) {
			toast.error("No valid transactions found. Check the selected columns.");
			return;
		}

		onSubmit(valid);
	};

	return (
		<div className="max-w-screen-2xl mx-auto w-full pb-10 -mt-24">
			<Card className="border-none drop-shadow-sm">
				<CardHeader className="flex lg:grid gap-y-2 flex-col lg:flex-row">
					<CardTitle className="text-xl line-clamp-1">
						Import Transaction
					</CardTitle>
					<CardAction className="flex flex-col lg:flex-row items-center gap-y-2 gap-x-2 w-full">
						<Button onClick={onCancel} size="sm" className="w-full lg:w-auto">
							Cancel
						</Button>
						<Button
							size="sm"
							disabled={progress < requiredOptions.length}
							onClick={handleContinue}
							className="w-full lg:w-auto"
						>
							Continue ({progress} / {requiredOptions.length})
						</Button>
					</CardAction>
				</CardHeader>
				<CardContent>
					<ImportTable
						headers={headers}
						body={body}
						selectedColumns={selectedColumns}
						onTableHeadSelectChange={onTableHeadSelectChange}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
