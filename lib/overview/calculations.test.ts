import { describe, expect, it } from "vitest";
import {
	averageCompleteMonths,
	balanceAt,
	buildBalanceTrend,
	forecastMonthEnd,
	groupTopCategories,
	totalsBetween,
	trendStart,
	wholePercentages,
} from "./calculations";

const d = (iso: string) => new Date(`${iso}T12:00:00`);

describe("averageCompleteMonths", () => {
	it("averages complete months and ignores the current month", () => {
		const today = d("2026-11-20");
		const txs = [
			{ date: d("2026-09-01"), amount: 3000 },
			{ date: d("2026-09-10"), amount: -1000 },
			{ date: d("2026-10-01"), amount: 3000 },
			{ date: d("2026-10-10"), amount: -2000 },
			{ date: d("2026-11-01"), amount: 9999 }, // current month: ignored
		];
		expect(averageCompleteMonths(txs, today)).toEqual({
			income: 3000,
			expenses: 1500,
		});
	});

	it("counts empty months after the first recorded one", () => {
		const txs = [{ date: d("2026-08-15"), amount: -900 }];
		// Aug, Sep, Oct complete before Nov → 3 months
		expect(averageCompleteMonths(txs, d("2026-11-05")).expenses).toBe(300);
	});

	it("returns zeros with no history", () => {
		expect(averageCompleteMonths([], d("2026-11-05"))).toEqual({
			income: 0,
			expenses: 0,
		});
	});
});

describe("forecastMonthEnd", () => {
	it("adds what a typical month still has to bring", () => {
		const result = forecastMonthEnd({
			currentBalance: 3000,
			averages: { income: 2000, expenses: 1800 },
			monthToDate: { income: 2000, expenses: 1000 },
		});
		expect(result).toEqual({
			projectedBalance: 2200,
			remainingIncome: 0,
			remainingExpenses: 800,
		});
	});

	it("never expects negative remaining amounts", () => {
		const result = forecastMonthEnd({
			currentBalance: 500,
			averages: { income: 1000, expenses: 1000 },
			monthToDate: { income: 1500, expenses: 1200 },
		});
		expect(result.projectedBalance).toBe(500);
	});
});

describe("totalsBetween / balanceAt", () => {
	const txs = [
		{ date: d("2026-11-01"), amount: 2000 },
		{ date: d("2026-11-08"), amount: -300 },
		{ date: d("2026-11-20"), amount: -100 },
	];

	it("sums income and expenses in range", () => {
		expect(totalsBetween(txs, d("2026-11-01"), d("2026-11-10"))).toEqual({
			income: 2000,
			expenses: 300,
		});
	});

	it("computes balance up to the end of a day", () => {
		expect(balanceAt(txs, 100, d("2026-11-08"))).toBe(1800);
	});
});

describe("buildBalanceTrend", () => {
	it("tracks actual balance then forecasts linearly to month end", () => {
		const txs = [
			{ date: d("2026-10-31"), amount: 1000 }, // before start → opening balance
			{ date: d("2026-11-02"), amount: -200 },
		];
		const points = buildBalanceTrend(
			txs,
			0,
			d("2026-11-01"),
			d("2026-11-28"),
			500,
		);

		expect(points[0]).toEqual({
			date: "2026-11-01",
			balance: 1000,
			forecast: null,
		});
		expect(points[1].balance).toBe(800);

		const today = points.find((p) => p.date === "2026-11-28");
		expect(today).toEqual({ date: "2026-11-28", balance: 800, forecast: 800 });

		const last = points[points.length - 1];
		expect(last).toEqual({ date: "2026-11-30", balance: null, forecast: 500 });
		expect(points).toHaveLength(30);
	});

	it("adds no forecast on the last day of the month", () => {
		const points = buildBalanceTrend(
			[],
			10,
			d("2026-11-01"),
			d("2026-11-30"),
			0,
		);
		expect(points.every((p) => p.forecast === null)).toBe(true);
	});
});

describe("trendStart", () => {
	it("starts ranges at the first of the month", () => {
		const today = d("2026-11-20");
		expect(trendStart("1M", today).getDate()).toBe(1);
		expect(trendStart("3M", today).getMonth()).toBe(8);
		expect(trendStart("1Y", today).getMonth()).toBe(11);
	});
});

describe("groupTopCategories", () => {
	it("keeps the top three and buckets the rest", () => {
		const result = groupTopCategories([
			{ name: "A", value: 1 },
			{ name: "B", value: 5 },
			{ name: "C", value: 3 },
			{ name: "D", value: 4 },
			{ name: "E", value: 2 },
		]);
		expect(result).toEqual([
			{ name: "B", value: 5 },
			{ name: "D", value: 4 },
			{ name: "C", value: 3 },
			{ name: "Others", value: 3 },
		]);
	});
});

describe("wholePercentages", () => {
	it("always sums to 100", () => {
		// Rounded one by one these give 35 + 21 + 19 + 24 = 99.
		const result = wholePercentages([403.05, 242.4, 219.9, 270.1]);
		expect(result).toEqual([36, 21, 19, 24]);
		expect(result.reduce((a, b) => a + b, 0)).toBe(100);
	});

	it("handles an empty or zero total", () => {
		expect(wholePercentages([])).toEqual([]);
		expect(wholePercentages([0, 0])).toEqual([0, 0]);
	});
});
