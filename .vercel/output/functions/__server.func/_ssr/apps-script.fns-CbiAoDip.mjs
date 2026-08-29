import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps-script.fns-CbiAoDip.js
function assertScriptUrl(url) {
	const u = url.trim();
	if (!u.startsWith("https://script.google.com/macros/s/") || !u.includes("/exec")) throw new Error("URL harus dari Deploy Web app (berakhiran /exec)");
	return u.split("?")[0];
}
function rejectHtml(text, action) {
	const t = text.trim();
	if (!t || t.startsWith("<!") || t.startsWith("<html") || t.startsWith("<HTML")) throw new Error(`${action}: Google mengembalikan halaman HTML. Deploy ulang Web app (Anyone) dan pakai URL /exec.`);
}
var pushAppsScript_createServerFn_handler = createServerRpc({
	id: "71eb4ab9bbd8e781b0ee43f96cd913be22a1c9439198b3af46abdf2700cbe786",
	name: "pushAppsScript",
	filename: "src/lib/server/apps-script.fns.ts"
}, (opts) => pushAppsScript.__executeServer(opts));
var pushAppsScript = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	url: String(data.url ?? ""),
	payload: String(data.payload ?? "")
})).handler(pushAppsScript_createServerFn_handler, async ({ context, data }) => {
	const { requireAdmin } = await import("./access.server-Cvm4QWU7.mjs");
	const { insertAudit } = await import("./audit.server-n5jTB9CL.mjs");
	const bearer = context.bearerToken;
	const admin = await requireAdmin(context.userId, bearer);
	const url = assertScriptUrl(data.url);
	if (data.payload.length < 20) throw new Error("Payload kosong");
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "text/plain;charset=utf-8" },
		redirect: "follow",
		body: data.payload
	});
	const text = await res.text().catch(() => "");
	if (!res.ok) {
		rejectHtml(text, "Kirim ke Sheets");
		throw new Error(text.slice(0, 160) || `Gagal kirim ke Sheets (${res.status})`);
	}
	rejectHtml(text, "Kirim ke Sheets");
	try {
		const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
		await insertAudit(await getSql(), {
			userId: context.userId,
			userEmail: admin.email,
			action: "PUSH_SHEETS",
			entityType: "google_sheets"
		});
	} catch {}
	return { ok: true };
});
var pullAppsScript_createServerFn_handler = createServerRpc({
	id: "f8da30dd8c8515f64722c8bc5422aa9b936df029edb7b216a7f638a7e9dd5fea",
	name: "pullAppsScript",
	filename: "src/lib/server/apps-script.fns.ts"
}, (opts) => pullAppsScript.__executeServer(opts));
var pullAppsScript = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({ url: String(data.url ?? "") })).handler(pullAppsScript_createServerFn_handler, async ({ data }) => {
	const url = assertScriptUrl(data.url);
	const res = await fetch(url, {
		method: "GET",
		redirect: "follow"
	});
	const text = await res.text();
	if (!res.ok) throw new Error(`Gagal baca Sheets (${res.status})`);
	rejectHtml(text, "Baca Sheets");
	return { payload: text };
});
//#endregion
export { pullAppsScript_createServerFn_handler, pushAppsScript_createServerFn_handler };
