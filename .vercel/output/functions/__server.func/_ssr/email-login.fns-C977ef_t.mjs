import { a as isAdminEmail } from "./access-kecyWv-c.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-login.fns-C977ef_t.js
/**
* Login email + password global.
* File ini diimpor klien (createServerFn). JANGAN import @/lib/db / auth/server
* secara statis — itu menarik `pg` ke browser (Buffer is not defined).
*/
var GLOBAL_APP_PASSWORD = "dishub2026";
function normalizeEmail(email) {
	return email.trim().toLowerCase();
}
function isValidEmail(email) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function nid(prefix) {
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
async function getSql() {
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	return getSql();
}
async function isEmailRegisteredForLogin(email) {
	const e = normalizeEmail(email);
	if (!e) return false;
	if (isAdminEmail(e)) return true;
	try {
		return (await (await getSql())`
      select email from registered_emails
      where lower(email) = ${e}
      limit 1
    `).length > 0;
	} catch {
		return false;
	}
}
async function getRegisteredName(email) {
	const e = normalizeEmail(email);
	return (await (await getSql())`
    select name from registered_emails where lower(email) = ${e} limit 1
  `)[0]?.name ?? null;
}
async function ensureCredentialUser(email, name) {
	const { hashPassword } = await import("./crypto-QVkT-fgq.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const e = normalizeEmail(email);
	const hashed = await hashPassword(GLOBAL_APP_PASSWORD);
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const existing = await sql`
    select id, name from "user" where lower(email) = ${e} limit 1
  `;
	let userId;
	if (existing[0]) {
		userId = existing[0].id;
		if (name && name !== existing[0].name) await sql`
        update "user" set name = ${name}, "updatedAt" = ${now}
        where id = ${userId}
      `;
	} else {
		userId = nid("user");
		await sql`
      insert into "user" (id, name, email, "emailVerified", image, "createdAt", "updatedAt")
      values (${userId}, ${name}, ${e}, true, null, ${now}, ${now})
    `;
	}
	const accounts = await sql`
    select id, password from account
    where "userId" = ${userId} and "providerId" = 'credential'
    limit 1
  `;
	if (accounts[0]) await sql`
      update account set password = ${hashed}, "updatedAt" = ${now}
      where id = ${accounts[0].id}
    `;
	else await sql`
      insert into account (
        id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt"
      ) values (
        ${nid("acc")}, ${userId}, 'credential', ${userId}, ${hashed}, ${now}, ${now}
      )
    `;
}
var prepareEmailPasswordLogin_createServerFn_handler = createServerRpc({
	id: "1f487e9c9cede741747264fb5ae46c96f8899a7e38a0c12e3151fb18d1cc14db",
	name: "prepareEmailPasswordLogin",
	filename: "src/lib/server/email-login.fns.ts"
}, (opts) => prepareEmailPasswordLogin.__executeServer(opts));
var prepareEmailPasswordLogin = createServerFn({ method: "POST" }).validator((data) => data).handler(prepareEmailPasswordLogin_createServerFn_handler, async ({ data }) => {
	const { authConfigured } = await import("./server-B1YnxK3G.mjs").then((n) => n.r);
	if (!authConfigured) throw new Error("Auth belum dikonfigurasi di lingkungan ini");
	const email = normalizeEmail(data.email);
	if (!isValidEmail(email)) throw new Error("Format email tidak valid");
	if (data.password !== GLOBAL_APP_PASSWORD) throw new Error("Password salah");
	if (!await isEmailRegisteredForLogin(email)) throw new Error("Email belum didaftarkan oleh admin. Hubungi admin agar email Anda ditambahkan.");
	const name = (await getRegisteredName(email))?.trim() || email.split("@")[0] || "Pengguna Dishub";
	await ensureCredentialUser(email, name);
	return {
		ok: true,
		email,
		name
	};
});
async function assertAdmin(userId) {
	const sql = await getSql();
	const me = await sql`
    select email from "user" where id = ${userId} limit 1
  `;
	const appMe = await sql`
    select email from app_users where user_id = ${userId} limit 1
  `;
	const actorEmail = me[0]?.email ?? appMe[0]?.email ?? null;
	if (!isAdminEmail(actorEmail)) throw new Error("Forbidden: admin only");
	return actorEmail;
}
var listRegisteredEmails_createServerFn_handler = createServerRpc({
	id: "8699ae0985abd419f4866a4066a44803d2d5c30b9027544126564808f284a85c",
	name: "listRegisteredEmails",
	filename: "src/lib/server/email-login.fns.ts"
}, (opts) => listRegisteredEmails.__executeServer(opts));
var listRegisteredEmails = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listRegisteredEmails_createServerFn_handler, async ({ context }) => {
	await assertAdmin(context.userId);
	return (await (await getSql())`
      select email, name, note, created_by, created_at
      from registered_emails
      order by created_at desc
      limit 500
    `).map((r) => ({
		email: r.email,
		name: r.name,
		note: r.note,
		createdBy: r.created_by,
		createdAt: String(r.created_at)
	}));
});
var registerEmailByAdmin_createServerFn_handler = createServerRpc({
	id: "31edaab2b5b551879e400e5ad5285dd45ce02104c96e99d992569aedd91e7729",
	name: "registerEmailByAdmin",
	filename: "src/lib/server/email-login.fns.ts"
}, (opts) => registerEmailByAdmin.__executeServer(opts));
var registerEmailByAdmin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(registerEmailByAdmin_createServerFn_handler, async ({ context, data }) => {
	await assertAdmin(context.userId);
	const email = normalizeEmail(data.email);
	if (!isValidEmail(email)) throw new Error("Format email tidak valid");
	const name = (data.name ?? "").trim() || null;
	const note = (data.note ?? "").trim() || null;
	const now = (/* @__PURE__ */ new Date()).toISOString();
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
	return {
		ok: true,
		email
	};
});
var removeRegisteredEmail_createServerFn_handler = createServerRpc({
	id: "449bae36d81bb9fd74d588761f5eb723e5b9f183bf84e9a14ff51c40ad219028",
	name: "removeRegisteredEmail",
	filename: "src/lib/server/email-login.fns.ts"
}, (opts) => removeRegisteredEmail.__executeServer(opts));
var removeRegisteredEmail = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(removeRegisteredEmail_createServerFn_handler, async ({ context, data }) => {
	await assertAdmin(context.userId);
	const email = normalizeEmail(data.email);
	if (isAdminEmail(email)) throw new Error("Email admin tidak bisa dihapus dari daftar");
	await (await getSql())`delete from registered_emails where lower(email) = ${email}`;
	return { ok: true };
});
//#endregion
export { listRegisteredEmails_createServerFn_handler, prepareEmailPasswordLogin_createServerFn_handler, registerEmailByAdmin_createServerFn_handler, removeRegisteredEmail_createServerFn_handler };
