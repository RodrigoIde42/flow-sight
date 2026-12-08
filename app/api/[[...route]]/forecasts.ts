import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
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
import { deterministicForecast } from "@/lib/forecast/deterministic";
import { extractFeatures } from "@/lib/forecast/featureExtraction";
import { monteCarloForecast } from "@/lib/forecast/monteCarlo";
import detectRecurringExpenses from "@/lib/forecast/recurringExpense";
import { mapManualToRecurring } from "@/lib/forecast/recurringMapper";
import upcomingExpensesTotal from "@/lib/forecast/upcomingExpenses";
import { convertAmountFromMiliunits } from "@/lib/utils";

const app = new Hono().get(
	"/",
	clerkMiddleware(),
	zValidator(
		"query",
		z.object({
			accountId: z.string().optional(),
		}),
	),
	async (c) => {
		const auth = getAuth(c);
		const { accountId } = c.req.valid("query");

		if (!auth?.userId) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		// Fetch Account info for initialBalance
		let initialBalance = 0;
		if (accountId) {
			const [account] = await db
				.select({ initialBalance: accounts.initialBalance })
				.from(accounts)
				.where(
					and(eq(accounts.userId, auth.userId), eq(accounts.id, accountId)),
				);
			if (account) {
				initialBalance = account.initialBalance;
			}
		} else {
			const allAccounts = await db
				.select({ initialBalance: accounts.initialBalance })
				.from(accounts)
				.where(eq(accounts.userId, auth.userId));
			initialBalance = allAccounts.reduce(
				(sum, acc) => sum + acc.initialBalance,
				0,
			);
		}

		const data = await db
			.select({
				id: transactions.id,
				date: transactions.date,
				categoryId: transactions.categoryId,
				categories,
				payee: transactions.payee,
				amount: transactions.amount,
				notes: transactions.notes,
				accountId: transactions.accountId,
				goalId: transactions.goalId,
				recurringTransactionId: transactions.recurringTransactionId,
			})
			.from(transactions)
			.innerJoin(accounts, eq(transactions.accountId, accounts.id))
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(
				and(
					accountId ? eq(transactions.accountId, accountId) : undefined,
					eq(accounts.userId, auth.userId),
				),
			)
			.orderBy(desc(transactions.date));

		const manualRecurring = await db
			.select()
			.from(recurringTransactions)
			.where(
				and(
					accountId
						? eq(recurringTransactions.accountId, accountId)
						: undefined,
					eq(recurringTransactions.userId, auth.userId),
				),
			);

		const sumOfTransactions = data.reduce((acc, cur) => acc + cur.amount, 0);
		const currentBalanceMiliunits = initialBalance + sumOfTransactions;

		const features = extractFeatures(
			data,
			convertAmountFromMiliunits(currentBalanceMiliunits),
		);

		const deterministic = deterministicForecast(features, 6);
		const monteCarlo = monteCarloForecast(features, 6);

		const detectedRecurring = detectRecurringExpenses(data);
		const manualMapped = manualRecurring.map(mapManualToRecurring);

		const allRecurring = [...manualMapped, ...detectedRecurring];

		const today = new Date();
		const dayAfterTomorrow = new Date(today);
		dayAfterTomorrow.setDate(today.getDate() + 2);
		const endOfMonth = new Date(
			dayAfterTomorrow.getFullYear(),
			dayAfterTomorrow.getMonth() + 1,
			0,
		);

		const scheduledCosts = upcomingExpensesTotal(allRecurring, endOfMonth);
		const projectedBalance = deterministic.projectedBalance - scheduledCosts;

		return c.json({
			features,
			deterministic,
			monteCarlo,
			recurring: allRecurring,
			endOfMonth,
			scheduledCosts,
			projectedBalance,
		});
	},
);

export default app;
