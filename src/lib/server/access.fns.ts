/**
 * Client-safe createServerFn wrappers.
 * Jangan import @/lib/auth/server, db, atau access.server secara statis.
 */
import { createServerFn } from "@tanstack/react-start";
import type { AccessSnapshot, AppUserRow, NotificationRow } from "@/lib/access";
import { authMiddleware } from "@/lib/auth/middleware";

export const syncMyAccess = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AccessSnapshot> => {
    const { buildSnapshot } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return buildSnapshot(context.userId, bearerToken);
  });

export const listMyNotifications = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<NotificationRow[]> => {
    const { handleListMyNotifications } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleListMyNotifications(context.userId, bearerToken);
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ context, data }) => {
    const { handleMarkNotificationRead } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleMarkNotificationRead(context.userId, data.id, bearerToken);
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { handleMarkAllNotificationsRead } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleMarkAllNotificationsRead(context.userId, bearerToken);
  });

export const listPendingUsers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AppUserRow[]> => {
    const { handleListPendingUsers } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleListPendingUsers(context.userId, bearerToken);
  });

export const listAllAppUsers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AppUserRow[]> => {
    const { handleListAllAppUsers } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleListAllAppUsers(context.userId, bearerToken);
  });

export const decideUserAccess = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { userId: string; decision: "approved" | "rejected" }) => data)
  .handler(async ({ context, data }) => {
    const { handleDecideUserAccess } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleDecideUserAccess(context.userId, data, bearerToken);
  });

export const setAppointedAdmin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { email: string; makeAdmin: boolean }) => ({
    email: String(data.email ?? "").trim().toLowerCase(),
    makeAdmin: Boolean(data.makeAdmin),
  }))
  .handler(async ({ context, data }) => {
    const { handleSetAppointedAdmin } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleSetAppointedAdmin(context.userId, data, bearerToken);
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { email: string; role: string }) => ({
    email: String(data.email ?? "").trim().toLowerCase(),
    role: String(data.role ?? "operator"),
  }))
  .handler(async ({ context, data }) => {
    const { handleSetUserRole } = await import("./access.server");
    const bearerToken = (context as { bearerToken?: string }).bearerToken;
    return handleSetUserRole(context.userId, data, bearerToken);
  });
