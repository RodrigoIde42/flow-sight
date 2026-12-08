import { Hono } from "hono";
import { handle } from "hono/vercel";
import accounts from "./accounts";
import categories from "./categories";
import forecasts from "./forecasts";
import goals from "./goals";
import overview from "./overview";
import recurringTransactions from "./recurring-transactions";
import summary from "./summary";
import transactions from "./transactions";

const app = new Hono().basePath("/api");

const routes = app
	.route("/summary", summary)
	.route("/accounts", accounts)
	.route("/categories", categories)
	.route("/transactions", transactions)
	.route("/forecasts", forecasts)
	.route("/goals", goals)
	.route("/overview", overview)
	.route("/recurring-transactions", recurringTransactions);

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);

export type AppType = typeof routes;
