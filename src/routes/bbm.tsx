import { useMemo, useState, useEffect, Fragment } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Fuel, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { BudgetBar } from "@/components/budget-bar";
import { MonthlyBarChart } from "@/components/charts/lazy";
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
import { ASSET_GROUPS } from "@/lib/asset-groups";
import { getAnggaranYear } from "@/lib/anggaran-year";
import {
  BBM_ALERT_LABELS,
  BBM_JENIS_LABELS,
  BBM_JENIS_LIST,
  BBM_JENIS_SERVICE,
  type BbmAlert,
  type BbmHargaMap,
  type BbmJenis,
  buildBbmRow,
  inferBbmJenis,
  isBbmUsage,
} from "@/lib/bbm";
import { OFFICIAL_BBM_PREFIX } from "@/lib/data/bbm-penerima-seed";
import { formatDateShort, formatNumber, formatRp, MONTH_NAMES_ID, monthKey } from "@/lib/format";
import { useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { useAccess, useCanEdit } from "@/lib/auth/access-context";
import { ReadOnlyBanner } from "@/components/admin-only";
import { RevisiLink } from "@/components/revisi-link";
import { UsageLedger } from "@/components/usage-ledger";
import { cn } from "@/lib/utils";
import type { UsageStatus, VehicleCategory } from "@/types";

export const Route = createFileRoute("/bbm")({ component: BbmPage });

type Filter = "semua" | UsageStatus | BbmAlert;
type GroupFilter = "semua" | VehicleCategory;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "belum", label: "Belum dipakai" },
  { value: "sebagian", label: "Sebagian" },
  { value: "hampir", label: "Hampir habis" },
  { value: "habis", label: "Pagu habis" },
  { value: "over_month", label: "Lebih jatah bulan" },
];

function alertBadge(alert: BbmAlert) {
  const variant =
    alert === "habis"
      ? "danger"
      : alert === "hampir"
        ? "warning"
        : alert === "over_month"
          ? "info"
          : "success";
  return <Badge variant={variant}>{BBM_ALERT_LABELS[alert]}</Badge>;
}

function BbmPage() {
  const vehicles = useVehiclesWithStats();
  const usages = useFleetStore((s) => s.usages);
  const addUsage = useFleetStore((s) => s.addUsage);
  const bbmHarga = useFleetStore((s) => s.bbmHarga);
  const setBbmHarga = useFleetStore((s) => s.setBbmHarga);
  const canEdit = useCanEdit();
  const { isAdmin } = useAccess();

  const [hargaDraft, setHargaDraft] = useState<BbmHargaMap>(bbmHarga);

  useEffect(() => {
    setHargaDraft(bbmHarga);
  }, [bbmHarga]);

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [group, setGroup] = useState<GroupFilter>("semua");
  const [open, setOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState("");
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [jenis, setJenis] = useState<BbmJenis>("pertamax");
  const [liter, setLiter] = useState("");
  const [harga, setHarga] = useState("");
  const [nota, setNota] = useState("");
  const [spbu, setSpbu] = useState("SPBU Pertamina");
  const [busy, setBusy] = useState(false);

  const bbmUsages = useMemo(() => usages.filter(isBbmUsage), [usages]);

  const rows = useMemo(
    () => vehicles.map((v) => buildBbmRow(v, bbmUsages)),
    [vehicles, bbmUsages],
  );

  const summary = useMemo(() => {
    const pagu = rows.reduce((s, r) => s + (r.vehicle.paguBbm || 0), 0);
    const terpakai = rows.reduce((s, r) => s + r.vehicle.terpakaiBbm, 0);
    const literTerpakai = rows.reduce((s, r) => s + r.literTerpakai, 0);
    const literJatah = rows.reduce((s, r) => s + r.literJatah, 0);
    const habis = rows.filter((r) => r.alert === "habis").length;
    const hampir = rows.filter((r) => r.alert === "hampir").length;
    const over = rows.filter((r) => r.alert === "over_month").length;
    return {
      pagu,
      terpakai,
      sisa: Math.max(0, pagu - terpakai),
      progress: pagu > 0 ? Math.min(100, Math.round((terpakai / pagu) * 100)) : 0,
      literTerpakai,
      literJatah,
      habis,
      hampir,
      over,
      isi: bbmUsages.length,
    };
  }, [rows, bbmUsages.length]);

  const [openMonth, setOpenMonth] = useState<string | null>(null);

  const monthlyOfficial = useMemo(() => {
    const official = bbmUsages.filter((u) => String(u.id).startsWith(OFFICIAL_BBM_PREFIX));
    const map = new Map<
      string,
      { liter: number; biaya: number; n: number; items: { id: string; plat: string; liter: number; harga: number; biaya: number; revised: boolean }[] }
    >();
    const byId = new Map(vehicles.map((v) => [v.id, v]));
    for (const u of official) {
      const k = (u.tanggal || "").slice(0, 7);
      if (!k.startsWith("2026-") || k > "2026-08") continue;
      const liter = u.literBbm || 0;
      const harga = liter > 0 ? Math.round(u.biaya / liter) : 0;
      const cur = map.get(k) ?? { liter: 0, biaya: 0, n: 0, items: [] };
      cur.liter += liter;
      cur.biaya += u.biaya || 0;
      cur.n += 1;
      cur.items.push({
        id: u.id,
        plat: byId.get(u.vehicleId)?.plat ?? u.vehicleId,
        liter,
        harga,
        biaya: u.biaya || 0,
        revised: Boolean(u.revisedAt || u.revisedBy),
      });
      map.set(k, cur);
    }
    return Array.from({ length: 8 }, (_, i) => {
      const key = `2026-${String(i + 1).padStart(2, "0")}`;
      const row = map.get(key) ?? { liter: 0, biaya: 0, n: 0, items: [] };
      return { key, label: MONTH_NAMES_ID[i], ...row };
    });
  }, [bbmUsages, vehicles]);

  const groupCards = useMemo(
    () =>
      ASSET_GROUPS.map((g) => {
        const list = rows.filter((r) => r.vehicle.kategori === g.id);
        const pagu = list.reduce((s, r) => s + r.vehicle.paguBbm, 0);
        const terpakai = list.reduce((s, r) => s + r.vehicle.terpakaiBbm, 0);
        return {
          ...g,
          count: list.length,
          pagu,
          terpakai,
          progress: pagu > 0 ? Math.min(100, Math.round((terpakai / pagu) * 100)) : 0,
        };
      }),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (group !== "semua" && r.vehicle.kategori !== group) return false;
        if (query) {
          const blob = `${r.vehicle.plat} ${r.vehicle.merk} ${r.vehicle.jenis} ${r.vehicle.pemegang}`.toLowerCase();
          if (!blob.includes(query)) return false;
        }
        if (filter === "semua") return true;
        if (filter === "belum") return r.vehicle.progressBbm <= 0;
        if (filter === "sebagian") {
          return r.vehicle.progressBbm > 0 && r.vehicle.progressBbm < 100 && r.alert === "ok";
        }
        if (filter === "habis" || filter === "hampir" || filter === "over_month") {
          return r.alert === filter;
        }
        return true;
      })
      .sort((a, b) => b.vehicle.progressBbm - a.vehicle.progressBbm || a.vehicle.plat.localeCompare(b.vehicle.plat, "id"));
  }, [rows, q, filter, group]);

  const monthly = useMemo(() => {
    const year = getAnggaranYear();
    const buckets = Array.from({ length: 12 }, (_, i) => ({
      label: MONTH_NAMES_ID[i],
      total: 0,
      key: `${year}-${String(i + 1).padStart(2, "0")}`,
    }));
    for (const u of bbmUsages) {
      const k = monthKey(u.tanggal);
      const row = buckets.find((b) => b.key === k);
      if (row) row.total += u.biaya;
    }
    return buckets;
  }, [bbmUsages]);

  const recent = useMemo(() => {
    const byId = new Map(vehicles.map((v) => [v.id, v]));
    return [...bbmUsages]
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8)
      .map((u) => ({ u, v: byId.get(u.vehicleId) }));
  }, [bbmUsages, vehicles]);

  const selected = vehicles.find((v) => v.id === vehicleId);
  const biayaHitung = (Number(liter) || 0) * (Number(harga) || 0);

  function openForm(id?: string) {
    const v = vehicles.find((x) => x.id === (id || vehicleId)) ?? vehicles[0];
    const nextId = id || v?.id || "";
    const pick = vehicles.find((x) => x.id === nextId);
    setVehicleId(nextId);
    if (pick) {
      const jenisBbm = inferBbmJenis(pick);
      setJenis(jenisBbm);
      const sisaBulan = Math.max(0, (pick.bbmLiterPerBulan || 0) - literBulanFor(pick.id));
      setLiter(String(sisaBulan || pick.bbmLiterPerBulan || ""));
      setHarga(String(bbmHarga[jenisBbm] || pick.bbmHargaPerLiter || ""));
    }
    setTanggal(new Date().toISOString().slice(0, 10));
    setNota(`ND-${getAnggaranYear()}-BBM-${String(bbmUsages.length + 1).padStart(3, "0")}`);
    setSpbu("SPBU Pertamina");
    setOpen(true);
  }

  function literBulanFor(id: string): number {
    return rows.find((r) => r.vehicle.id === id)?.literBulan ?? 0;
  }

  function onPickVehicle(id: string) {
    setVehicleId(id);
    const pick = vehicles.find((x) => x.id === id);
    if (!pick) return;
    const jenisBbm = inferBbmJenis(pick);
    setJenis(jenisBbm);
    const sisaBulan = Math.max(0, (pick.bbmLiterPerBulan || 0) - literBulanFor(id));
    setLiter(String(sisaBulan || pick.bbmLiterPerBulan || ""));
    setHarga(String(bbmHarga[jenisBbm] || pick.bbmHargaPerLiter || ""));
  }

  function handleSave() {
    if (!canEdit) {
      toast.error("Akun Anda hanya boleh melihat data");
      return;
    }
    if (!vehicleId || !selected) {
      toast.error("Pilih kendaraan");
      return;
    }
    const literNum = Number(liter);
    const hargaNum = Number(harga);
    if (!literNum || literNum <= 0) {
      toast.error("Volume liter harus lebih dari 0");
      return;
    }
    if (!hargaNum || hargaNum <= 0) {
      toast.error("Harga per liter harus diisi");
      return;
    }
    if (!nota.trim()) {
      toast.error("Nomor nota dinas wajib diisi");
      return;
    }
    const biaya = literNum * hargaNum;
    if (selected.sisaBbm > 0 && biaya > selected.sisaBbm) {
      toast.message("Melebihi sisa pagu BBM", {
        description: `Sisa ${formatRp(selected.sisaBbm)} · pencatatan ${formatRp(biaya)} tetap disimpan`,
      });
    }
    setBusy(true);
    addUsage({
      vehicleId,
      tanggal,
      kategoriPekerjaan: "bbm",
      jenisServis: BBM_JENIS_SERVICE[jenis],
      nomorNota: nota.trim(),
      biaya,
      spareParts: [],
      bengkel: spbu.trim() || "SPBU Pertamina",
      literBbm: literNum,
      keterangan: `${literNum} liter ${BBM_JENIS_LABELS[jenis]} @ ${formatRp(hargaNum)}`,
      workflow: isAdmin ? "posted" : "diajukan",
    });
    toast.success("Pengisian BBM tersimpan", {
      description: `${selected.plat} · ${literNum} ltr · ${formatRp(biaya)}`,
    });
    setBusy(false);
    setOpen(false);
  }

  const sortedVehicles = useMemo(
    () => [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id")),
    [vehicles],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ReadOnlyBanner />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Komponen RUP · Bahan Bakar
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Monitoring BBM</h2>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">
            Jatah tahunan = harga/liter × liter/bulan × volume bulan, sesuai RUP TA{" "}
            {getAnggaranYear()}. Setiap pengisian mengurangi pagu BBM unit. Salah liter atau harga?
            Klik <span className="font-medium text-fg">Revisi</span> — form terbuka di halaman penuh.
          </p>
        </div>
        <Button variant="accent" onClick={() => openForm()} className="shrink-0">
          <Plus className="size-4" />
          Catat Pengisian
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Harga BBM / liter</CardTitle>
          <CardDescription>
            Pertamax, Dexlite, dan Pertamina Dex bisa diisi terpisah. Pertalite / Solar sesuai
            RUP. Terapkan ke unit mengubah pagu (harga × liter/bulan × volume).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {BBM_JENIS_LIST.map((k) => (
              <div key={k} className="space-y-1.5">
                <Label htmlFor={`harga-${k}`}>{BBM_JENIS_LABELS[k]}</Label>
                <Input
                  id={`harga-${k}`}
                  inputMode="numeric"
                  value={hargaDraft[k] ? String(hargaDraft[k]) : ""}
                  placeholder={k === "pertalite" || k === "solar" ? "sesuai RUP" : "isi manual"}
                  onChange={(e) => {
                    const n = Number(String(e.target.value).replace(/\D/g, ""));
                    setHargaDraft((d) => ({ ...d, [k]: n || 0 }));
                  }}
                />
                <p className="text-xs text-fg-muted tabular">
                  {hargaDraft[k] > 0 ? formatRp(hargaDraft[k]) : "Belum diisi"} / liter
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setHargaDraft(bbmHarga)}>
              Batal
            </Button>
            <Button
              type="button"
              variant="accent"
              onClick={() => {
                setBbmHarga(hargaDraft, true);
                toast.success("Harga BBM diterapkan ke semua unit");
              }}
            >
              Simpan & terapkan
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pagu BBM"
          value={formatRp(summary.pagu)}
          hint={`${formatNumber(summary.literJatah)} liter jatah tahunan`}
          icon={Fuel}
          tone="accent"
        />
        <StatCard
          label="Sudah dipakai"
          value={formatRp(summary.terpakai)}
          hint={`${formatNumber(summary.literTerpakai)} liter · ${summary.isi} nota`}
          icon={Fuel}
        />
        <StatCard
          label="Sisa pagu"
          value={formatRp(summary.sisa)}
          hint={`${summary.progress}% terpakai`}
          icon={Fuel}
          tone="success"
        />
        <StatCard
          label="Perlu perhatian"
          value={`${summary.habis + summary.hampir + summary.over} unit`}
          hint={`${summary.habis} habis · ${summary.hampir} hampir · ${summary.over} lebih jatah`}
          icon={Fuel}
          tone={summary.habis ? "danger" : summary.hampir || summary.over ? "warning" : "default"}
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Progress pagu BBM armada</CardTitle>
          <CardDescription>
            {summary.progress}% dari pagu {formatRp(summary.pagu)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BudgetBar progress={summary.progress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Realisasi BBM per bulan · Jan–Agt 2026</CardTitle>
          <CardDescription>
            Sumber: Daftar Penerima BBM Dishub Banten. Rumus tiap nota:{" "}
            <span className="font-medium text-fg">liter × harga/liter</span>. Klik bulan untuk rincian
            per plat.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                  <th className="px-3 py-2 font-medium">Bulan</th>
                  <th className="px-3 py-2 font-medium text-right">Nota</th>
                  <th className="px-3 py-2 font-medium text-right">Liter</th>
                  <th className="px-3 py-2 font-medium text-right">Biaya = Σ (ltr × harga)</th>
                </tr>
              </thead>
              <tbody>
                {monthlyOfficial.map((m) => (
                  <Fragment key={m.key}>
                    <tr
                      className="cursor-pointer border-b border-border/70 hover:bg-bg-subtle/50"
                      onClick={() => setOpenMonth(openMonth === m.key ? null : m.key)}
                    >
                      <td className="px-3 py-2 font-medium">{m.label}</td>
                      <td className="px-3 py-2 text-right tabular">{m.n}</td>
                      <td className="px-3 py-2 text-right tabular">{formatNumber(m.liter)}</td>
                      <td className="px-3 py-2 text-right tabular">{formatRp(m.biaya)}</td>
                    </tr>
                    {openMonth === m.key && m.items.length > 0 && (
                      <tr>
                        <td colSpan={4} className="bg-bg-subtle/40 px-3 py-2">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-fg-muted">
                                <th className="py-1 text-left font-medium">Plat</th>
                                <th className="py-1 text-right font-medium">Liter</th>
                                <th className="py-1 text-right font-medium">Harga/ltr</th>
                                <th className="py-1 text-right font-medium">Liter × harga</th>
                                {canEdit ? <th className="py-1 text-right font-medium">Aksi</th> : null}
                              </tr>
                            </thead>
                            <tbody>
                              {m.items
                                .slice()
                                .sort((a, b) => a.plat.localeCompare(b.plat, "id"))
                                .map((it) => (
                                  <tr key={it.id}>
                                    <td className="py-0.5">
                                      {it.plat}
                                      {it.revised ? (
                                        <span className="ml-1 text-[10px] text-accent">direvisi</span>
                                      ) : null}
                                    </td>
                                    <td className="py-0.5 text-right tabular">{formatNumber(it.liter)}</td>
                                    <td className="py-0.5 text-right tabular">{formatRp(it.harga)}</td>
                                    <td className="py-0.5 text-right tabular">{formatRp(it.biaya)}</td>
                                    {canEdit ? (
                                      <td
                                        className="py-0.5 text-right"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <RevisiLink usageId={it.id} />
                                      </td>
                                    ) : null}
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
                <tr className="border-t border-border font-semibold">
                  <td className="px-3 py-2">Total Jan–Agt</td>
                  <td className="px-3 py-2 text-right tabular">
                    {monthlyOfficial.reduce((s, m) => s + m.n, 0)}
                  </td>
                  <td className="px-3 py-2 text-right tabular">
                    {formatNumber(monthlyOfficial.reduce((s, m) => s + m.liter, 0))}
                  </td>
                  <td className="px-3 py-2 text-right tabular">
                    {formatRp(monthlyOfficial.reduce((s, m) => s + m.biaya, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <UsageLedger
        scope="bbm"
        title="Semua nota BBM"
        description="Termasuk daftar penerima resmi Jan–Agt. Klik Revisi untuk koreksi liter, harga, jenis, atau plat."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {groupCards.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(group === g.id ? "semua" : g.id)}
            className={cn(
              "rounded-[var(--radius-md)] border p-3 text-left transition-colors",
              group === g.id
                ? "border-accent bg-accent-soft"
                : "border-border bg-bg-elevated hover:border-accent/40",
            )}
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-accent">{g.short}</p>
            <p className="mt-1 text-sm font-semibold leading-snug">{g.label}</p>
            <p className="mt-2 text-base font-semibold tabular">{formatRp(g.pagu)}</p>
            <p className="text-[11px] text-fg-muted">
              {g.count} unit · terpakai {formatRp(g.terpakai)}
            </p>
            <div className="mt-2">
              <BudgetBar progress={g.progress} size="sm" />
            </div>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Pagu & realisasi per unit</CardTitle>
            <CardDescription>
              {filtered.length} unit ditampilkan
              {group !== "semua" ? ` · ${ASSET_GROUPS.find((g) => g.id === group)?.short}` : ""}
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari plat / merk / pemegang"
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === f.value
                    ? "bg-accent text-white"
                    : "bg-bg-subtle text-fg-muted hover:bg-border",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-sm">
              <thead>
                <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                  <th className="px-4 py-3 font-medium">Plat</th>
                  <th className="px-3 py-3 font-medium">Jenis / BBM</th>
                  <th className="px-3 py-3 font-medium text-right">Pagu</th>
                  <th className="px-3 py-3 font-medium text-right">Terpakai</th>
                  <th className="px-3 py-3 font-medium text-right">Sisa</th>
                  <th className="px-3 py-3 font-medium">Progress</th>
                  <th className="px-3 py-3 font-medium text-right">Liter</th>
                  <th className="px-3 py-3 font-medium text-right">Bulan ini</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium" />
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-fg-muted">
                      Tidak ada unit pada filter ini.
                    </td>
                  </tr>
                )}
                {filtered.map((r) => (
                  <tr key={r.vehicle.id} className="border-b border-border/70 hover:bg-bg-subtle/50">
                    <td className="px-4 py-3">
                      <Link
                        to="/kendaraan/$id"
                        params={{ id: r.vehicle.id }}
                        className="font-semibold text-accent hover:underline"
                      >
                        {r.vehicle.plat}
                      </Link>
                      <p className="text-[11px] text-fg-muted">{r.vehicle.merk}</p>
                      {r.vehicle.pemegang ? (
                        <p className="text-[11px] text-fg-muted truncate max-w-[12rem]">
                          {r.vehicle.pemegang}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <p className="max-w-[12rem] truncate">{r.vehicle.jenis}</p>
                      <p className="text-[11px] text-fg-muted">
                        {BBM_JENIS_LABELS[r.jenisBbm]} · {formatRp(r.vehicle.bbmHargaPerLiter)}/ltr
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(r.vehicle.paguBbm)}</td>
                    <td className="px-3 py-3 text-right tabular">{formatRp(r.vehicle.terpakaiBbm)}</td>
                    <td className="px-3 py-3 text-right tabular text-success">
                      {formatRp(r.vehicle.sisaBbm)}
                    </td>
                    <td className="px-3 py-3 min-w-[8rem]">
                      <BudgetBar progress={r.vehicle.progressBbm} size="sm" />
                      <p className="mt-0.5 text-[11px] tabular text-fg-muted">
                        {r.vehicle.progressBbm}%
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right tabular">
                      {formatNumber(r.literTerpakai)}
                      <span className="text-fg-muted">/{formatNumber(r.literJatah)}</span>
                    </td>
                    <td className="px-3 py-3 text-right tabular">
                      {formatNumber(r.literBulan)}
                      <span className="text-fg-muted">/{formatNumber(r.vehicle.bbmLiterPerBulan)}</span>
                      <p className="text-[11px] text-fg-muted">ltr</p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1">
                        <StatusBadge
                          status={
                            r.vehicle.progressBbm <= 0
                              ? "belum"
                              : r.vehicle.progressBbm >= 100
                                ? "habis"
                                : "sebagian"
                          }
                        />
                        {r.alert !== "ok" && alertBadge(r.alert)}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Button size="sm" variant="outline" onClick={() => openForm(r.vehicle.id)}>
                        Isi
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Realisasi BBM per bulan</CardTitle>
            <CardDescription>Akumulasi nota pengisian TA {getAnggaranYear()}</CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyBarChart data={monthly} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Pengisian terbaru</CardTitle>
            <CardDescription>8 nota BBM terakhir</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recent.length === 0 && (
              <p className="py-6 text-center text-sm text-fg-muted">Belum ada pengisian BBM.</p>
            )}
            {recent.map(({ u, v }) => (
              <div key={u.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {v?.plat ?? "—"} · {u.jenisServis}
                    {u.revisedAt ? (
                      <span className="ml-1 text-[10px] font-normal text-accent">direvisi</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {formatDateShort(u.tanggal)}
                    {u.literBbm ? ` · ${formatNumber(u.literBbm)} ltr` : ""}
                    {u.bengkel ? ` · ${u.bengkel}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="text-sm font-semibold tabular">{formatRp(u.biaya)}</p>
                  {canEdit && <RevisiLink usageId={u.id} />}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Catat pengisian BBM</DialogTitle>
            <DialogDescription>
              Volume × harga RUP = biaya. Biaya memotong pagu BBM unit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Kendaraan</Label>
              <Select value={vehicleId} onValueChange={onPickVehicle}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih plat" />
                </SelectTrigger>
                <SelectContent>
                  {sortedVehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.plat} — {v.merk} {v.jenis}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selected && (
              <div className="rounded-[var(--radius-sm)] border border-border bg-bg-subtle/50 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-fg-muted">Sisa pagu BBM</span>
                  <span className="font-semibold tabular text-success">
                    {formatRp(selected.sisaBbm)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-fg-muted">
                  <span>Jatah bulan</span>
                  <span className="tabular">
                    {selected.bbmLiterPerBulan} ltr · {formatRp(selected.bbmHargaPerLiter)}/ltr
                  </span>
                </div>
                <div className="mt-2">
                  <BudgetBar progress={selected.progressBbm} size="sm" />
                </div>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="bbm-tgl">Tanggal</Label>
                <Input
                  id="bbm-tgl"
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Jenis BBM</Label>
                <Select value={jenis} onValueChange={(v) => setJenis(v as BbmJenis)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(BBM_JENIS_LABELS) as BbmJenis[]).map((k) => (
                      <SelectItem key={k} value={k}>
                        {BBM_JENIS_LABELS[k]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="bbm-liter">Volume (liter)</Label>
                <Input
                  id="bbm-liter"
                  inputMode="decimal"
                  value={liter}
                  onChange={(e) => setLiter(e.target.value.replace(/[^\d.]/g, ""))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bbm-harga">Harga / liter</Label>
                <Input
                  id="bbm-harga"
                  inputMode="numeric"
                  value={harga}
                  onChange={(e) => setHarga(e.target.value.replace(/\D/g, ""))}
                />
              </div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-border px-3 py-2 text-sm">
              <span className="text-fg-muted">Biaya dihitung </span>
              <span className="font-semibold tabular">{formatRp(biayaHitung)}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="bbm-nota">Nomor Nota Dinas</Label>
                <Input id="bbm-nota" value={nota} onChange={(e) => setNota(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bbm-spbu">SPBU / Tempat</Label>
                <Input id="bbm-spbu" value={spbu} onChange={(e) => setSpbu(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button variant="accent" disabled={busy} onClick={handleSave}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
