import { describe, expect, it } from "vitest";
import { parseImportAmount, parseImportDate } from "./parse-import";

describe("parseImportDate", () => {
	it.each([
		["2026-12-08", "2026-12-08"],
		["08/12/2026", "2026-12-08"],
		["08-12-2026", "2026-12-08"],
		["08.12.2026", "2026-12-08"],
		["12/31/2026", "2026-12-31"],
		["2026-12-08 10:15:00", "2026-12-08"],
		["2026-12-08T10:15:00Z", "2026-12-08"],
		[" 08/12/2026 ", "2026-12-08"],
	])("parses %s", (raw, expected) => {
		expect(parseImportDate(raw)).toBe(expected);
	});

	it.each([
		[""],
		["not a date"],
		["32/13/2026"],
		[undefined],
		[null],
	])("rejects %s", (raw) => {
		expect(parseImportDate(raw)).toBeNull();
	});
});

describe("parseImportAmount", () => {
	it.each([
		["12.50", 12.5],
		["-12.50", -12.5],
		["1,234.56", 1234.56],
		["1.234,56", 1234.56],
		["-1.234,56", -1234.56],
		["R$ 1.234,56", 1234.56],
		["R$ -50,00", -50],
		["-R$ 50,00", -50],
		["$1,234", 1234],
		["12,5", 12.5],
		["(45.00)", -45],
		["45.00-", -45],
		["−45.00", -45],
		["1.234.567", 1234567],
		["100", 100],
	])("parses %s", (raw, expected) => {
		expect(parseImportAmount(raw)).toBe(expected);
	});

	it.each([[""], ["abc"], ["--"], [undefined]])("rejects %s", (raw) => {
		expect(parseImportAmount(raw)).toBeNull();
	});
});
