import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  MailPlus,
  Shield,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import type { AccessSnapshot, AppUserRow, NotificationRow } from "@/lib/access";
import { ADMIN_EMAILS_LABEL, isAdminEmail } from "@/lib/access";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate } from "@/lib/format";
import {
  decideUserAccess,
  listAllAppUsers,
  listMyNotifications,
  listPendingUsers,
  markAllNotificationsRead,
  markNotificationRead,
  setAppointedAdmin,
  setUserRole,
  syncMyAccess,
} from "@/lib/server/access.fns";
import { ROLE_LABELS, ROLE_HINTS, ACCESS_STATUS_LABELS, ASSIGNABLE_ROLES, parseRole, type AppRole } from "@/lib/roles";
import {
  listRegisteredEmails,
  registerEmailByAdmin,
  removeRegisteredEmail,
  type RegisteredEmailRow,
} from "@/lib/server/email-login.fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RecentInputsCard } from "@/components/recent-inputs";
import { listAuditLogs, type AuditRow } from "@/lib/server/audit.fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifikasi")({ component: NotifikasiPage });

function NotifikasiPage() {
  const user = useCurrentUser();
  const [access, setAccess] = useState<AccessSnapshot | null>(null);
  const [notifs, setNotifs] = useState<NotificationRow[]>([]);
  const [pending, setPending] = useState<AppUserRow[]>([]);
  const [allUsers, setAllUsers] = useState<AppUserRow[]>([]);
  const [registered, setRegistered] = useState<RegisteredEmailRow[]>([]);
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [regEmail, setRegEmail] = useState("");
  const [regName, setRegName] = useState("");
  const [regBusy, setRegBusy] = useState(false);

  const isAdmin =
    Boolean(access?.isAdmin) || isAdminEmail(user?.primaryEmail) || isAdminEmail(access?.email);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await syncMyAccess();
      setAccess(snap);
      const admin =
        snap.isAdmin || isAdminEmail(snap.email) || isAdminEmail(user?.primaryEmail);
      const [n, p, a, r, auditsList] = await Promise.all([
        listMyNotifications(),
        admin ? listPendingUsers() : Promise.resolve([] as AppUserRow[]),
        admin ? listAllAppUsers() : Promise.resolve([] as AppUserRow[]),
        admin ? listRegisteredEmails() : Promise.resolve([] as RegisteredEmailRow[]),
        admin ? listAuditLogs() : Promise.resolve([] as AuditRow[]),
      ]);
      setNotifs(n);
      setPending(p);
      setAllUsers(a);
      setRegistered(r);
      setAudits(auditsList);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  }, [user?.primaryEmail]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function handleDecide(userId: string, decision: "approved" | "rejected") {
    try {
      await decideUserAccess({ data: { userId, decision } });
      toast.success(decision === "approved" ? "User disetujui" : "User ditolak");
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memutuskan akses");
    }
  }

  async function handleAppointAdmin(email: string, makeAdmin: boolean) {
    try {
      await setAppointedAdmin({ data: { email, makeAdmin } });
      await setUserRole({ data: { email, role: makeAdmin ? "admin" : "viewer" } });
      toast.success(makeAdmin ? `${email} dijadikan admin` : `Admin dicabut dari ${email}`);
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mengubah admin");
    }
  }

  async function handleRead(id: string) {
    try {
      await markNotificationRead({ data: { id } });
      setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      /* ignore */
    }
  }

  async function handleReadAll() {
    try {
      await markAllNotificationsRead();
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("Semua ditandai dibaca");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal");
    }
  }

  async function handleRegisterEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!regEmail.trim()) {
      toast.error("Isi email");
      return;
    }
    setRegBusy(true);
    try {
      await registerEmailByAdmin({
        data: { email: regEmail.trim(), name: regName.trim() || undefined },
      });
      toast.success("Email didaftarkan", {
        description: `${regEmail.trim().toLowerCase()} sudah bisa login (password dari admin)`,
      });
      setRegEmail("");
      setRegName("");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mendaftarkan email");
    } finally {
      setRegBusy(false);
    }
  }

  async function handleRemoveEmail(email: string) {
    if (!window.confirm(`Hapus ${email} dari daftar login?`)) return;
    try {
      await removeRegisteredEmail({ data: { email } });
      toast.success("Email dihapus dari daftar");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">Akses</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight flex items-center gap-2">
            <Bell className="size-6 text-accent" />
            Notifikasi
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Penginputan terakhir, {isAdmin ? "akses user, dan notifikasi sistem" : "status akses, dan notifikasi sistem"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => void reload()} disabled={loading}>
            Muat ulang
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void handleReadAll()}>
            <CheckCheck className="size-4" />
            Tandai semua dibaca
          </Button>
        </div>
      </div>

      <RecentInputsCard limit={20} />

      {isAdmin && (
        <Card className="border-accent/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailPlus className="size-4 text-accent" />
              Daftarkan email login
            </CardTitle>
            <CardDescription>
              Hanya email yang terdaftar di sini (atau admin{" "}
              <strong>{ADMIN_EMAILS_LABEL}</strong>) yang boleh masuk dengan email + password.
              Password aplikasi tidak ditampilkan di layar — sampaikan langsung ke pegawai.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={(ev) => void handleRegisterEmail(ev)}
              className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="pegawai@email.com"
                  value={regEmail}
                  onChange={(ev) => setRegEmail(ev.target.value)}
                  disabled={regBusy}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Nama (opsional)</Label>
                <Input
                  id="reg-name"
                  placeholder="Nama pegawai"
                  value={regName}
                  onChange={(ev) => setRegName(ev.target.value)}
                  disabled={regBusy}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" variant="accent" className="w-full sm:w-auto" disabled={regBusy}>
                  {regBusy ? "Menyimpan…" : "Daftarkan"}
                </Button>
              </div>
            </form>

            <div className="rounded-[var(--radius-md)] border border-border divide-y divide-border">
              {registered.length === 0 ? (
                <p className="px-3 py-4 text-sm text-fg-muted">
                  Belum ada email terdaftar. Tambahkan email pegawai di atas.
                </p>
              ) : (
                registered.map((r) => (
                  <div
                    key={r.email}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">
                          {r.name && !/^admin$/i.test(r.name.trim()) ? r.name : r.email.split("@")[0]}
                        </span>
                        {isAdminEmail(r.email) && <Badge variant="info">Super Admin</Badge>}
                      </div>
                      <p className="text-xs text-fg-muted truncate">{r.email}</p>
                      <p className="text-[11px] text-fg-subtle">
                        Didaftar {formatDate(r.createdAt)}
                      </p>
                    </div>
                    {!isAdminEmail(r.email) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleRemoveEmail(r.email)}
                      >
                        <Trash2 className="size-3.5" />
                        Hapus
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <Card className="border-accent/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="size-4 text-accent" />
              Persetujuan user Google baru
            </CardTitle>
            <CardDescription>
              Login Google baru tidak langsung masuk. Setujui atau tolak di sini. Setelah disetujui,
              email itu juga bisa dipakai login dengan password aplikasi.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pending.length === 0 ? (
              <p className="text-sm text-fg-muted py-2">Tidak ada permintaan tertunda.</p>
            ) : (
              pending.map((u) => (
                <div
                  key={u.userId}
                  className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-bg p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {u.image ? (
                      <img
                        src={u.image}
                        alt=""
                        className="size-10 rounded-full object-cover border border-border"
                      />
                    ) : (
                      <div className="size-10 rounded-full bg-bg-subtle flex items-center justify-center text-xs font-semibold text-fg-muted">
                        {(u.name || u.email || "?").slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{u.name || "Tanpa nama"}</p>
                      <p className="text-xs text-fg-muted truncate">{u.email}</p>
                      <p className="text-[11px] text-fg-subtle">
                        Daftar {formatDate(u.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={() => void handleDecide(u.userId, "approved")}
                    >
                      <UserCheck className="size-4" />
                      Setujui
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleDecide(u.userId, "rejected")}
                    >
                      <UserX className="size-4" />
                      Tolak
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {isAdmin && allUsers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Semua pengguna & peran</CardTitle>
            <CardDescription>
              {allUsers.length} akun. Admin utama terkunci Super Admin. User lain bisa diubah
              perannya dari menu di kanan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 rounded-[var(--radius-md)] border border-border bg-bg-subtle/50 p-3 text-[11px] text-fg-muted sm:grid-cols-2">
              {ASSIGNABLE_ROLES.map((r) => (
                <p key={r}>
                  <span className="font-medium text-fg">{ROLE_LABELS[r]}:</span> {ROLE_HINTS[r]}
                </p>
              ))}
              <p className="sm:col-span-2">
                <span className="font-medium text-fg">{ROLE_LABELS.super_admin}:</span>{" "}
                {ROLE_HINTS.super_admin} · hanya {ADMIN_EMAILS_LABEL}
              </p>
            </div>
            <div className="divide-y divide-border">
            {allUsers.map((u) => {
              const seed = isAdminEmail(u.email);
              const role: AppRole = seed ? "super_admin" : parseRole(u.role);
              const displayName =
                u.name && !/^admin$/i.test(u.name.trim()) ? u.name : u.email.split("@")[0];
              return (
              <div
                key={u.userId}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{displayName}</p>
                  <p className="text-xs text-fg-muted truncate">{u.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant={
                      role === "super_admin" || role === "admin"
                        ? "info"
                        : role === "viewer" || role === "pimpinan" || role === "auditor"
                          ? "default"
                          : "accent"
                    }
                  >
                    {ROLE_LABELS[role]}
                  </Badge>
                  <Badge
                    variant={
                      u.status === "approved"
                        ? "success"
                        : u.status === "pending"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {ACCESS_STATUS_LABELS[u.status] ?? u.status}
                  </Badge>
                </div>
                {!seed && (
                  <div className="flex flex-wrap items-center gap-2">
                    {role === "admin" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleAppointAdmin(u.email, false)}
                      >
                        Cabut admin
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => void handleAppointAdmin(u.email, true)}
                      >
                        <Shield className="size-3.5" />
                        Jadikan admin
                      </Button>
                    )}
                    <select
                    className="h-9 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-2 text-xs"
                    value={role}
                    aria-label={`Peran ${u.email}`}
                    onChange={(e) => {
                      const next = e.target.value as AppRole;
                      void (async () => {
                        try {
                          await setUserRole({ data: { email: u.email, role: next } });
                          toast.success(`${u.email} → ${ROLE_LABELS[next]}`);
                          await reload();
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : "Gagal");
                        }
                      })();
                    }}
                  >
                    {ASSIGNABLE_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                  </select>
                  </div>
                )}
              </div>
            );
            })}
            </div>
          </CardContent>
        </Card>
      )}

      {isAdmin && audits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Jejak audit</CardTitle>
            <CardDescription>Perubahan penting terakhir</CardDescription>
          </CardHeader>
          <CardContent className="space-y-0 divide-y divide-border">
            {audits.map((row) => (
              <div key={row.id} className="py-2 text-sm">
                <p className="font-medium">
                  {row.action}
                  {row.entityId ? ` · ${row.entityId}` : ""}
                </p>
                <p className="text-xs text-fg-muted">
                  {row.userEmail || row.userId || "—"} · {formatDate(row.createdAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kotak masuk</CardTitle>
          <CardDescription>
            {notifs.filter((n) => !n.isRead).length} belum dibaca
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-0 divide-y divide-border">
          {loading && (
            <p className="py-8 text-center text-sm text-fg-muted">Memuat…</p>
          )}
          {!loading && notifs.length === 0 && (
            <p className="py-8 text-center text-sm text-fg-muted">Belum ada notifikasi.</p>
          )}
          {notifs.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => void handleRead(n.id)}
              className={cn(
                "w-full text-left py-3 px-1 transition-colors hover:bg-bg-subtle/50 rounded-sm",
                !n.isRead && "bg-accent-soft/30",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg">{n.title}</p>
                  <p className="text-xs text-fg-muted mt-0.5">{n.body}</p>
                  <p className="text-[11px] text-fg-subtle mt-1">{formatDate(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-accent" />
                )}
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      <p className="text-xs text-fg-subtle text-center">
        <Link to="/" className="text-accent hover:underline">
          Kembali ke dashboard
        </Link>
      </p>
    </div>
  );
}
