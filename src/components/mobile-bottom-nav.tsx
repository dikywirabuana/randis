import { Link, useRouterState } from "@tanstack/react-router";
import {
  Car,
  Fuel,
  LayoutDashboard,
  Menu,
  PlusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Beranda", icon: LayoutDashboard, match: (p: string) => p === "/" },
  {
    to: "/kendaraan",
    label: "Armada",
    icon: Car,
    match: (p: string) => p.startsWith("/kendaraan"),
  },
  {
    to: "/input",
    label: "Input",
    icon: PlusCircle,
    match: (p: string) => p.startsWith("/input"),
    accent: true,
  },
  {
    to: "/bbm",
    label: "BBM",
    icon: Fuel,
    match: (p: string) => p.startsWith("/bbm"),
  },
] as const;

/**
 * Bottom tab bar for phones — primary destinations within thumb reach.
 * “Lainnya” opens the full side drawer (handled by parent via onMore).
 */
export function MobileBottomNav({ onMore }: { onMore: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      className="no-print md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg-elevated/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      aria-label="Navigasi utama"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {ITEMS.map(({ to, label, icon: Icon, match, ...rest }) => {
          const accent = "accent" in rest && rest.accent;
          const active = match(pathname);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition-colors",
                active ? "text-accent" : "text-fg-muted",
              )}
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full transition-colors",
                  accent && "bg-accent text-accent-fg shadow-sm",
                  !accent && active && "bg-accent-soft",
                  !accent && !active && "bg-transparent",
                )}
              >
                <Icon className={cn("size-5", accent && "size-5")} />
              </span>
              <span className="truncate max-w-full">{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onMore}
          className="flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-fg-muted"
        >
          <span className="flex size-9 items-center justify-center rounded-full">
            <Menu className="size-5" />
          </span>
          <span>Lainnya</span>
        </button>
      </div>
    </nav>
  );
}
