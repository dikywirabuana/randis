import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { AccessSnapshot } from "@/lib/access";
import { ADMIN_EMAILS_LABEL, isAdminEmail } from "@/lib/access";
import { authEnabled, signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { syncMyAccess } from "@/lib/server/access.fns";
import { AccessProvider, adminFromSnapshot } from "@/lib/auth/access-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * After sign-in: non-admin needs approval.
 * Admin emails (diqwae@gmail.com, tbrifki001@gmail.com) ALWAYS pass — no request.
 */
export function AccessGate({
  children,
  onAccess,
}: {
  children: React.ReactNode;
  onAccess?: (a: AccessSnapshot | null) => void;
}) {
  const { user, isPending } = useCurrentUserState();
  const [access, setAccess] = useState<AccessSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clientIsAdmin = useMemo(
    () => isAdminEmail(user?.primaryEmail),
    [user?.primaryEmail],
  );

  const refresh = useCallback(async () => {
    if (!authEnabled || !user) {
      setAccess(null);
      setLoading(false);
      onAccess?.(null);
      return;
    }

    if (isAdminEmail(user.primaryEmail)) {
      const adminSnap: AccessSnapshot = {
        userId: user.id,
        email: user.primaryEmail ?? null,
        name: user.displayName ?? null,
        image: user.profileImageUrl ?? null,
        status: "approved",
        isAdmin: true,
        unreadCount: 0,
      };
      setAccess(adminSnap);
      onAccess?.(adminSnap);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading((prev) => (access ? false : prev));
    setError(null);
    try {
      const snap = await syncMyAccess();
      if (isAdminEmail(snap.email)) {
        const adminSnap: AccessSnapshot = {
          ...snap,
          status: "approved",
          isAdmin: true,
        };
        setAccess(adminSnap);
        onAccess?.(adminSnap);
      } else {
        setAccess(snap);
        onAccess?.(snap);
      }
    } catch (e) {
      if (!access) {
        setError(e instanceof Error ? e.message : "Gagal memuat status akses");
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.primaryEmail]);

  useEffect(() => {
    void refresh();
  }, [user?.id]);

  useEffect(() => {
    if (access?.status !== "pending") return;
    const t = window.setInterval(() => {
      void refresh();
    }, 12_000);
    return () => window.clearInterval(t);
  }, [access?.status, refresh]);

  const isAdminNow =
    !authEnabled || adminFromSnapshot(access, user?.primaryEmail) || clientIsAdmin;

  const wrap = (node: React.ReactNode) => (
    <AccessProvider value={{ access, isAdmin: isAdminNow }}>{node}</AccessProvider>
  );

  if (!authEnabled) {
    return wrap(children);
  }

  // Admin: langsung masuk, tanpa layar "menunggu" / "memeriksa"
  if (user && clientIsAdmin) {
    return wrap(children);
  }

  if (isPending || loading) {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
        <p className="text-sm text-fg-muted">Memeriksa akses…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
              <ShieldCheck className="size-6" />
            </div>
            <CardTitle>Login diperlukan</CardTitle>
            <CardDescription>
              Masuk dengan email/password atau Google untuk menggunakan aplikasi.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild variant="accent">
              <Link to="/login">Ke halaman login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle>Gagal memuat akses</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2">
            <Button variant="accent" onClick={() => void refresh()}>
              Coba lagi
            </Button>
            <Button variant="outline" onClick={() => void signOut()}>
              Keluar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (access?.isAdmin || access?.status === "approved" || isAdminEmail(access?.email)) {
    return wrap(children);
  }

  if (access?.status === "pending") {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-warning-soft text-warning">
              <Clock className="size-6" />
            </div>
            <CardTitle>Menunggu persetujuan admin</CardTitle>
            <CardDescription>
              Akun <strong className="text-fg">{access.email || user?.primaryEmail}</strong> sudah
              terdaftar. Akses akan aktif setelah disetujui oleh admin (
              <span className="text-fg">{ADMIN_EMAILS_LABEL}</span>).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-center text-fg-muted">
              Status dicek otomatis setiap beberapa detik. Anda juga bisa memuat ulang.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button variant="accent" onClick={() => void refresh()}>
                Periksa status
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  void signOut();
                  toast.message("Anda telah keluar");
                }}
              >
                <LogOut className="size-4" />
                Keluar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (access?.status === "rejected") {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
              <ShieldAlert className="size-6" />
            </div>
            <CardTitle>Akses ditolak</CardTitle>
            <CardDescription>
              Permintaan akses Anda ditolak oleh admin. Hubungi{" "}
              <strong className="text-fg">{ADMIN_EMAILS_LABEL}</strong> jika ini kesalahan.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut className="size-4" />
              Keluar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return wrap(
    <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-warning-soft text-warning">
            <Clock className="size-6" />
          </div>
          <CardTitle>Menunggu persetujuan admin</CardTitle>
          <CardDescription>
            Akun baru harus disetujui admin (
            <span className="text-fg">{ADMIN_EMAILS_LABEL}</span>) sebelum bisa memakai aplikasi.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-2">
          <Button variant="accent" onClick={() => void refresh()}>
            Periksa status
          </Button>
          <Button variant="outline" onClick={() => void signOut()}>
            <LogOut className="size-4" />
            Keluar
          </Button>
        </CardContent>
      </Card>
    </div>,
  );
}
