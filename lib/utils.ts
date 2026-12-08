import { type ClassValue, clsx } from "clsx";
import { eachDayOfInterval, format, isSameDay, subDays } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function convertAmountFromMiliunits(amount: number) {
	return amount / 1000;
}

export function convertAmountToMiliunits(amount: number) {
	return Math.round(amount * 1000);
}

export const CURRENCY = "BRL";
export const CURRENCY_LOCALE = "pt-BR";

export function formatCurrency(value: number) {
	return Intl.NumberFormat(CURRENCY_LOCALE, {
		style: "currency",
		currency: CURRENCY,
		minimumFractionDigits: 2,
	}).format(value);
}

/** Short currency label for chart axes, e.g. "R$ 5k". */
export function formatCompactCurrency(value: number) {
	const abs = Math.abs(value);
	const sign = value < 0 ? "-" : "";
	if (abs >= 1_000_000) return `${sign}R$ ${+(abs / 1_000_000).toFixed(1)}M`;
	if (abs >= 1_000) return `${sign}R$ ${+(abs / 1_000).toFixed(1)}k`;
	return `${sign}R$ ${Math.round(abs)}`;
}

export function calculatePercentChange(current: number, previous: number) {
	if (previous === 0) {
		return previous === current ? 0 : 100;
	}

	return ((current - previous) / previous) * 100;
}

function toKey(date: Date) {
	return (
		date.getFullYear() +
		"-" +
		String(date.getMonth() + 1).padStart(2, "0") +
		"-" +
		String(date.getDate()).padStart(2, "0")
	);
}

export function fillMissingDays(
	activeDays: {
		date: Date;
		income: number;
		expenses: number;
	}[],
	startDate: Date,
	endDate: Date,
) {
	if (activeDays.length === 0) {
		return [];
	}

	const map = new Map(activeDays.map((d) => [toKey(d.date), d]));

	const allDays = eachDayOfInterval({ start: startDate, end: endDate });

	return allDays.map((day) => {
		const key = toKey(day);
		return (
			map.get(key) ?? {
				date: day,
				income: 0,
				expenses: 0,
			}
		);
	});
}

type Period = {
	from: string | Date | undefined;
	to: string | Date | undefined;
};

export function formatDateRange(period?: Period) {
	const defaultTo = new Date();
	const defaultFrom = subDays(defaultTo, 30);

	if (!period?.from) {
		return `${format(defaultFrom, "LLL dd")} - ${format(defaultTo, "LLL dd, y")}`;
	}

	if (period?.to) {
		return `${format(period.from, "LLL dd")} - ${format(period.to, "LLL dd, y")}`;
	}

	return format(period.from, "LLL dd, y");
}

export function formatPercentage(
	value: number,
	options: { addPrefix?: boolean } = { addPrefix: false },
) {
	const result = new Intl.NumberFormat("en-US", { style: "percent" }).format(
		value / 100,
	);

	if (options.addPrefix && value > 0) {
		return `+${result}`;
	}

	return result;
}

export function daysUntilEndOfMonth() {
	const now = new Date();
	const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

	const diff = end.getTime() - now.getTime();

	return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
