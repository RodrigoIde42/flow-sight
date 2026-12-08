import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod/v4";
import { db } from "@/db/drizzle";
import { goals, insertGoalsSchema } from "@/db/schema";
import { clerkMiddleware } from "@/lib/clerk-middleware";

const app = new Hono()
	.get("/", clerkMiddleware(), async (c) => {
		const auth = getAuth(c);

		if (!auth?.userId) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		const data = await db
			.select()
			.from(goals)
			.where(eq(goals.userId, auth.userId));

		return c.json({ data });
	})
	.post(
		"/",
		clerkMiddleware(),
		zValidator(
			"json",
			insertGoalsSchema.pick({
				name: true,
				targetAmount: true,
				deadline: true,
			}),
		),
		async (c) => {
			const auth = getAuth(c);
			const values = c.req.valid("json");

			if (!auth?.userId) {
				return c.json({ error: "Unauthorized" }, 401);
			}

			const [data] = await db
				.insert(goals)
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
				.delete(goals)
				.where(and(eq(goals.userId, auth.userId), eq(goals.id, id)))
				.returning({
					id: goals.id,
				});

			if (!data) {
				return c.json({ error: "Not found" }, 404);
			}

			return c.json({ data });
		},
	);

export default app;
