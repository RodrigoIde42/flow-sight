import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod/v4";
import { db } from "@/db/drizzle";
import { recurringTransactions } from "@/db/schema";
import { clerkMiddleware } from "@/lib/clerk-middleware";

const app = new Hono()
	.get("/", clerkMiddleware(), async (c) => {
		const auth = getAuth(c);

		if (!auth?.userId) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		const data = await db
			.select()
			.from(recurringTransactions)
			.where(eq(recurringTransactions.userId, auth.userId));

		return c.json({ data });
	})
	.post(
		"/",
		clerkMiddleware(),
		zValidator(
			"json",
			z.object({
				amount: z.number(),
				payee: z.string(),
				frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
				startDate: z.coerce.date(),
				accountId: z.string(),
				categoryId: z.string().optional(),
			}),
		),
		async (c) => {
			const auth = getAuth(c);
			const values = c.req.valid("json");

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const [data] = await db
				.insert(recurringTransactions)
				.values({
					userId: auth.userId,
					...values,
				})
				.returning();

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
				.delete(recurringTransactions)
				.where(
					and(
						eq(recurringTransactions.userId, auth.userId),
						eq(recurringTransactions.id, id),
					),
				)
				.returning({
					id: recurringTransactions.id,
				});

			if (!data) {
				return c.json({ error: "Not found" }, 404);
			}

			return c.json({ data });
		},
	);

export default app;
