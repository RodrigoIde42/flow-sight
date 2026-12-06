import { describe, expect, it } from "vitest";
import { deterministicForecast } from "../deterministic";
import type { ForecastFeatures } from "../types";

const base: ForecastFeatures = {
	currentBalance: 1000,
	avgMonthlyIncome: 3000,
	avgMonthlyExpense: 2500,
	expenseTrendSlope: 0,
	incomeTrendSlope: 0,
	expenseVolatility: 0,
	incomeVolatility: 0,
};

describe("deterministicForecast", () => {
	it("projects a flat net cash flow linearly", () => {
		const result = deterministicForecast(base, 6);
		expect(result.projectedBalance).toBe(1000 + 6 * 500);
		expect(result.runwayMonths).toBe(Infinity);
	});

	it("computes runway when spending exceeds income", () => {
		const result = deterministicForecast(
			{ ...base, avgMonthlyExpense: 3500 },
			6,
		);
		expect(result.runwayMonths).toBe(2);
	});
});
