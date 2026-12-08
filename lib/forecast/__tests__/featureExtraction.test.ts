import { describe, expect, it } from "vitest";
import {
	calculateTrendSlope,
	extractFeatures,
	groupByMonth,
} from "../featureExtraction";
import { tx } from "./helpers";

describe("calculateTrendSlope", () => {
	it("recovers the slope of a perfect line", () => {
		const values = [0, 1, 2, 3, 4, 5].map((x) => 2 * x + 5);
		expect(calculateTrendSlope(values)).toBeCloseTo(2, 10);
	});

	it("returns a negative slope for a decreasing series", () => {
		expect(calculateTrendSlope([100, 80, 60, 40])).toBeCloseTo(-20, 10);
	});

	it("returns 0 for a flat series", () => {
		expect(calculateTrendSlope([7, 7, 7, 7])).toBe(0);
	});

	it("returns 0 when there are fewer than two points", () => {
		expect(calculateTrendSlope([])).toBe(0);
		expect(calculateTrendSlope([42])).toBe(0);
	});

	// Regression: the denominator's reduce() had no initial value, so it
	// skipped the first (x0 - x̄)² term and returned 1 here instead of 0.5.
	it("includes every term in the denominator", () => {
		// x̄ = 1, ȳ = 2 → num = 1, den = 2
		expect(calculateTrendSlope([1, 3, 2])).toBeCloseTo(0.5, 10);
	});

	it("matches the OLS slope for noisy data", () => {
		// Reference value computed independently: slope of [3,5,4,8,9] = 1.5
		expect(calculateTrendSlope([3, 5, 4, 8, 9])).toBeCloseTo(1.5, 10);
	});
});

describe("groupByMonth", () => {
	it("returns months oldest-first even when input is newest-first", () => {
		// The forecast route queries transactions ORDER BY date DESC.
		const months = groupByMonth([
			tx("2026-03-10", -3000),
			tx("2026-02-10", -2000),
			tx("2026-01-10", -1000),
		]);
		expect(months.map((m) => m.expenses)).toEqual([1, 2, 3]);
	});

	it("splits income and expenses and converts from miliunits", () => {
		const [month] = groupByMonth([
			tx("2026-01-01", 5_000_000),
			tx("2026-01-15", -1_250_500),
			tx("2026-01-20", -250_000),
		]);
		expect(month.income).toBe(5000);
		expect(month.expenses).toBeCloseTo(1500.5, 10);
	});

	it("fills empty months with zeros so indices are one month apart", () => {
		const months = groupByMonth([
			tx("2026-01-05", -1000),
			tx("2026-04-05", -4000),
		]);
		expect(months.map((m) => m.expenses)).toEqual([1, 0, 0, 4]);
	});

	it("orders correctly across a year boundary", () => {
		const months = groupByMonth([
			tx("2027-01-05", -2000),
			tx("2026-12-05", -1000),
		]);
		expect(months.map((m) => m.expenses)).toEqual([1, 2]);
	});

	it("returns [] for no transactions", () => {
		expect(groupByMonth([])).toEqual([]);
	});
});

describe("extractFeatures", () => {
	it("reports a rising expense trend for DESC-ordered input", () => {
		const features = extractFeatures(
			[
				tx("2026-03-10", -300_000),
				tx("2026-02-10", -200_000),
				tx("2026-01-10", -100_000),
				tx("2026-03-01", 1_000_000),
				tx("2026-02-01", 1_000_000),
				tx("2026-01-01", 1_000_000),
			],
			500,
		);

		expect(features.currentBalance).toBe(500);
		expect(features.avgMonthlyIncome).toBe(1000);
		expect(features.avgMonthlyExpense).toBe(200);
		expect(features.expenseTrendSlope).toBeCloseTo(100, 10);
		expect(features.incomeTrendSlope).toBe(0);
		expect(features.incomeVolatility).toBe(0);
		expect(features.expenseVolatility).toBeCloseTo(Math.sqrt(20000 / 3), 10);
	});

	it("handles no transactions without NaN", () => {
		const features = extractFeatures([], 0);
		for (const value of Object.values(features)) {
			expect(Number.isNaN(value)).toBe(false);
		}
	});
});
