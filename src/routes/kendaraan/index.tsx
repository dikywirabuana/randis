import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Printer } from "lucide-react";
import { BudgetBar } from "@/components/budget-bar";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateShort, formatRp, formatRpShort } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ASSET_GROUPS } from "@/lib/asset-groups";
import { filterVehicles, useVehiclesWithStats } from "@/lib/store";
import type { UsageStatus, VehicleCategory, VehicleWithStats } from "@/types";

export const Route = createFileRoute("/kendaraan/")({ component: KendaraanListPage });

const STATUS_FILTERS: { value: UsageStatus | "semua"; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "belum", label: "Belum Dipakai" },
  { value: "sebagian", label: "Sebagian" },
  { value: "habis", label: "Habis" },
  { value: "over", label: "Over Budget" },
];

function VehicleTable({ rows }: { rows: VehicleWithStats[] }) {
  const totPagu = rows.reduce((s, v) => s + v.anggaran, 0);
  const totPakai = rows.reduce((s, v) => s + v.terpakai, 0);
  const totSisa = Math.max(0, totPagu - totPakai);
  const totOver = rows.reduce((s, v) => s + v.kelebihan, 0);
  const totBbm = rows.reduce((s, v) => s + (v.paguBbm || 0), 0);
  const totPkb = rows.reduce((s, v) => s + (v.paguPkb || 0), 0);
  const totPem = rows.reduce((s, v) => s + (v.paguPemeliharaan || 0), 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] text-sm">
        <thead>
          <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
            <th className="px-5 py-3 font-medium">No</th>
            <th className="px-3 py-3 font-medium">Plat Nomor</th>
            <th className="px-3 py-3 font-medium">Merk / Jenis</th>
            <th className="px-3 py-3 font-medium">Tahun</th>
            <th className="px-3 py-3 font-medium">Riwayat</th>
            <th className="px-3 py-3 font-medium text-right">Anggaran</th>
            <th className="px-3 py-3 font-medium text-right">Terpakai</th>
            <th className="px-3 py-3 font-medium text-right">Sisa</th>
            <th className="px-3 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={9} className="px-5 py-8 text-center text-fg-muted">
                Tidak ada kendaraan di kelompok ini.
              </td>
            </tr>
          )}
          {rows.map((v, i) => (
            <tr
              key={v.id}
              className="border-b border-border/70 transition-colors hover:bg-bg-subtle/50"
            >
              <td className="px-5 py-3 tabular text-fg-muted">{i + 1}</td>
              <td className="px-3 py-3">
                <Link
                  to="/kendaraan/$id"
                  params={{ id: v.id }}
                  className="font-semibold text-accent hover:underline"
                >
                  {v.plat}
                </Link>
              </td>
              <td className="px-3 py-3">
                <div className="font-medium">{v.merk}</div>
                <div className="text-xs text-fg-muted">{v.jenis}</div>
              </td>
              <td className="px-3 py-3 tabular text-fg-muted">{v.tahun}</td>
              <td className="px-3 py-3">
                {v.usageCount > 0 ? (
                  <div>
                    <span className="font-medium tabular">{v.usageCount}x</span>
                    <div className="text-[11px] text-fg-muted max-w-[10rem] truncate">
                      {v.lastServiceJenis}
                      {v.lastServiceDate ? ` · ${formatDateShort(v.lastServiceDate)}` : ""}
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-fg-subtle">Belum ada</span>
                )}
              </td>
              <td className="px-3 py-3 text-right">
                <div className="tabular">{formatRp(v.anggaran)}</div>
                <div className="text-[11px] leading-snug text-fg-muted">
                  BBM {formatRpShort(v.paguBbm)}
                  <br />
                  PKB {formatRpShort(v.paguPkb)} · Pelihara {formatRpShort(v.paguPemeliharaan)}
                </div>
              </td>
              <td className="px-3 py-3 text-right tabular font-medium">{formatRp(v.terpakai)}</td>
              <td className="px-3 py-3 text-right tabular text-fg-muted">{formatRp(v.sisa)}</td>
              <td className="px-3 py-3">
                <div className="space-y-1.5 min-w-28">
                  <StatusBadge status={v.status} />
                  <BudgetBar progress={v.progress} size="sm" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="border-t-2 border-border bg-bg-subtle/70 text-sm font-semibold">
              <td className="px-5 py-3" colSpan={5}>
                Total {rows.length} unit
                <span className="ml-2 text-[11px] font-normal text-fg-muted">
                  BBM {formatRpShort(totBbm)} · PKB {formatRpShort(totPkb)} · Pelihara{" "}
                  {formatRpShort(totPem)}
                </span>
              </td>
              <td className="px-3 py-3 text-right tabular">{formatRp(totPagu)}</td>
              <td className="px-3 py-3 text-right tabular">{formatRp(totPakai)}</td>
              <td className="px-3 py-3 text-right tabular">
                {formatRp(totSisa)}
                {totOver > 0 && (
                  <div className="text-[11px] font-normal text-danger">over {formatRp(totOver)}</div>
                )}
              </td>
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function KendaraanListPage() {
  const vehicles = useVehiclesWithStats();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<UsageStatus | "semua">("semua");
  const [kategori, setKategori] = useState<VehicleCategory | "semua">("semua");

  const filtered = useMemo(
    () => filterVehicles(vehicles, { q, status, kategori }),
    [vehicles, q, status, kategori],
  );

  const groupCounts = useMemo(() => {
    const base = filterVehicles(vehicles, { q, status, kategori: "semua" });
    return Object.fromEntries(
      ASSET_GROUPS.map((g) => [g.id, base.filter((v) => v.kategori === g.id).length]),
    ) as Record<VehicleCategory, number>;
  }, [vehicles, q, status]);

  const activeGroup = ASSET_GROUPS.find((g) => g.id === kategori);
  const totPagu = filtered.reduce((s, v) => s + v.anggaran, 0);
  const totPakai = filtered.reduce((s, v) => s + v.terpakai, 0);
  const totSisa = Math.max(0, totPagu - totPakai);
  const totOver = filtered.reduce((s, v) => s + v.kelebihan, 0);
  const fleetPagu = vehicles.reduce((s, v) => s + v.anggaran, 0);
  const fleetPakai = vehicles.reduce((s, v) => s + v.terpakai, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">Armada</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Daftar Kendaraan</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Total armada sama dengan dashboard · pagu unit = BBM + PKB + pemeliharaan ·{" "}
            {vehicles.length} unit · pagu {formatRp(fleetPagu)} · terpakai {formatRp(fleetPakai)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/kartu">
              <Printer className="size-3.5" />
              Cetak kartu armada
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <CardTitle className="sr-only">Filter</CardTitle>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
            <Input
              className="pl-9"
              placeholder="Cari plat, merk, jenis, pemegang..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatus(f.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  status === f.value
                    ? "bg-primary text-primary-fg"
                    : "bg-bg-subtle text-fg-muted hover:bg-border",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setKategori("semua")}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                kategori === "semua"
                  ? "bg-accent text-white"
                  : "bg-bg-subtle text-fg-muted hover:bg-border",
              )}
            >
              Semua
              <span className="ml-1 tabular opacity-80">{vehicles.length}</span>
            </button>
            {ASSET_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setKategori(g.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  kategori === g.id
                    ? "bg-accent text-white"
                    : "bg-bg-subtle text-fg-muted hover:bg-border",
                )}
              >
                {g.short}
                <span className="ml-1 tabular opacity-80">{groupCounts[g.id] ?? 0}</span>
              </button>
            ))}
          </div>
        </CardHeader>
      </Card>

      <Card className="overflow-hidden">
        {activeGroup ? (
          <CardHeader className="border-b border-border bg-bg-subtle/40 py-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <CardTitle className="text-base">{activeGroup.label}</CardTitle>
                <p className="mt-0.5 text-[11px] text-fg-muted">
                  Kode rekening {activeGroup.kodeRekening} · Sub kegiatan {activeGroup.subKegiatan}
                </p>
                <p className="mt-0.5 max-w-2xl text-[11px] leading-snug text-fg-subtle">
                  {activeGroup.subKegiatanNama}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium tabular text-fg">{filtered.length} unit</p>
                <p className="text-[11px] tabular text-fg-muted">Pagu {formatRp(totPagu)}</p>
                <p className="text-[11px] tabular text-fg-muted">Terpakai {formatRp(totPakai)}</p>
                <p className="text-[11px] tabular text-fg-muted">
                  Sisa {formatRp(totSisa)}
                  {totOver > 0 ? ` · over ${formatRp(totOver)}` : ""}
                </p>
              </div>
            </div>
          </CardHeader>
        ) : (
          <CardHeader className="border-b border-border bg-bg-subtle/40 py-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <CardTitle className="text-base">Semua kelompok</CardTitle>
                <p className="mt-0.5 text-[11px] text-fg-muted">
                  Angka ini sama dengan kartu Total di dashboard
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium tabular text-fg">{filtered.length} unit</p>
                <p className="text-[11px] tabular text-fg-muted">Pagu {formatRp(totPagu)}</p>
                <p className="text-[11px] tabular text-fg-muted">Terpakai {formatRp(totPakai)}</p>
                <p className="text-[11px] tabular text-fg-muted">
                  Sisa {formatRp(totSisa)}
                  {totOver > 0 ? ` · over ${formatRp(totOver)}` : ""}
                </p>
              </div>
            </div>
          </CardHeader>
        )}
        <CardContent className="overflow-x-auto px-0 pb-0">
          <VehicleTable rows={filtered} />
        </CardContent>
      </Card>
    </div>
  );
}
