import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { KopSurat } from "@/components/kop-surat";
import { VehicleKartu } from "@/components/vehicle-kartu";
import { Button } from "@/components/ui/button";
import { formatNumber, formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { computeDashboard, useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { bbmMonthlyRows, bbmTotals } from "@/lib/usage-split";
import { APP_NAME } from "@/types";

export const Route = createFileRoute("/kartu/")({ component: KartuArmadaPage });

function KartuArmadaPage() {
  const raw = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const total = useFleetStore((s) => s.totalAnggaran);
  const group = useFleetStore((s) => s.groupAnggaran);
  const fleet = useVehiclesWithStats();
  const stats = computeDashboard(raw, usages, total, group);
  const bbm = bbmTotals(bbmMonthlyRows(usages));
  const year = getAnggaranYear();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to="/kendaraan">
            <ArrowLeft className="size-4" />
            Daftar kendaraan
          </Link>
        </Button>
        <Button variant="accent" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          Cetak semua kartu
        </Button>
      </div>

      <article className="kartu-sheet overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg-elevated print:break-after-page">
        <KopSurat title="Kartu Data Armada" />
        <div className="px-6 py-8 text-center">
          <p className="text-sm text-fg-muted">
            {APP_NAME}
            <br />
            Tahun Anggaran {year}
          </p>
          <div className="mt-8 grid gap-3 text-left sm:grid-cols-4">
            <CoverStat label="Unit" value={`${stats.totalKendaraan}`} />
            <CoverStat label="Pagu" value={formatRp(stats.totalAnggaran)} />
            <CoverStat label="Terpakai" value={formatRp(stats.totalTerpakai)} />
            <CoverStat label="Sisa" value={formatRp(stats.totalSisa)} />
          </div>
          <div className="mt-3 grid gap-3 text-left sm:grid-cols-3">
            <CoverStat
              label="BBM Jan–Agt"
              value={formatRp(stats.totalTerpakaiBbm)}
              hint={`${formatNumber(bbm.liter)} liter · ${bbm.nota} nota`}
            />
            <CoverStat label="PKB" value={formatRp(stats.totalTerpakaiPkb)} />
            <CoverStat
              label="Pemeliharaan"
              value={formatRp(stats.totalTerpakaiPemeliharaan)}
              hint={`${stats.progress}% serapan total`}
            />
          </div>
        </div>
      </article>

      {fleet.map((v) => (
        <VehicleKartu key={v.id} vehicle={v} usages={usages} />
      ))}
    </div>
  );
}

function CoverStat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-bg-subtle/50 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular text-fg">{value}</p>
      {hint && <p className="text-[11px] text-fg-muted">{hint}</p>}
    </div>
  );
}
