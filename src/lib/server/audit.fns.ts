import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export type AuditRow = {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
};

export const logAudit = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { action: string; entityType?: string; entityId?: string; after?: unknown }) => data)
  .handler(async ({ context, data }) => {
    const { handleLogAudit } = await import("./audit.server");
    return handleLogAudit(context.userId, data);
  });

export const listAuditLogs = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AuditRow[]> => {
    const { handleListAuditLogs } = await import("./audit.server");
    const bearer = (context as { bearerToken?: string }).bearerToken;
    return handleListAuditLogs(context.userId, bearer);
  });
