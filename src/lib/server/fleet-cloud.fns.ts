import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const CLOUD_ID = "dishub-banten";

export type FleetCloudRow = {
  payload: string;
  exportedAt: string;
  updatedBy: string | null;
  updatedByEmail: string | null;
  updatedAt: string | null;
  revision: number;
};

export const pullFleetCloud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async (): Promise<FleetCloudRow | null> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{
      payload: string;
      exported_at: string;
      updated_by: string | null;
      updated_by_email: string | null;
      updated_at: string | null;
      revision: number | null;
    }>`
      select payload, exported_at, updated_by, updated_by_email, updated_at, revision
      from fleet_cloud
      where id = ${CLOUD_ID}
      limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      payload: row.payload,
      exportedAt: row.exported_at,
      updatedBy: row.updated_by,
      updatedByEmail: row.updated_by_email,
      updatedAt: row.updated_at,
      revision: Number(row.revision ?? 1),
    };
  });

export const pushFleetCloud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { payload: string; exportedAt: string; basedOnRevision?: number }) => ({
    payload: String(data.payload ?? ""),
    exportedAt: String(data.exportedAt ?? ""),
    basedOnRevision:
      typeof data.basedOnRevision === "number" ? data.basedOnRevision : undefined,
  }))
  .handler(async ({ context, data }): Promise<{ ok: true; revision: number }> => {
    const { requireAdmin } = await import("./access.server");
    const { insertAudit } = await import("./audit.server");
    const { getSql } = await import("@/lib/db");
    const bearer = (context as { bearerToken?: string }).bearerToken;
    const admin = await requireAdmin(context.userId, bearer);

    if (!data.payload || data.payload.length < 20) {
      throw new Error("Payload cadangan kosong");
    }
    if (data.payload.length > 8_000_000) {
      throw new Error("Cadangan terlalu besar");
    }

    const sql = await getSql();
    const current = await sql<{ revision: number | null; exported_at: string }>`
      select revision, exported_at from fleet_cloud where id = ${CLOUD_ID} limit 1
    `;
    const currentRev = Number(current[0]?.revision ?? 0);
    if (current[0] && data.basedOnRevision != null && data.basedOnRevision < currentRev) {
      throw new Error(
        `Data cloud sudah berubah (rev ${currentRev}). Muat ulang sebelum menyimpan.`,
      );
    }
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
      after: { revision: nextRev, exportedAt: data.exportedAt },
    });

    return { ok: true, revision: nextRev };
  });
