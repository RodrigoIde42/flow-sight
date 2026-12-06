import type z from "zod/v4";
import type {
	accounts as accountsTable,
	goals as goalsTable,
	recurringTransactions as recurringTable,
	transactionsSchema,
} from "@/db/schema";

export type ForecastFeatures = {
	currentBalance: number;
	avgMonthlyIncome: number;
	avgMonthlyExpense: number;
	expenseTrendSlope: number;
	incomeTrendSlope: number;
	expenseVolatility: number;
	incomeVolatility: number;
};

export type ForecastResult = {
	projectedBalance: number;
	monthsAhead: number;
	runwayMonths: number;
	riskScore: number;
};

export type Transaction = z.infer<typeof transactionsSchema>;

export type RecurringExpense = {
	category?: string;
	amount: number;
	intervalDays: number;
	nextOccurrence: Date;
	confidence: number;
};

// Types mapped from schema for convenience in the lib
export type Account = typeof accountsTable.$inferSelect;
export type Goal = typeof goalsTable.$inferSelect;
export type RecurringTransaction = typeof recurringTable.$inferSelect;
