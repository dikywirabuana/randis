//#region node_modules/.nitro/vite/services/ssr/assets/audit.server-n5jTB9CL.js
function nid() {
	return `aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
async function getSql() {
	return (await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t)).getSql();
}
async function insertAudit(sql, row) {
	try {
		await sql`
      insert into audit_logs (id, user_id, user_email, action, entity_type, entity_id, before_json, after_json)
      values (
        ${nid()},
        ${row.userId ?? null},
        ${row.userEmail ?? null},
        ${row.action},
        ${row.entityType ?? ""},
        ${row.entityId ?? ""},
        ${row.before ? JSON.stringify(row.before).slice(0, 8e3) : ""},
        ${row.after ? JSON.stringify(row.after).slice(0, 8e3) : ""}
      )
    `;
	} catch {}
}
async function handleLogAudit(userId, data) {
	await insertAudit(await getSql(), {
		userId,
		action: String(data.action ?? "unknown").slice(0, 80),
		entityType: String(data.entityType ?? "").slice(0, 40),
		entityId: String(data.entityId ?? "").slice(0, 80),
		after: data.after
	});
	return { ok: true };
}
async function handleListAuditLogs(userId, bearerToken) {
	const { requireAdmin } = await import("./access.server-Cvm4QWU7.mjs");
	await requireAdmin(userId, bearerToken);
	return (await (await getSql())`
    select id, user_id, user_email, action, entity_type, entity_id, created_at
    from audit_logs
    order by created_at desc
    limit 80
  `).map((r) => ({
		id: r.id,
		userId: r.user_id,
		userEmail: r.user_email,
		action: r.action,
		entityType: r.entity_type,
		entityId: r.entity_id,
		createdAt: String(r.created_at)
	}));
}
//#endregion
export { handleListAuditLogs, handleLogAudit, insertAudit };
