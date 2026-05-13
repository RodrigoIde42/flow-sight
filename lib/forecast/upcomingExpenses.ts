import type { RecurringExpense } from "./recurringExpense";

export default function upcomingExpensesTotal(
	recurring: RecurringExpense[],
	untilDate: Date,
) {
	let total = 0;

	for (const expense of recurring) {
		if (expense.nextOccurrence <= untilDate) {
			total += expense.amount;
		}
	}

	return total;
}
