import { relations } from "drizzle-orm";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const accounts = pgTable("accounts", {
	id: uuid().primaryKey().defaultRandom(),
	plaidId: text("plaid_id"),
	name: text("name").notNull(),
	userId: text("user_id").notNull(),
	initialBalance: integer("initial_balance").default(0).notNull(),
});

export const accountsRelations = relations(accounts, ({ many }) => ({
	transactions: many(transactions),
	recurringTransactions: many(recurringTransactions),
}));

export const insertAccountsSchema = createInsertSchema(accounts);

export const categories = pgTable("categories", {
	id: uuid().primaryKey().defaultRandom(),
	plaidId: text("plaid_id"),
	name: text("name").notNull(),
	userId: text("user_id").notNull(),
});

export const categoriesSchema = createSelectSchema(categories);

export const categoriesRelations = relations(categories, ({ many }) => ({
	transactions: many(transactions),
	recurringTransactions: many(recurringTransactions),
}));

export const insertCategoriesSchema = createInsertSchema(categories);

export const goals = pgTable("goals", {
	id: uuid().primaryKey().defaultRandom(),
	name: text("name").notNull(),
	targetAmount: integer("target_amount").notNull(),
	userId: text("user_id").notNull(),
	deadline: timestamp("deadline", { mode: "date" }),
});

export const goalsRelations = relations(goals, ({ many }) => ({
	transactions: many(transactions),
}));

export const insertGoalsSchema = createInsertSchema(goals);

export const recurringTransactions = pgTable("recurring_transactions", {
	id: uuid().primaryKey().defaultRandom(),
	amount: integer("amount").notNull(),
	payee: text("payee").notNull(),
	frequency: text("frequency").notNull(), // 'daily' | 'weekly' | 'monthly' | 'yearly'
	startDate: timestamp("start_date", { mode: "date" }).notNull(),
	userId: text("user_id").notNull(),
	accountId: uuid("account_id")
		.references(() => accounts.id, {
			onDelete: "cascade",
		})
		.notNull(),
	categoryId: uuid("category_id").references(() => categories.id, {
		onDelete: "set null",
	}),
});

export const recurringTransactionsRelations = relations(
	recurringTransactions,
	({ one, many }) => ({
		account: one(accounts, {
			fields: [recurringTransactions.accountId],
			references: [accounts.id],
		}),
		category: one(categories, {
			fields: [recurringTransactions.categoryId],
			references: [categories.id],
		}),
		transactions: many(transactions),
	}),
);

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
	goalId: uuid("goal_id").references(() => goals.id, {
		onDelete: "set null",
	}),
	recurringTransactionId: uuid("recurring_transaction_id").references(
		() => recurringTransactions.id,
		{
			onDelete: "set null",
		},
	),
});

export const transactionsSchema = createSelectSchema(transactions, {
	date: z.coerce.date(),
}).extend({
	categories: categoriesSchema.nullable(),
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
	goal: one(goals, {
		fields: [transactions.goalId],
		references: [goals.id],
	}),
	recurringTransaction: one(recurringTransactions, {
		fields: [transactions.recurringTransactionId],
		references: [recurringTransactions.id],
	}),
}));

export const insertTransactionsSchema = createInsertSchema(transactions, {
	date: z.coerce.date(),
});
