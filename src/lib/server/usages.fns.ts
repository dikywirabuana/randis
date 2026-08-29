import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { UsageRecord } from "@/types";

function parseUsage(payload: string, fallbackId: string): UsageRecord | null {
  try {
    const o = JSON.parse(payload) as UsageRecord;
    if (!o || !o.vehicleId) return null;
    return { ...o, id: o.id || fallbackId };
  } catch {
    return null;
  }
}

export const listServerUsages = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async (): Promise<UsageRecord[]> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ id: string; payload: string }>`
      select id, payload from vehicle_usages order by created_at desc limit 4000
    `;
    return rows.map((r) => parseUsage(r.payload, r.id)).filter(Boolean) as UsageRecord[];
  });

export const upsertServerUsage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { usage: UsageRecord }) => data)
  .handler(async ({ context, data }) => {
    const { insertAudit } = await import("./audit.server");
    const { getSql } = await import("@/lib/db");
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
      after: { plat: u.vehicleId, biaya: u.biaya, workflow: wf },
    });
    return { ok: true as const };
  });

export const deleteServerUsage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ context, data }) => {
    const { requireAdmin } = await import("./access.server");
    const { insertAudit } = await import("./audit.server");
    const { getSql } = await import("@/lib/db");
    const bearer = (context as { bearerToken?: string }).bearerToken;
    await requireAdmin(context.userId, bearer);
    const sql = await getSql();
    await sql`delete from vehicle_usages where id = ${data.id}`;
    await insertAudit(sql, {
      userId: context.userId,
      action: "DELETE_USAGE",
      entityType: "usage",
      entityId: data.id,
    });
    return { ok: true as const };
  });
