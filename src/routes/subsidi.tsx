import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeftRight, Search, Undo2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { BudgetBar } from "@/components/budget-bar";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAccess } from "@/lib/auth/access-context";
import { formatDateShort, formatRp } from "@/lib/format";
import { PAGU_KOMPONEN_LABEL, komponenKelebihan, komponenSisa, type PaguKomponen } from "@/lib/pagu";
import { useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { SubsidyKomponen, VehicleWithStats } from "@/types";

export const Route = createFileRoute("/subsidi")({ component: SubsidiPage });

type Tab = "over" | "sisa" | "riwayat";

const KOMPONEN: SubsidyKomponen[] = ["pemeliharaan", "bbm", "pkb"];

function platOf(list: VehicleWithStats[], id: string) {
  return list.find((v) => v.id === id)?.plat ?? id;
}

function SubsidiPage() {
  const vehicles = useVehiclesWithStats();
  const subsidies = useFleetStore((s) => s.subsidies);
  const transferSubsidy = useFleetStore((s) => s.transferSubsidy);
  const undoSubsidy = useFleetStore((s) => s.undoSubsidy);
  const { canManageMaster } = useAccess();

  const [tab, setTab] = useState<Tab>("over");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [toId, setToId] = useState("");
  const [fromId, setFromId] = useState("");
  const [komponen, setKomponen] = useState<SubsidyKomponen>("pemeliharaan");
  const [nominal, setNominal] = useState("");
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [alasan, setAlasan] = useState("");

  const overUnits = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          v.kelebihan > 0 ||
          v.kelebihanBbm > 0 ||
          v.kelebihanPkb > 0 ||
          v.kelebihanPemeliharaan > 0,
      ),
    [vehicles],
  );
  const sisaUnits = useMemo(
    () =>
      vehicles
        .filter((v) => v.sisaBbm > 0 || v.sisaPkb > 0 || v.sisaPemeliharaan > 0)
        .sort((a, b) => b.sisa - a.sisa),
    [vehicles],
  );

  const totalOver = overUnits.reduce((s, v) => s + v.kelebihan, 0);
  const totalSisa = sisaUnits.reduce((s, v) => s + v.sisa, 0);

  const hay = q.trim().toLowerCase();
  const shownOver = overUnits.filter((v) =>
    hay ? `${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(hay) : true,
  );
  const shownSisa = sisaUnits.filter((v) =>
    hay ? `${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(hay) : true,
  );

  const toVeh = vehicles.find((v) => v.id === toId);
  const fromVeh = vehicles.find((v) => v.id === fromId);
  const maxTransfer = fromVeh ? komponenSisa(fromVeh, komponen) : 0;
  const need = toVeh ? komponenKelebihan(toVeh, komponen) : 0;

  const sumberOpsi = useMemo(
    () =>
      vehicles
        .filter((v) => v.id !== toId && komponenSisa(v, komponen) > 0)
        .sort((a, b) => komponenSisa(b, komponen) - komponenSisa(a, komponen)),
    [vehicles, toId, komponen],
  );

  function openTransfer(target: VehicleWithStats, k?: SubsidyKomponen) {
    const pick =
      k ??
      (target.kelebihanPemeliharaan > 0
        ? "pemeliharaan"
        : target.kelebihanBbm > 0
          ? "bbm"
          : target.kelebihanPkb > 0
            ? "pkb"
            : "pemeliharaan");
    setToId(target.id);
    setKomponen(pick);
    const suggested = vehicles
      .filter((v) => v.id !== target.id && komponenSisa(v, pick) > 0)
      .sort((a, b) => komponenSisa(b, pick) - komponenSisa(a, pick))[0];
    setFromId(suggested?.id ?? "");
    const kurang = komponenKelebihan(target, pick);
    const sisaSrc = suggested ? komponenSisa(suggested, pick) : 0;
    setNominal(kurang > 0 ? String(Math.min(kurang, sisaSrc || kurang)) : "");
    setAlasan(
      kurang > 0
        ? `Menutup over ${PAGU_KOMPONEN_LABEL[pick]} ${target.plat}`
        : "",
    );
    setOpen(true);
  }

  function submitTransfer() {
    if (!canManageMaster) {
      toast.error("Hanya admin armada yang boleh redistribusi pagu");
      return;
    }
    const n = Number(String(nominal).replace(/\D/g, ""));
    const res = transferSubsidy({
      fromVehicleId: fromId,
      toVehicleId: toId,
      komponen,
      nominal: n,
      tanggal,
      alasan,
      nomorDokumen: `RT-${new Date().getFullYear()}-${String(subsidies.length + 1).padStart(3, "0")}`,
      status: "disetujui",
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Redistribusi pagu disimpan", {
      description: `${platOf(vehicles, fromId)} → ${platOf(vehicles, toId)} · ${formatRp(n)}`,
    });
    setOpen(false);
  }

  const riwayat = useMemo(
    () => [...subsidies].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [subsidies],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">Anggaran</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Redistribusi Sisa Pagu</h2>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">
            Unit yang melebihi pagu bisa ditutup dengan sisa pagu unit lain. Total anggaran dinas
            tidak bertambah — hanya redistribusi antar unit.
          </p>
        </div>
        <Button onClick={() => openTransfer(overUnits[0] ?? vehicles[0])} disabled={!vehicles.length}>
          <ArrowLeftRight className="size-4" />
          Transfer subsidi
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Unit over budget" value={`${overUnits.length} unit`} icon={AlertTriangle} tone="danger" />
        <StatCard label="Total kelebihan" value={formatRp(totalOver)} icon={AlertTriangle} tone="danger" />
        <StatCard label="Unit masih bersisa" value={`${sisaUnits.length} unit`} icon={Wallet} tone="success" />
        <StatCard label="Sisa yang bisa disubsidi" value={formatRp(totalSisa)} icon={Wallet} tone="success" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["over", `Over (${overUnits.length})`],
            ["sisa", `Bersisa (${sisaUnits.length})`],
            ["riwayat", `Riwayat (${riwayat.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              tab === id ? "bg-accent text-accent-fg" : "bg-bg-subtle text-fg-muted hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
        {tab !== "riwayat" && (
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari plat / merk…"
              className="pl-8"
            />
          </div>
        )}
      </div>

      {tab === "over" && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Unit over budget</CardTitle>
            <CardDescription>Kelebihan terpakai dibanding pagu. Ambil sisa dari unit lain.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                  <th className="px-4 py-2.5 font-medium">Plat</th>
                  <th className="px-3 py-2.5 font-medium">Unit</th>
                  <th className="px-3 py-2.5 font-medium text-right">Terpakai</th>
                  <th className="px-3 py-2.5 font-medium text-right">Pagu</th>
                  <th className="px-3 py-2.5 font-medium text-right">Kelebihan</th>
                  <th className="px-3 py-2.5 font-medium">Komponen</th>
                  <th className="px-3 py-2.5 font-medium" />
                </tr>
              </thead>
              <tbody>
                {shownOver.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-fg-muted">
                      Tidak ada unit over budget.
                    </td>
                  </tr>
                )}
                {shownOver.map((v) => (
                  <tr key={v.id} className="border-b border-border/70">
                    <td className="px-4 py-3">
                      <Link
                        to="/kendaraan/$id"
                        params={{ id: v.id }}
                        className="font-semibold text-accent hover:underline"
                      >
                        {v.plat}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium">
                        {v.merk} {v.jenis}
                      </div>
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(v.terpakai)}</td>
                    <td className="px-3 py-3 text-right tabular text-fg-muted">{formatRp(v.anggaran)}</td>
                    <td className="px-3 py-3 text-right tabular font-semibold text-danger">
                      {formatRp(v.kelebihan)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {v.kelebihanBbm > 0 && (
                          <Badge variant="danger">BBM {formatRp(v.kelebihanBbm)}</Badge>
                        )}
                        {v.kelebihanPkb > 0 && (
                          <Badge variant="danger">PKB {formatRp(v.kelebihanPkb)}</Badge>
                        )}
                        {v.kelebihanPemeliharaan > 0 && (
                          <Badge variant="danger">Pelihara {formatRp(v.kelebihanPemeliharaan)}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => openTransfer(v)}>
                        Ambil subsidi
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "sisa" && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Unit yang masih bersisa</CardTitle>
            <CardDescription>Sumber potensial subsidi bersilang per komponen.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                  <th className="px-4 py-2.5 font-medium">Plat</th>
                  <th className="px-3 py-2.5 font-medium">Unit</th>
                  <th className="px-3 py-2.5 font-medium text-right">Sisa BBM</th>
                  <th className="px-3 py-2.5 font-medium text-right">Sisa PKB</th>
                  <th className="px-3 py-2.5 font-medium text-right">Sisa pelihara</th>
                  <th className="px-3 py-2.5 font-medium">Progress</th>
                </tr>
              </thead>
              <tbody>
                {shownSisa.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-fg-muted">
                      Tidak ada unit bersisa.
                    </td>
                  </tr>
                )}
                {shownSisa.map((v) => (
                  <tr key={v.id} className="border-b border-border/70">
                    <td className="px-4 py-3 font-semibold">{v.plat}</td>
                    <td className="px-3 py-3 text-fg-muted">
                      {v.merk} {v.jenis}
                    </td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(v.sisaBbm)}</td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(v.sisaPkb)}</td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(v.sisaPemeliharaan)}</td>
                    <td className="px-3 py-3 min-w-[8rem]">
                      <BudgetBar progress={v.progress} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "riwayat" && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Riwayat subsidi bersilang</CardTitle>
            <CardDescription>Setiap transfer tercatat. Bisa dibatalkan.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                  <th className="px-4 py-2.5 font-medium">Tanggal</th>
                  <th className="px-3 py-2.5 font-medium">Dari</th>
                  <th className="px-3 py-2.5 font-medium">Ke</th>
                  <th className="px-3 py-2.5 font-medium">Komponen</th>
                  <th className="px-3 py-2.5 font-medium text-right">Nominal</th>
                  <th className="px-3 py-2.5 font-medium">Alasan</th>
                  <th className="px-3 py-2.5 font-medium" />
                </tr>
              </thead>
              <tbody>
                {riwayat.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-fg-muted">
                      Belum ada transfer subsidi.
                    </td>
                  </tr>
                )}
                {riwayat.map((s) => (
                  <tr key={s.id} className="border-b border-border/70">
                    <td className="px-4 py-3 tabular">{formatDateShort(s.tanggal)}</td>
                    <td className="px-3 py-3 font-medium">{platOf(vehicles, s.fromVehicleId)}</td>
                    <td className="px-3 py-3 font-medium">{platOf(vehicles, s.toVehicleId)}</td>
                    <td className="px-3 py-3">
                      <Badge variant="info">{PAGU_KOMPONEN_LABEL[s.komponen]}</Badge>
                    </td>
                    <td className="px-3 py-3 text-right tabular font-semibold">
                      {formatRp(s.nominal)}
                    </td>
                    <td className="px-3 py-3 text-fg-muted max-w-[14rem] truncate">{s.alasan || "—"}</td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          undoSubsidy(s.id);
                          toast.success("Transfer subsidi dibatalkan");
                        }}
                      >
                        <Undo2 className="size-3.5" />
                        Batal
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer subsidi bersilang</DialogTitle>
            <DialogDescription>
              Pindahkan sisa pagu dari unit sumber ke unit tujuan. Total anggaran tidak berubah.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Unit tujuan (yang butuh)</Label>
              <Select value={toId} onValueChange={setToId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih unit…" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.plat} — {v.merk} {v.kelebihan > 0 ? `(over ${formatRp(v.kelebihan)})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Komponen</Label>
              <Select
                value={komponen}
                onValueChange={(v) => setKomponen(v as PaguKomponen)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KOMPONEN.map((k) => (
                    <SelectItem key={k} value={k}>
                      {PAGU_KOMPONEN_LABEL[k]}
                      {need && komponen === k ? "" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {toVeh && need > 0 && (
                <p className="text-xs text-danger">
                  Kelebihan komponen ini: {formatRp(need)}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Unit sumber (yang bersisa)</Label>
              <Select value={fromId} onValueChange={setFromId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih unit sumber…" />
                </SelectTrigger>
                <SelectContent>
                  {sumberOpsi.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.plat} — sisa {formatRp(komponenSisa(v, komponen))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fromVeh && (
                <p className="text-xs text-fg-muted">
                  Maksimal transfer: {formatRp(maxTransfer)}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Nominal</Label>
                <Input
                  inputMode="numeric"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tanggal</Label>
                <Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Alasan</Label>
              <Textarea
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                rows={2}
                placeholder="Contoh: unit tujuan over servis mesin"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button onClick={submitTransfer}>Simpan transfer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
