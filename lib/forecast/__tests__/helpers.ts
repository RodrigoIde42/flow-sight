import type { Transaction } from "../types";

/** Minimal transaction fixture; amount is in miliunits (1000 = 1.00). */
export function tx(date: string, amount: number): Transaction {
	return {
		id: crypto.randomUUID(),
		amount,
		payee: "test",
		notes: null,
		date: new Date(`${date}T12:00:00`),
		accountId: "acc",
		categoryId: null,
		goalId: null,
		recurringTransactionId: null,
		categories: null,
	} as Transaction;
}

/** Small seeded PRNG (mulberry32) so Monte Carlo tests are reproducible. */
export function seededRng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
