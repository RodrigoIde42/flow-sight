import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import {
	differenceInCalendarDays,
	endOfDay,
	endOfMonth,
	startOfDay,
	startOfMonth,
	subMonths,
} from "date-fns";
import { and, desc, eq, lte } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod/v4";
import { db } from "@/db/drizzle";
import {
	accounts,
	categories,
	recurringTransactions,
	transactions,
} from "@/db/schema";
import { clerkMiddleware } from "@/lib/clerk-middleware";
import detectRecurringExpenses from "@/lib/forecast/recurringExpense";
import { mapManualToRecurring } from "@/lib/forecast/recurringMapper";
import {
	averageCompleteMonths,
	balanceAt,
	buildBalanceTrend,
	forecastMonthEnd,
	groupTopCategories,
	totalsBetween,
	trendStart,
} from "@/lib/overview/calculations";
import {
	calculatePercentChange,
	convertAmountFromMiliunits,
} from "@/lib/utils";

const UPCOMING_WINDOW_DAYS = 30;

/** Everything the overview needs about one user, amounts in miliunits. */
async function loadUserData(userId: string, today: Date) {
	const [accountRows, rows] = await Promise.all([
		db
			.select({ initialBalance: accounts.initialBalance })
			.from(accounts)
			.where(eq(accounts.userId, userId)),
		db
			.select({
				id: transactions.id,
				date: transactions.date,
				amount: transactions.amount,
				payee: transactions.payee,
				notes: transactions.notes,
				accountId: transactions.accountId,
				categoryId: transactions.categoryId,
				goalId: transactions.goalId,
				recurringTransactionId: transactions.recurringTransactionId,
				categories,
			})
			.from(transactions)
			.innerJoin(accounts, eq(transactions.accountId, accounts.id))
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(
				and(
					eq(accounts.userId, userId),
					lte(transactions.date, endOfDay(today)),
				),
			)
			.orderBy(desc(transactions.date)),
	]);

	const initialBalance = accountRows.reduce(
		(total, account) => total + account.initialBalance,
		0,
	);

	return { initialBalance, rows };
}

function monthEndProjection(
	rows: { date: Date; amount: number }[],
	initialBalance: number,
	today: Date,
) {
	const currentBalance = balanceAt(rows, initialBalance, today);
	const monthToDate = totalsBetween(rows, startOfMonth(today), today);
	const forecast = forecastMonthEnd({
		currentBalance,
		averages: averageCompleteMonths(rows, today),
		monthToDate,
	});
	return { currentBalance, monthToDate, ...forecast };
}

const app = new Hono()
	.get("/", clerkMiddleware(), async (c) => {
		const auth = getAuth(c);
		if (!auth?.userId) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		const today = new Date();
		const { initialBalance, rows } = await loadUserData(auth.userId, today);

		const { currentBalance, monthToDate, projectedBalance } =
			monthEndProjection(rows, initialBalance, today);

		// Compare with the same point last month, so a half-finished month
		// is not measured against a whole one.
		const sameDayLastMonth = subMonths(today, 1);
		const lastMonthToDate = totalsBetween(
			rows,
			startOfMonth(sameDayLastMonth),
			sameDayLastMonth,
		);
		const balanceLastMonth = balanceAt(rows, initialBalance, sameDayLastMonth);

		// Spending by category, this month.
		const byCategory = new Map<string, number>();
		for (const row of rows) {
			if (row.amount >= 0 || row.date < startOfMonth(today)) continue;
			const name = row.categories?.name ?? "Uncategorized";
			byCategory.set(name, (byCategory.get(name) ?? 0) - row.amount);
		}
		const spendingByCategory = groupTopCategories(
			[...byCategory].map(([name, value]) => ({ name, value })),
		);

		// Upcoming bills: manual recurring expenses first, then detected ones.
		const manual = await db
			.select({
				recurring: recurringTransactions,
				categoryName: categories.name,
			})
			.from(recurringTransactions)
			.leftJoin(categories, eq(recurringTransactions.categoryId, categories.id))
			.where(eq(recurringTransactions.userId, auth.userId));

		const bills = [
			...manual
				.filter(({ recurring }) => recurring.amount < 0)
				.map(({ recurring, categoryName }) => {
					const { amount, nextOccurrence } = mapManualToRecurring(recurring);
					return {
						name: recurring.payee,
						category: categoryName,
						amount,
						dueDate: nextOccurrence,
					};
				}),
			...detectRecurringExpenses(rows).map((detected) => ({
				name: detected.category ?? "Recurring expense",
				category: detected.category ?? null,
				amount: detected.amount,
				dueDate: detected.nextOccurrence,
			})),
		];

		const seen = new Set<string>();
		const upcomingBills = bills
			.filter((bill) => {
				const days = differenceInCalendarDays(bill.dueDate, today);
				const key = bill.name.toLowerCase();
				if (days < 0 || days > UPCOMING_WINDOW_DAYS || seen.has(key)) {
					return false;
				}
				seen.add(key);
				return true;
			})
			.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
			.slice(0, 3)
			.map((bill) => ({
				...bill,
				daysUntilDue: differenceInCalendarDays(bill.dueDate, today),
			}));

		const toUnits = convertAmountFromMiliunits;

		return c.json({
			data: {
				month: startOfMonth(today).toISOString(),
				monthEnd: endOfMonth(today).toISOString(),
				balance: {
					current: toUnits(currentBalance),
					change: calculatePercentChange(currentBalance, balanceLastMonth),
				},
				forecast: {
					monthEnd: toUnits(projectedBalance),
					onTrack: projectedBalance >= 0,
				},
				lastTransactionDate: rows[0]?.date.toISOString() ?? null,
				spending: {
					thisMonth: toUnits(monthToDate.expenses),
					change: calculatePercentChange(
						monthToDate.expenses,
						lastMonthToDate.expenses,
					),
				},
				recentTransactions: rows.slice(0, 3).map((row) => ({
					id: row.id,
					payee: row.payee,
					date: row.date.toISOString(),
					category: row.categories?.name ?? null,
					amount: toUnits(row.amount),
				})),
				spendingByCategory: spendingByCategory.map((category) => ({
					name: category.name,
					value: toUnits(category.value),
				})),
				upcomingBills: upcomingBills.map((bill) => ({
					name: bill.name,
					category: bill.category,
					// Detected and mapped recurring amounts are already in units.
					amount: bill.amount,
					dueDate: bill.dueDate.toISOString(),
					daysUntilDue: bill.daysUntilDue,
				})),
			},
		});
	})
	.get(
		"/trend",
		clerkMiddleware(),
		zValidator(
			"query",
			z.object({ range: z.enum(["1M", "3M", "6M", "1Y"]).default("1M") }),
		),
		async (c) => {
			const auth = getAuth(c);
			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const { range } = c.req.valid("query");
			const today = new Date();
			const { initialBalance, rows } = await loadUserData(auth.userId, today);
			const { projectedBalance } = monthEndProjection(
				rows,
				initialBalance,
				today,
			);

			const points = buildBalanceTrend(
				rows,
				initialBalance,
				startOfDay(trendStart(range, today)),
				today,
				projectedBalance,
			);

			return c.json({
				data: points.map((point) => ({
					date: point.date,
					balance:
						point.balance === null
							? null
							: convertAmountFromMiliunits(point.balance),
					forecast:
						point.forecast === null
							? null
							: convertAmountFromMiliunits(point.forecast),
				})),
			});
		},
	);

export default app;
