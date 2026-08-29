/** Akun admin — full edit + menyetujui user baru */
export const ADMIN_EMAILS = [
  "diqwae@gmail.com",
  "tbrifki001@gmail.com",
] as const;

/** Admin utama (tampilan / fallback legacy) */
export const ADMIN_EMAIL = ADMIN_EMAILS[0];

/** Label untuk UI */
export const ADMIN_EMAILS_LABEL = ADMIN_EMAILS.join(" · ");

export type AccessStatus = "pending" | "approved" | "rejected";

export function isAdminEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  if (!e) return false;
  return ADMIN_EMAILS.some((a) => a.toLowerCase() === e);
}

/** Akun yang sudah login sebelum ini diangkat jadi admin. Login baru = viewer. */
export const LEGACY_ADMIN_CUTOFF = "2026-08-19T09:00:00.000Z";
export function adminMailboxId(email: string): string {
  return `admin-mailbox:${email.trim().toLowerCase()}`;
}

export function allAdminMailboxIds(): string[] {
  return ADMIN_EMAILS.map((e) => adminMailboxId(e));
}

export type AppUserRow = {
  userId: string;
  email: string;
  name: string | null;
  image: string | null;
  status: AccessStatus;
  createdAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  isAdmin?: boolean;
  role?: import("@/lib/roles").AppRole;
};

export type NotificationRow = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  meta: string;
  isRead: boolean;
  createdAt: string;
};

export type AccessSnapshot = {
  userId: string;
  email: string | null;
  name: string | null;
  image: string | null;
  status: AccessStatus;
  isAdmin: boolean;
  unreadCount: number;
  role?: import("@/lib/roles").AppRole;
};
