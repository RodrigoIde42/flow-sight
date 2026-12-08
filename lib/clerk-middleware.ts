import { clerkMiddleware as honoClerkMiddleware } from "@hono/clerk-auth";

/**
 * `@hono/clerk-auth` reads `CLERK_PUBLISHABLE_KEY` by default, but Next.js
 * exposes the key as `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`. Pass both keys
 * explicitly so the API routes use the same env vars as the rest of the app.
 */
export const clerkMiddleware = () =>
	honoClerkMiddleware({
		secretKey: process.env.CLERK_SECRET_KEY,
		publishableKey:
			process.env.CLERK_PUBLISHABLE_KEY ??
			process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
	});
