import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

// biome-ignore lint/style/noNonNullAssertion: I'm sure it's not null or undefined, believe me
const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);
