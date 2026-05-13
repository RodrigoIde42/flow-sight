import { mean } from "../math/stats";
import { convertAmountFromMiliunits } from "../utils";
import type { RecurringExpense, Transaction } from "./types";

export default function detectRecurringExpenses(
	transactions: Transaction[],
): RecurringExpense[] {
	const groups: Record<string, Transaction[]> = {};

	for (const transaction of transactions) {
		if (transaction.amount >= 0) continue;

		const key = transaction.categories?.name ?? "unknown";
		if (!groups[key]) groups[key] = [];

		groups[key].push(transaction);
	}

	const recurring: RecurringExpense[] = [];

	for (const category in groups) {
		const txs = groups[category].sort(
			(a, b) => a.date.getTime() - b.date.getTime(),
		);

		if (txs.length < 3) continue;

		const intervals = [];

		for (let i = 1; i < txs.length; i++) {
			const diff =
				(txs[i].date.getTime() - txs[i - 1].date.getTime()) /
				(1000 * 60 * 60 * 24);

			intervals.push(diff);
		}

		const avgInterval = mean(intervals);

		const std = Math.sqrt(
			intervals.reduce((s, v) => s + (v - avgInterval) ** 2, 0) /
				intervals.length,
		);

		const isMonthly = avgInterval > 25 && avgInterval < 35;
		const isWeekly = avgInterval > 6 && avgInterval < 8;
		const isBiWeekly = avgInterval > 12 && avgInterval < 16;

		let intervalDays: number;

		if (isMonthly) intervalDays = 30;
		else if (isBiWeekly) intervalDays = 14;
		else if (isWeekly) intervalDays = 7;
		else continue;

		const confidence = 1 / (1 + std / avgInterval);

		const lastTx = txs[txs.length - 1];

		if (confidence > 0.8) {
			recurring.push({
				category,
				amount: convertAmountFromMiliunits(Math.abs(lastTx.amount)),
				intervalDays,
				nextOccurrence: new Date(
					lastTx.date.getTime() + avgInterval * 86400000,
				),
				confidence,
			});
		}
	}

	return recurring;
}
