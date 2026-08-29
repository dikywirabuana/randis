import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Car,
  Fuel,
  Printer,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { BrandLogos } from "@/components/brand-logos";
import { BudgetBar } from "@/components/budget-bar";
import { CategoryBarChart, MonthlyBarChart, StatusPieChart } from "@/components/charts/lazy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { collectTaxAlerts } from "@/lib/tax";
import { vehicleHealth } from "@/lib/health";
import { computeDashboard, useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { formatNumber, formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { bbmMonthlyRows, bbmTotals } from "@/lib/usage-split";
import { APP_ORG, CATEGORY_LABELS } from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pimpinan")({ component: PimpinanPage });

function PimpinanPage() {
  const raw = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const total = useFleetStore((s) => s.totalAnggaran);
  const group = useFleetStore((s) => s.groupAnggaran);
  const fleet = useVehiclesWithStats();
  const stats = computeDashboard(raw, usages, total, group);
  const tax = collectTaxAlerts(raw);
  const healths = fleet.map((v) => ({ v, h: vehicleHealth(v) }));
  const avgHealth = Math.round(
    healths.reduce((s, x) => s + x.h.score, 0) / Math.max(1, healths.length),
  );
  const risiko = healths.filter((x) => x.h.tone === "prioritas").length;
  const perhatian = healths.filter((x) => x.h.tone === "perhatian").length;
  const pajakBad = tax.filter((t) => t.kind === "pajak" && t.status === "terlambat").length;
  const stnkBad = tax.filter((t) => t.kind === "stnk" && (t.status === "terlambat" || t.status === "segera")).length;
  const mahal = [...fleet].sort((a, b) => b.terpakai - a.terpakai).slice(0, 6);
  const borosBbm = [...fleet].sort((a, b) => b.terpakaiBbm - a.terpakaiBbm).slice(0, 6);
  const bbm = bbmTotals(bbmMonthlyRows(usages));

  const pieData = [
    { name: "Belum", value: stats.belum, color: "#8b939e" },
    { name: "Sebagian", value: stats.sebagian, color: "#0d7377" },
    { name: "Habis", value: stats.habis, color: "#a16207" },
    { name: "Over", value: stats.over, color: "#b42318" },
  ].filter((d) => d.value > 0);

  const catData = stats.byCategory
    .filter((c) => c.count > 0)
    .map((c) => ({
      name: CATEGORY_LABELS[c.kategori].replace("Kendaraan ", ""),
      terpakai: c.terpakai,
      anggaran: c.anggaran,
      count: c.count,
    }));

  const monthData =
    stats.byMonth.length > 0
      ? stats.byMonth
      : [{ key: `${getAnggaranYear()}-01`, label: "Jan", total: 0 }];

  const komponenPie = [
    { name: "BBM", value: stats.totalTerpakaiBbm, color: "#0f766e" },
    { name: "PKB", value: stats.totalTerpakaiPkb, color: "#1d4ed8" },
    { name: "Pemeliharaan", value: stats.totalTerpakaiPemeliharaan, color: "#a16207" },
  ].filter((d) => d.value > 0);

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-accent/20 bg-[linear-gradient(135deg,var(--color-bg-elevated),color-mix(in_srgb,var(--color-accent)_12%,var(--color-bg-elevated)))]">
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-7">
          <div className="flex items-start gap-4">
            <div className="hidden rounded-[var(--radius-md)] border border-border bg-bg-elevated px-3 py-2 sm:flex">
              <BrandLogos size="md" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                {APP_ORG} · Executive
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                Dashboard Pimpinan
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Kondisi armada TA {getAnggaranYear()} · tanpa form input
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="bg-bg-elevated/80">
            <Link to="/kartu">
              <Printer className="size-3.5" />
              Cetak kartu armada
            </Link>
          </Button>
        </div>
        <div className="border-t border-border/70 px-5 py-4 sm:px-7">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <p className="text-sm text-fg-muted">Serapan anggaran</p>
            <p className="text-2xl font-semibold tabular">{stats.progress}%</p>
          </div>
          <BudgetBar progress={stats.progress} size="lg" />
          <p className="mt-2 text-xs text-fg-muted">
            Realisasi {formatRp(stats.totalTerpakai)} dari pagu {formatRp(stats.totalAnggaran)}
          </p>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Kpi label="Armada" value={`${stats.totalKendaraan}`} hint="unit berpagu" icon={Car} />
        <Kpi label="Pagu TA" value={formatRp(stats.totalAnggaran)} icon={Wallet} tone="accent" />
        <Kpi label="Realisasi" value={formatRp(stats.totalTerpakai)} icon={TrendingUp} />
        <Kpi label="Kesehatan" value={`${avgHealth}`} hint="skor rata-rata" icon={ShieldCheck} tone="success" />
        <Kpi
          label="Over budget"
          value={String(stats.over)}
          hint={stats.over ? formatRp(stats.totalKelebihan) : "aman"}
          icon={AlertTriangle}
          tone={stats.over ? "danger" : "default"}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <KomponenTile
          title="BBM"
          terpakai={stats.totalTerpakaiBbm}
          pagu={stats.totalPaguBbm}
          progress={stats.progressBbm}
          hint={`${formatNumber(bbm.liter)} liter · ${bbm.nota} nota · Jan–Agt`}
          href="/bbm"
        />
        <KomponenTile
          title="PKB / Pajak"
          terpakai={stats.totalTerpakaiPkb}
          pagu={stats.totalPaguPkb}
          progress={
            stats.totalPaguPkb > 0
              ? Math.round((stats.totalTerpakaiPkb / stats.totalPaguPkb) * 100)
              : 0
          }
          hint={`${pajakBad} pajak terlambat · ${stnkBad} STNK bermasalah`}
          href="/pajak-stnk"
        />
        <KomponenTile
          title="Pemeliharaan"
          terpakai={stats.totalTerpakaiPemeliharaan}
          pagu={stats.totalPaguPemeliharaan}
          progress={
            stats.totalPaguPemeliharaan > 0
              ? Math.round((stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan) * 100)
              : 0
          }
          hint={`${risiko} unit prioritas · ${perhatian} perlu perhatian`}
          href="/rekap"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Realisasi per bulan</CardTitle>
          <CardDescription>BBM + pajak + pemeliharaan yang sudah diposting</CardDescription>
        </CardHeader>
        <CardContent>
          <MonthlyBarChart data={monthData} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status pemakaian unit</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusPieChart data={pieData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Komposisi belanja</CardTitle>
            <CardDescription>BBM · PKB · pemeliharaan</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusPieChart data={komponenPie} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Anggaran vs realisasi per kelompok</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryBarChart data={catData} />
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Unit biaya tertinggi</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {mahal.map((v) => (
              <Link
                key={v.id}
                to="/kendaraan/$id"
                params={{ id: v.id }}
                className="-mx-1 flex items-center justify-between rounded px-1 py-2.5 text-sm hover:bg-bg-subtle/50"
              >
                <span className="min-w-0 truncate">
                  <span className="font-medium">{v.plat}</span>
                  <span className="text-fg-muted"> · {v.merk}</span>
                </span>
                <span className="shrink-0 font-medium tabular">{formatRp(v.terpakai)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Fuel className="size-4 text-accent" />
              BBM tertinggi
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {borosBbm.map((v) => (
              <Link
                key={v.id}
                to="/kendaraan/$id"
                params={{ id: v.id }}
                className="-mx-1 flex items-center justify-between rounded px-1 py-2.5 text-sm hover:bg-bg-subtle/50"
              >
                <span className="font-medium">{v.plat}</span>
                <span className="text-fg-muted tabular">{formatRp(v.terpakaiBbm)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Car;
  tone?: "default" | "accent" | "success" | "danger";
}) {
  const tones = {
    default: "bg-bg-subtle text-fg-muted",
    accent: "bg-accent-soft text-accent",
    success: "bg-success-soft text-success",
    danger: "bg-danger-soft text-danger",
  };
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-muted">{label}</p>
          <p className="mt-1 truncate text-xl font-semibold tabular">{value}</p>
          {hint && <p className="mt-0.5 text-[11px] text-fg-subtle">{hint}</p>}
        </div>
        <div className={cn("flex size-9 items-center justify-center rounded-md", tones[tone])}>
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
  );
}

function KomponenTile({
  title,
  terpakai,
  pagu,
  progress,
  hint,
  href,
}: {
  title: string;
  terpakai: number;
  pagu: number;
  progress: number;
  hint?: string;
  href: "/bbm" | "/pajak-stnk" | "/rekap";
}) {
  return (
    <Link to={href} className="block">
      <Card className="h-full transition-colors hover:border-accent/50">
        <CardContent className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{title}</p>
            <span className="text-sm font-semibold tabular text-accent">{progress}%</span>
          </div>
          <p className="text-xl font-semibold tabular">{formatRp(terpakai)}</p>
          <BudgetBar progress={progress} />
          <p className="text-[11px] text-fg-muted">Pagu {formatRp(pagu)}{hint ? ` · ${hint}` : ""}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
