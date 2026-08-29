import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/fleet-cloud.fns-9DkeYCKK.js
var CLOUD_ID = "dishub-banten";
var pullFleetCloud_createServerFn_handler = createServerRpc({
	id: "83ef1ac1598515823b67808f3f9d21a270f59effff545fdcdc04bd07082b0833",
	name: "pullFleetCloud",
	filename: "src/lib/server/fleet-cloud.fns.ts"
}, (opts) => pullFleetCloud.__executeServer(opts));
var pullFleetCloud = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(pullFleetCloud_createServerFn_handler, async () => {
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	const row = (await (await getSql())`
      select payload, exported_at, updated_by, updated_by_email, updated_at, revision
      from fleet_cloud
      where id = ${CLOUD_ID}
      limit 1
    `)[0];
	if (!row) return null;
	return {
		payload: row.payload,
		exportedAt: row.exported_at,
		updatedBy: row.updated_by,
		updatedByEmail: row.updated_by_email,
		updatedAt: row.updated_at,
		revision: Number(row.revision ?? 1)
	};
});
var pushFleetCloud_createServerFn_handler = createServerRpc({
	id: "144a480eff850da584952e89a640e35a5c308e260402ad5d67dbd6e94309f060",
	name: "pushFleetCloud",
	filename: "src/lib/server/fleet-cloud.fns.ts"
}, (opts) => pushFleetCloud.__executeServer(opts));
var pushFleetCloud = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	payload: String(data.payload ?? ""),
	exportedAt: String(data.exportedAt ?? ""),
	basedOnRevision: typeof data.basedOnRevision === "number" ? data.basedOnRevision : void 0
})).handler(pushFleetCloud_createServerFn_handler, async ({ context, data }) => {
	const { requireAdmin } = await import("./access.server-Cvm4QWU7.mjs");
	const { insertAudit } = await import("./audit.server-n5jTB9CL.mjs");
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	const bearer = context.bearerToken;
	const admin = await requireAdmin(context.userId, bearer);
	if (!data.payload || data.payload.length < 20) throw new Error("Payload cadangan kosong");
	if (data.payload.length > 8e6) throw new Error("Cadangan terlalu besar");
	const sql = await getSql();
	const current = await sql`
      select revision, exported_at from fleet_cloud where id = ${CLOUD_ID} limit 1
    `;
	const currentRev = Number(current[0]?.revision ?? 0);
	if (current[0] && data.basedOnRevision != null && data.basedOnRevision < currentRev) throw new Error(`Data cloud sudah berubah (rev ${currentRev}). Muat ulang sebelum menyimpan.`);
	const nextRev = currentRev + 1;
	const email = admin.email ?? null;
	await sql`
      insert into fleet_cloud (id, payload, exported_at, updated_by, updated_by_email, updated_at, revision)
      values (${CLOUD_ID}, ${data.payload}, ${data.exportedAt}, ${context.userId}, ${email}, now(), ${nextRev})
      on conflict (id) do update set
        payload = excluded.payload,
        exported_at = excluded.exported_at,
        updated_by = excluded.updated_by,
        updated_by_email = excluded.updated_by_email,
        updated_at = now(),
        revision = ${nextRev}
    `;
	await insertAudit(sql, {
		userId: context.userId,
		userEmail: email,
		action: "PUSH_CLOUD",
		entityType: "fleet_cloud",
		entityId: CLOUD_ID,
		after: {
			revision: nextRev,
			exportedAt: data.exportedAt
		}
	});
	return {
		ok: true,
		revision: nextRev
	};
});
//#endregion
export { pullFleetCloud_createServerFn_handler, pushFleetCloud_createServerFn_handler };
