import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Search,
  TrendingUp,
  Wrench,
} from "lucide-react";
import {
  DamageAreaPieChart,
  DamageCostBarChart,
  DamageMonthLineChart,
  UnitMonthlyBarChart,
} from "@/components/charts/lazy";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  analyzeFleetDamage,
  DAMAGE_AREA_COLORS,
  type RiskLevel,
  type UnitDamageTrend,
} from "@/lib/damage-trends";
import { formatDateShort, formatRp } from "@/lib/format";
import { useFleetStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analisis")({ component: AnalisisPage });

const RISK_BADGE: Record<RiskLevel, "success" | "warning" | "danger" | "info"> = {
  rendah: "success",
  sedang: "info",
  tinggi: "warning",
  kritis: "danger",
};

const RISK_FILTERS: { value: RiskLevel | "semua"; label: string }[] = [
  { value: "semua", label: "Semua risiko" },
  { value: "kritis", label: "Kritis" },
  { value: "tinggi", label: "Tinggi" },
  { value: "sedang", label: "Sedang" },
  { value: "rendah", label: "Rendah" },
];

function AnalisisPage() {
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState<RiskLevel | "semua">("semua");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fleet = useMemo(() => analyzeFleetDamage(vehicles, usages), [vehicles, usages]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return fleet.units
      .filter((u) => u.damageCount > 0 || u.totalEvents > 0)
      .filter((u) => (risk === "semua" ? true : u.riskLevel === risk))
      .filter((u) => {
        if (!query) return true;
        return `${u.plat} ${u.merk} ${u.jenis}`.toLowerCase().includes(query);
      });
  }, [fleet.units, q, risk]);

  const selected: UnitDamageTrend | null =
    (selectedId && fleet.units.find((u) => u.vehicleId === selectedId)) ||
    rows[0] ||
    null;

  const pieData = fleet.byArea.map((a) => ({
    name: a.label,
    value: a.count,
    biaya: a.biaya,
    color: DAMAGE_AREA_COLORS[a.area],
  }));

  const costBar = fleet.topCostUnits.map((u) => ({
    name: u.plat,
    biaya: u.totalBiayaDamage,
    count: u.damageCount,
  }));

  const monthLine = fleet.monthly.map((m) => ({
    name: m.label,
    count: m.count,
    biaya: m.biaya,
  }));

  const topRisk = fleet.units.filter((u) => u.riskLevel === "kritis" || u.riskLevel === "tinggi").slice(0, 5);
  const topArea = fleet.byArea[0];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-accent">Analitik</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          Analisis Tren Kerusakan per Unit
        </h2>
        <p className="mt-1 text-sm text-fg-muted max-w-2xl">
          Menghitung frekuensi perbaikan, ganti part, area kerusakan berulang, dan skor risiko
          setiap kendaraan berdasarkan riwayat servis & perbaikan.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={Wrench}
          label="Event kerusakan"
          value={String(fleet.totalDamageEvents)}
          hint={`${fleet.unitsWithDamage} unit terdampak`}
          tone="warning"
        />
        <Kpi
          icon={TrendingUp}
          label="Biaya kerusakan"
          value={formatRp(fleet.totalRepairCost)}
          hint="perbaikan + ganti part"
          tone="danger"
        />
        <Kpi
          icon={AlertTriangle}
          label="Risiko tinggi / kritis"
          value={String(fleet.highRiskUnits)}
          hint="perlu perhatian prioritas"
          tone="danger"
        />
        <Kpi
          icon={Activity}
          label="Unit berulang"
          value={String(fleet.recurringUnits)}
          hint="area rusak ≥2 kali"
          tone="accent"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Area Kerusakan Armada</CardTitle>
            <CardDescription>Distribusi jenis kerusakan</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <EmptyChart />
            ) : (
              <>
                <DamageAreaPieChart data={pieData} />
                <div className="mt-2 flex flex-wrap gap-2 justify-center">
                  {pieData.slice(0, 6).map((d) => (
                    <span
                      key={d.name}
                      className="inline-flex items-center gap-1.5 text-[11px] text-fg-muted"
                    >
                      <span className="size-2 rounded-full" style={{ background: d.color }} />
                      {d.name} ({d.value})
                    </span>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Biaya Kerusakan Tertinggi</CardTitle>
            <CardDescription>Top unit by biaya perbaikan</CardDescription>
          </CardHeader>
          <CardContent>
            {costBar.length === 0 ? <EmptyChart /> : <DamageCostBarChart data={costBar} />}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Tren Bulanan</CardTitle>
            <CardDescription>Jumlah event kerusakan per bulan</CardDescription>
          </CardHeader>
          <CardContent>
            {monthLine.length === 0 ? <EmptyChart /> : <DamageMonthLineChart data={monthLine} />}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="space-y-3">
            <div>
              <CardTitle>Peringkat Risiko per Unit</CardTitle>
              <CardDescription>
                Klik baris untuk detail tren unit · {rows.length} unit
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
                <Input
                  className="pl-9"
                  placeholder="Cari plat / merk..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RISK_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setRisk(f.value)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                      risk === f.value
                        ? "bg-primary text-primary-fg"
                        : "bg-bg-subtle text-fg-muted hover:bg-border",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto table-scroll p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-y border-border bg-bg-subtle/50 text-[11px] uppercase tracking-wide text-fg-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Plat</th>
                  <th className="px-2 py-2 font-medium">Event</th>
                  <th className="px-2 py-2 font-medium">Area utama</th>
                  <th className="px-2 py-2 font-medium text-right">Biaya</th>
                  <th className="px-2 py-2 font-medium">Risiko</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-sm text-fg-muted">
                      Tidak ada unit yang cocok.
                    </td>
                  </tr>
                )}
                {rows.map((u) => (
                  <tr
                    key={u.vehicleId}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-bg-subtle/60",
                      selected?.vehicleId === u.vehicleId && "bg-accent-soft/50",
                    )}
                    onClick={() => setSelectedId(u.vehicleId)}
                  >
                    <td className="px-3 py-3">
                      <p className="font-semibold text-fg">{u.plat}</p>
                      <p className="text-xs text-fg-muted truncate max-w-[10rem]">
                        {u.merk} {u.jenis}
                      </p>
                      {u.recurring.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {u.recurring.slice(0, 2).map((r) => (
                            <span
                              key={r.area}
                              className="rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning"
                            >
                              {r.label}×{r.count}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <span className="tabular font-medium">{u.damageCount}</span>
                      <span className="text-xs text-fg-muted"> / {u.totalEvents}</span>
                    </td>
                    <td className="px-2 py-3">
                      {u.topArea ? (
                        <span className="inline-flex items-center gap-1.5 text-xs">
                          <span
                            className="size-2 rounded-full"
                            style={{ background: DAMAGE_AREA_COLORS[u.topArea] }}
                          />
                          {u.byArea[0]?.label} ({u.topAreaCount}x)
                        </span>
                      ) : (
                        <span className="text-xs text-fg-subtle">—</span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-right tabular font-medium">
                      {formatRp(u.totalBiayaDamage)}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        <Badge variant={RISK_BADGE[u.riskLevel]}>
                          {u.riskLevel} · {u.riskScore}
                        </Badge>
                        <div className="h-1.5 w-16 rounded-full bg-bg-subtle overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              u.riskLevel === "kritis" && "bg-danger",
                              u.riskLevel === "tinggi" && "bg-warning",
                              u.riskLevel === "sedang" && "bg-info",
                              u.riskLevel === "rendah" && "bg-success",
                            )}
                            style={{ width: `${u.riskScore}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              {selected ? (
                <>
                  Tren unit{" "}
                  <Link
                    to="/kendaraan/$id"
                    params={{ id: selected.vehicleId }}
                    className="text-accent hover:underline"
                  >
                    {selected.plat}
                  </Link>
                </>
              ) : (
                "Detail unit"
              )}
            </CardTitle>
            <CardDescription>
              {selected
                ? `${selected.merk} ${selected.jenis} · skor ${selected.riskScore}`
                : "Pilih unit dari tabel"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selected && (
              <p className="text-sm text-fg-muted py-8 text-center">Belum ada unit dipilih.</p>
            )}
            {selected && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <StatBox label="Kerusakan" value={String(selected.damageCount)} />
                  <StatBox label="Biaya rusak" value={formatRp(selected.totalBiayaDamage)} />
                  <StatBox label="Servis rutin" value={String(selected.serviceCount)} />
                  <StatBox
                    label="Rata interval"
                    value={
                      selected.avgDaysBetweenDamage != null
                        ? `${selected.avgDaysBetweenDamage} hari`
                        : "—"
                    }
                  />
                </div>

                {selected.lastDamageDate && (
                  <p className="text-xs text-fg-muted">
                    Terakhir: <strong className="text-fg">{selected.lastDamageJenis}</strong> ·{" "}
                    {formatDateShort(selected.lastDamageDate)}
                  </p>
                )}

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-fg-muted mb-2">
                    Komposisi area
                  </p>
                  {selected.byArea.length === 0 ? (
                    <p className="text-sm text-fg-subtle">Belum ada kerusakan tercatat.</p>
                  ) : (
                    <div className="space-y-2">
                      {selected.byArea.map((a) => {
                        const pct =
                          selected.damageCount > 0
                            ? Math.round((a.count / selected.damageCount) * 100)
                            : 0;
                        return (
                          <div key={a.area}>
                            <div className="flex justify-between text-xs mb-0.5">
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className="size-2 rounded-full"
                                  style={{ background: DAMAGE_AREA_COLORS[a.area] }}
                                />
                                {a.label}
                              </span>
                              <span className="text-fg-muted tabular">
                                {a.count}x · {formatRp(a.biaya)} · {pct}%
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-bg-subtle overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${pct}%`,
                                  background: DAMAGE_AREA_COLORS[a.area],
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {selected.recurring.length > 0 && (
                  <div className="rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft/40 p-3">
                    <p className="text-xs font-semibold text-warning flex items-center gap-1.5">
                      <AlertTriangle className="size-3.5" />
                      Kerusakan berulang
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {selected.recurring.map((r) => (
                        <li key={r.area} className="text-xs text-fg">
                          <strong>{r.label}</strong> {r.count}x · {formatRp(r.totalBiaya)}
                          <span className="block text-fg-muted">
                            {r.dates.map(formatDateShort).join(" → ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selected.monthly.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-fg-muted mb-2">
                      Event per bulan
                    </p>
                    <UnitMonthlyBarChart data={selected.monthly} />
                  </div>
                )}

                <Link
                  to="/kendaraan/$id"
                  params={{ id: selected.vehicleId }}
                  className="inline-flex text-sm font-medium text-accent hover:underline"
                >
                  Buka detail & riwayat lengkap →
                </Link>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Temuan utama</CardTitle>
          <CardDescription>Ringkasan otomatis untuk prioritas pemeliharaan</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-fg">
          {topArea ? (
            <p>
              Area kerusakan terbanyak:{" "}
              <strong>
                {topArea.label} ({topArea.count}x · {formatRp(topArea.biaya)})
              </strong>
            </p>
          ) : (
            <p className="text-fg-muted">Belum ada data kerusakan untuk dianalisis.</p>
          )}
          {topRisk.length > 0 && (
            <p>
              Prioritas unit:{" "}
              {topRisk.map((u, i) => (
                <span key={u.vehicleId}>
                  {i > 0 && ", "}
                  <Link
                    to="/kendaraan/$id"
                    params={{ id: u.vehicleId }}
                    className="font-medium text-accent hover:underline"
                  >
                    {u.plat}
                  </Link>
                  <span className="text-fg-muted text-xs"> ({u.riskLevel})</span>
                </span>
              ))}
            </p>
          )}
          <p className="text-xs text-fg-muted">
            {fleet.recurringUnits} unit memiliki area kerusakan berulang · total biaya kerusakan{" "}
            {formatRp(fleet.totalRepairCost)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-48 items-center justify-center text-sm text-fg-muted">
      Belum ada data untuk ditampilkan
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
  tone: "warning" | "danger" | "accent";
}) {
  const toneCls =
    tone === "warning"
      ? "bg-warning-soft text-warning"
      : tone === "danger"
        ? "bg-danger-soft text-danger"
        : "bg-accent-soft text-accent";
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-bg-elevated px-4 py-3">
      <div className={`inline-flex size-8 items-center justify-center rounded-full ${toneCls}`}>
        <Icon className="size-4" />
      </div>
      <p className="mt-2 text-xs text-fg-muted">{label}</p>
      <p className="tabular text-lg font-semibold leading-tight">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-fg-subtle">{hint}</p>}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-sm)] border border-border bg-bg px-2.5 py-2">
      <p className="text-[10px] uppercase tracking-wide text-fg-muted">{label}</p>
      <p className="tabular text-sm font-semibold mt-0.5">{value}</p>
    </div>
  );
}
