/**
 * Local email/password sign-in (this app's Better Auth DB — not the broker).
 *
 * Enabled for Dishub: global password + email must be pre-registered by admin.
 * Password check is enforced server-side only (`GLOBAL_APP_PASSWORD` in
 * `src/lib/server/email-login.fns.ts`). Do NOT put the real password here.
 *
 * Do NOT edit `server.ts` for this — that file is frozen pre-wired config.
 */
export const emailAndPasswordEnabled = true;
