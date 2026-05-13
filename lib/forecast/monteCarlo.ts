import { sum } from "../math/stats";
import type { ForecastFeatures } from "./types";

export function monteCarloForecast(
	features: ForecastFeatures,
	monthsAhead: number,
	simulations = 1000,
) {
	const results: number[] = [];

	for (let i = 0; i < simulations; i++) {
		let balance = features.currentBalance;

		for (let j = 0; j < monthsAhead; j++) {
			const randomExpense =
				features.avgMonthlyExpense +
				(Math.random() - 0.5) * features.expenseVolatility;

			const randomIncome = features.avgMonthlyIncome;

			balance += randomIncome - randomExpense;
		}

		results.push(balance);
	}

	const negativeProbability = results.filter((r) => r < 0).length / simulations;

	return {
		meanProjection: sum(results) / simulations,
		negativeProbability,
	};
}
