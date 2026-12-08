import {
	addDays,
	differenceInCalendarDays,
	endOfDay,
	endOfMonth,
	isAfter,
	isBefore,
	startOfDay,
	startOfMonth,
	subMonths,
} from "date-fns";

/** A transaction reduced to what the overview math needs. Amounts in any unit. */
export type AmountOnDate = { date: Date; amount: number };

export type MonthAverages = { income: number; expenses: number };

/**
 * Average monthly income and expenses over the last `months` complete
 * calendar months before `today` (the current, partial month is excluded
 * so it does not drag the averages down). Months with no transactions
 * before the first recorded one are not counted.
 */
export function averageCompleteMonths(
	transactions: AmountOnDate[],
	today: Date,
	months = 6,
): MonthAverages {
	const windowEnd = startOfMonth(today);
	const windowStart = subMonths(windowEnd, months);

	const inWindow = transactions.filter(
		(t) => !isBefore(t.date, windowStart) && isBefore(t.date, windowEnd),
	);
	if (inWindow.length === 0) return { income: 0, expenses: 0 };

	const firstMonth = startOfMonth(
		inWindow.reduce((min, t) => (isBefore(t.date, min) ? t.date : min), today),
	);
	const monthCount = Math.max(
		1,
		(windowEnd.getFullYear() - firstMonth.getFullYear()) * 12 +
			windowEnd.getMonth() -
			firstMonth.getMonth(),
	);

	let income = 0;
	let expenses = 0;
	for (const t of inWindow) {
		if (t.amount >= 0) income += t.amount;
		else expenses += -t.amount;
	}

	return { income: income / monthCount, expenses: expenses / monthCount };
}

export type MonthEndForecastInput = {
	currentBalance: number;
	averages: MonthAverages;
	monthToDate: MonthAverages;
};

/**
 * Balance expected at the end of the current month: today's balance plus
 * whatever income and spending a typical month still has to bring.
 * If this month has already matched the average, nothing more is expected.
 */
export function forecastMonthEnd({
	currentBalance,
	averages,
	monthToDate,
}: MonthEndForecastInput) {
	const remainingIncome = Math.max(0, averages.income - monthToDate.income);
	const remainingExpenses = Math.max(
		0,
		averages.expenses - monthToDate.expenses,
	);

	return {
		projectedBalance: currentBalance + remainingIncome - remainingExpenses,
		remainingIncome,
		remainingExpenses,
	};
}

/** Income and expenses between `from` and `to`, inclusive. */
export function totalsBetween(
	transactions: AmountOnDate[],
	from: Date,
	to: Date,
): MonthAverages {
	let income = 0;
	let expenses = 0;
	for (const t of transactions) {
		if (isBefore(t.date, from) || isAfter(t.date, to)) continue;
		if (t.amount >= 0) income += t.amount;
		else expenses += -t.amount;
	}
	return { income, expenses };
}

/** Balance at the end of `date`: the starting balance plus every transaction up to it. */
export function balanceAt(
	transactions: AmountOnDate[],
	initialBalance: number,
	date: Date,
) {
	const end = endOfDay(date);
	return transactions.reduce(
		(balance, t) => (isAfter(t.date, end) ? balance : balance + t.amount),
		initialBalance,
	);
}

export type TrendPoint = {
	date: string; // yyyy-MM-dd
	balance: number | null;
	forecast: number | null;
};

export type TrendRange = "1M" | "3M" | "6M" | "1Y";

export function trendStart(range: TrendRange, today: Date) {
	switch (range) {
		case "1M":
			return startOfMonth(today);
		case "3M":
			return startOfMonth(subMonths(today, 2));
		case "6M":
			return startOfMonth(subMonths(today, 5));
		case "1Y":
			return startOfMonth(subMonths(today, 11));
	}
}

function toKey(date: Date) {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/**
 * Daily balance from `start` to `today`, then a straight forecast line from
 * today's balance to `projectedMonthEnd` on the last day of the month.
 * Today carries both values so the two lines join.
 */
export function buildBalanceTrend(
	transactions: AmountOnDate[],
	initialBalance: number,
	start: Date,
	today: Date,
	projectedMonthEnd: number,
): TrendPoint[] {
	const first = startOfDay(start);
	const last = startOfDay(today);
	const monthEnd = startOfDay(endOfMonth(today));

	const sorted = [...transactions].sort(
		(a, b) => a.date.getTime() - b.date.getTime(),
	);

	let balance = initialBalance;
	let index = 0;
	// Everything before the first day forms the opening balance.
	while (index < sorted.length && isBefore(sorted[index].date, first)) {
		balance += sorted[index].amount;
		index++;
	}

	const points: TrendPoint[] = [];
	for (let day = first; !isAfter(day, last); day = addDays(day, 1)) {
		const end = endOfDay(day);
		while (index < sorted.length && !isAfter(sorted[index].date, end)) {
			balance += sorted[index].amount;
			index++;
		}
		points.push({ date: toKey(day), balance, forecast: null });
	}

	const todayBalance = balance;
	const daysLeft = differenceInCalendarDays(monthEnd, last);
	if (points.length > 0 && daysLeft > 0) {
		points[points.length - 1].forecast = todayBalance;
	}
	for (let i = 1; i <= daysLeft; i++) {
		const value =
			todayBalance + ((projectedMonthEnd - todayBalance) * i) / daysLeft;
		points.push({
			date: toKey(addDays(last, i)),
			balance: null,
			forecast: value,
		});
	}

	return points;
}

/** Splits category totals into the top `limit - 1` plus an "Others" bucket. */
export function groupTopCategories(
	categories: { name: string; value: number }[],
	limit = 4,
) {
	const sorted = [...categories].sort((a, b) => b.value - a.value);
	if (sorted.length <= limit) return sorted;

	const top = sorted.slice(0, limit - 1);
	const others = sorted
		.slice(limit - 1)
		.reduce((total, category) => total + category.value, 0);
	return [...top, { name: "Others", value: others }];
}

/**
 * Whole-number percentages of `values` that always add up to 100
 * (largest-remainder rounding). Rounding each share on its own can give
 * 99% or 101%.
 */
export function wholePercentages(values: number[]): number[] {
	const total = values.reduce((sum, value) => sum + value, 0);
	if (total <= 0) return values.map(() => 0);

	const exact = values.map((value) => (value / total) * 100);
	const result = exact.map(Math.floor);
	let missing = 100 - result.reduce((sum, value) => sum + value, 0);

	const byRemainder = exact
		.map((value, index) => ({ index, remainder: value - Math.floor(value) }))
		.sort((a, b) => b.remainder - a.remainder);
	for (const { index } of byRemainder) {
		if (missing <= 0) break;
		result[index] += 1;
		missing -= 1;
	}
	return result;
}
