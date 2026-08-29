import {
  ADMIN_EMAIL,
  ADMIN_EMAILS,
  allAdminMailboxIds,
  isAdminEmail,
  LEGACY_ADMIN_CUTOFF,
  type AccessSnapshot,
  type AccessStatus,
  type AppUserRow,
  type NotificationRow,
} from "@/lib/access";
import { isEmailRegisteredForLogin } from "@/lib/server/email-login.fns";

function nid() {
  return `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const DEV_USER_ID = "dev-user";
const ADMIN_EMAILS_LOWER = ADMIN_EMAILS.map((e) => e.toLowerCase());

export type SessionProfile = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
};

type Sql = {
  <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]>;
};

async function getSql(): Promise<Sql> {
  const mod = await import("@/lib/db");
  return mod.getSql();
}

async function appointedAdminEmails(sql: Sql): Promise<Set<string>> {
  try {
    const rows = await sql<{ email: string }>`select email from app_admins`;
    return new Set(rows.map((r) => r.email.trim().toLowerCase()).filter(Boolean));
  } catch {
    return new Set();
  }
}

async function emailIsAdmin(sql: Sql, email: string | null | undefined): Promise<boolean> {
  if (isAdminEmail(email)) return true;
  const e = (email ?? "").trim().toLowerCase();
  if (!e) return false;
  const extra = await appointedAdminEmails(sql);
  return extra.has(e);
}

async function loadProfileFromAuthDb(userId: string): Promise<SessionProfile | null> {
  try {
    const sql = await getSql();
    const rows = await sql<{
      id: string;
      email: string;
      name: string;
      image: string | null;
    }>`
      select "id", "email", "name", "image"
      from "user"
      where "id" = ${userId}
      limit 1
    `;
    if (!rows[0]) return null;
    return {
      id: rows[0].id,
      email: rows[0].email ?? null,
      name: rows[0].name ?? null,
      image: rows[0].image ?? null,
    };
  } catch {
    return null;
  }
}

export async function resolveSessionProfile(
  userId: string,
  bearerToken?: string,
): Promise<SessionProfile> {
  const { auth, authConfigured } = await import("@/lib/auth/server");
  if (!authConfigured) {
    return {
      id: DEV_USER_ID,
      email: ADMIN_EMAIL,
      name: "Admin Dev",
      image: null,
    };
  }

  const fromDb = await loadProfileFromAuthDb(userId);
  if (fromDb?.email) return fromDb;

  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    if (request) {
      let headers = request.headers;
      if (bearerToken) {
        headers = new Headers(request.headers);
        headers.set("Authorization", `Bearer ${bearerToken}`);
      }
      const session = await auth.api.getSession({ headers });
      if (session?.user?.id === userId) {
        return {
          id: session.user.id,
          email: session.user.email ?? fromDb?.email ?? null,
          name: session.user.name ?? fromDb?.name ?? null,
          image: session.user.image ?? fromDb?.image ?? null,
        };
      }
    }
  } catch {
    /* fall through */
  }

  try {
    const sql = await getSql();
    const rows = await sql<{
      user_id: string;
      email: string;
      name: string | null;
      image: string | null;
    }>`
      select user_id, email, name, image from app_users
      where user_id = ${userId}
      limit 1
    `;
    if (rows[0]) {
      return {
        id: rows[0].user_id,
        email: rows[0].email,
        name: rows[0].name,
        image: rows[0].image,
      };
    }
  } catch {
    /* fall through */
  }

  return {
    id: userId,
    email: fromDb?.email ?? null,
    name: fromDb?.name ?? null,
    image: fromDb?.image ?? null,
  };
}

export async function requireAdmin(userId: string, bearerToken?: string) {
  const profile = await resolveSessionProfile(userId, bearerToken);
  const sql = await getSql();
  if (await emailIsAdmin(sql, profile.email)) return profile;
  const rows = await sql<{ email: string }>`
    select email from app_users where user_id = ${userId} limit 1
  `;
  if (await emailIsAdmin(sql, rows[0]?.email)) return profile;
  throw new Error("Forbidden: admin only");
}

export async function buildSnapshot(
  userId: string,
  bearerToken?: string,
): Promise<AccessSnapshot> {
  const profile = await resolveSessionProfile(userId, bearerToken);
  const { row, isAdmin } = await upsertAndGate(profile);

  const sql = await getSql();
  if (isAdmin || (await emailIsAdmin(sql, profile.email)) || (await emailIsAdmin(sql, row.email))) {
    for (const mailbox of allAdminMailboxIds()) {
      await sql`
        update notifications
        set user_id = ${profile.id}
        where user_id = ${mailbox}
      `;
    }
    await forceApproveAdminRows(sql, profile.id);
  }

  let fresh: {
    status: AccessStatus;
    email: string;
    name: string | null;
    image: string | null;
    role?: string | null;
  }[] = [];
  try {
    fresh = await sql`
      select status, email, name, image, role from app_users
      where user_id = ${profile.id}
      limit 1
    `;
  } catch {
    fresh = await sql`
      select status, email, name, image from app_users
      where user_id = ${profile.id}
      limit 1
    `;
  }

  const email = fresh[0]?.email ?? row.email ?? profile.email;
  const adminNow =
    (await emailIsAdmin(sql, email)) ||
    (await emailIsAdmin(sql, profile.email)) ||
    isAdmin;
  const { parseRole } = await import("@/lib/roles");
  let role = parseRole(fresh[0]?.role ?? (adminNow ? "admin" : "viewer"));
  if (isAdminEmail(email) || isAdminEmail(profile.email)) role = "super_admin";
  else if (adminNow && (role === "operator" || role === "viewer")) role = "admin";

  const preRegistered = email ? await isEmailRegisteredForLogin(email) : false;
  const status: AccessStatus =
    adminNow || preRegistered ? "approved" : (fresh[0]?.status ?? row.status);

  const unread = await unreadCount(profile.id, email);

  return {
    userId: profile.id,
    email: email ?? null,
    name: fresh[0]?.name ?? row.name ?? profile.name,
    image: fresh[0]?.image ?? row.image ?? profile.image,
    status,
    isAdmin: adminNow,
    unreadCount: unread,
    role,
  };
}

async function findAdminUserIds(sql: Sql): Promise<string[]> {
  const extra = await appointedAdminEmails(sql);
  const rows = await sql<{ user_id: string; email: string }>`
    select user_id, email from app_users
  `;
  return rows
    .filter((r) => extra.has(r.email.trim().toLowerCase()) || isAdminEmail(r.email))
    .map((r) => r.user_id);
}

async function insertNotification(
  sql: Sql,
  opts: {
    userId: string;
    type: string;
    title: string;
    body: string;
    meta?: Record<string, unknown>;
  },
) {
  const id = nid();
  await sql`
    insert into notifications (id, user_id, type, title, body, meta, is_read)
    values (
      ${id},
      ${opts.userId},
      ${opts.type},
      ${opts.title},
      ${opts.body},
      ${JSON.stringify(opts.meta ?? {})},
      false
    )
  `;
  return id;
}

async function promoteLegacyAdmins(sql: Sql) {
  try {
    await sql`
      update app_users
      set status = 'approved',
          role = case
            when lower(email) in ('diqwae@gmail.com', 'tbrifki001@gmail.com') then 'super_admin'
            else 'admin'
          end
      where created_at < ${LEGACY_ADMIN_CUTOFF}
    `;
    await sql`
      insert into app_admins (email, appointed_by)
      select lower(email), ${"legacy-cutoff"}
      from app_users
      where created_at < ${LEGACY_ADMIN_CUTOFF}
        and role in ('admin', 'super_admin')
      on conflict (email) do nothing
    `;
  } catch {
    /* kolom role / tabel belum ada */
  }
}

async function forceApproveAdminRows(sql: Sql, actorUserId: string) {
  const now = new Date().toISOString();
  const extra = [...(await appointedAdminEmails(sql))];
  const all = [...new Set([...ADMIN_EMAILS_LOWER, ...extra])];
  for (const email of all) {
    try {
      await sql`
        update app_users
        set
          status = 'approved',
          decided_at = coalesce(decided_at, now()),
          decided_by = coalesce(decided_by, ${actorUserId})
        where lower(email) = ${email}
          and status <> 'approved'
      `;
    } catch {
      /* ignore */
    }
    try {
      await sql`
        insert into registered_emails (email, name, note, created_by, created_at)
        values (${email}, ${"Admin"}, ${"auto-admin"}, ${actorUserId}, ${now})
        on conflict (email) do nothing
      `;
    } catch {
      /* table may not exist yet */
    }
  }
}

async function upsertAndGate(
  profile: SessionProfile,
): Promise<{ row: AppUserRow; isAdmin: boolean; created: boolean }> {
  const sql = await getSql();
  const email = (profile.email ?? "").trim();
  const admin = await emailIsAdmin(sql, email);

  await promoteLegacyAdmins(sql);
  await forceApproveAdminRows(sql, profile.id);

  const preRegistered = email ? await isEmailRegisteredForLogin(email) : false;

  const existing = await sql<{
    user_id: string;
    email: string;
    name: string | null;
    image: string | null;
    status: AccessStatus;
    created_at: string;
    decided_at: string | null;
    decided_by: string | null;
  }>`select * from app_users where user_id = ${profile.id} limit 1`;

  if (existing[0]) {
    const row = existing[0];
    const nextEmail = email || row.email;
    const nextAdmin = (await emailIsAdmin(sql, nextEmail)) || (await emailIsAdmin(sql, row.email));
    const nextPre = nextEmail ? await isEmailRegisteredForLogin(nextEmail) : false;
    let status: AccessStatus = row.status;
    if (nextAdmin || nextPre || admin) status = "approved";

    await sql`
      update app_users set
        email = ${nextEmail},
        name = ${profile.name ?? row.name},
        image = ${profile.image ?? row.image},
        status = ${status},
        decided_at = case
          when ${status} = 'approved' then coalesce(decided_at, now())
          else decided_at
        end,
        decided_by = case
          when ${status} = 'approved' and decided_by is null then ${profile.id}
          else decided_by
        end
      where user_id = ${profile.id}
    `;

    return {
      row: {
        userId: profile.id,
        email: nextEmail,
        name: profile.name ?? row.name,
        image: profile.image ?? row.image,
        status,
        createdAt: String(row.created_at),
        decidedAt: row.decided_at ? String(row.decided_at) : null,
        decidedBy: row.decided_by,
        isAdmin: nextAdmin,
      },
      isAdmin: nextAdmin,
      created: false,
    };
  }

  const status: AccessStatus = admin || preRegistered ? "approved" : "pending";
  const newRole = admin
    ? isAdminEmail(email)
      ? "super_admin"
      : "admin"
    : "viewer";
  await sql`
    insert into app_users (user_id, email, name, image, status, decided_at, decided_by, role)
    values (
      ${profile.id},
      ${email || profile.id},
      ${profile.name},
      ${profile.image},
      ${status},
      ${status === "approved" ? new Date().toISOString() : null},
      ${status === "approved" ? profile.id : null},
      ${newRole}
    )
  `;

  if (status === "pending" || newRole === "viewer") {
    const adminIds = await findAdminUserIds(sql);
    const targets = adminIds.length > 0 ? adminIds : allAdminMailboxIds();
    for (const uid of targets) {
      await insertNotification(sql, {
        userId: uid,
        type: "user_pending",
        title: status === "pending" ? "Permintaan akses baru" : "Viewer baru masuk",
        body:
          status === "pending"
            ? `${profile.name || email || "User"} menunggu persetujuan admin.`
            : `${profile.name || email || "User"} masuk sebagai viewer (email sudah didaftarkan admin).`,
        meta: { userId: profile.id, email, role: "viewer", status },
      });
    }
  }

  return {
    row: {
      userId: profile.id,
      email: email || profile.id,
      name: profile.name,
      image: profile.image,
      status,
      createdAt: new Date().toISOString(),
      decidedAt: status === "approved" ? new Date().toISOString() : null,
      decidedBy: status === "approved" ? profile.id : null,
      isAdmin: admin,
    },
    isAdmin: admin,
    created: true,
  };
}

async function unreadCount(userId: string, email: string | null): Promise<number> {
  const sql = await getSql();
  const admin = await emailIsAdmin(sql, email);
  const mailboxes = admin ? allAdminMailboxIds() : [];
  const allRows = await sql<{ user_id: string; is_read: boolean }>`
    select user_id, is_read from notifications where is_read = false
  `;
  const allowed = new Set([userId, ...mailboxes]);
  return allRows.filter((r) => allowed.has(r.user_id)).length;
}

export async function handleListMyNotifications(
  userId: string,
  bearerToken?: string,
): Promise<NotificationRow[]> {
  const profile = await resolveSessionProfile(userId, bearerToken);
  const sql = await getSql();
  const admin = await emailIsAdmin(sql, profile.email);
  const rows = await sql<{
    id: string;
    user_id: string;
    type: string;
    title: string;
    body: string;
    meta: string;
    is_read: boolean;
    created_at: string;
  }>`
    select * from notifications
    order by created_at desc
    limit 150
  `;
  const mailboxes = new Set(allAdminMailboxIds());
  const filtered = rows.filter((r) => {
    if (r.user_id === userId) return true;
    if (admin && mailboxes.has(r.user_id)) return true;
    return false;
  });
  return filtered.slice(0, 100).map((r) => ({
    id: r.id,
    userId: r.user_id,
    type: r.type,
    title: r.title,
    body: r.body,
    meta: r.meta,
    isRead: Boolean(r.is_read),
    createdAt: String(r.created_at),
  }));
}

export async function handleMarkNotificationRead(
  userId: string,
  id: string,
  bearerToken?: string,
) {
  const profile = await resolveSessionProfile(userId, bearerToken);
  const sql = await getSql();
  const admin = await emailIsAdmin(sql, profile.email);
  const rows = await sql<{ id: string; user_id: string }>`
    select id, user_id from notifications where id = ${id} limit 1
  `;
  if (!rows[0]) return { ok: true as const };
  const owner = rows[0].user_id;
  const mailboxes = new Set(allAdminMailboxIds());
  if (owner !== userId && !(admin && mailboxes.has(owner))) {
    throw new Error("Forbidden");
  }
  await sql`update notifications set is_read = true where id = ${id}`;
  return { ok: true as const };
}

export async function handleMarkAllNotificationsRead(userId: string, bearerToken?: string) {
  const profile = await resolveSessionProfile(userId, bearerToken);
  const sql = await getSql();
  const admin = await emailIsAdmin(sql, profile.email);
  const rows = await sql<{ id: string; user_id: string; is_read: boolean }>`
    select id, user_id, is_read from notifications where is_read = false
  `;
  const mailboxes = new Set(allAdminMailboxIds());
  const ids = rows
    .filter((r) => r.user_id === userId || (admin && mailboxes.has(r.user_id)))
    .map((r) => r.id);
  for (const id of ids) {
    await sql`update notifications set is_read = true where id = ${id}`;
  }
  return { ok: true as const };
}

export async function handleListPendingUsers(
  userId: string,
  bearerToken?: string,
): Promise<AppUserRow[]> {
  await requireAdmin(userId, bearerToken);
  const sql = await getSql();
  await forceApproveAdminRows(sql, userId);
  const rows = await sql<{
    user_id: string;
    email: string;
    name: string | null;
    image: string | null;
    status: AccessStatus;
    created_at: string;
    decided_at: string | null;
    decided_by: string | null;
  }>`
    select * from app_users
    where status = 'pending'
    order by created_at asc
    limit 100
  `;
  return rows
    .filter((r) => !isAdminEmail(r.email))
    .map((r) => ({
      userId: r.user_id,
      email: r.email,
      name: r.name,
      image: r.image,
      status: r.status,
      createdAt: String(r.created_at),
      decidedAt: r.decided_at ? String(r.decided_at) : null,
      decidedBy: r.decided_by,
    }));
}

export async function handleListAllAppUsers(
  userId: string,
  bearerToken?: string,
): Promise<AppUserRow[]> {
  await requireAdmin(userId, bearerToken);
  const sql = await getSql();
  const extra = await appointedAdminEmails(sql);
  const { parseRole } = await import("@/lib/roles");
  const rows = await sql<{
    user_id: string;
    email: string;
    name: string | null;
    image: string | null;
    status: AccessStatus;
    created_at: string;
    decided_at: string | null;
    decided_by: string | null;
    role: string | null;
  }>`
    select * from app_users
    order by created_at desc
    limit 200
  `;
  return rows.map((r) => {
    const admin = extra.has(r.email.trim().toLowerCase()) || isAdminEmail(r.email);
    const role = isAdminEmail(r.email)
      ? "super_admin"
      : parseRole(r.role ?? (admin ? "admin" : "viewer"));
    return {
      userId: r.user_id,
      email: r.email,
      name: r.name,
      image: r.image,
      status: admin ? "approved" : r.status,
      createdAt: String(r.created_at),
      decidedAt: r.decided_at ? String(r.decided_at) : null,
      decidedBy: r.decided_by,
      isAdmin: admin || role === "admin" || role === "super_admin",
      role,
    };
  });
}

export async function handleDecideUserAccess(
  userId: string,
  data: { userId: string; decision: "approved" | "rejected" },
  bearerToken?: string,
) {
  const adminProfile = await requireAdmin(userId, bearerToken);
  if (data.userId === userId) {
    throw new Error("Tidak dapat mengubah status sendiri");
  }
  const sql = await getSql();
  const target = await sql<{ user_id: string; email: string; name: string | null }>`
    select user_id, email, name from app_users where user_id = ${data.userId} limit 1
  `;
  if (!target[0]) throw new Error("User tidak ditemukan");
  if (await emailIsAdmin(sql, target[0].email)) {
    throw new Error("Akun admin tidak dapat diubah statusnya");
  }

  await sql`
    update app_users set
      status = ${data.decision},
      decided_at = now(),
      decided_by = ${userId}
    where user_id = ${data.userId}
  `;
  if (data.decision === "approved") {
    try {
      await sql`
        update app_users
        set role = 'viewer'
        where user_id = ${data.userId}
          and coalesce(role, 'viewer') in ('operator', 'viewer')
      `;
    } catch {
      /* ignore */
    }
  }

  const approved = data.decision === "approved";
  if (approved && target[0].email) {
    try {
      await sql`
        insert into registered_emails (email, name, note, created_by, created_at)
        values (
          ${target[0].email.trim().toLowerCase()},
          ${target[0].name},
          ${"disetujui-admin"},
          ${userId},
          ${new Date().toISOString()}
        )
        on conflict (email) do nothing
      `;
    } catch {
      /* tabel registered_emails mungkin belum ada */
    }
  }

  await insertNotification(sql, {
    userId: data.userId,
    type: approved ? "user_approved" : "user_rejected",
    title: approved ? "Akses disetujui" : "Akses ditolak",
    body: approved
      ? "Admin telah menyetujui akun Anda. Silakan gunakan aplikasi."
      : "Admin menolak permintaan akses Anda. Hubungi admin jika ini kesalahan.",
    meta: { by: adminProfile.email ?? ADMIN_EMAIL },
  });

  const pendingRows = await sql<{ id: string; user_id: string; meta: string; type: string }>`
    select id, user_id, meta, type from notifications
    where type = 'user_pending' and is_read = false
  `;
  const mailboxes = new Set(allAdminMailboxIds());
  for (const n of pendingRows) {
    const isOwner = n.user_id === userId || mailboxes.has(n.user_id);
    if (!isOwner) continue;
    if (!String(n.meta ?? "").includes(data.userId)) continue;
    await sql`update notifications set is_read = true where id = ${n.id}`;
  }

  return { ok: true as const, status: data.decision };
}

export async function handleSetAppointedAdmin(
  userId: string,
  data: { email: string; makeAdmin: boolean },
  bearerToken?: string,
) {
  const actor = await requireAdmin(userId, bearerToken);
  if (!data.email.includes("@")) throw new Error("Email tidak valid");
  if (isAdminEmail(data.email) && !data.makeAdmin) {
    throw new Error("Admin utama tidak bisa dicabut");
  }
  const sql = await getSql();
  if (data.makeAdmin) {
    await sql`
      insert into app_admins (email, appointed_by)
      values (${data.email}, ${actor.email ?? userId})
      on conflict (email) do nothing
    `;
    await sql`
      update app_users
      set status = 'approved',
          role = 'admin',
          decided_at = coalesce(decided_at, now()),
          decided_by = ${userId}
      where lower(email) = ${data.email}
    `;
    try {
      await sql`
        insert into registered_emails (email, name, note, created_by, created_at)
        values (${data.email}, ${"Admin"}, ${"appointed-admin"}, ${userId}, ${new Date().toISOString()})
        on conflict (email) do nothing
      `;
    } catch {
      /* ignore */
    }
  } else {
    await sql`delete from app_admins where lower(email) = ${data.email}`;
    try {
      await sql`
        update app_users
        set role = 'viewer'
        where lower(email) = ${data.email}
          and coalesce(role, 'admin') = 'admin'
      `;
    } catch {
      /* ignore */
    }
  }
  return { ok: true as const, email: data.email, isAdmin: data.makeAdmin };
}

export async function handleSetUserRole(
  userId: string,
  data: { email: string; role: string },
  bearerToken?: string,
) {
  await requireAdmin(userId, bearerToken);
  const { parseRole } = await import("@/lib/roles");
  const role = parseRole(data.role);
  if (isAdminEmail(data.email) && role !== "super_admin") {
    throw new Error("Admin utama tetap Super Admin");
  }
  const sql = await getSql();
  await sql`update app_users set role = ${role} where lower(email) = ${data.email}`;
  if (role === "admin" || role === "super_admin") {
    await sql`
      insert into app_admins (email, appointed_by)
      values (${data.email}, ${userId})
      on conflict (email) do nothing
    `;
  } else {
    await sql`delete from app_admins where lower(email) = ${data.email}`;
  }
  return { ok: true as const, email: data.email, role };
}
