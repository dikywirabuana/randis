import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Activity,
  Bell,
  Car,
  FileBarChart2,
  ClipboardCheck,
  Fuel,
  LayoutDashboard,
  LogIn,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Receipt,
  Settings2,
  ShieldCheck,
  TrendingUp,
  Wrench,
  X,
} from "lucide-react";
import { AccessGate } from "@/components/access-gate";
import { BrandLogos } from "@/components/brand-logos";
import { DriveAutoSync, DriveStatusChip } from "@/components/drive-sync";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { NotificationsBell } from "@/components/notifications-bell";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { RedirectToSignIn, SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { authEnabled } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { anggaranYearLabel } from "@/lib/anggaran-year";
import { useAccess } from "@/lib/auth/access-context";
import { useFleetHydrated, useFleetStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { APP_NAME_SHORT, APP_ORG, APP_COPYRIGHT } from "@/types";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/kendaraan", label: "Daftar Kendaraan", icon: Car },
  { to: "/analisis", label: "Tren Kerusakan", icon: Activity },
  { to: "/pajak-stnk", label: "Pajak & STNK", icon: ShieldCheck },
  { to: "/bbm", label: "BBM", icon: Fuel },
  { to: "/pemeliharaan", label: "Pemeliharaan", icon: Wrench },
  { to: "/pimpinan", label: "Dashboard Pimpinan", icon: TrendingUp },
  { to: "/verifikasi", label: "Verifikasi", icon: ClipboardCheck },
  { to: "/keuangan", label: "Pengajuan Keuangan", icon: Receipt },
  { to: "/subsidi", label: "Redistribusi Pagu", icon: ArrowLeftRight },
  { to: "/input", label: "Input Servis", icon: PlusCircle },
  { to: "/notifikasi", label: "Notifikasi", icon: Bell },
  { to: "/manajemen", label: "Manajemen", icon: Settings2 },
  { to: "/rekap", label: "Rekap & Export", icon: FileBarChart2 },
] as const;

function PersistFailBanner() {
  const persistOk = useFleetStore((s) => s.persistOk);
  if (persistOk) return null;
  return (
    <div className="mb-3 rounded-[var(--radius-sm)] border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger">
      Gagal menyimpan di perangkat ini. Input terakhir masih tampil, tetapi bisa hilang jika
      halaman ditutup. Kurangi data browser atau coba lagi.
    </div>
  );
}

function AuthSlot() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return <div className="h-8 w-8 sm:w-24 animate-pulse rounded-full bg-bg-subtle" />;
  }
  if (user) {
    return (
      <div className="flex items-center max-w-[40vw] sm:max-w-none overflow-hidden">
        <UserButton />
      </div>
    );
  }
  return (
    <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
      <Link to="/login">
        <LogIn className="size-3.5" />
        <span className="hidden sm:inline">Masuk</span>
      </Link>
    </Button>
  );
}

function NavLinks({
  pathname,
  onNavigate,
  dark,
  collapsed,
}: {
  pathname: string;
  onNavigate?: () => void;
  dark?: boolean;
  collapsed?: boolean;
}) {
  const { canEdit, canManageMaster, canVerify, isAdmin } = useAccess();
  const items = NAV.filter((item) => {
    if (item.to === "/input") return canEdit;
    if (item.to === "/manajemen") return canManageMaster;
    if (item.to === "/verifikasi") return canVerify || canEdit || isAdmin;
    if (item.to === "/subsidi") return canManageMaster;
    return true;
  });
  return (
    <nav className="flex flex-col gap-0.5 px-2">
      {items.map((item) => {
        const active =
          item.to === "/"
            ? pathname === "/"
            : pathname === item.to || pathname.startsWith(`${item.to}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={item.label}
            className={cn(
              "flex items-center rounded-[var(--radius-sm)] text-sm font-medium transition-colors",
              collapsed ? "justify-center px-0 py-2.5" : "gap-2.5 px-3 py-1.5",
              dark
                ? active
                  ? "bg-white/15 text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
                : active
                  ? "bg-accent-soft text-accent"
                  : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function ShellChrome({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const yearLabel = anggaranYearLabel();

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("dishub-nav-collapsed") === "1");
    } catch {
      /* ignore */
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem("dishub-nav-collapsed", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return (
    <div className="flex min-h-[calc(100dvh-var(--grok-banner-h,0px))] bg-bg">
      <aside
        className={cn(
          "no-print hidden shrink-0 flex-col bg-[var(--color-sidebar,#12363a)] text-white transition-[width] duration-200 md:flex",
          collapsed ? "w-[4.25rem]" : "w-60",
        )}
      >
        <div className={cn("flex items-center border-b border-white/10 py-3", collapsed ? "justify-center px-2" : "gap-2 px-3")}>
          <BrandLogos size="sm" />
        </div>
        {!collapsed && (
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-white/55">
              {APP_ORG}
            </p>
            <p className="mt-0.5 text-sm font-semibold leading-snug">{APP_NAME_SHORT}</p>
          </div>
        )}
        <div className="flex-1 overflow-y-auto py-2">
          <NavLinks pathname={pathname} dark collapsed={collapsed} />
        </div>
        <div className={cn("border-t border-white/10 p-2", collapsed && "flex justify-center")}>
          <button
            type="button"
            onClick={toggleCollapsed}
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-2 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white"
            title={collapsed ? "Tampilkan menu" : "Sembunyikan menu"}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {!collapsed && <span>Sembunyikan menu</span>}
          </button>
          {!collapsed && (
            <p className="mt-1 px-1 text-center text-[10px] tracking-wide text-white/45">
              {APP_COPYRIGHT}
            </p>
          )}
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,86vw)] flex-col bg-[var(--color-sidebar,#12363a)] text-white shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <BrandLogos size="sm" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
                aria-label="Tutup"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3">
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} dark />
            </div>
            <div className="space-y-2 border-t border-white/10 p-4">
              <SignedIn>
                <div className="text-white [&_button]:text-white/80 [&_span]:text-white">
                  <UserButton />
                </div>
              </SignedIn>
              <SignedOut>
                <Button asChild variant="outline" className="w-full text-fg-on-dark border-white/20">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    <LogIn className="size-4" />
                    Masuk
                  </Link>
                </Button>
              </SignedOut>
              <p className="pt-1 text-center text-[10px] tracking-wide text-white/45">
                {APP_COPYRIGHT}
              </p>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col max-w-full">
        <header className="no-print sticky top-[var(--grok-banner-h,0px)] z-30 flex h-12 items-center gap-1.5 border-b border-border bg-bg-elevated/95 px-2 backdrop-blur-sm sm:gap-2 sm:px-3 md:gap-3 md:px-4 pt-[env(safe-area-inset-top)]">
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden shrink-0"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
          >
            <Menu className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="hidden md:inline-flex shrink-0"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Tampilkan menu" : "Sembunyikan menu"}
            title={collapsed ? "Tampilkan menu" : "Sembunyikan menu"}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </Button>
          <div className="md:hidden shrink-0">
            <BrandLogos size="xs" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xs font-semibold text-fg truncate sm:text-sm md:text-base">
              <span className="sm:hidden">PK Dishub Banten</span>
              <span className="hidden sm:inline">
                Pemeliharaan Kendaraan Dinas Perhubungan Provinsi Banten
              </span>
            </h1>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs text-fg-muted shrink-0">
            <span className="inline-flex size-2 rounded-full bg-success" />
            {yearLabel}
          </div>
          <DriveStatusChip />
          <NotificationsBell />
          <AuthSlot />
          <ThemeToggle />
        </header>

        <main className="flex-1 w-full max-w-full p-3 sm:p-4 md:p-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-6 overflow-x-hidden">
          <PersistFailBanner />
          {children}
        </main>
      </div>

      <MobileBottomNav onMore={() => setOpen(true)} />
      <PwaInstallPrompt />
      <DriveAutoSync />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const fleetReady = useFleetHydrated();

  if (pathname === "/login") {
    return (
      <>
        {children}
        <PwaInstallPrompt />
      </>
    );
  }

  if (!fleetReady) {
    return (
      <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center rounded-[var(--radius-md)] bg-white px-4 py-3 dark:bg-bg-elevated">
            <BrandLogos size="md" />
          </div>
          <div className="h-2 w-40 animate-pulse rounded-full bg-bg-subtle" />
          <p className="text-xs text-fg-muted">Memuat data tersimpan…</p>
        </div>
      </div>
    );
  }

  if (authEnabled) {
    if (isPending) {
      return (
        <div className="min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg px-4">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center rounded-[var(--radius-md)] bg-white px-4 py-3 dark:bg-bg-elevated">
              <BrandLogos size="md" />
            </div>
            <div className="h-2 w-40 animate-pulse rounded-full bg-bg-subtle" />
            <p className="text-xs text-fg-muted">Memeriksa sesi…</p>
          </div>
        </div>
      );
    }
    if (!user) {
      return <RedirectToSignIn />;
    }
    return (
      <AccessGate>
        <ShellChrome>{children}</ShellChrome>
      </AccessGate>
    );
  }

  return <ShellChrome>{children}</ShellChrome>;
}
