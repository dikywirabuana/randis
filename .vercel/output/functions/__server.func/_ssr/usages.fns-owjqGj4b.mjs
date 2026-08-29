import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usages.fns-owjqGj4b.js
function parseUsage(payload, fallbackId) {
	try {
		const o = JSON.parse(payload);
		if (!o || !o.vehicleId) return null;
		return {
			...o,
			id: o.id || fallbackId
		};
	} catch {
		return null;
	}
}
var listServerUsages_createServerFn_handler = createServerRpc({
	id: "e2f63d3809a133124d6135175ef4bc24b0419d0326ccda20d1399610dee32ea7",
	name: "listServerUsages",
	filename: "src/lib/server/usages.fns.ts"
}, (opts) => listServerUsages.__executeServer(opts));
var listServerUsages = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(listServerUsages_createServerFn_handler, async () => {
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	return (await (await getSql())`
      select id, payload from vehicle_usages order by created_at desc limit 4000
    `).map((r) => parseUsage(r.payload, r.id)).filter(Boolean);
});
var upsertServerUsage_createServerFn_handler = createServerRpc({
	id: "83b69d8eb1bbcd03eeef6a46fc38b5ad0c1f06a74b108bc2e7240c7386e48eeb",
	name: "upsertServerUsage",
	filename: "src/lib/server/usages.fns.ts"
}, (opts) => upsertServerUsage.__executeServer(opts));
var upsertServerUsage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(upsertServerUsage_createServerFn_handler, async ({ context, data }) => {
	const { insertAudit } = await import("./audit.server-n5jTB9CL.mjs");
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	const u = data.usage;
	if (!u?.id || !u.vehicleId) throw new Error("Pengisian tidak valid");
	const sql = await getSql();
	const wf = u.workflow || "posted";
	await sql`
      insert into vehicle_usages (id, vehicle_id, payload, workflow, created_by, created_at, updated_at)
      values (${u.id}, ${u.vehicleId}, ${JSON.stringify(u)}, ${wf}, ${context.userId}, now(), now())
      on conflict (id) do update set
        payload = excluded.payload,
        workflow = excluded.workflow,
        updated_at = now()
    `;
	await insertAudit(sql, {
		userId: context.userId,
		action: "UPSERT_USAGE",
		entityType: "usage",
		entityId: u.id,
		after: {
			plat: u.vehicleId,
			biaya: u.biaya,
			workflow: wf
		}
	});
	return { ok: true };
});
var deleteServerUsage_createServerFn_handler = createServerRpc({
	id: "6f09f02e34d90084eb9f67b1d19c4a676461dbd0a6073f03e4feb79b4a863c7c",
	name: "deleteServerUsage",
	filename: "src/lib/server/usages.fns.ts"
}, (opts) => deleteServerUsage.__executeServer(opts));
var deleteServerUsage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(deleteServerUsage_createServerFn_handler, async ({ context, data }) => {
	const { requireAdmin } = await import("./access.server-Cvm4QWU7.mjs");
	const { insertAudit } = await import("./audit.server-n5jTB9CL.mjs");
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	const bearer = context.bearerToken;
	await requireAdmin(context.userId, bearer);
	const sql = await getSql();
	await sql`delete from vehicle_usages where id = ${data.id}`;
	await insertAudit(sql, {
		userId: context.userId,
		action: "DELETE_USAGE",
		entityType: "usage",
		entityId: data.id
	});
	return { ok: true };
});
//#endregion
export { deleteServerUsage_createServerFn_handler, listServerUsages_createServerFn_handler, upsertServerUsage_createServerFn_handler };
