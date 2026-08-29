import { createMiddleware } from "@tanstack/react-start";

/**
 * Auth middleware for server functions — verified user id (+ optional preview bearer).
 */
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { getBearerToken } = await import("./client");
    return next({ sendContext: { bearerToken: getBearerToken() ?? undefined } });
  })
  .server(async ({ next, context }) => {
    const { assertSameSiteRequest } = await import("./isolation.server");
    const { requireUserId } = await import("./verify.server");
    assertSameSiteRequest();
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    const userId = await requireUserId(bearerToken);
    // Keep bearer on context so handlers can re-resolve full session (email/name)
    // in the live-preview popup path.
    return next({ context: { userId, bearerToken } });
  });
