import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Car,
  CircleDollarSign,
  ClipboardCheck,
  FileBadge,
  Pencil,
  Printer,
  Receipt,
  TrendingUp,
  Wallet,
  Fuel,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogos } from "@/components/brand-logos";
import { BudgetBar } from "@/components/budget-bar";
import { DriveStatusBanner, useCloudSyncInfo } from "@/components/drive-sync";
import { useAccess } from "@/lib/auth/access-context";
import { DueBadge } from "@/components/due-badge";
import { StatCard } from "@/components/stat-card";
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
import { formatDateShort, formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { ASSET_GROUPS, type GroupAnggaran, groupPaguFromUnit, sumGroupAnggaran } from "@/lib/asset-groups";
import { dueCountdownText } from "@/lib/tax";
import { computeDashboard, useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { OFFICIAL_SVC_PREFIX } from "@/lib/data/servis-rekap-seed";
import { APP_NAME, APP_ORG, type VehicleWithStats } from "@/types";

export const Route = createFileRoute("/")({ component: DashboardPage });

type TaxFocus = "pajak-terlambat" | "pajak-segera" | "stnk-terlambat" | "stnk-segera";

const TAX_FOCUS: Record<
  TaxFocus,
  {
    title: string;
    desc: string;
    tab: "pajak" | "stnk";
    urgency: "terlambat" | "segera";
    match: (v: VehicleWithStats) => boolean;
    due: (v: VehicleWithStats) => string;
    status: (v: VehicleWithStats) => VehicleWithStats["pajakStatus"];
  }
> = {
  "pajak-terlambat": {
    title: "Pajak terlambat",
    desc: "Unit yang masa pajak tahunannya sudah lewat",
    tab: "pajak",
    urgency: "terlambat",
    match: (v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat",
    due: (v) => v.pajakJatuhTempo,
    status: (v) => v.pajakStatus,
  },
  "pajak-segera": {
    title: "Pajak segera",
    desc: "Unit dengan pajak jatuh tempo dalam 30 hari",
    tab: "pajak",
    urgency: "segera",
    match: (v) => !v.pajakSudahBayar && v.pajakStatus === "segera",
    due: (v) => v.pajakJatuhTempo,
    status: (v) => v.pajakStatus,
  },
  "stnk-terlambat": {
    title: "STNK terlambat",
    desc: "Unit yang ganti STNK 5 tahunan sudah lewat",
    tab: "stnk",
    urgency: "terlambat",
    match: (v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat",
    due: (v) => v.stnkJatuhTempo,
    status: (v) => v.stnkStatus,
  },
  "stnk-segera": {
    title: "STNK segera",
    desc: "Unit dengan ganti STNK dalam 30 hari",
    tab: "stnk",
    urgency: "segera",
    match: (v) => !v.stnkSudahBayar && v.stnkStatus === "segera",
    due: (v) => v.stnkJatuhTempo,
    status: (v) => v.stnkStatus,
  },
};

function DashboardPage() {
  const rawVehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const totalAnggaran = useFleetStore((s) => s.totalAnggaran);
  const groupAnggaran = useFleetStore((s) => s.groupAnggaran);
  const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
  const applyUnitAnggaran = useFleetStore((s) => s.applyUnitAnggaran);
  const { canManageMaster } = useAccess();
  const fleet = useVehiclesWithStats();
  const stats = computeDashboard(rawVehicles, usages, totalAnggaran, groupAnggaran);
  const sync = useCloudSyncInfo();

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<GroupAnggaran>(unitAnggaran);
  const [taxFocus, setTaxFocus] = useState<TaxFocus | null>(null);

  const groupStats = ASSET_GROUPS.map((g) => {
    const cat = stats.byCategory.find((c) => c.kategori === g.id);
    return {
      ...g,
      count: cat?.count ?? 0,
      terpakai: cat?.terpakai ?? 0,
      anggaran: cat?.anggaran ?? groupAnggaran[g.id] ?? 0,
      sisa: cat?.sisa ?? 0,
      progress: cat?.progress ?? 0,
    };
  });

  function openEditAnggaran() {
    setDraft({ ...unitAnggaran });
    setEditOpen(true);
  }

  function saveAnggaran() {
    for (const g of ASSET_GROUPS) {
      if (!draft[g.id] || draft[g.id] <= 0) {
        toast.error(`Jatah per unit ${g.short} belum diisi`);
        return;
      }
    }
    applyUnitAnggaran(draft);
    setEditOpen(false);
    const counts: Partial<Record<string, number>> = {};
    for (const v of rawVehicles) counts[v.kategori] = (counts[v.kategori] ?? 0) + 1;
    toast.success("Jatah per unit diterapkan ke seluruh kelompok", {
      description: `Total pagu ${formatRp(sumGroupAnggaran(groupPaguFromUnit(draft, counts)))}`,
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="hidden items-center rounded-[var(--radius-md)] border border-border bg-bg-elevated px-3 py-2 sm:flex shrink-0">
            <BrandLogos size="md" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-accent">{APP_ORG}</p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">
              Dashboard Monitoring
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              {APP_NAME} · TA {getAnggaranYear()}
              {sync.lastInputAt
                ? ` · ${new Date(sync.lastInputAt).toLocaleString("id-ID")}`
                : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/kartu">
              <Printer className="size-3.5" />
              Cetak kartu armada
            </Link>
          </Button>
          <Button asChild variant="accent" size="sm">
            <Link to="/keuangan">
              <Receipt className="size-3.5" />
              Pengajuan keuangan
            </Link>
          </Button>
          {canManageMaster && (
            <Button variant="outline" size="sm" onClick={openEditAnggaran}>
              <Pencil className="size-3.5" />
              Jatah per unit
            </Button>
          )}
        </div>
      </div>

      <DriveStatusBanner />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Kendaraan" value={`${stats.totalKendaraan} Unit`} icon={Car} />
        <StatCard
          label="Total Anggaran"
          value={formatRp(stats.totalAnggaran)}
          icon={Wallet}
          tone="accent"
          hint="Jumlah pagu BBM + PKB + pemeliharaan seluruh unit"
        />
        <StatCard
          label="Sudah Digunakan"
          value={formatRp(stats.totalTerpakai)}
          icon={CircleDollarSign}
          tone="warning"
          hint="Jumlah terpakai di daftar & kartu unit"
        />
        <StatCard
          label="Sisa Anggaran"
          value={formatRp(stats.totalSisa)}
          icon={TrendingUp}
          tone="success"
          hint="Pagu − terpakai · sama dengan sisa di daftar semua unit"
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Serapan anggaran</CardTitle>
          <CardDescription>
            {stats.progress}% terpakai · BBM {stats.progressBbm}% · PKB{" "}
            {stats.totalPaguPkb > 0
              ? Math.round((stats.totalTerpakaiPkb / stats.totalPaguPkb) * 100)
              : 0}
            % · Pemeliharaan{" "}
            {stats.totalPaguPemeliharaan > 0
              ? Math.round((stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan) * 100)
              : 0}
            %
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <BudgetBar progress={stats.progress} />
          <div className="grid gap-3 sm:grid-cols-3">
            <KomponenMini
              label="BBM"
              href="/bbm"
              terpakai={stats.totalTerpakaiBbm}
              pagu={stats.totalPaguBbm}
              progress={stats.progressBbm}
            />
            <KomponenMini
              label="PKB"
              terpakai={stats.totalTerpakaiPkb}
              pagu={stats.totalPaguPkb}
              progress={
                stats.totalPaguPkb > 0
                  ? Math.round((stats.totalTerpakaiPkb / stats.totalPaguPkb) * 100)
                  : 0
              }
            />
            <KomponenMini
              label="Pemeliharaan"
              href="/pemeliharaan"
              terpakai={stats.totalTerpakaiPemeliharaan}
              pagu={stats.totalPaguPemeliharaan}
              progress={
                stats.totalPaguPemeliharaan > 0
                  ? Math.round((stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan) * 100)
                  : 0
              }
              extra={`${usages.filter((u) => String(u.id).startsWith(OFFICIAL_SVC_PREFIX)).length} nota servis resmi`}
            />
          </div>
        </CardContent>
      </Card>

      {stats.over > 0 && (
        <Link to="/subsidi" className="block">
          <Card className="border-danger/30 bg-danger-soft/40 transition-colors hover:bg-danger-soft/70">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p className="text-sm font-semibold text-danger">
                {stats.over} unit over pagu total · {formatRp(stats.totalKelebihan)}
              </p>
              <span className="text-sm font-medium text-accent">Subsidi →</span>
            </CardContent>
          </Card>
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pajak Terlambat"
          value={`${stats.pajakTerlambat} unit`}
          icon={AlertTriangle}
          tone="danger"
          hint="Klik daftar unit"
          onClick={() => setTaxFocus("pajak-terlambat")}
        />
        <StatCard
          label="Pajak Segera"
          value={`${stats.pajakSegera} unit`}
          icon={Receipt}
          tone="warning"
          hint="Klik daftar unit"
          onClick={() => setTaxFocus("pajak-segera")}
        />
        <StatCard
          label="STNK Terlambat"
          value={`${stats.stnkTerlambat} unit`}
          icon={FileBadge}
          tone="danger"
          hint="Klik daftar unit"
          onClick={() => setTaxFocus("stnk-terlambat")}
        />
        <StatCard
          label="STNK Segera"
          value={`${stats.stnkSegera} unit`}
          icon={ClipboardCheck}
          tone="warning"
          hint="Klik daftar unit"
          onClick={() => setTaxFocus("stnk-segera")}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {groupStats.map((g) => (
          <Link
            key={g.id}
            to="/kendaraan"
            className="rounded-[var(--radius-md)] border border-border bg-bg-elevated p-3 transition-colors hover:border-accent/50 hover:bg-bg-subtle/40"
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-accent">{g.short}</p>
            <p className="mt-1 text-sm font-semibold leading-snug">{g.label}</p>
            <p className="mt-2 text-lg font-semibold tabular">{formatRp(g.anggaran)}</p>
            <p className="text-[11px] text-fg-muted">{g.count} unit</p>
            <div className="mt-2">
              <BudgetBar progress={g.progress} size="sm" />
            </div>
          </Link>
        ))}
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Jatah pemeliharaan per unit</DialogTitle>
            <DialogDescription>
              Mengubah pagu pemeliharaan saja. TA {getAnggaranYear()}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {ASSET_GROUPS.map((g) => {
              const count = rawVehicles.filter((v) => v.kategori === g.id).length;
              const pagu = (draft[g.id] || 0) * count;
              return (
                <div key={g.id} className="space-y-1 rounded-[var(--radius-sm)] border border-border p-3">
                  <Label htmlFor={`ag-${g.id}`}>
                    {g.label}
                    <span className="ml-1 font-normal text-fg-muted">· {count} unit</span>
                  </Label>
                  <Input
                    id={`ag-${g.id}`}
                    inputMode="numeric"
                    value={draft[g.id] ? String(draft[g.id]) : ""}
                    onChange={(e) => {
                      const n = Number(String(e.target.value).replace(/\D/g, ""));
                      setDraft((d) => ({ ...d, [g.id]: n || 0 }));
                    }}
                  />
                  <p className="text-[11px] text-fg-muted">Pagu kelompok: {formatRp(pagu)}</p>
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Batal
            </Button>
            <Button variant="accent" onClick={saveAnggaran}>
              Terapkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TaxFocusDialog focus={taxFocus} vehicles={fleet} onClose={() => setTaxFocus(null)} />
    </div>
  );
}

function KomponenMini({
  label,
  href,
  terpakai,
  pagu,
  progress,
  extra,
}: {
  label: string;
  href?: string;
  terpakai: number;
  pagu: number;
  progress: number;
  extra?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        {href ? (
          <Link to={href} className="inline-flex items-center gap-1 font-medium hover:underline">
            <Fuel className="size-3.5 text-accent" />
            {label}
          </Link>
        ) : (
          <span className="font-medium">{label}</span>
        )}
        <span className="tabular text-fg-muted">{progress}%</span>
      </div>
      <BudgetBar progress={progress} size="sm" />
      <p className="text-[11px] text-fg-muted">
        {formatRp(terpakai)} / {formatRp(pagu)}
        {extra ? ` · ${extra}` : ""}
      </p>
    </div>
  );
}

function TaxFocusDialog({
  focus,
  vehicles,
  onClose,
}: {
  focus: TaxFocus | null;
  vehicles: VehicleWithStats[];
  onClose: () => void;
}) {
  const meta = focus ? TAX_FOCUS[focus] : null;
  const list = meta
    ? vehicles.filter(meta.match).sort((a, b) => meta.due(a).localeCompare(meta.due(b)))
    : [];

  return (
    <Dialog open={Boolean(focus)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{meta?.title ?? "Daftar unit"}</DialogTitle>
          <DialogDescription>
            {meta?.desc} · {list.length} unit
          </DialogDescription>
        </DialogHeader>
        {list.length === 0 ? (
          <p className="py-8 text-center text-sm text-fg-muted">Tidak ada unit pada kategori ini.</p>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((v) => (
              <li key={v.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <Link
                    to="/kendaraan/$id"
                    params={{ id: v.id }}
                    className="font-semibold text-accent hover:underline"
                    onClick={onClose}
                  >
                    {v.plat}
                  </Link>
                  <p className="truncate text-xs text-fg-muted">
                    {v.merk} {v.jenis} · {v.pemegang || "—"}
                  </p>
                  <p className="mt-0.5 text-xs tabular text-fg-muted">
                    Jatuh tempo {formatDateShort(meta!.due(v))} · {dueCountdownText(meta!.due(v))}
                  </p>
                </div>
                <DueBadge status={meta!.status(v)} compact />
              </li>
            ))}
          </ul>
        )}
        {meta && (
          <DialogFooter>
            <Button asChild variant="accent">
              <Link
                to="/pajak-stnk"
                search={{ tab: meta.tab, urgency: meta.urgency }}
                onClick={onClose}
              >
                Kelola di Pajak & STNK
              </Link>
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
