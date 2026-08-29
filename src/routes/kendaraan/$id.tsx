import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  FileText,
  Fuel,
  Gauge,
  MapPin,
  Printer,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { BudgetBar } from "@/components/budget-bar";
import { DueBadge } from "@/components/due-badge";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateShort, formatNumber, formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import {
  analyzeUnitDamage,
  DAMAGE_AREA_COLORS,
  RISK_LABELS,
} from "@/lib/damage-trends";
import {
  getServiceKind,
  serviceKindBadgeVariant,
  SERVICE_KIND_LABELS,
  summarizeServiceHistory,
} from "@/lib/service";
import { dueCountdownText } from "@/lib/tax";
import { getVehicleStats, useFleetStore } from "@/lib/store";
import { useAccess } from "@/lib/auth/access-context";
import { predictNextService } from "@/lib/predict";
import { AttachmentList } from "@/components/attachment-picker";
import { SparePartTable } from "@/components/spare-parts-picker";
import { WorkflowBadge } from "@/components/workflow-badge";
import { upsertServerUsage } from "@/lib/server/usages.fns";
import { nextWorkflow, parseWorkflow } from "@/lib/workflow";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS, type ServiceKind, type UsageRecord } from "@/types";
import { vehicleHealth } from "@/lib/health";
import { officialRekening } from "@/lib/asset-groups";
import { normalizeSpareLines } from "@/lib/spare-parts";
import {
  bbmMonthlyRows,
  bbmTotals,
  pemeliharaanTotal,
  pemeliharaanUsagesOf,
} from "@/lib/usage-split";
import { PkbPayDialog } from "@/components/pkb-pay-dialog";
import { RevisiLink } from "@/components/revisi-link";
import { findPkbUsage, type PkbBayarKind } from "@/lib/tax";
import { pkbRowForPlat } from "@/lib/data/pkb-realisasi-seed";

export const Route = createFileRoute("/kendaraan/$id")({
  component: KendaraanDetailPage,
});

type HistoryFilter = "semua" | ServiceKind;

function KendaraanDetailPage() {
  const { id } = Route.useParams();
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const deleteUsage = useFleetStore((s) => s.deleteUsage);
  const updateUsage = useFleetStore((s) => s.updateUsage);
  const { isAdmin, canDelete, canVerify, canEdit } = useAccess();
  const undoPkbPayment = useFleetStore((s) => s.undoPkbPayment);
  const [histFilter, setHistFilter] = useState<HistoryFilter>("semua");
  const [payKind, setPayKind] = useState<PkbBayarKind | null>(null);

  const vehicle = vehicles.find((v) => v.id === id);

  const historyAll = useMemo(
    () =>
      usages
        .filter((u) => u.vehicleId === id)
        .sort(
          (a, b) =>
            b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt),
        ),
    [usages, id],
  );
  const summary = useMemo(() => {
    const posted = historyAll.filter((u) => !u.workflow || u.workflow === "posted");
    return summarizeServiceHistory(posted);
  }, [historyAll]);
  const damageTrend = useMemo(() => {
    const v = vehicles.find((x) => x.id === id);
    return v ? analyzeUnitDamage(v, usages) : null;
  }, [vehicles, usages, id]);
  const history = useMemo(() => {
    if (histFilter === "semua") return historyAll;
    return historyAll.filter((u) => getServiceKind(u) === histFilter);
  }, [historyAll, histFilter]);

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <h2 className="text-xl font-semibold">Kendaraan tidak ditemukan</h2>
        <p className="text-sm text-fg-muted">
          Data mungkin sudah dihapus. Kembali ke daftar armada.
        </p>
        <Button asChild variant="accent">
          <Link to="/kendaraan">Ke Daftar Kendaraan</Link>
        </Button>
      </div>
    );
  }

  const stats = getVehicleStats(vehicle, usages);
  const year = getAnggaranYear();
  const pkbPaidUsage = findPkbUsage(usages, id, year, "pkb");
  const stnkPaidUsage = findPkbUsage(usages, id, year, "stnk");

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="outline" size="sm">
          <Link to="/kendaraan">
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        {canEdit && (
        <Button asChild variant="accent" size="sm">
          <Link to="/input" search={{ vehicleId: id }}>
            + Catat Pemakaian / BBM
          </Link>
        </Button>
        )}
        <Button asChild variant="outline" size="sm">
          <Link to="/pajak-stnk">Pajak & STNK</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/kartu/$id" params={{ id }}>
            <Printer className="size-4" />
            Cetak kartu
          </Link>
        </Button>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-accent">Kartu Kendaraan</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">{vehicle.plat}</h2>
          <StatusBadge status={stats.status} />
        </div>
        <p className="mt-1 text-sm text-fg-muted">
          {vehicle.merk} {vehicle.jenis} · Tahun {vehicle.tahun}
        </p>
      </div>

      {(() => {
        const h = vehicleHealth(stats);
        const pred = predictNextService(stats, usages);
        return (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Kesehatan & prediksi servis</CardTitle>
              <CardDescription>
                {h.label} · skor {h.score}/100
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
              <div>
                <p className="text-fg-muted text-xs">Odometer</p>
                <p className="font-semibold tabular">{h.odometer ? `${formatNumber(h.odometer)} km` : "—"}</p>
              </div>
              <div>
                <p className="text-fg-muted text-xs">Prediksi</p>
                <p className={cn("font-semibold", pred.overdue && "text-danger")}>{pred.label}</p>
              </div>
              <div>
                <p className="text-fg-muted text-xs">Interval</p>
                <p className="font-semibold tabular">{formatNumber(pred.intervalKm)} km / 90 hari</p>
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {stats.status === "over" && (
        <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-danger/30 bg-danger-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-danger">Over budget {formatRp(stats.kelebihan)}</p>
            <p className="text-xs text-fg-muted">
              Total belanja melebihi pagu unit. Ambil sisa pagu dari unit lain.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/subsidi">Redistribusi sisa pagu</Link>
          </Button>
        </div>
      )}
      {stats.status !== "over" &&
        (stats.kelebihanBbm > 0 || stats.kelebihanPkb > 0 || stats.kelebihanPemeliharaan > 0) && (
          <div className="rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft/40 px-4 py-3 text-sm">
            <p className="font-medium">Komponen pagu jebol, total unit masih cukup</p>
            <p className="mt-1 text-xs text-fg-muted">
              {stats.kelebihanBbm > 0 ? `BBM ${formatRp(stats.kelebihanBbm)}. ` : ""}
              {stats.kelebihanPkb > 0 ? `PKB ${formatRp(stats.kelebihanPkb)}. ` : ""}
              {stats.kelebihanPemeliharaan > 0
                ? `Pemeliharaan ${formatRp(stats.kelebihanPemeliharaan)}. `
                : ""}
              Denda pajak tidak dihitung di sini. Bisa dipindah lewat subsidi.
            </p>
          </div>
        )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Plat Nomor" value={vehicle.plat} />
            <Row label="Merk" value={vehicle.merk} />
            <Row label="Jenis" value={vehicle.jenis} />
            <Row label="Tahun" value={String(vehicle.tahun)} />
            <Row label="Pemegang" value={vehicle.pemegang || "—"} />
            <Row label="Kategori" value={CATEGORY_LABELS[vehicle.kategori]} />
            <Row label="Kode Rekening" value={officialRekening(vehicle.kategori).kodeRekening} />
            <Row
              label="Sub Kegiatan"
              value={`${officialRekening(vehicle.kategori).kodeSubKegiatan}`}
            />
            <p className="text-[11px] leading-snug text-fg-subtle">
              {officialRekening(vehicle.kategori).subKegiatanNama}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pagu unit</CardTitle>
            <CardDescription>
              BBM + PKB + pemeliharaan · TA {getAnggaranYear()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <MoneyRow label="Pagu total" value={stats.anggaran} />
              <MoneyRow label="Sudah terpakai" value={stats.terpakai} accent />
              <MoneyRow label="Sisa" value={stats.sisa} muted />
            </div>
            <p className="text-[11px] text-fg-muted">
              Terpakai = BBM {formatRp(stats.terpakaiBbm)} + PKB {formatRp(stats.terpakaiPkb)} +
              pemeliharaan {formatRp(stats.terpakaiPemeliharaan)}
              {stats.kelebihan > 0 ? ` · over ${formatRp(stats.kelebihan)}` : ""}
            </p>
            <div className="pt-2">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-fg-muted">Progress</span>
                <span className="font-semibold tabular">{stats.progress}%</span>
              </div>
              <BudgetBar progress={stats.progress} size="lg" showLabel={false} />
            </div>
            <div className="space-y-3 border-t border-border pt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
                Rincian pagu = BBM + PKB + pemeliharaan
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Link to="/bbm" className="font-medium text-accent hover:underline">
                    BBM
                  </Link>
                  <span className="tabular">
                    {formatRp(stats.terpakaiBbm)} / {formatRp(stats.paguBbm)}
                  </span>
                </div>
                <BudgetBar progress={stats.progressBbm} size="sm" />
                {stats.bbmHargaPerLiter > 0 && (
                  <p className="text-[11px] text-fg-subtle">
                    {formatRp(stats.bbmHargaPerLiter)}/ltr · {stats.bbmLiterPerBulan} ltr/bln ·{" "}
                    {stats.bbmVolumeBulan} bulan
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>PKB (pajak)</span>
                  <span className="tabular">
                    {formatRp(stats.terpakaiPkb)} / {formatRp(stats.paguPkb)}
                  </span>
                </div>
                <BudgetBar progress={stats.progressPkb} size="sm" />
                {(() => {
                  const real = pkbRowForPlat(vehicle.plat);
                  if (!real) return null;
                  return (
                    <p className="text-[11px] text-fg-subtle">
                      Excel PKB pokok {formatRp(real.pokok)}
                      {real.sanksi > 0 ? ` · denda ${formatRp(real.sanksi)} (tidak memotong pagu)` : " · tanpa denda"}
                    </p>
                  );
                })()}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Pemeliharaan</span>
                  <span className="tabular">
                    {formatRp(stats.terpakaiPemeliharaan)} / {formatRp(stats.paguPemeliharaan)}
                  </span>
                </div>
                <BudgetBar progress={stats.progressPemeliharaan} size="sm" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="Total riwayat" value={String(summary.total)} hint="servis, BBM & perbaikan" />
        <MiniStat label="Servis" value={String(summary.servis)} hint="berkala / rutin" tone="success" />
        <MiniStat
          label="BBM"
          value={String(summary.bbm)}
          hint={formatRp(summary.biayaBbm)}
        />
        <MiniStat
          label="Memotong pagu"
          value={formatRp(stats.terpakai)}
          hint={
            stats.terpakai === summary.totalBiaya
              ? `${stats.usageCount} nota posted`
              : `Riwayat ${formatRp(summary.totalBiaya)} · denda tidak dihitung`
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pajak & STNK</CardTitle>
          <CardDescription>
            Isi nominal bayar — memotong pagu PKB unit · sisa {formatRp(stats.sisaPkb)}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[var(--radius-md)] border border-border bg-bg p-4 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
              Pajak tahunan (PKB)
            </p>
            {stats.pajakMasaBerlaku && (
              <p className="text-xs text-fg-muted">
                Masa berlaku acuan: {formatDateShort(stats.pajakMasaBerlaku)}
                {stats.pajakBulan ? ` · ${stats.pajakBulan}` : ""}
              </p>
            )}
            <p className="text-lg font-semibold">{formatDateShort(stats.pajakJatuhTempo)}</p>
            <p className="text-xs text-fg-muted">{dueCountdownText(stats.pajakJatuhTempo)}</p>
            <div className="text-xs text-fg-muted">
              Pagu PKB {formatRp(stats.paguPkb)} · terpakai {formatRp(stats.terpakaiPkb)}
            </div>
            {pkbPaidUsage ? (
              <p className="text-sm font-semibold tabular text-success">
                Dibayar {formatRp(pkbPaidUsage.biaya)}
                <span className="ml-1 font-normal text-fg-muted">
                  · {formatDateShort(pkbPaidUsage.tanggal)}
                </span>
              </p>
            ) : null}
            {stats.pajakSudahBayar ? (
              <Badge variant="success">Sudah bayar {getAnggaranYear()}</Badge>
            ) : (
              <DueBadge status={stats.pajakStatus} due={stats.pajakJatuhTempo} />
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={stats.pajakSudahBayar ? "outline" : "accent"}
                onClick={() => setPayKind("pkb")}
              >
                {stats.pajakSudahBayar ? "Ubah nominal PKB" : "Bayar pajak"}
              </Button>
              {stats.pajakSudahBayar && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    undoPkbPayment(id, "pkb");
                    toast.success("Pembayaran PKB dibatalkan");
                  }}
                >
                  Batalkan
                </Button>
              )}
            </div>
          </div>
          <div className="rounded-[var(--radius-md)] border border-border bg-bg p-4 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
              STNK 5 tahunan
            </p>
            <p className="text-lg font-semibold">{formatDateShort(stats.stnkJatuhTempo)}</p>
            <p className="text-xs text-fg-muted">{dueCountdownText(stats.stnkJatuhTempo)}</p>
            <div className="text-xs text-fg-muted">
              Biaya ganti STNK juga memotong pagu PKB
            </div>
            {stnkPaidUsage ? (
              <p className="text-sm font-semibold tabular text-success">
                Dibayar {formatRp(stnkPaidUsage.biaya)}
                <span className="ml-1 font-normal text-fg-muted">
                  · {formatDateShort(stnkPaidUsage.tanggal)}
                </span>
              </p>
            ) : null}
            {stats.stnkSudahBayar ? (
              <Badge variant="success">Sudah ganti STNK</Badge>
            ) : (
              <DueBadge status={stats.stnkStatus} due={stats.stnkJatuhTempo} />
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={stats.stnkSudahBayar ? "outline" : "accent"}
                onClick={() => setPayKind("stnk")}
              >
                {stats.stnkSudahBayar ? "Ubah biaya STNK" : "Bayar ganti STNK"}
              </Button>
              {stats.stnkSudahBayar && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    undoPkbPayment(id, "stnk");
                    toast.success("Biaya STNK dibatalkan");
                  }}
                >
                  Batalkan
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <PkbPayDialog
        vehicle={stats}
        kind={payKind}
        open={payKind !== null}
        onOpenChange={(v) => {
          if (!v) setPayKind(null);
        }}
      />

      <SplitHistory vehicleId={id} usages={usages} canRevise={canEdit} />

      {damageTrend && damageTrend.damageCount > 0 && (
        <Card className="border-warning/25">
          <CardHeader className="flex-row items-start justify-between space-y-0 gap-3">
            <div>
              <CardTitle className="text-base">Tren Kerusakan Unit</CardTitle>
              <CardDescription>
                Skor risiko {damageTrend.riskScore} · {RISK_LABELS[damageTrend.riskLevel]} ·{" "}
                {damageTrend.damageCount} event kerusakan
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/analisis">Analisis armada</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {damageTrend.byArea.slice(0, 5).map((a) => (
                <span
                  key={a.area}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 text-xs"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ background: DAMAGE_AREA_COLORS[a.area] }}
                  />
                  {a.label} {a.count}x
                </span>
              ))}
            </div>
            {damageTrend.recurring.length > 0 && (
              <p className="text-xs text-warning">
                Kerusakan berulang:{" "}
                {damageTrend.recurring.map((r) => `${r.label} (${r.count}x)`).join(", ")}
              </p>
            )}
            {damageTrend.avgDaysBetweenDamage != null && (
              <p className="text-xs text-fg-muted">
                Rata-rata interval kerusakan: {damageTrend.avgDaysBetweenDamage} hari · Biaya
                kerusakan {formatRp(damageTrend.totalBiayaDamage)}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <details className="group rounded-[var(--radius-md)] border border-border bg-bg-elevated open:pb-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          <span>
            Semua catatan (verifikasi)
            <span className="ml-2 text-xs font-normal text-fg-muted">{historyAll.length} baris</span>
          </span>
          <span className="text-xs font-normal text-accent group-open:hidden">Buka</span>
          <span className="hidden text-xs font-normal text-fg-muted group-open:inline">Tutup</span>
        </summary>
      <Card className="border-0 shadow-none">
        <CardHeader className="space-y-3 pt-0">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="size-4 text-accent" />
                Riwayat Servis & Perbaikan
              </CardTitle>
              <CardDescription>
                {history.length} dari {historyAll.length} catatan untuk unit ini
              </CardDescription>
            </div>
            <Button asChild variant="accent" size="sm" className="shrink-0">
              <Link to="/input" search={{ vehicleId: id }}>
                Tambah riwayat
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["semua", "Semua"],
                ["servis", "Servis"],
                ["perbaikan", "Perbaikan"],
                ["ganti_part", "Ganti Part"],
                ["bbm", "BBM"],
                ["pajak", "Pajak/STNK"],
                ["lainnya", "Lainnya"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setHistFilter(val)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  histFilter === val
                    ? "bg-primary text-primary-fg"
                    : "bg-bg-subtle text-fg-muted hover:bg-border",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          {history.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Wrench className="mx-auto size-8 text-fg-subtle opacity-50" />
              <p className="mt-3 text-sm text-fg-muted">
                Belum ada riwayat servis atau perbaikan
                {histFilter !== "semua" ? " untuk filter ini" : ""}.
              </p>
              <Button asChild variant="accent" size="sm" className="mt-4">
                <Link to="/input" search={{ vehicleId: id }}>
                  Catat sekarang
                </Link>
              </Button>
            </div>
          ) : (
            <ol className="relative space-y-0">
              {history.map((u, idx) => {
                const kind = getServiceKind(u);
                return (
                  <li
                    key={u.id}
                    className="relative flex gap-4 border-b border-border/70 px-5 py-4 last:border-0"
                  >
                    <div className="flex flex-col items-center pt-1">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                          kind === "servis" && "bg-success-soft text-success",
                          kind === "perbaikan" && "bg-warning-soft text-warning",
                          kind === "ganti_part" && "bg-info-soft text-info",
                          kind === "pajak" && "bg-accent-soft text-accent",
                          kind === "lainnya" && "bg-bg-subtle text-fg-muted",
                        )}
                      >
                        {idx + 1}
                      </span>
                      {idx < history.length - 1 && (
                        <span className="mt-1 w-px flex-1 min-h-4 bg-border" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-fg">{u.jenisServis}</h3>
                            <Badge variant={serviceKindBadgeVariant(kind)}>
                              {SERVICE_KIND_LABELS[kind]}
                            </Badge>
                            <WorkflowBadge value={u.workflow} />
                            {u.revisedAt && (
                              <Badge variant="info">Direvisi</Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-fg-muted">
                            {formatDate(u.tanggal)}
                            {u.bengkel ? ` · ${u.bengkel}` : ""}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="tabular text-base font-semibold text-fg">
                            {formatRp(u.biaya)}
                          </p>
                          <p className="inline-flex items-center gap-1 text-xs text-fg-muted">
                            <FileText className="size-3" />
                            {u.nomorNota}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-fg-muted">
                        {typeof u.kilometer === "number" && u.kilometer > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Gauge className="size-3.5" />
                            {formatNumber(u.kilometer)} km
                          </span>
                        )}
                        {u.bengkel && (
                          <span className="inline-flex items-center gap-1 sm:hidden">
                            <MapPin className="size-3.5" />
                            {u.bengkel}
                          </span>
                        )}
                      </div>

                      {normalizeSpareLines(u.sparePartLines, u.spareParts).length > 0 && (
                        <SparePartTable
                          lines={normalizeSpareLines(u.sparePartLines, u.spareParts)}
                          notaTotal={u.biaya}
                          compact
                        />
                      )}

                      {u.keterangan && (
                        <p className="text-sm text-fg-muted leading-snug">{u.keterangan}</p>
                      )}

                      <AttachmentList files={u.attachments} />

                      <div className="flex flex-wrap gap-2 pt-1">
                        {canEdit && getServiceKind(u) !== "pajak" && (
                          <RevisiLink usageId={u.id} />
                        )}
                        {parseWorkflow(u.workflow) === "diajukan" && canVerify && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7"
                            onClick={() => {
                              const n = nextWorkflow("diajukan", "verify");
                              if (!n) return;
                              updateUsage(u.id, { workflow: n });
                              const saved = useFleetStore.getState().usages.find((x) => x.id === u.id);
                              if (saved) void upsertServerUsage({ data: { usage: saved } }).catch(() => null);
                              toast.success("Diverifikasi");
                            }}
                          >
                            Verifikasi
                          </Button>
                        )}
                        {(parseWorkflow(u.workflow) === "diajukan" ||
                          parseWorkflow(u.workflow) === "diverifikasi") &&
                          isAdmin && (
                            <Button
                              size="sm"
                              variant="accent"
                              className="h-7"
                              onClick={() => {
                                updateUsage(u.id, { workflow: "posted" });
                                const saved = useFleetStore.getState().usages.find((x) => x.id === u.id);
                                if (saved) void upsertServerUsage({ data: { usage: saved } }).catch(() => null);
                                toast.success("Posted — pagu terpotong");
                              }}
                            >
                              Posting
                            </Button>
                          )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-fg-subtle hover:text-danger"
                            onClick={() => {
                              if (confirm("Hapus catatan riwayat ini?")) {
                                deleteUsage(u.id);
                                toast.success("Riwayat dihapus");
                              }
                            }}
                          >
                            <Trash2 className="size-3.5" />
                            Hapus
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>
      </details>
    </div>
  );
}

function MiniStat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "warning";
}) {
  const tones = {
    default: "border-border",
    success: "border-success/25 bg-success-soft/30",
    warning: "border-warning/25 bg-warning-soft/30",
  };
  return (
    <Card className={tones[tone]}>
      <CardContent className="p-4">
        <p className="text-xs text-fg-muted">{label}</p>
        <p className="mt-1 text-lg font-semibold tabular tracking-tight truncate">{value}</p>
        {hint && <p className="mt-0.5 text-[11px] text-fg-subtle truncate">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/60 pb-2 last:border-0">
      <span className="text-fg-muted">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

function MoneyRow({
  label,
  value,
  accent,
  muted,
}: {
  label: string;
  value: number;
  accent?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-[var(--radius-md)] bg-bg px-3 py-2.5">
      <span className="text-sm text-fg-muted">{label}</span>
      <span
        className={`tabular text-sm font-semibold ${accent ? "text-warning" : muted ? "text-success" : "text-fg"}`}
      >
        {formatRp(value)}
      </span>
    </div>
  );
}

function SplitHistory({
  vehicleId,
  usages,
  canRevise,
}: {
  vehicleId: string;
  usages: UsageRecord[];
  canRevise?: boolean;
}) {
  const months = bbmMonthlyRows(usages, vehicleId);
  const bbm = bbmTotals(months);
  const peliharaList = pemeliharaanUsagesOf(usages, vehicleId);
  const pelihara = pemeliharaanTotal(usages, vehicleId);
  const byId = useMemo(() => new Map(usages.map((u) => [u.id, u])), [usages]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Fuel className="size-4 text-accent" />
            Riwayat BBM
          </CardTitle>
          <CardDescription>
            Jan–Agt {getAnggaranYear()} · {formatNumber(bbm.liter)} liter · {bbm.nota} nota
          </CardDescription>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-fg-muted">
                <th className="py-2 font-medium">Bulan</th>
                <th className="py-2 font-medium">Jenis</th>
                <th className="py-2 text-right font-medium">Liter</th>
                <th className="py-2 text-right font-medium">Biaya</th>
                {canRevise ? <th className="py-2 font-medium" /> : null}
              </tr>
            </thead>
            <tbody>
              {months.map((m) => {
                const recs = m.usageIds.map((id) => byId.get(id)).filter(Boolean) as UsageRecord[];
                return (
                <tr key={m.key} className="border-b border-border/60">
                  <td className="py-1.5 font-medium">{m.label}</td>
                  <td className="py-1.5 text-xs text-fg-muted">{m.nota ? m.jenis || "BBM" : "—"}</td>
                  <td className="py-1.5 text-right tabular">{m.liter ? formatNumber(m.liter) : "—"}</td>
                  <td className="py-1.5 text-right tabular font-medium">
                    {m.biaya ? formatRp(m.biaya) : "—"}
                  </td>
                  {canRevise ? (
                    <td className="py-1.5 text-right">
                      {recs.map((u) => (
                        <RevisiLink key={u.id} usageId={u.id} />
                      ))}
                    </td>
                  ) : null}
                </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-2 font-semibold" colSpan={2}>
                  Total
                </td>
                <td className="pt-2 text-right tabular font-semibold">{formatNumber(bbm.liter)}</td>
                <td className="pt-2 text-right tabular font-semibold">{formatRp(bbm.biaya)}</td>
                {canRevise ? <td /> : null}
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Wrench className="size-4 text-accent" />
            Riwayat pemeliharaan
          </CardTitle>
          <CardDescription>
            {pelihara.nota} nota · {formatRp(pelihara.biaya)}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          {peliharaList.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-fg-muted">Belum ada nota pemeliharaan.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-border overflow-y-auto">
              {peliharaList.map((u) => (
                <li key={u.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {u.jenisServis}
                        {u.revisedAt ? (
                          <span className="ml-2 text-[11px] font-normal text-accent">Direvisi</span>
                        ) : null}
                      </p>
                      <p className="text-xs text-fg-muted">
                        {formatDateShort(u.tanggal)}
                        {u.bengkel ? ` · ${u.bengkel}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <p className="text-sm font-semibold tabular">{formatRp(u.biaya)}</p>
                      {canRevise ? <RevisiLink usageId={u.id} /> : null}
                    </div>
                  </div>
                  <div className="mt-2">
                    <SparePartTable
                      lines={normalizeSpareLines(u.sparePartLines, u.spareParts)}
                      notaTotal={u.biaya}
                      compact
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
