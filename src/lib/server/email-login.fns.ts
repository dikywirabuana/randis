/**
 * Login email + password global.
 * File ini diimpor klien (createServerFn). JANGAN import @/lib/db / auth/server
 * secara statis — itu menarik `pg` ke browser (Buffer is not defined).
 */
import { createServerFn } from "@tanstack/react-start";
import { isAdminEmail } from "@/lib/access";
import { authMiddleware } from "@/lib/auth/middleware";

const GLOBAL_APP_PASSWORD = "dishub2026";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function nid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export type RegisteredEmailRow = {
  email: string;
  name: string | null;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
};

async function getSql() {
  const { getSql } = await import("@/lib/db");
  return getSql();
}

export async function isEmailRegisteredForLogin(email: string): Promise<boolean> {
  const e = normalizeEmail(email);
  if (!e) return false;
  if (isAdminEmail(e)) return true;
  try {
    const sql = await getSql();
    const rows = await sql<{ email: string }>`
      select email from registered_emails
      where lower(email) = ${e}
      limit 1
    `;
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function getRegisteredName(email: string): Promise<string | null> {
  const e = normalizeEmail(email);
  const sql = await getSql();
  const rows = await sql<{ name: string | null }>`
    select name from registered_emails where lower(email) = ${e} limit 1
  `;
  return rows[0]?.name ?? null;
}

async function ensureCredentialUser(email: string, name: string): Promise<void> {
  const { hashPassword } = await import("better-auth/crypto");
  const sql = await getSql();
  const e = normalizeEmail(email);
  const hashed = await hashPassword(GLOBAL_APP_PASSWORD);
  const now = new Date().toISOString();

  const existing = await sql<{ id: string; name: string }>`
    select id, name from "user" where lower(email) = ${e} limit 1
  `;

  let userId: string;
  if (existing[0]) {
    userId = existing[0].id;
    if (name && name !== existing[0].name) {
      await sql`
        update "user" set name = ${name}, "updatedAt" = ${now}
        where id = ${userId}
      `;
    }
  } else {
    userId = nid("user");
    await sql`
      insert into "user" (id, name, email, "emailVerified", image, "createdAt", "updatedAt")
      values (${userId}, ${name}, ${e}, true, null, ${now}, ${now})
    `;
  }

  const accounts = await sql<{ id: string; password: string | null }>`
    select id, password from account
    where "userId" = ${userId} and "providerId" = 'credential'
    limit 1
  `;

  if (accounts[0]) {
    await sql`
      update account set password = ${hashed}, "updatedAt" = ${now}
      where id = ${accounts[0].id}
    `;
  } else {
    const accountId = nid("acc");
    await sql`
      insert into account (
        id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt"
      ) values (
        ${accountId}, ${userId}, 'credential', ${userId}, ${hashed}, ${now}, ${now}
      )
    `;
  }
}

export const prepareEmailPasswordLogin = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { authConfigured } = await import("@/lib/auth/server");
    if (!authConfigured) {
      throw new Error("Auth belum dikonfigurasi di lingkungan ini");
    }
    const email = normalizeEmail(data.email);
    if (!isValidEmail(email)) {
      throw new Error("Format email tidak valid");
    }
    if (data.password !== GLOBAL_APP_PASSWORD) {
      throw new Error("Password salah");
    }
    const allowed = await isEmailRegisteredForLogin(email);
    if (!allowed) {
      throw new Error(
        "Email belum didaftarkan oleh admin. Hubungi admin agar email Anda ditambahkan.",
      );
    }

    const regName = await getRegisteredName(email);
    const name = regName?.trim() || email.split("@")[0] || "Pengguna Dishub";
    await ensureCredentialUser(email, name);
    return { ok: true as const, email, name };
  });

async function assertAdmin(userId: string) {
  const sql = await getSql();
  const me = await sql<{ email: string }>`
    select email from "user" where id = ${userId} limit 1
  `;
  const appMe = await sql<{ email: string }>`
    select email from app_users where user_id = ${userId} limit 1
  `;
  const actorEmail = (me[0]?.email ?? appMe[0]?.email ?? "").trim().toLowerCase();
  if (isAdminEmail(actorEmail)) return actorEmail || null;
  try {
    const appointed = await sql<{ email: string }>`
      select email from app_admins where lower(email) = ${actorEmail} limit 1
    `;
    if (appointed[0]) return actorEmail;
  } catch {
    /* tabel app_admins mungkin belum ada */
  }
  throw new Error("Forbidden: admin only");
}

export const listRegisteredEmails = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<RegisteredEmailRow[]> => {
    await assertAdmin(context.userId);
    const sql = await getSql();
    const rows = await sql<{
      email: string;
      name: string | null;
      note: string | null;
      created_by: string | null;
      created_at: string;
    }>`
      select email, name, note, created_by, created_at
      from registered_emails
      order by created_at desc
      limit 500
    `;
    return rows.map((r) => ({
      email: r.email,
      name: r.name,
      note: r.note,
      createdBy: r.created_by,
      createdAt: String(r.created_at),
    }));
  });

export const registerEmailByAdmin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { email: string; name?: string; note?: string }) => data)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const email = normalizeEmail(data.email);
    if (!isValidEmail(email)) {
      throw new Error("Format email tidak valid");
    }
    const name = (data.name ?? "").trim() || null;
    const note = (data.note ?? "").trim() || null;
    const now = new Date().toISOString();
    const sql = await getSql();

    await sql`
      insert into registered_emails (email, name, note, created_by, created_at)
      values (${email}, ${name}, ${note}, ${context.userId}, ${now})
      on conflict (email) do update set
        name = coalesce(excluded.name, registered_emails.name),
        note = coalesce(excluded.note, registered_emails.note)
    `;

    await sql`
      update app_users set
        status = 'approved',
        decided_at = coalesce(decided_at, ${now}),
        decided_by = coalesce(decided_by, ${context.userId})
      where lower(email) = ${email}
        and status <> 'approved'
    `;

    return { ok: true as const, email };
  });

export const removeRegisteredEmail = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { email: string }) => data)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const email = normalizeEmail(data.email);
    if (isAdminEmail(email)) {
      throw new Error("Email admin tidak bisa dihapus dari daftar");
    }
    const sql = await getSql();
    await sql`delete from registered_emails where lower(email) = ${email}`;
    return { ok: true as const };
  });
