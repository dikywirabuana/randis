import { a as isAdminEmail, i as allAdminMailboxIds, n as ADMIN_EMAILS, t as ADMIN_EMAIL } from "./access-kecyWv-c.mjs";
import { t as isEmailRegisteredForLogin } from "./email-login.fns-CeXo0Vyf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access.server-Cvm4QWU7.js
function nid() {
	return `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
var DEV_USER_ID = "dev-user";
var ADMIN_EMAILS_LOWER = ADMIN_EMAILS.map((e) => e.toLowerCase());
async function getSql() {
	return (await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t)).getSql();
}
async function appointedAdminEmails(sql) {
	try {
		const rows = await sql`select email from app_admins`;
		return new Set(rows.map((r) => r.email.trim().toLowerCase()).filter(Boolean));
	} catch {
		return /* @__PURE__ */ new Set();
	}
}
async function emailIsAdmin(sql, email) {
	if (isAdminEmail(email)) return true;
	const e = (email ?? "").trim().toLowerCase();
	if (!e) return false;
	return (await appointedAdminEmails(sql)).has(e);
}
async function loadProfileFromAuthDb(userId) {
	try {
		const rows = await (await getSql())`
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
			image: rows[0].image ?? null
		};
	} catch {
		return null;
	}
}
async function resolveSessionProfile(userId, bearerToken) {
	const { auth, authConfigured } = await import("./server-B1YnxK3G.mjs").then((n) => n.r);
	if (!authConfigured) return {
		id: DEV_USER_ID,
		email: ADMIN_EMAIL,
		name: "Admin Dev",
		image: null
	};
	const fromDb = await loadProfileFromAuthDb(userId);
	if (fromDb?.email) return fromDb;
	try {
		const { getRequest } = await import("./server-Brk6Jxil.mjs").then((n) => n.i).then((n) => n.t);
		const request = getRequest();
		if (request) {
			let headers = request.headers;
			if (bearerToken) {
				headers = new Headers(request.headers);
				headers.set("Authorization", `Bearer ${bearerToken}`);
			}
			const session = await auth.api.getSession({ headers });
			if (session?.user?.id === userId) return {
				id: session.user.id,
				email: session.user.email ?? fromDb?.email ?? null,
				name: session.user.name ?? fromDb?.name ?? null,
				image: session.user.image ?? fromDb?.image ?? null
			};
		}
	} catch {}
	try {
		const rows = await (await getSql())`
      select user_id, email, name, image from app_users
      where user_id = ${userId}
      limit 1
    `;
		if (rows[0]) return {
			id: rows[0].user_id,
			email: rows[0].email,
			name: rows[0].name,
			image: rows[0].image
		};
	} catch {}
	return {
		id: userId,
		email: fromDb?.email ?? null,
		name: fromDb?.name ?? null,
		image: fromDb?.image ?? null
	};
}
async function requireAdmin(userId, bearerToken) {
	const profile = await resolveSessionProfile(userId, bearerToken);
	const sql = await getSql();
	if (await emailIsAdmin(sql, profile.email)) return profile;
	if (await emailIsAdmin(sql, (await sql`
    select email from app_users where user_id = ${userId} limit 1
  `)[0]?.email)) return profile;
	throw new Error("Forbidden: admin only");
}
async function buildSnapshot(userId, bearerToken) {
	const profile = await resolveSessionProfile(userId, bearerToken);
	const { row, isAdmin } = await upsertAndGate(profile);
	const sql = await getSql();
	if (isAdmin || await emailIsAdmin(sql, profile.email) || await emailIsAdmin(sql, row.email)) {
		for (const mailbox of allAdminMailboxIds()) await sql`
        update notifications
        set user_id = ${profile.id}
        where user_id = ${mailbox}
      `;
		await forceApproveAdminRows(sql, profile.id);
	}
	const fresh = await sql`
    select status, email, name, image from app_users
    where user_id = ${profile.id}
    limit 1
  `;
	const email = fresh[0]?.email ?? row.email ?? profile.email;
	const adminNow = await emailIsAdmin(sql, email) || await emailIsAdmin(sql, profile.email) || isAdmin;
	const { parseRole } = await import("./roles-ZXa3iPSI.mjs").then((n) => n.r).then((n) => n.r);
	let role = parseRole(fresh[0]?.role ?? (adminNow ? "admin" : "operator"));
	if (isAdminEmail(email) || isAdminEmail(profile.email)) role = "super_admin";
	else if (adminNow && role === "operator") role = "admin";
	try {
		const roleRows = await sql`
      select role from app_users where user_id = ${profile.id} limit 1
    `;
		if (roleRows[0]?.role) {
			role = parseRole(roleRows[0].role);
			if (isAdminEmail(email)) role = "super_admin";
		}
	} catch {}
	const preRegistered = email ? await isEmailRegisteredForLogin(email) : false;
	const status = adminNow || preRegistered ? "approved" : fresh[0]?.status ?? row.status;
	const unread = await unreadCount(profile.id, email);
	return {
		userId: profile.id,
		email: email ?? null,
		name: fresh[0]?.name ?? row.name ?? profile.name,
		image: fresh[0]?.image ?? row.image ?? profile.image,
		status,
		isAdmin: adminNow,
		unreadCount: unread,
		role
	};
}
async function findAdminUserIds(sql) {
	const extra = await appointedAdminEmails(sql);
	return (await sql`
    select user_id, email from app_users
  `).filter((r) => extra.has(r.email.trim().toLowerCase()) || isAdminEmail(r.email)).map((r) => r.user_id);
}
async function insertNotification(sql, opts) {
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
async function forceApproveAdminRows(sql, actorUserId) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const extra = [...await appointedAdminEmails(sql)];
	const all = [.../* @__PURE__ */ new Set([...ADMIN_EMAILS_LOWER, ...extra])];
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
		} catch {}
		try {
			await sql`
        insert into registered_emails (email, name, note, created_by, created_at)
        values (${email}, ${"Admin"}, ${"auto-admin"}, ${actorUserId}, ${now})
        on conflict (email) do nothing
      `;
		} catch {}
	}
}
async function upsertAndGate(profile) {
	const sql = await getSql();
	const email = (profile.email ?? "").trim();
	const admin = await emailIsAdmin(sql, email);
	await forceApproveAdminRows(sql, profile.id);
	const preRegistered = email ? await isEmailRegisteredForLogin(email) : false;
	const existing = await sql`select * from app_users where user_id = ${profile.id} limit 1`;
	if (existing[0]) {
		const row = existing[0];
		const nextEmail = email || row.email;
		const nextAdmin = await emailIsAdmin(sql, nextEmail) || await emailIsAdmin(sql, row.email);
		const nextPre = nextEmail ? await isEmailRegisteredForLogin(nextEmail) : false;
		let status = row.status;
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
				isAdmin: nextAdmin
			},
			isAdmin: nextAdmin,
			created: false
		};
	}
	const status = admin || preRegistered ? "approved" : "pending";
	await sql`
    insert into app_users (user_id, email, name, image, status, decided_at, decided_by)
    values (
      ${profile.id},
      ${email || profile.id},
      ${profile.name},
      ${profile.image},
      ${status},
      ${status === "approved" ? (/* @__PURE__ */ new Date()).toISOString() : null},
      ${status === "approved" ? profile.id : null}
    )
  `;
	if (status === "pending") {
		const adminIds = await findAdminUserIds(sql);
		const targets = adminIds.length > 0 ? adminIds : allAdminMailboxIds();
		for (const uid of targets) await insertNotification(sql, {
			userId: uid,
			type: "user_pending",
			title: "Permintaan akses baru",
			body: `${profile.name || email || "User"} meminta akses ke aplikasi.`,
			meta: {
				userId: profile.id,
				email
			}
		});
	}
	return {
		row: {
			userId: profile.id,
			email: email || profile.id,
			name: profile.name,
			image: profile.image,
			status,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			decidedAt: status === "approved" ? (/* @__PURE__ */ new Date()).toISOString() : null,
			decidedBy: status === "approved" ? profile.id : null,
			isAdmin: admin
		},
		isAdmin: admin,
		created: true
	};
}
async function unreadCount(userId, email) {
	const sql = await getSql();
	const mailboxes = await emailIsAdmin(sql, email) ? allAdminMailboxIds() : [];
	const allRows = await sql`
    select user_id, is_read from notifications where is_read = false
  `;
	const allowed = /* @__PURE__ */ new Set([userId, ...mailboxes]);
	return allRows.filter((r) => allowed.has(r.user_id)).length;
}
async function handleListMyNotifications(userId, bearerToken) {
	const profile = await resolveSessionProfile(userId, bearerToken);
	const sql = await getSql();
	const admin = await emailIsAdmin(sql, profile.email);
	const rows = await sql`
    select * from notifications
    order by created_at desc
    limit 150
  `;
	const mailboxes = new Set(allAdminMailboxIds());
	return rows.filter((r) => {
		if (r.user_id === userId) return true;
		if (admin && mailboxes.has(r.user_id)) return true;
		return false;
	}).slice(0, 100).map((r) => ({
		id: r.id,
		userId: r.user_id,
		type: r.type,
		title: r.title,
		body: r.body,
		meta: r.meta,
		isRead: Boolean(r.is_read),
		createdAt: String(r.created_at)
	}));
}
async function handleMarkNotificationRead(userId, id, bearerToken) {
	const profile = await resolveSessionProfile(userId, bearerToken);
	const sql = await getSql();
	const admin = await emailIsAdmin(sql, profile.email);
	const rows = await sql`
    select id, user_id from notifications where id = ${id} limit 1
  `;
	if (!rows[0]) return { ok: true };
	const owner = rows[0].user_id;
	const mailboxes = new Set(allAdminMailboxIds());
	if (owner !== userId && !(admin && mailboxes.has(owner))) throw new Error("Forbidden");
	await sql`update notifications set is_read = true where id = ${id}`;
	return { ok: true };
}
async function handleMarkAllNotificationsRead(userId, bearerToken) {
	const profile = await resolveSessionProfile(userId, bearerToken);
	const sql = await getSql();
	const admin = await emailIsAdmin(sql, profile.email);
	const rows = await sql`
    select id, user_id, is_read from notifications where is_read = false
  `;
	const mailboxes = new Set(allAdminMailboxIds());
	const ids = rows.filter((r) => r.user_id === userId || admin && mailboxes.has(r.user_id)).map((r) => r.id);
	for (const id of ids) await sql`update notifications set is_read = true where id = ${id}`;
	return { ok: true };
}
async function handleListPendingUsers(userId, bearerToken) {
	await requireAdmin(userId, bearerToken);
	const sql = await getSql();
	await forceApproveAdminRows(sql, userId);
	return (await sql`
    select * from app_users
    where status = 'pending'
    order by created_at asc
    limit 100
  `).filter((r) => !isAdminEmail(r.email)).map((r) => ({
		userId: r.user_id,
		email: r.email,
		name: r.name,
		image: r.image,
		status: r.status,
		createdAt: String(r.created_at),
		decidedAt: r.decided_at ? String(r.decided_at) : null,
		decidedBy: r.decided_by
	}));
}
async function handleListAllAppUsers(userId, bearerToken) {
	await requireAdmin(userId, bearerToken);
	const sql = await getSql();
	const extra = await appointedAdminEmails(sql);
	return (await sql`
    select * from app_users
    order by created_at desc
    limit 200
  `).map((r) => {
		const admin = extra.has(r.email.trim().toLowerCase()) || isAdminEmail(r.email);
		return {
			userId: r.user_id,
			email: r.email,
			name: r.name,
			image: r.image,
			status: admin ? "approved" : r.status,
			createdAt: String(r.created_at),
			decidedAt: r.decided_at ? String(r.decided_at) : null,
			decidedBy: r.decided_by,
			isAdmin: admin
		};
	});
}
async function handleDecideUserAccess(userId, data, bearerToken) {
	const adminProfile = await requireAdmin(userId, bearerToken);
	if (data.userId === userId) throw new Error("Tidak dapat mengubah status sendiri");
	const sql = await getSql();
	const target = await sql`
    select user_id, email, name from app_users where user_id = ${data.userId} limit 1
  `;
	if (!target[0]) throw new Error("User tidak ditemukan");
	if (await emailIsAdmin(sql, target[0].email)) throw new Error("Akun admin tidak dapat diubah statusnya");
	await sql`
    update app_users set
      status = ${data.decision},
      decided_at = now(),
      decided_by = ${userId}
    where user_id = ${data.userId}
  `;
	const approved = data.decision === "approved";
	await insertNotification(sql, {
		userId: data.userId,
		type: approved ? "user_approved" : "user_rejected",
		title: approved ? "Akses disetujui" : "Akses ditolak",
		body: approved ? "Admin telah menyetujui akun Anda. Silakan gunakan aplikasi." : "Admin menolak permintaan akses Anda. Hubungi admin jika ini kesalahan.",
		meta: { by: adminProfile.email ?? ADMIN_EMAIL }
	});
	const pendingRows = await sql`
    select id, user_id, meta, type from notifications
    where type = 'user_pending' and is_read = false
  `;
	const mailboxes = new Set(allAdminMailboxIds());
	for (const n of pendingRows) {
		if (!(n.user_id === userId || mailboxes.has(n.user_id))) continue;
		if (!String(n.meta ?? "").includes(data.userId)) continue;
		await sql`update notifications set is_read = true where id = ${n.id}`;
	}
	return {
		ok: true,
		status: data.decision
	};
}
async function handleSetAppointedAdmin(userId, data, bearerToken) {
	const actor = await requireAdmin(userId, bearerToken);
	if (!data.email.includes("@")) throw new Error("Email tidak valid");
	if (isAdminEmail(data.email) && !data.makeAdmin) throw new Error("Admin utama tidak bisa dicabut");
	const sql = await getSql();
	if (data.makeAdmin) {
		await sql`
      insert into app_admins (email, appointed_by)
      values (${data.email}, ${actor.email ?? userId})
      on conflict (email) do nothing
    `;
		await sql`
      update app_users
      set status = 'approved', decided_at = coalesce(decided_at, now()), decided_by = ${userId}
      where lower(email) = ${data.email}
    `;
		try {
			await sql`
        insert into registered_emails (email, name, note, created_by, created_at)
        values (${data.email}, ${"Admin"}, ${"appointed-admin"}, ${userId}, ${(/* @__PURE__ */ new Date()).toISOString()})
        on conflict (email) do nothing
      `;
		} catch {}
	} else await sql`delete from app_admins where lower(email) = ${data.email}`;
	return {
		ok: true,
		email: data.email,
		isAdmin: data.makeAdmin
	};
}
async function handleSetUserRole(userId, data, bearerToken) {
	await requireAdmin(userId, bearerToken);
	const { parseRole } = await import("./roles-ZXa3iPSI.mjs").then((n) => n.r).then((n) => n.r);
	const role = parseRole(data.role);
	if (isAdminEmail(data.email) && role !== "super_admin") throw new Error("Admin utama tetap Super Admin");
	const sql = await getSql();
	await sql`update app_users set role = ${role} where lower(email) = ${data.email}`;
	if (role === "admin" || role === "super_admin") await sql`
      insert into app_admins (email, appointed_by)
      values (${data.email}, ${userId})
      on conflict (email) do nothing
    `;
	else await sql`delete from app_admins where lower(email) = ${data.email}`;
	return {
		ok: true,
		email: data.email,
		role
	};
}
//#endregion
export { buildSnapshot, handleDecideUserAccess, handleListAllAppUsers, handleListMyNotifications, handleListPendingUsers, handleMarkAllNotificationsRead, handleMarkNotificationRead, handleSetAppointedAdmin, handleSetUserRole, requireAdmin };
