//#region node_modules/.nitro/vite/services/ssr/assets/access-kecyWv-c.js
/** Akun admin — full edit + menyetujui user baru */
var ADMIN_EMAILS = ["diqwae@gmail.com", "tbrifki001@gmail.com"];
/** Admin utama (tampilan / fallback legacy) */
var ADMIN_EMAIL = ADMIN_EMAILS[0];
/** Label untuk UI */
var ADMIN_EMAILS_LABEL = ADMIN_EMAILS.join(" · ");
function isAdminEmail(email) {
	const e = (email ?? "").trim().toLowerCase();
	if (!e) return false;
	return ADMIN_EMAILS.some((a) => a.toLowerCase() === e);
}
/** ID notifikasi bersama per alamat admin (jika belum ada baris app_users) */
function adminMailboxId(email) {
	return `admin-mailbox:${email.trim().toLowerCase()}`;
}
function allAdminMailboxIds() {
	return ADMIN_EMAILS.map((e) => adminMailboxId(e));
}
//#endregion
export { isAdminEmail as a, allAdminMailboxIds as i, ADMIN_EMAILS as n, ADMIN_EMAILS_LABEL as r, ADMIN_EMAIL as t };
