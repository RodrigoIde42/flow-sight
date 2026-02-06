import { relations } from "drizzle-orm";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const accounts = pgTable("accounts", {
	id: uuid().primaryKey().defaultRandom(),
	plaidId: text("plaid_id"),
	name: text("name").notNull(),
	userId: text("user_id").notNull(),
});

export const accountsRelations = relations(accounts, ({ many }) => ({
	transactions: many(transactions),
}));

export const insertAccountsSchema = createInsertSchema(accounts);

export const categories = pgTable("categories", {
	id: uuid().primaryKey().defaultRandom(),
	plaidId: text("plaid_id"),
	name: text("name").notNull(),
	userId: text("user_id").notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
	transactions: many(transactions),
}));

export const insertCategoriesSchema = createInsertSchema(categories);

export const transactions = pgTable("transactions", {
	id: uuid().primaryKey().defaultRandom(),
	amount: integer("amount").notNull(),
	payee: text("payee").notNull(),
	notes: text("notes"),
	date: timestamp("date", { mode: "date" }).notNull(),
	accountId: uuid("account_id")
		.references(() => accounts.id, {
			onDelete: "cascade",
		})
		.notNull(),
	categoryId: uuid("category_id").references(() => categories.id, {
		onDelete: "set null",
	}),
});

export const transactionsRelations = relations(transactions, ({ one }) => ({
	account: one(accounts, {
		fields: [transactions.accountId],
		references: [accounts.id],
	}),
	category: one(categories, {
		fields: [transactions.categoryId],
		references: [categories.id],
	}),
}));

export const insertTransactionsSchema = createInsertSchema(transactions, {
	date: z.coerce.date(),
});
