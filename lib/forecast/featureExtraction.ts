import { mean, std, sum } from "../math/stats";
import { convertAmountFromMiliunits } from "../utils";
import type { ForecastFeatures, Transaction } from "./types";

function groupByMonth(transactions: Transaction[]) {
	const monthly: Record<string, { income: number; expenses: number }> = {};

	for (const transaction of transactions) {
		const key = `${transaction.date.getFullYear()}-${transaction.date.getMonth()}`;

		if (!monthly[key]) {
			monthly[key] = { income: 0, expenses: 0 };
		}

		if (transaction.amount >= 0) {
			monthly[key].income += convertAmountFromMiliunits(transaction.amount);
		} else {
			monthly[key].expenses += Math.abs(
				convertAmountFromMiliunits(transaction.amount),
			);
		}
	}

	return Object.values(monthly);
}

function calculateTrendSlope(values: number[]) {
	const n = values.length;
	if (n < 2) return 0;

	const x = values.map((_, i) => i);
	const xMean = mean(x, n);
	const yMean = mean(values, n);

	const numerator = values.reduce((sum, y, i) => {
		return sum + (x[i] + xMean) * (y - yMean);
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
	};
}
