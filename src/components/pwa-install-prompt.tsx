import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  isStandaloneDisplay,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";

const DISMISS_KEY = "pwa-install-dismissed-v1";

function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Banner ajakan instal PWA — disembunyikan di halaman login agar tidak menghalangi tombol.
 */
export function PwaInstallPrompt() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (isStandaloneDisplay()) return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      /* ignore */
    }

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBip);

    if (isIos()) {
      const t = window.setTimeout(() => {
        setIosHint(true);
        setVisible(true);
      }, 2500);
      return () => {
        window.removeEventListener("beforeinstallprompt", onBip);
        window.clearTimeout(t);
      };
    }

    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  // Never cover login form
  if (pathname === "/login") return null;
  if (!visible) return null;

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    try {
      await deferred.userChoice;
    } catch {
      /* ignore */
    }
    setDeferred(null);
    setVisible(false);
  }

  function dismiss() {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-4 md:left-auto md:right-4 md:max-w-sm md:px-0">
      <div className="pointer-events-auto rounded-[var(--radius-lg)] border border-border bg-bg-elevated shadow-md p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <img
            src="/icons/icon-192.png"
            alt=""
            className="size-11 rounded-[var(--radius-md)] shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-fg leading-snug">
              Instal aplikasi di perangkat
            </p>
            <p className="mt-0.5 text-xs text-fg-muted leading-snug">
              {iosHint
                ? "Ketuk Bagikan, lalu “Tambah ke Layar Utama” agar bisa dibuka seperti aplikasi."
                : "Pasang di HP, tablet, atau komputer — buka cepat tanpa browser."}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {deferred && (
                <Button size="sm" variant="accent" onClick={() => void install()}>
                  <Download className="size-3.5" />
                  Instal
                </Button>
              )}
              {iosHint && (
                <span className="inline-flex items-center gap-1 text-[11px] text-fg-muted">
                  <Share className="size-3.5" />
                  Safari → Bagikan → Tambah ke Layar Utama
                </span>
              )}
              <Button size="sm" variant="ghost" onClick={dismiss}>
                Nanti
              </Button>
            </div>
          </div>
          <button
            type="button"
            className="text-fg-subtle hover:text-fg p-1 -mt-1 -mr-1"
            aria-label="Tutup"
            onClick={dismiss}
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
