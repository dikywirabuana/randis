import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CheckSquare,
  FileSpreadsheet,
  Plus,
  Receipt,
  Search,
  Square,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ReadOnlyBanner } from "@/components/admin-only";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatCard } from "@/components/stat-card";
import { useAccess } from "@/lib/auth/access-context";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { formatDateShort, formatRp, monthKey, MONTH_NAMES_ID } from "@/lib/format";
import {
  isEligiblePengajuan,
  nextPengajuanNomor,
  perihalDefault,
  usageAlreadyInBatch,
  dateFromIsoDay,
} from "@/lib/pengajuan";
import { getServiceKind, SERVICE_KIND_LABELS, usageKomponen } from "@/lib/service";
import { useFleetStore } from "@/lib/store";
import { waitForPersistWrite } from "@/lib/persist-storage";
import type { FinanceBatch } from "@/types";

export const Route = createFileRoute("/keuangan/")({ component: KeuanganPage });

type KindFilter = "pemeliharaan" | "bbm" | "semua";

const STATUS_LABEL: Record<FinanceBatch["status"], string> = {
  draft: "Draft",
  diajukan: "Diajukan",
  selesai: "Selesai",
};

function KeuanganPage() {
  const navigate = useNavigate();
  const { canEdit, roleLabel } = useAccess();
  const user = useCurrentUser();
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const batches = useFleetStore((s) => s.financeBatches ?? []);
  const addFinanceBatch = useFleetStore((s) => s.addFinanceBatch);
  const deleteFinanceBatch = useFleetStore((s) => s.deleteFinanceBatch);

  const vehMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);

  const [q, setQ] = useState("");
  const [kind, setKind] = useState<KindFilter>("pemeliharaan");
  const [month, setMonth] = useState("all");
  const [hideTaken, setHideTaken] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [perihal, setPerihal] = useState(perihalDefault());
  const [keterangan, setKeterangan] = useState("");
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);

  const eligible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return usages
      .filter(isEligiblePengajuan)
      .filter((u) => {
        const k = usageKomponen(u);
        if (kind === "pemeliharaan" && k !== "pemeliharaan") return false;
        if (kind === "bbm" && k !== "bbm") return false;
        if (month !== "all" && monthKey(u.tanggal) !== month) return false;
        if (hideTaken && usageAlreadyInBatch(u.id, batches)) return false;
        if (!needle) return true;
        const v = vehMap.get(u.vehicleId);
        const hay = `${v?.plat ?? ""} ${v?.merk ?? ""} ${v?.jenis ?? ""} ${v?.pemegang ?? ""} ${u.nomorNota} ${u.jenisServis} ${u.bengkel}`.toLowerCase();
        return hay.includes(needle);
      })
      .sort((a, b) => (b.tanggal || "").localeCompare(a.tanggal || ""));
  }, [usages, kind, month, hideTaken, q, batches, vehMap]);

  const months = useMemo(() => {
    const year = getAnggaranYear();
    return Array.from({ length: 12 }, (_, i) => {
      const key = `${year}-${String(i + 1).padStart(2, "0")}`;
      return { key, label: MONTH_NAMES_ID[i] };
    });
  }, []);

  const selectedUsages = useMemo(
    () => eligible.filter((u) => selected.has(u.id)),
    [eligible, selected],
  );
  const selectedTotal = selectedUsages.reduce((s, u) => s + (u.biaya || 0), 0);
  const selectedUnits = new Set(selectedUsages.map((u) => u.vehicleId)).size;

  const shown = eligible.slice(0, 250);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleVisible() {
    const ids = shown.map((u) => u.id);
    const allOn = ids.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOn) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }

  async function buatPengajuan() {
    if (!canEdit) {
      toast.error("Hanya operator / admin yang boleh membuat pengajuan");
      return;
    }
    if (selectedUsages.length === 0) {
      toast.error("Pilih minimal satu nota");
      return;
    }
    setBusy(true);
    try {
      const nomor = nextPengajuanNomor(
        useFleetStore.getState().financeBatches ?? [],
        dateFromIsoDay(tanggal),
      );
      const id = addFinanceBatch({
        nomor,
        tanggal,
        perihal: perihal.trim() || perihalDefault(),
        keterangan: keterangan.trim(),
        usageIds: selectedUsages.map((u) => u.id),
        diajukanOleh: user?.displayName || user?.primaryEmail || "",
        status: "draft",
      });
      await waitForPersistWrite();
      toast.success("Surat pengajuan dibuat", { description: nomor });
      await navigate({ to: "/keuangan/$batchId", params: { batchId: id } });
    } finally {
      setBusy(false);
    }
  }

  const diajukanN = batches.filter((b) => b.status === "diajukan").length;
  const draftN = batches.filter((b) => b.status === "draft").length;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ReadOnlyBanner />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Bagian keuangan
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Pengajuan Keuangan</h2>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">
            Pilih nota pemeliharaan / BBM, lalu buat surat pengajuan. Halaman pertama memuat daftar
            unit yang diajukan; halaman berikutnya bukti perbaikan dan lampiran nota.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Pengajuan tersimpan"
          value={`${batches.length}`}
          hint={`${draftN} draft · ${diajukanN} sudah diajukan`}
          icon={Receipt}
          tone="accent"
        />
        <StatCard
          label="Nota siap diajukan"
          value={`${eligible.length}`}
          hint={kind === "semua" ? "Pemeliharaan + BBM" : kind === "bbm" ? "BBM" : "Pemeliharaan"}
          icon={FileSpreadsheet}
        />
        <StatCard
          label="Dipilih sekarang"
          value={formatRp(selectedTotal)}
          hint={`${selectedUsages.length} nota · ${selectedUnits} unit`}
          icon={CheckSquare}
          tone="success"
        />
      </div>

      {batches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Surat yang sudah dibuat</CardTitle>
            <CardDescription>Buka surat untuk cetak atau lanjut ke bukti perbaikan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-0 divide-y divide-border">
            {batches
              .slice()
              .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
              .map((b) => {
                const n = b.usageIds.length;
                return (
                  <div key={b.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-semibold">{b.nomor}</p>
                      <p className="truncate text-sm text-fg-muted">
                        {formatDateShort(b.tanggal)} · {n} nota · {b.perihal}
                      </p>
                    </div>
                    <Badge
                      variant={
                        b.status === "diajukan" ? "success" : b.status === "selesai" ? "info" : "default"
                      }
                    >
                      {STATUS_LABEL[b.status]}
                    </Badge>
                    <Button asChild size="sm" variant="accent">
                      <Link to="/keuangan/$batchId" params={{ batchId: b.id }}>
                        Buka surat
                      </Link>
                    </Button>
                    {canEdit && (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Hapus pengajuan"
                        onClick={() => {
                          if (!window.confirm(`Hapus ${b.nomor}?`)) return;
                          deleteFinanceBatch(b.id);
                          toast.success("Pengajuan dihapus");
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                );
              })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Buat pengajuan baru</CardTitle>
          <CardDescription>
            Peran Anda: {roleLabel}. Centang nota yang akan diajukan ke bagian keuangan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="tgl-pengajuan">Tanggal surat</Label>
              <Input
                id="tgl-pengajuan"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                disabled={!canEdit}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="perihal">Perihal</Label>
              <Input
                id="perihal"
                value={perihal}
                onChange={(e) => setPerihal(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ket-pengajuan">Keterangan (opsional)</Label>
            <Textarea
              id="ket-pengajuan"
              rows={2}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              disabled={!canEdit}
              placeholder="Misal: tagihan servis Agustus 2026 bengkel Darmajaya"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["pemeliharaan", "bbm", "semua"] as const).map((k) => (
              <Button
                key={k}
                size="sm"
                variant={kind === k ? "accent" : "outline"}
                onClick={() => setKind(k)}
              >
                {k === "pemeliharaan" ? "Pemeliharaan" : k === "bbm" ? "BBM" : "Semua"}
              </Button>
            ))}
            <select
              className="h-8 rounded-[var(--radius-xs)] border border-border-strong bg-bg-elevated px-2 text-xs"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              <option value="all">Semua bulan</option>
              {months.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
              <input
                type="checkbox"
                checked={hideTaken}
                onChange={(e) => setHideTaken(e.target.checked)}
              />
              Sembunyikan yang sudah masuk surat lain
            </label>
            <div className="relative min-w-[12rem] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-muted" />
              <Input
                className="h-8 pl-8"
                placeholder="Cari plat, nota, bengkel…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-subtle/70 text-left text-[11px] uppercase tracking-wide text-fg-muted">
                  <th className="w-10 px-2 py-2">
                    <button type="button" onClick={toggleVisible} className="p-1" aria-label="Pilih tampilan">
                      {shown.length > 0 && shown.every((u) => selected.has(u.id)) ? (
                        <CheckSquare className="size-4 text-accent" />
                      ) : (
                        <Square className="size-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-2 py-2 font-medium">Tgl</th>
                  <th className="px-2 py-2 font-medium">Unit</th>
                  <th className="px-2 py-2 font-medium">Pekerjaan</th>
                  <th className="px-2 py-2 font-medium">Nota / bengkel</th>
                  <th className="px-2 py-2 text-right font-medium">Nilai</th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-sm text-fg-muted">
                      Tidak ada nota yang cocok dengan saringan.
                    </td>
                  </tr>
                )}
                {shown.map((u) => {
                  const v = vehMap.get(u.vehicleId);
                  const taken = usageAlreadyInBatch(u.id, batches);
                  const on = selected.has(u.id);
                  return (
                    <tr
                      key={u.id}
                      className="cursor-pointer border-b border-border/70 hover:bg-bg-subtle/60"
                      onClick={() => toggle(u.id)}
                    >
                      <td className="px-2 py-2">
                        {on ? (
                          <CheckSquare className="size-4 text-accent" />
                        ) : (
                          <Square className="size-4 text-fg-muted" />
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-2 text-xs">{formatDateShort(u.tanggal)}</td>
                      <td className="px-2 py-2">
                        <p className="font-mono text-xs font-semibold">{v?.plat ?? "—"}</p>
                        <p className="text-[11px] text-fg-muted">
                          {v?.merk} {v?.jenis}
                        </p>
                      </td>
                      <td className="px-2 py-2 text-xs">
                        {SERVICE_KIND_LABELS[getServiceKind(u)]}
                        <span className="mt-0.5 block text-fg-muted">{u.jenisServis}</span>
                      </td>
                      <td className="px-2 py-2 text-xs">
                        {u.nomorNota || "—"}
                        <span className="mt-0.5 block text-fg-muted">{u.bengkel || "—"}</span>
                        {taken ? (
                          <span className="mt-0.5 block text-[10px] text-warning">
                            Sudah di {taken.nomor}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-2 py-2 text-right text-xs font-medium tabular">
                        {formatRp(u.biaya)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {eligible.length > shown.length && (
            <p className="text-xs text-fg-muted">
              Menampilkan {shown.length} dari {eligible.length} nota. Persempit saringan untuk melihat
              sisanya.
            </p>
          )}

          <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-accent/30 bg-accent-soft/40 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              <span className="font-semibold">{selectedUsages.length} nota</span> · {selectedUnits} unit ·{" "}
              <span className="font-semibold tabular">{formatRp(selectedTotal)}</span>
            </p>
            <Button variant="accent" disabled={!canEdit || busy || selectedUsages.length === 0} onClick={() => void buatPengajuan()}>
              <Plus className="size-4" />
              Buat surat pengajuan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
