function nid() {
  return `aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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

export type AuditRow = {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
};

export async function insertAudit(
  sql: Sql,
  row: {
    userId?: string | null;
    userEmail?: string | null;
    action: string;
    entityType?: string;
    entityId?: string;
    before?: unknown;
    after?: unknown;
  },
) {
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
        ${row.before ? JSON.stringify(row.before).slice(0, 8000) : ""},
        ${row.after ? JSON.stringify(row.after).slice(0, 8000) : ""}
      )
    `;
  } catch {
    /* jangan gagalkan aksi utama */
  }
}

export async function handleLogAudit(
  userId: string,
  data: { action: string; entityType?: string; entityId?: string; after?: unknown },
) {
  const sql = await getSql();
  await insertAudit(sql, {
    userId,
    action: String(data.action ?? "unknown").slice(0, 80),
    entityType: String(data.entityType ?? "").slice(0, 40),
    entityId: String(data.entityId ?? "").slice(0, 80),
    after: data.after,
  });
  return { ok: true as const };
}

export async function handleListAuditLogs(
  userId: string,
  bearerToken?: string,
): Promise<AuditRow[]> {
  const { requireAdmin } = await import("./access.server");
  await requireAdmin(userId, bearerToken);
  const sql = await getSql();
  const rows = await sql<{
    id: string;
    user_id: string | null;
    user_email: string | null;
    action: string;
    entity_type: string;
    entity_id: string;
    created_at: string;
  }>`
    select id, user_id, user_email, action, entity_type, entity_id, created_at
    from audit_logs
    order by created_at desc
    limit 80
  `;
  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    userEmail: r.user_email,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    createdAt: String(r.created_at),
  }));
}
