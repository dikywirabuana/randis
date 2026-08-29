import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Car,
  CircleDollarSign,
  ClipboardCheck,
  CloudUpload,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  Printer,
  RotateCcw,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { MonthlyBarChart } from "@/components/charts/lazy";
import { DriveBackupCard } from "@/components/drive-sync";
import { HapusPengisianAdmin } from "@/components/hapus-pengisian";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildBackup,
  downloadBackupFile,
  readBackupFromFile,
  readLastBackup,
  rememberLastBackup,
  shareOrDownloadBackup,
} from "@/lib/backup";
import {
  buildRekapPrintHtml,
  exportUsagesExcel,
  exportVehiclesExcel,
  exportFleetWorkbook,
  printReport,
} from "@/lib/export";
import { formatDateShort, formatRp } from "@/lib/format";
import { officialRekening } from "@/lib/asset-groups";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { computeDashboard, useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { APP_NAME, CATEGORY_LABELS } from "@/types";
import { OFFICIAL_SVC_PREFIX } from "@/lib/data/servis-rekap-seed";

export const Route = createFileRoute("/rekap")({ component: RekapPage });

function RekapPage() {
  const vehicles = useVehiclesWithStats();
  const usages = useFleetStore((s) => s.usages);
  const rawVehicles = useFleetStore((s) => s.vehicles);
  const totalAnggaran = useFleetStore((s) => s.totalAnggaran);
  const groupAnggaran = useFleetStore((s) => s.groupAnggaran);
  const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
  const subsidies = useFleetStore((s) => s.subsidies);
  const lastChangedAt = useFleetStore((s) => s.lastChangedAt);
  const deletedVehicleIds = useFleetStore((s) => s.deletedVehicleIds);
  const deletedVehiclePlats = useFleetStore((s) => s.deletedVehiclePlats);
  const deletedUsageIds = useFleetStore((s) => s.deletedUsageIds);
  const financeBatches = useFleetStore((s) => s.financeBatches);
  const deletedFinanceBatchIds = useFleetStore((s) => s.deletedFinanceBatchIds);
  const restoreFromBackup = useFleetStore((s) => s.restoreFromBackup);
  const stats = computeDashboard(rawVehicles, usages, totalAnggaran, groupAnggaran);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"drive" | "download" | "restore" | "excel" | null>(null);
  const [lastBackup, setLastBackup] = useState(() => readLastBackup());

  const monthData =
    stats.byMonth.length > 0
      ? stats.byMonth
      : [
          ...Array.from({ length: 4 }, (_, i) => ({
            key: `${getAnggaranYear()}-${String(i + 1).padStart(2, "0")}`,
            label: ["Jan", "Feb", "Mar", "Apr"][i],
            total: 0,
          })),
        ];

  function currentBackup() {
    return buildBackup({
      vehicles: rawVehicles,
      usages,
      totalAnggaran,
      groupAnggaran,
      unitAnggaran,
      subsidies,
      lastChangedAt,
      deletedVehicleIds,
      deletedVehiclePlats,
      deletedUsageIds,
      financeBatches,
      deletedFinanceBatchIds,
    });
  }

  async function handleSaveToDrive() {
    setBusy("drive");
    try {
      const backup = currentBackup();
      const result = await shareOrDownloadBackup(backup);
      rememberLastBackup({
        at: new Date().toISOString(),
        filename: result.filename,
        method: result.method,
        vehicleCount: backup.vehicles.length,
        usageCount: backup.usages.length,
      });
      setLastBackup(readLastBackup());
      toast.success(
        result.method === "share" ? "Pilih Google Drive di menu berbagi" : "File cadangan diunduh",
      );
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        toast.message("Berbagi dibatalkan");
      } else {
        toast.error(e instanceof Error ? e.message : "Gagal menyimpan cadangan");
      }
    } finally {
      setBusy(null);
    }
  }

  function handleDownloadBackup() {
    setBusy("download");
    try {
      const backup = currentBackup();
      const name = downloadBackupFile(backup);
      rememberLastBackup({
        at: new Date().toISOString(),
        filename: name,
        method: "download",
        vehicleCount: backup.vehicles.length,
        usageCount: backup.usages.length,
      });
      setLastBackup(readLastBackup());
      toast.success("Cadangan diunduh", { description: name });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mengunduh");
    } finally {
      setBusy(null);
    }
  }

  async function handleRestoreFile(file: File | null) {
    if (!file) return;
    setBusy("restore");
    try {
      const backup = await readBackupFromFile(file);
      const ok = window.confirm(
        `Pulihkan cadangan?\n\n` +
          `• ${backup.vehicles.length} kendaraan\n` +
          `• ${backup.usages.length} riwayat\n` +
          `• Diekspor: ${new Date(backup.exportedAt).toLocaleString("id-ID")}\n\n` +
          `Data di perangkat ini akan diganti dengan isi cadangan.`,
      );
      if (!ok) {
        setBusy(null);
        return;
      }
      restoreFromBackup({
        vehicles: backup.vehicles,
        usages: backup.usages,
        totalAnggaran: backup.totalAnggaran,
        groupAnggaran: backup.groupAnggaran,
        unitAnggaran: backup.unitAnggaran,
        subsidies: backup.subsidies,
        lastChangedAt: backup.exportedAt,
        deletedVehicleIds: backup.deletedVehicleIds,
        deletedVehiclePlats: backup.deletedVehiclePlats,
        deletedUsageIds: backup.deletedUsageIds,
        financeBatches: backup.financeBatches,
        deletedFinanceBatchIds: backup.deletedFinanceBatchIds,
      });
      toast.success("Data dipulihkan dari cadangan", {
        description: `${backup.vehicles.length} kendaraan · ${backup.usages.length} riwayat`,
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memulihkan");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleExcelFull() {
    setBusy("excel");
    try {
      await exportFleetWorkbook(vehicles, usages);
      toast.success("Workbook lengkap diunduh");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal export");
    } finally {
      setBusy(null);
    }
  }

  async function handleExcelVehicles() {
    setBusy("excel");
    try {
      await exportVehiclesExcel(vehicles);
      toast.success("Excel kendaraan diunduh");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal export Excel");
    } finally {
      setBusy(null);
    }
  }

  async function handleExcelUsages() {
    setBusy("excel");
    try {
      await exportUsagesExcel(vehicles, usages);
      toast.success("Excel riwayat pemakaian diunduh");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal export Excel");
    } finally {
      setBusy(null);
    }
  }

  function handlePrint() {
    printReport(APP_NAME, buildRekapPrintHtml(stats, vehicles));
  }

  function handlePdf() {
    printReport(`${APP_NAME} (PDF)`, buildRekapPrintHtml(stats, vehicles));
    toast.message("Gunakan dialog cetak → Simpan sebagai PDF");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">Laporan</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Rekap & Export</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Ringkasan agregat, grafik bulanan, unduhan laporan, dan cadangan Google Drive
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Button
            variant="outline"
            size="sm"
            disabled={busy === "excel"}
            onClick={() => void handleExcelFull()}
          >
            <FileSpreadsheet className="size-4" />
            Excel lengkap
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busy === "excel"}
            onClick={() => void handleExcelVehicles()}
          >
            <FileSpreadsheet className="size-4" />
            Export Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busy === "excel"}
            onClick={() => void handleExcelUsages()}
          >
            <Download className="size-4" />
            Excel Pemakaian
          </Button>
          <Button variant="outline" size="sm" onClick={handlePdf}>
            Export PDF
          </Button>
          <Button variant="accent" size="sm" onClick={handlePrint}>
            <Printer className="size-4" />
            Print
          </Button>
        </div>
      </div>

      <DriveBackupCard />
      <HapusPengisianAdmin />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Rekap servis resmi TA 2026</CardTitle>
          <CardDescription>
            Dari berkas Darmajaya, Honda, Kawasaki, Toyota, dan Motoris. Hanya transaksi tahun 2026.
            Rincian suku cadang ada di kartu kendaraan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            const svc = usages.filter((u) => String(u.id).startsWith(OFFICIAL_SVC_PREFIX));
            const total = svc.reduce((s, u) => s + u.biaya, 0);
            return (
              <div className="space-y-3">
                <p className="text-sm">
                  <span className="font-semibold tabular">{svc.length}</span> nota ·{" "}
                  <span className="font-semibold tabular">{formatRp(total)}</span>
                </p>
                <div className="max-h-72 overflow-auto rounded-[var(--radius-md)] border border-border">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="sticky top-0 bg-bg-subtle text-xs uppercase text-fg-muted">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">Tanggal</th>
                        <th className="px-3 py-2 text-left font-medium">Plat</th>
                        <th className="px-3 py-2 text-left font-medium">Pekerjaan</th>
                        <th className="px-3 py-2 text-left font-medium">Suku cadang</th>
                        <th className="px-3 py-2 text-right font-medium">Biaya</th>
                      </tr>
                    </thead>
                    <tbody>
                      {svc
                        .slice()
                        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
                        .map((u) => {
                          const v = rawVehicles.find((x) => x.id === u.vehicleId);
                          return (
                            <tr key={u.id} className="border-t border-border/70">
                              <td className="px-3 py-1.5 whitespace-nowrap">{formatDateShort(u.tanggal)}</td>
                              <td className="px-3 py-1.5 font-medium">{v?.plat ?? "—"}</td>
                              <td className="px-3 py-1.5">{u.jenisServis}</td>
                              <td className="px-3 py-1.5 text-xs text-fg-muted max-w-[18rem] truncate">
                                {(u.spareParts ?? []).slice(0, 3).join(" · ")}
                              </td>
                              <td className="px-3 py-1.5 text-right tabular">{formatRp(u.biaya)}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      <Card className="no-print">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Cadangan file (manual)</CardTitle>
          <CardDescription>
            Cadangan cadangan lewat unduhan .json bila belum menghubungkan akun Drive.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Button
              variant="outline"
              className="h-11 justify-start sm:justify-center"
              disabled={busy !== null}
              onClick={() => void handleSaveToDrive()}
            >
              <CloudUpload className="size-4" />
              {busy === "drive" ? "Menyiapkan…" : "Bagikan / unduh"}
            </Button>
            <Button
              variant="outline"
              className="h-11 justify-start sm:justify-center"
              disabled={busy !== null}
              onClick={handleDownloadBackup}
            >
              <HardDriveDownload className="size-4" />
              Unduh file cadangan
            </Button>
            <Button
              variant="outline"
              className="h-11 justify-start sm:justify-center"
              disabled={busy !== null}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-4" />
              {busy === "restore" ? "Memulihkan…" : "Pulihkan dari file"}
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void handleRestoreFile(e.target.files?.[0] ?? null)}
          />
          {lastBackup && (
            <p className="flex items-start gap-2 rounded-[var(--radius-sm)] bg-bg-subtle px-3 py-2 text-xs text-fg-muted">
              <RotateCcw className="size-3.5 mt-0.5 shrink-0 text-accent" />
              <span>
                File terakhir:{" "}
                <strong className="text-fg">
                  {new Date(lastBackup.at).toLocaleString("id-ID")}
                </strong>{" "}
                · {lastBackup.filename}
              </span>
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Anggaran" value={formatRp(stats.totalAnggaran)} icon={Wallet} />
        <StatCard
          label="Total Terpakai"
          value={formatRp(stats.totalTerpakai)}
          icon={CircleDollarSign}
          tone="warning"
        />
        <StatCard
          label="Total Sisa"
          value={formatRp(stats.totalSisa)}
          icon={TrendingUp}
          tone="success"
        />
        <StatCard
          label="Persentase"
          value={`${stats.progress}%`}
          hint="Progress pemakaian anggaran"
          icon={ClipboardCheck}
          tone="accent"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Jumlah Kendaraan" value={`${stats.totalKendaraan} unit`} icon={Car} />
        <StatCard
          label="Kendaraan Aktif"
          value={`${stats.aktif} unit`}
          hint="Sudah ada pemakaian"
          icon={ClipboardCheck}
          tone="accent"
        />
        <StatCard label="Belum Dipakai" value={`${stats.belum} unit`} icon={Car} tone="default" />
        <StatCard
          label="Over Budget"
          value={`${stats.over} unit`}
          hint={stats.totalKelebihan > 0 ? formatRp(stats.totalKelebihan) : "Tidak ada kelebihan"}
          icon={AlertTriangle}
          tone={stats.over > 0 ? "danger" : "default"}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Pagu BBM"
          value={formatRp(stats.totalPaguBbm)}
          hint={`Terpakai ${formatRp(stats.totalTerpakaiBbm)}`}
          icon={CircleDollarSign}
          tone="accent"
        />
        <StatCard
          label="Pagu PKB"
          value={formatRp(stats.totalPaguPkb)}
          hint={`Terpakai ${formatRp(stats.totalTerpakaiPkb)}`}
          icon={Wallet}
        />
        <StatCard
          label="Pagu Pemeliharaan"
          value={formatRp(stats.totalPaguPemeliharaan)}
          hint={`Terpakai ${formatRp(stats.totalTerpakaiPemeliharaan)}`}
          icon={ClipboardCheck}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Anggaran per Kelompok Aset</CardTitle>
          <CardDescription>Pagu berbeda sesuai kelompok dokumen Kendaraan 2026</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto px-0 pb-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase text-fg-muted">
                <th className="px-5 py-2 font-medium">Kelompok</th>
                <th className="px-3 py-2 font-medium">Kode Rekening</th>
                <th className="px-3 py-2 font-medium">Sub Kegiatan</th>
                <th className="px-3 py-2 font-medium text-right">Unit</th>
                <th className="px-3 py-2 font-medium text-right">Pagu</th>
                <th className="px-3 py-2 font-medium text-right">Terpakai</th>
                <th className="px-3 py-2 font-medium text-right">Sisa</th>
              </tr>
            </thead>
            <tbody>
              {stats.byCategory.map((c) => (
                <tr key={c.kategori} className="border-b border-border/70">
                  <td className="px-5 py-2">{CATEGORY_LABELS[c.kategori]}</td>
                  <td className="px-3 py-2 font-mono text-xs">{officialRekening(c.kategori).kodeRekening}</td>
                  <td className="px-3 py-2 font-mono text-xs">{officialRekening(c.kategori).kodeSubKegiatan}</td>
                  <td className="px-3 py-2 text-right tabular">{c.count}</td>
                  <td className="px-3 py-2 text-right tabular">{formatRp(c.anggaran)}</td>
                  <td className="px-3 py-2 text-right tabular">{formatRp(c.terpakai)}</td>
                  <td className="px-3 py-2 text-right tabular">{formatRp(c.sisa)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Grafik Pemakaian Bulanan</CardTitle>
            <CardDescription>Total biaya pemeliharaan per bulan</CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyBarChart data={monthData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rekap per Kategori</CardTitle>
            <CardDescription>Jumlah unit dan realisasi anggaran</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.byCategory
              .filter((c) => c.count > 0)
              .map((c) => {
                const pct = c.anggaran > 0 ? Math.round((c.terpakai / c.anggaran) * 100) : 0;
                return (
                  <div
                    key={c.kategori}
                    className="rounded-[var(--radius-md)] border border-border bg-bg px-3 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{CATEGORY_LABELS[c.kategori]}</p>
                        <p className="text-xs text-fg-muted">{c.count} unit</p>
                      </div>
                      <p className="tabular text-sm font-semibold">{pct}%</p>
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-fg-muted">
                      <span>Terpakai {formatRp(c.terpakai)}</span>
                      <span>Anggaran {formatRp(c.anggaran)}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
