import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { endOfDay } from "date-fns";
import { and, eq, inArray, lte, type SQL, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod/v4";
import { db } from "@/db/drizzle";
import { accounts, insertAccountsSchema, transactions } from "@/db/schema";
import { clerkMiddleware } from "@/lib/clerk-middleware";

/** Sum of an account's transactions up to today (future-dated ones excluded), in miliunits. */
async function transactionsTotal(accountId: string) {
	const [row] = await db
		.select({
			total: sql`COALESCE(SUM(${transactions.amount}), 0)`.mapWith(Number),
		})
		.from(transactions)
		.where(
			and(
				eq(transactions.accountId, accountId),
				lte(transactions.date, endOfDay(new Date())),
			),
		);
	return row?.total ?? 0;
}

/**
 * Accounts with their balance as of today: the opening balance plus every
 * transaction so far. A join (not a correlated subquery) so Drizzle qualifies
 * every column; in a subquery it writes a bare "id", which Postgres resolves
 * to transactions.id.
 */
async function selectAccountsWithBalance(where: SQL | undefined) {
	const rows = await db
		.select({
			id: accounts.id,
			name: accounts.name,
			initialBalance: accounts.initialBalance,
			transactionsTotal: sql`COALESCE(SUM(${transactions.amount}), 0)`.mapWith(
				Number,
			),
		})
		.from(accounts)
		.leftJoin(
			transactions,
			and(
				eq(transactions.accountId, accounts.id),
				lte(transactions.date, endOfDay(new Date())),
			),
		)
		.where(where)
		.groupBy(accounts.id);

	return rows.map(({ transactionsTotal, ...account }) => ({
		...account,
		currentBalance: account.initialBalance + transactionsTotal,
	}));
}

// Clients send the balance the bank shows today; the opening balance is derived from it.
const accountInputSchema = insertAccountsSchema
	.pick({ name: true })
	.extend({ currentBalance: z.number().int().optional() });

const app = new Hono()
	.get("/", clerkMiddleware(), async (c) => {
		const auth = getAuth(c);

		if (!auth?.userId) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		const data = await selectAccountsWithBalance(
			eq(accounts.userId, auth.userId),
		);

		return c.json({ data });
	})
	.get(
		"/:id",
		zValidator(
			"param",
			z.object({
				id: z.string().optional(),
			}),
		),
		clerkMiddleware(),
		async (c) => {
			const auth = getAuth(c);
			const { id } = c.req.valid("param");

			if (!id) {
				return c.json({ error: "Missing id" }, 400);
			}

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const [data] = await selectAccountsWithBalance(
				and(eq(accounts.userId, auth.userId), eq(accounts.id, id)),
			);

			if (!data) {
				return c.json({ error: "Not found" }, 404);
			}

			return c.json({ data });
		},
	)
	.post(
		"/",
		clerkMiddleware(),
		zValidator("json", accountInputSchema),
		async (c) => {
			const auth = getAuth(c);
			const { name, currentBalance } = c.req.valid("json");

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			// A new account has no transactions yet, so today's balance is the opening one.
			const [data] = await db
				.insert(accounts)
				.values({
					userId: auth.userId,
					name,
					initialBalance: currentBalance ?? 0,
				})
				.returning();

			return c.json({ data });
		},
	)
	.post(
		"/bulk-delete",
		clerkMiddleware(),
		zValidator("json", z.object({ ids: z.array(z.string()) })),
		async (c) => {
			const auth = getAuth(c);
			const values = c.req.valid("json");

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const data = await db
				.delete(accounts)
				.where(
					and(
						eq(accounts.userId, auth.userId),
						inArray(accounts.id, values.ids),
					),
				)
				.returning({
					id: accounts.id,
				});

			return c.json({ data });
		},
	)
	.patch(
		"/:id",
		clerkMiddleware(),
		zValidator(
			"param",
			z.object({
				id: z.string().optional(),
			}),
		),
		zValidator("json", accountInputSchema),
		async (c) => {
			const auth = getAuth(c);
			const { id } = c.req.valid("param");
			const { name, currentBalance } = c.req.valid("json");

			if (!id) {
				return c.json({ error: "Missing id" }, 400);
			}

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const values: { name: string; initialBalance?: number } = { name };
			if (currentBalance !== undefined) {
				values.initialBalance = currentBalance - (await transactionsTotal(id));
			}

			const [data] = await db
				.update(accounts)
				.set(values)
				.where(and(eq(accounts.userId, auth.userId), eq(accounts.id, id)))
				.returning();

			if (!data) {
				return c.json({ error: "Not found" }, 404);
			}

			return c.json({ data });
		},
	)
	.delete(
		"/:id",
		clerkMiddleware(),
		zValidator(
			"param",
			z.object({
				id: z.string().optional(),
			}),
		),
		async (c) => {
			const auth = getAuth(c);
			const { id } = c.req.valid("param");

			if (!id) {
				return c.json({ error: "Missing id" }, 400);
			}

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const [data] = await db
				.delete(accounts)
				.where(and(eq(accounts.userId, auth.userId), eq(accounts.id, id)))
				.returning({
					id: accounts.id,
				});

			if (!data) {
				return c.json({ error: "Not found" }, 404);
			}

			return c.json({ data });
		},
	);

export default app;
