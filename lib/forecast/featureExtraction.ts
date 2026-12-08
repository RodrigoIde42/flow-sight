import { mean, std, sum } from "../math/stats";
import { convertAmountFromMiliunits } from "../utils";
import type { ForecastFeatures, Transaction } from "./types";

type MonthlyTotals = { income: number; expenses: number };

/**
 * Buckets transactions into calendar months and returns them in
 * chronological order (oldest first), regardless of input order.
 * Months with no transactions between the first and last month are
 * included as zero-filled buckets so that each array index is exactly
 * one month apart — which the trend slope relies on.
 */
export function groupByMonth(transactions: Transaction[]): MonthlyTotals[] {
	if (transactions.length === 0) return [];

	const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();
	const monthly = new Map<number, MonthlyTotals>();

	for (const transaction of transactions) {
		const key = monthIndex(transaction.date);
		const bucket = monthly.get(key) ?? { income: 0, expenses: 0 };

		if (transaction.amount >= 0) {
			bucket.income += convertAmountFromMiliunits(transaction.amount);
		} else {
			bucket.expenses += Math.abs(
				convertAmountFromMiliunits(transaction.amount),
			);
		}

		monthly.set(key, bucket);
	}

	const keys = [...monthly.keys()];
	const first = Math.min(...keys);
	const last = Math.max(...keys);

	const result: MonthlyTotals[] = [];
	for (let key = first; key <= last; key++) {
		result.push(monthly.get(key) ?? { income: 0, expenses: 0 });
	}
	return result;
}

/** Ordinary least-squares slope of `values` against their index (0, 1, 2, …). */
export function calculateTrendSlope(values: number[]) {
	const n = values.length;
	if (n < 2) return 0;

	const x = values.map((_, i) => i);
	const xMean = mean(x, n);
	const yMean = mean(values, n);

	const numerator = values.reduce((sum, y, i) => {
		return sum + (x[i] - xMean) * (y - yMean);
	}, 0);

	const denominator = x.reduce((sum, xi) => {
		return sum + (xi - xMean) ** 2;
	}, 0);

	return denominator === 0 ? 0 : numerator / denominator;
}

export function extractFeatures(
	transactions: Transaction[],
	currentBalance: number,
): ForecastFeatures {
	const monthlyTotals = groupByMonth(transactions);

	const income = monthlyTotals.map((m) => m.income);
	const expenses = monthlyTotals.map((m) => m.expenses);

	const avgMonthlyIncome = sum(income) / (income.length || 1);

	const avgMonthlyExpense = sum(expenses) / (expenses.length || 1);

	return {
		currentBalance,
		avgMonthlyIncome,
		avgMonthlyExpense,
		expenseTrendSlope: calculateTrendSlope(expenses),
		incomeTrendSlope: calculateTrendSlope(income),
		expenseVolatility: std(expenses),
		incomeVolatility: std(income),
	};
}
