import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { convertAmountToMiliunits } from "@/lib/utils";
import ImportTable from "./import-table";

const outputFormat = "yyyy-MM-dd";

const requiredOptions = ["amount", "date", "payee"];

interface SelectedColumnsState {
	[key: string]: string | null;
}

type Props = {
	data: string[][];
	onCancel: () => void;
	// biome-ignore lint/suspicious/noExplicitAny: no problem with it being any(I dont know it's typings)
	onSubmit: (data: any) => void;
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
		const getColumnIndex = (column: string) => column.split("_")[1];

		const mappedData = {
			headers: headers.map((_header, index) => {
				const columnIndex = getColumnIndex(`column_${index}`);
				return selectedColumns[`column_${columnIndex}`] || null;
			}),
			body: body
				.map((row) => {
					const transformedRow = row.map((cell, index) => {
						const columnIndex = getColumnIndex(`column_${index}`);
						return selectedColumns[`column_${columnIndex}`] ? cell : null;
					});

					return transformedRow.every((item) => item === null)
						? []
						: transformedRow;
				})
				.filter((row) => row.length > 0),
		};

		const arrayOfData = mappedData.body.map((row) => {
			return row.reduce((acc: any, cell, index) => {
				const header = mappedData.headers[index];

				if (header !== null) {
					acc[header] = cell;
				}

				return acc;
			}, {});
		});

		const formattedData = arrayOfData.map((item) => ({
			...item,
			amount: convertAmountToMiliunits(parseFloat(item.amount)),
			date: format(parseISO(item.date), outputFormat),
		}));

		onSubmit(formattedData);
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
