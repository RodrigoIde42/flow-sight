import { describe, expect, it } from "vitest";
import { mean, std } from "../../math/stats";
import { monteCarloForecast, standardNormal } from "../monteCarlo";
import type { ForecastFeatures } from "../types";
import { seededRng } from "./helpers";

const base: ForecastFeatures = {
	currentBalance: 1000,
	avgMonthlyIncome: 3000,
	avgMonthlyExpense: 2500,
	expenseTrendSlope: 0,
	incomeTrendSlope: 0,
	expenseVolatility: 0,
	incomeVolatility: 0,
};

describe("standardNormal", () => {
	it("produces samples with mean ≈ 0 and std ≈ 1", () => {
		const rng = seededRng(42);
		const samples = Array.from({ length: 50_000 }, () => standardNormal(rng));
		expect(mean(samples)).toBeCloseTo(0, 1);
		expect(std(samples)).toBeCloseTo(1, 1);
	});

	it("is finite even when the RNG returns exactly 0", () => {
		expect(Number.isFinite(standardNormal(() => 0))).toBe(true);
	});
});

describe("monteCarloForecast", () => {
	it("is exact when there is no volatility", () => {
		const result = monteCarloForecast(base, 6, 200, seededRng(1));
		const expected = 1000 + 6 * (3000 - 2500);
		expect(result.meanProjection).toBeCloseTo(expected, 8);
		expect(result.p10).toBeCloseTo(expected, 8);
		expect(result.p90).toBeCloseTo(expected, 8);
		expect(result.negativeProbability).toBe(0);
	});

	it("varies income when incomeVolatility > 0", () => {
		const result = monteCarloForecast(
			{ ...base, incomeVolatility: 500 },
			6,
			2000,
			seededRng(7),
		);
		expect(result.p90 - result.p10).toBeGreaterThan(0);
	});

	it("spreads outcomes with the expected normal width", () => {
		// Sum of 6 independent N(0, σ²) draws has std σ·√6.
		const sigma = 300;
		const result = monteCarloForecast(
			{ ...base, expenseVolatility: sigma },
			6,
			20_000,
			seededRng(3),
		);
		// For a normal distribution, p90 - p10 ≈ 2 · 1.2816 · std.
		const expectedWidth = 2 * 1.2816 * sigma * Math.sqrt(6);
		expect(result.p90 - result.p10).toBeGreaterThan(expectedWidth * 0.95);
		expect(result.p90 - result.p10).toBeLessThan(expectedWidth * 1.05);
		expect(result.meanProjection).toBeCloseTo(4000, -2);
	});

	it("is reproducible with a seeded RNG", () => {
		const f = { ...base, expenseVolatility: 400, incomeVolatility: 200 };
		expect(monteCarloForecast(f, 6, 500, seededRng(9))).toEqual(
			monteCarloForecast(f, 6, 500, seededRng(9)),
		);
	});

	it("never draws negative income or negative spending", () => {
		// Huge volatility around a zero mean: truncation keeps income ≥ 0
		// and expenses = 0, so the balance can only go up.
		const result = monteCarloForecast(
			{
				...base,
				avgMonthlyIncome: 0,
				avgMonthlyExpense: 0,
				incomeVolatility: 10_000,
			},
			3,
			1000,
			seededRng(5),
		);
		expect(result.p10).toBeGreaterThanOrEqual(base.currentBalance);
		expect(result.negativeProbability).toBe(0);
	});

	it("flags a high chance of going negative when spending exceeds income", () => {
		const result = monteCarloForecast(
			{ ...base, avgMonthlyExpense: 3500, expenseVolatility: 200 },
			6,
			2000,
			seededRng(11),
		);
		expect(result.negativeProbability).toBeGreaterThan(0.95);
	});
});
