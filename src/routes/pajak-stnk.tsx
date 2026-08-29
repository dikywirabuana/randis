import { getAnggaranYear } from "@/lib/anggaran-year";
import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, FileBadge, Receipt, Search, X } from "lucide-react";
import { toast } from "sonner";
import { DueBadge } from "@/components/due-badge";
import { PkbPayDialog } from "@/components/pkb-pay-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateShort, formatRp } from "@/lib/format";
import { dueCountdownText, type PkbBayarKind } from "@/lib/tax";
import { useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { useCanEdit } from "@/lib/auth/access-context";
import { cn } from "@/lib/utils";
import type { DueStatus, VehicleWithStats } from "@/types";
import {
  PKB_REALISASI,
  PKB_REALISASI_POKOK,
  PKB_REALISASI_SANKSI,
  PKB_REALISASI_TOTAL,
  pkbRowForPlat,
  pkbUnmatched,
} from "@/lib/data/pkb-realisasi-seed";

type Tab = "semua" | "pajak" | "stnk";
type Urgency = "semua" | DueStatus | "belum_lunas" | "sudah_lunas";

const TABS: Tab[] = ["semua", "pajak", "stnk"];
const URGENCIES: Urgency[] = [
  "semua",
  "terlambat",
  "segera",
  "mendatang",
  "aman",
  "belum_lunas",
  "sudah_lunas",
];

export const Route = createFileRoute("/pajak-stnk")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab; urgency?: Urgency } => ({
    tab: TABS.includes(s.tab as Tab) ? (s.tab as Tab) : undefined,
    urgency: URGENCIES.includes(s.urgency as Urgency) ? (s.urgency as Urgency) : undefined,
  }),
  component: PajakStnkPage,
});

function PajakStnkPage() {
  const vehicles = useVehiclesWithStats();
  const updateVehicle = useFleetStore((s) => s.updateVehicle);
  const undoPkbPayment = useFleetStore((s) => s.undoPkbPayment);
  const canEdit = useCanEdit();
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  const tab = search.tab ?? "semua";
  const urgency = search.urgency ?? "semua";
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<VehicleWithStats | null>(null);
  const [pajak, setPajak] = useState("");
  const [stnk, setStnk] = useState("");
  const [payTarget, setPayTarget] = useState<{
    vehicle: VehicleWithStats;
    kind: PkbBayarKind;
  } | null>(null);

  function setTab(next: Tab) {
    void navigate({ search: (prev) => ({ ...prev, tab: next }) });
  }
  function setUrgency(next: Urgency) {
    void navigate({ search: (prev) => ({ ...prev, urgency: next }) });
  }

  const pkbLinked = useMemo(
    () => vehicles.filter((v) => pkbRowForPlat(v.plat)),
    [vehicles],
  );
  const pkbMissing = useMemo(() => pkbUnmatched(vehicles), [vehicles]);
  const pkbPotongPagu = useMemo(
    () => vehicles.reduce((s, v) => s + v.terpakaiPkb, 0),
    [vehicles],
  );

  const summary = useMemo(() => {
    return {
      pajakBelum: vehicles.filter((v) => !v.pajakSudahBayar).length,
      pajakLunas: vehicles.filter((v) => v.pajakSudahBayar).length,
      pajakTerlambat: vehicles.filter(
        (v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat",
      ).length,
      pajakSegera: vehicles.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "segera")
        .length,
      stnkBelum: vehicles.filter((v) => !v.stnkSudahBayar).length,
      stnkLunas: vehicles.filter((v) => v.stnkSudahBayar).length,
      stnkTerlambat: vehicles.filter(
        (v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat",
      ).length,
      stnkSegera: vehicles.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "segera")
        .length,
    };
  }, [vehicles]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return [...vehicles]
      .filter((v) => {
        if (query && !`${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(query)) {
          return false;
        }
        if (urgency === "belum_lunas") {
          if (tab === "pajak" && v.pajakSudahBayar) return false;
          if (tab === "stnk" && v.stnkSudahBayar) return false;
          if (tab === "semua" && v.pajakSudahBayar && v.stnkSudahBayar) return false;
        } else if (urgency === "sudah_lunas") {
          if (tab === "pajak" && !v.pajakSudahBayar) return false;
          if (tab === "stnk" && !v.stnkSudahBayar) return false;
          if (tab === "semua" && !(v.pajakSudahBayar || v.stnkSudahBayar)) return false;
        } else if (urgency !== "semua") {
          if (tab === "pajak" && (v.pajakSudahBayar || v.pajakStatus !== urgency)) return false;
          if (tab === "stnk" && (v.stnkSudahBayar || v.stnkStatus !== urgency)) return false;
          if (
            tab === "semua" &&
            (v.pajakSudahBayar || v.pajakStatus !== urgency) &&
            (v.stnkSudahBayar || v.stnkStatus !== urgency)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const pa = a.pajakSudahBayar ? 1 : 0;
        const pb = b.pajakSudahBayar ? 1 : 0;
        if (pa !== pb) return pa - pb;
        return Math.min(a.pajakDays, a.stnkDays) - Math.min(b.pajakDays, b.stnkDays);
      });
  }, [vehicles, q, tab, urgency]);

  function openEdit(v: VehicleWithStats) {
    setEditing(v);
    setPajak((v.pajakMasaBerlaku || v.pajakJatuhTempo)?.slice(0, 10) ?? "");
    setStnk(v.stnkJatuhTempo?.slice(0, 10) ?? "");
  }

  function saveEdit() {
    if (!editing) return;
    if (!pajak || !stnk) {
      toast.error("Isi kedua tanggal");
      return;
    }
    updateVehicle(editing.id, {
      pajakMasaBerlaku: pajak,
      pajakJatuhTempo: pajak,
      stnkJatuhTempo: stnk,
    });
    toast.success("Jadwal diperbarui", { description: editing.plat });
    setEditing(null);
  }

  function togglePajak(v: VehicleWithStats) {
    if (!canEdit) {
      toast.error("Hanya operator / admin yang boleh mencatat pajak");
      return;
    }
    if (v.pajakSudahBayar) {
      if (pkbRowForPlat(v.plat)) {
        toast.message(`PKB ${v.plat} dari Realisasi pajak.xlsx`, {
          description: "Sudah bayar. Pokok memotong pagu; denda hanya dicatat.",
        });
        return;
      }
      undoPkbPayment(v.id, "pkb");
      toast.success(`PKB ${v.plat} dibatalkan`);
      return;
    }
    setPayTarget({ vehicle: v, kind: "pkb" });
  }

  function toggleStnk(v: VehicleWithStats) {
    if (!canEdit) {
      toast.error("Hanya operator / admin yang boleh mencatat STNK");
      return;
    }
    if (v.stnkSudahBayar) {
      undoPkbPayment(v.id, "stnk");
      toast.success(`STNK ${v.plat} dibatalkan`);
      return;
    }
    setPayTarget({ vehicle: v, kind: "stnk" });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          Lembar Kontrol Pajak
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          Pajak Tahunan & STNK 5 Tahunan
        </h2>
        <p className="mt-1 text-sm text-fg-muted max-w-3xl">
          Data diimpor dari lembar kontrol pajak Dishub Provinsi Banten. Jatuh tempo dihitung dari{" "}
          <strong className="font-medium text-fg">masa berlaku pajak</strong> (hari/bulan).
          Realisasi PKB Excel ({PKB_REALISASI.length} unit) adalah data{" "}
          <strong className="font-medium text-fg">sudah bayar</strong>. Yang memotong pagu hanya{" "}
          <strong className="font-medium text-fg">pokok</strong> unit yang ada di armada (
          {formatRp(pkbPotongPagu)}). Denda/sanksi ({formatRp(PKB_REALISASI_SANKSI)}) dicatat, tidak
          memotong pagu. Excel pokok {formatRp(PKB_REALISASI_POKOK)} · {pkbLinked.length} unit
          terhubung
          {pkbMissing.length ? ` · ${pkbMissing.length} plat tidak di armada` : ""}.
        </p>
      </div>

      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-fg-muted">Dibayar (Excel)</p>
            <p className="mt-0.5 text-lg font-semibold tabular">{formatRp(PKB_REALISASI_TOTAL)}</p>
            <p className="text-[11px] text-fg-muted">
              {PKB_REALISASI.length} unit · pokok {formatRp(PKB_REALISASI_POKOK)} + denda{" "}
              {formatRp(PKB_REALISASI_SANKSI)}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-fg-muted">Memotong pagu</p>
            <p className="mt-0.5 text-lg font-semibold tabular">{formatRp(pkbPotongPagu)}</p>
            <p className="text-[11px] text-fg-muted">
              Sama dengan PKB terpakai di dashboard · {pkbLinked.length} unit terhubung
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-fg-muted">Denda / sanksi</p>
            <p className="mt-0.5 font-medium tabular">{formatRp(PKB_REALISASI_SANKSI)}</p>
            <p className="text-[11px] text-fg-muted">
              Tidak memotong pagu · {PKB_REALISASI.filter((r) => r.sanksi > 0).length} unit kena denda
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-fg-muted">Tidak di armada</p>
            <p className="mt-0.5 font-medium tabular">{pkbMissing.length} plat</p>
            {pkbMissing.length > 0 ? (
              <p className="text-[11px] text-fg-muted">
                {pkbMissing.map((r) => r.plat).join(", ")} · dicatat Excel, tidak memotong pagu
              </p>
            ) : (
              <p className="text-[11px] text-fg-muted">Semua baris Excel tertaut unit</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          icon={Receipt}
          label="Pajak belum bayar"
          value={summary.pajakBelum}
          hint={`${summary.pajakTerlambat} terlambat · ${summary.pajakSegera} ≤30 hari`}
          tone="danger"
          active={tab === "pajak" && urgency === "belum_lunas"}
          onClick={() => {
            setTab("pajak");
            setUrgency("belum_lunas");
          }}
        />
        <SummaryCard
          icon={Receipt}
          label={`Pajak sudah bayar (${getAnggaranYear()})`}
          value={summary.pajakLunas}
          tone="success"
          active={tab === "pajak" && urgency === "sudah_lunas"}
          onClick={() => {
            setTab("pajak");
            setUrgency("sudah_lunas");
          }}
        />
        <SummaryCard
          icon={FileBadge}
          label="STNK belum ganti"
          value={summary.stnkBelum}
          hint={`${summary.stnkTerlambat} terlambat · ${summary.stnkSegera} ≤30 hari`}
          tone="danger"
          active={tab === "stnk" && urgency === "belum_lunas"}
          onClick={() => {
            setTab("stnk");
            setUrgency("belum_lunas");
          }}
        />
        <SummaryCard
          icon={FileBadge}
          label="STNK sudah ganti"
          value={summary.stnkLunas}
          tone="success"
          active={tab === "stnk" && urgency === "sudah_lunas"}
          onClick={() => {
            setTab("stnk");
            setUrgency("sudah_lunas");
          }}
        />
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Jadwal & Status Pembayaran</CardTitle>
              <CardDescription>
                {rows.length} unit · klik tombol status untuk menandai sudah/belum
              </CardDescription>
            </div>
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
              <Input
                className="pl-9"
                placeholder="Cari plat / merk..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["semua", "Semua"],
                  ["pajak", "Pajak tahunan"],
                  ["stnk", "STNK 5 th"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTab(val)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    tab === val
                      ? "bg-primary text-primary-fg"
                      : "bg-bg-subtle text-fg-muted hover:bg-border",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["semua", "Semua status"],
                  ["belum_lunas", "Belum bayar"],
                  ["sudah_lunas", "Sudah bayar"],
                  ["terlambat", "Terlambat"],
                  ["segera", "Segera"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setUrgency(val)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    urgency === val
                      ? "bg-accent text-accent-fg"
                      : "bg-bg-subtle text-fg-muted hover:bg-border",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto px-0 pb-0">
          <table className="w-full min-w-[1180px] text-sm">
            <thead>
              <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                <th className="px-4 py-3 font-medium">Plat / Unit</th>
                <th className="px-3 py-3 font-medium">Bulan</th>
                <th className="px-3 py-3 font-medium">Masa berlaku</th>
                <th className="px-3 py-3 font-medium">Jatuh tempo pajak</th>
                <th className="px-3 py-3 font-medium text-center">Pajak sudah bayar?</th>
                <th className="px-3 py-3 font-medium text-right">Realisasi PKB</th>
                <th className="px-3 py-3 font-medium text-right">Pagu / sisa PKB</th>
                <th className="px-3 py-3 font-medium">Jatuh tempo STNK</th>
                <th className="px-3 py-3 font-medium text-center">STNK sudah ganti?</th>
                <th className="px-3 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-5 py-12 text-center text-fg-muted">
                    Tidak ada data yang cocok.
                  </td>
                </tr>
              )}
              {rows.map((v) => (
                <tr key={v.id} className="border-b border-border/70 hover:bg-bg-subtle/40">
                  <td className="px-4 py-3">
                    <Link
                      to="/kendaraan/$id"
                      params={{ id: v.id }}
                      className="font-semibold text-accent hover:underline"
                    >
                      {v.plat}
                    </Link>
                    <div className="text-xs text-fg-muted">
                      {v.merk} {v.jenis} · {v.tahun}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-fg-muted">{v.pajakBulan || "—"}</td>
                  <td className="px-3 py-3 text-xs tabular">
                    {v.pajakMasaBerlaku ? formatDateShort(v.pajakMasaBerlaku) : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium tabular">{formatDateShort(v.pajakJatuhTempo)}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {v.pajakSudahBayar ? (
                        <span className="text-[11px] font-medium text-success">
                          Lunas {getAnggaranYear()}
                        </span>
                      ) : (
                        <>
                          <DueBadge status={v.pajakStatus} compact />
                          <span className="text-[11px] text-fg-muted">
                            {dueCountdownText(v.pajakJatuhTempo)}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <PaidToggle
                      paid={v.pajakSudahBayar}
                      onToggle={() => togglePajak(v)}
                      labelPaid="Sudah bayar"
                      labelUnpaid="Bayar PKB"
                    />
                    {v.terpakaiPkb > 0 && (
                      <p className="mt-1 text-[11px] tabular text-fg-muted">
                        {formatRp(v.terpakaiPkb)}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-xs">
                    {(() => {
                      const real = pkbRowForPlat(v.plat);
                      if (!real) return <span className="text-fg-subtle">—</span>;
                      return (
                        <div>
                          <div className="tabular font-medium">{formatRp(real.pokok)}</div>
                          {real.sanksi > 0 ? (
                            <div className="text-[11px] font-medium text-warning">
                              + denda {formatRp(real.sanksi)}
                            </div>
                          ) : (
                            <div className="text-[11px] text-success">Tanpa denda</div>
                          )}
                          <div className="text-[11px] text-fg-muted">
                            dibayar {formatRp(real.jumlah)}
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-3 py-3 text-right text-xs">
                    <div className="tabular">{formatRp(v.paguPkb)}</div>
                    <div className="text-fg-muted">sisa {formatRp(v.sisaPkb)}</div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium tabular">{formatDateShort(v.stnkJatuhTempo)}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {v.stnkSudahBayar && v.stnkDays > 0 ? (
                        <span className="text-[11px] font-medium text-success">Sudah ganti</span>
                      ) : (
                        <>
                          <DueBadge status={v.stnkStatus} compact />
                          <span className="text-[11px] text-fg-muted">
                            {dueCountdownText(v.stnkJatuhTempo)}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <PaidToggle
                      paid={v.stnkSudahBayar}
                      onToggle={() => toggleStnk(v)}
                      labelPaid="Sudah ganti"
                      labelUnpaid="Bayar STNK"
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Button variant="outline" size="sm" onClick={() => openEdit(v)}>
                      Ubah tgl
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ubah jadwal {editing?.plat}</DialogTitle>
            <DialogDescription>Masa berlaku pajak dan jatuh tempo STNK 5 tahunan</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="pajak-due">Masa berlaku / jatuh tempo pajak</Label>
              <Input
                id="pajak-due"
                type="date"
                value={pajak}
                onChange={(e) => setPajak(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stnk-due">Jatuh tempo STNK 5 tahunan</Label>
              <Input
                id="stnk-due"
                type="date"
                value={stnk}
                onChange={(e) => setStnk(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button variant="accent" onClick={saveEdit}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PkbPayDialog
        vehicle={payTarget?.vehicle ?? null}
        kind={payTarget?.kind ?? null}
        open={payTarget !== null}
        onOpenChange={(v) => {
          if (!v) setPayTarget(null);
        }}
      />
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  active,
  onClick,
}: {
  icon: typeof Receipt;
  label: string;
  value: number;
  hint?: string;
  tone: "danger" | "success";
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="text-left">
      <Card
        className={cn(
          "transition-colors",
          onClick && "cursor-pointer hover:border-accent/50",
          active && "border-accent",
        )}
      >
        <CardContent className="flex items-start justify-between gap-3 p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</p>
            <p className="mt-1 text-xl font-semibold tabular">{value}</p>
            {hint && <p className="mt-1 text-[11px] text-fg-subtle">{hint}</p>}
          </div>
          <div
            className={cn(
              "flex size-9 items-center justify-center rounded-[var(--radius-md)]",
              tone === "danger" ? "bg-danger-soft text-danger" : "bg-success-soft text-success",
            )}
          >
            <Icon className="size-4" />
          </div>
        </CardContent>
      </Card>
    </button>
  );
}

function PaidToggle({
  paid,
  onToggle,
  labelPaid,
  labelUnpaid,
}: {
  paid: boolean;
  onToggle: () => void;
  labelPaid: string;
  labelUnpaid: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
        paid ? "bg-success-soft text-success" : "bg-bg-subtle text-fg-muted hover:bg-border",
      )}
    >
      {paid ? <Check className="size-3" /> : <X className="size-3" />}
      {paid ? labelPaid : labelUnpaid}
    </button>
  );
}
