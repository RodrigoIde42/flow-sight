import { addDays, addMonths, addWeeks, addYears, isAfter } from "date-fns";
import { convertAmountFromMiliunits } from "../utils";
import type { RecurringTransaction, RecurringExpense } from "./types";

export function mapManualToRecurring(
	manual: RecurringTransaction,
): RecurringExpense {
	let nextOccurrence = manual.startDate;
	const today = new Date();

	// Simple loop to find the next occurrence after today
	while (!isAfter(nextOccurrence, today)) {
		if (manual.frequency === "daily") nextOccurrence = addDays(nextOccurrence, 1);
		else if (manual.frequency === "weekly") nextOccurrence = addWeeks(nextOccurrence, 1);
		else if (manual.frequency === "monthly") nextOccurrence = addMonths(nextOccurrence, 1);
		else if (manual.frequency === "yearly") nextOccurrence = addYears(nextOccurrence, 1);
		else break;
	}

	const intervalDays =
		manual.frequency === "daily"
			? 1
			: manual.frequency === "weekly"
				? 7
				: manual.frequency === "monthly"
					? 30
					: 365;

	return {
		category: "Manual", // Could be enhanced to include actual category names
		amount: convertAmountFromMiliunits(Math.abs(manual.amount)),
		intervalDays,
		nextOccurrence,
		confidence: 1.0,
	};
}
