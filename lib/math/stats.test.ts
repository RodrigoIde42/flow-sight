import { describe, expect, it } from "vitest";
import { mean, std, sum } from "./stats";

describe("stats", () => {
	it("sums values, 0 for empty", () => {
		expect(sum([1, 2, 3.5])).toBe(6.5);
		expect(sum([])).toBe(0);
	});

	it("computes the mean, 0 for empty", () => {
		expect(mean([2, 4, 6])).toBe(4);
		expect(mean([])).toBe(0);
	});

	it("computes population standard deviation", () => {
		expect(std([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
		expect(std([5, 5, 5])).toBe(0);
	});
});
