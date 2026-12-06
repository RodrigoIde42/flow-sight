import { sum } from "../math/stats";
import type { ForecastFeatures } from "./types";

/** Returns a uniform random number in [0, 1). Injectable for deterministic tests. */
export type RandomSource = () => number;

/**
 * Standard normal sample (mean 0, std 1) via the Box–Muller transform.
 * `1 - rng()` keeps the log argument in (0, 1] so it never hits log(0).
 */
export function standardNormal(rng: RandomSource = Math.random) {
	const u1 = 1 - rng();
	const u2 = rng();
	return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Value at quantile q (0–1) of an ascending-sorted array, linearly interpolated. */
function quantile(sorted: number[], q: number) {
	if (sorted.length === 0) return 0;
	const pos = (sorted.length - 1) * q;
	const lower = Math.floor(pos);
	const upper = Math.ceil(pos);
	return sorted[lower] + (sorted[upper] - sorted[lower]) * (pos - lower);
}

/**
 * Simulates `simulations` balance paths over `monthsAhead` months.
 * Each month, income and expenses are drawn independently from normal
 * distributions centred on the historical monthly averages with the
 * historical standard deviations, truncated at 0 (a month cannot have
 * negative income or negative spending).
 */
export function monteCarloForecast(
	features: ForecastFeatures,
	monthsAhead: number,
	simulations = 1000,
	rng: RandomSource = Math.random,
) {
	const results: number[] = [];

	for (let i = 0; i < simulations; i++) {
		let balance = features.currentBalance;

		for (let j = 0; j < monthsAhead; j++) {
			const randomIncome = Math.max(
				0,
				features.avgMonthlyIncome +
					standardNormal(rng) * features.incomeVolatility,
			);

			const randomExpense = Math.max(
				0,
				features.avgMonthlyExpense +
					standardNormal(rng) * features.expenseVolatility,
			);

			balance += randomIncome - randomExpense;
		}

		results.push(balance);
	}

	const sorted = [...results].sort((a, b) => a - b);
	const negativeProbability = results.filter((r) => r < 0).length / simulations;

	return {
		meanProjection: sum(results) / simulations,
		negativeProbability,
		p10: quantile(sorted, 0.1),
		p50: quantile(sorted, 0.5),
		p90: quantile(sorted, 0.9),
	};
}
