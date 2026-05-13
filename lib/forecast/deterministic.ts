import type { ForecastFeatures, ForecastResult } from "./types";

export function deterministicForecast(
	features: ForecastFeatures,
	monthsAhead: number,
): ForecastResult {
	const {
		currentBalance,
		avgMonthlyIncome,
		avgMonthlyExpense,
		expenseTrendSlope,
		incomeTrendSlope,
	} = features;

	const projectedIncome = avgMonthlyIncome + incomeTrendSlope * monthsAhead;

	const projectedExpense = avgMonthlyExpense + expenseTrendSlope * monthsAhead;

	const netMonthly = projectedIncome - projectedExpense;

	const projectedBalance = currentBalance + netMonthly * monthsAhead;

	const runwayMonths =
		avgMonthlyIncome >= avgMonthlyExpense
			? Infinity
			: currentBalance / (avgMonthlyExpense - avgMonthlyIncome);

	const riskScore =
		(features.expenseVolatility * Math.abs(expenseTrendSlope)) /
		(avgMonthlyIncome || 1);

	return {
		projectedBalance,
		monthsAhead,
		runwayMonths,
		riskScore,
	};
}
