import type { ErrorComponentProps } from "@tanstack/react-router";
import { BrandLogos } from "@/components/brand-logos";

export function AppErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
      <BrandLogos size="md" />
      <h1 className="text-lg font-semibold text-fg">Halaman gagal dibuka</h1>
      <p className="max-w-md text-sm break-words text-fg-muted">
        {error.message || "Terjadi gangguan sementara. Muat ulang halaman."}
      </p>
      <button
        type="button"
        onClick={() => {
          try {
            reset?.();
          } catch {
            /* ignore */
          }
          window.location.reload();
        }}
        className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white"
      >
        Muat ulang
      </button>
    </main>
  );
}
