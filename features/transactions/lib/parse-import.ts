import { format, isValid, parse, parseISO } from "date-fns";

const OUTPUT_DATE_FORMAT = "yyyy-MM-dd";

// Tried in order. Day-first comes before month-first, so an ambiguous date
// like 03/04/2026 reads as 3 April; 12/31/2026 still falls through to US order.
const DATE_FORMATS = [
	"yyyy-MM-dd",
	"yyyy/MM/dd",
	"dd/MM/yyyy",
	"dd-MM-yyyy",
	"dd.MM.yyyy",
	"dd/MM/yy",
	"MM/dd/yyyy",
	"MM-dd-yyyy",
	"MM/dd/yy",
	"yyyy-MM-dd HH:mm:ss",
	"dd/MM/yyyy HH:mm",
	"dd/MM/yyyy HH:mm:ss",
];

/** Parses a CSV date cell into `yyyy-MM-dd`, or returns null if unrecognised. */
export function parseImportDate(raw: unknown): string | null {
	if (typeof raw !== "string") return null;
	const value = raw.trim();
	if (!value) return null;

	const reference = new Date(2000, 0, 1);
	for (const fmt of DATE_FORMATS) {
		const date = parse(value, fmt, reference);
		if (isValid(date) && date.getFullYear() > 1900) {
			return format(date, OUTPUT_DATE_FORMAT);
		}
	}

	const iso = parseISO(value);
	return isValid(iso) ? format(iso, OUTPUT_DATE_FORMAT) : null;
}

/**
 * Parses a CSV amount cell into a number. Handles currency symbols,
 * thousands separators in either convention (1,234.56 / 1.234,56),
 * trailing or parenthesised negatives, and the Unicode minus sign.
 */
export function parseImportAmount(raw: unknown): number | null {
	if (typeof raw !== "string") return null;
	let value = raw.trim().replace(/−/g, "-");
	if (!value) return null;

	let negative = false;
	if (/^\(.*\)$/.test(value)) {
		negative = true;
		value = value.slice(1, -1);
	}
	if (/-\s*$/.test(value)) {
		negative = true;
		value = value.replace(/-\s*$/, "");
	}

	// Keep only digits, separators and a sign.
	value = value.replace(/[^\d.,-]/g, "");
	if (value.startsWith("-")) {
		negative = !negative;
		value = value.slice(1);
	}
	if (!/\d/.test(value) || value.includes("-")) return null;

	const lastComma = value.lastIndexOf(",");
	const lastDot = value.lastIndexOf(".");

	if (lastComma !== -1 && lastDot !== -1) {
		// Whichever separator comes last is the decimal one.
		const decimal = lastComma > lastDot ? "," : ".";
		const thousands = decimal === "," ? "." : ",";
		value = value.split(thousands).join("").replace(decimal, ".");
	} else if (lastComma !== -1) {
		// "1,234,567" or "1,234" (3 digits after) → thousands; "12,5" → decimal.
		const parts = value.split(",");
		const thousandsOnly =
			parts.length > 2 || (parts.length === 2 && parts[1].length === 3);
		value = thousandsOnly ? parts.join("") : value.replace(",", ".");
	} else if (lastDot !== -1 && value.split(".").length > 2) {
		value = value.split(".").join("");
	}

	const amount = Number(value);
	if (!Number.isFinite(amount)) return null;
	return negative ? -amount : amount;
}
