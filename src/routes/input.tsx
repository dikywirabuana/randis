import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { BudgetBar } from "@/components/budget-bar";
import { SparePartsPicker } from "@/components/spare-parts-picker";
import { RevisiLink } from "@/components/revisi-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  BBM_JENIS_LABELS,
  BBM_JENIS_LIST,
  BBM_JENIS_SERVICE,
  inferBbmJenisFromUsage,
  type BbmJenis,
} from "@/lib/bbm";
import { formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import {
  ALL_SERVICE_TYPES,
  getServiceKind,
  SERVICE_KIND_LABELS,
  SERVICE_TYPE_BY_KIND,
} from "@/lib/service";
import { getVehicleStats, useFleetHydrated, useFleetStore, waitForPersistWrite } from "@/lib/store";
import type { ServiceKind, UsageRecord } from "@/types";
import { normalizeSpareLines, spareLinesTotal, type SparePartLine } from "@/lib/spare-parts";
import { useIsAdmin, useCanEdit, useAccess } from "@/lib/auth/access-context";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { upsertServerUsage } from "@/lib/server/usages.fns";
import { logAudit } from "@/lib/server/audit.fns";
import { ReadOnlyBanner } from "@/components/admin-only";
import { HapusPengisianAdmin } from "@/components/hapus-pengisian";
import { AttachmentPicker } from "@/components/attachment-picker";
import type { UsageAttachment } from "@/lib/workflow";

const searchSchema = z.object({
  vehicleId: z.string().optional(),
  usageId: z.string().optional(),
});

export const Route = createFileRoute("/input")({
  validateSearch: searchSchema,
  component: InputPemakaianPage,
});

const KINDS = Object.keys(SERVICE_TYPE_BY_KIND) as ServiceKind[];

function digits(v: string) {
  return Number(String(v).replace(/\D/g, "")) || 0;
}

function InputPemakaianPage() {
  const navigate = useNavigate();
  const { vehicleId: preselect, usageId } = Route.useSearch();
  const hydrated = useFleetHydrated();
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const addUsage = useFleetStore((s) => s.addUsage);
  const updateUsage = useFleetStore((s) => s.updateUsage);
  const bbmHarga = useFleetStore((s) => s.bbmHarga);
  const isAdmin = useIsAdmin();
  const canEdit = useCanEdit();
  const { roleLabel } = useAccess();
  const user = useCurrentUser();

  const editing = useMemo(
    () => (usageId ? usages.find((u) => u.id === usageId) ?? null : null),
    [usages, usageId],
  );
  const isRevise = Boolean(usageId);

  const [attachments, setAttachments] = useState<UsageAttachment[]>([]);
  const [asDraft, setAsDraft] = useState(false);
  const [vehicleId, setVehicleId] = useState(preselect ?? "");
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [kind, setKind] = useState<ServiceKind>("servis");
  const [jenisServis, setJenisServis] = useState(SERVICE_TYPE_BY_KIND.servis[0]);
  const [jenisBbm, setJenisBbm] = useState<BbmJenis>("pertamax");
  const [nomorNota, setNomorNota] = useState("");
  const [biaya, setBiaya] = useState("");
  const [literBbm, setLiterBbm] = useState("");
  const [hargaLiter, setHargaLiter] = useState("");
  const [spareLines, setSpareLines] = useState<SparePartLine[]>([]);
  const [bengkel, setBengkel] = useState("Bengkel Umum Dishub");
  const [kilometer, setKilometer] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const loadedFor = useRef<string | null>(null);

  function fillFromUsage(u: UsageRecord) {
    const k = getServiceKind(u);
    setVehicleId(u.vehicleId);
    setTanggal(u.tanggal?.slice(0, 10) || "");
    setKind(k);
    setJenisServis(u.jenisServis || "");
    const bbm = inferBbmJenisFromUsage(u);
    setJenisBbm(bbm);
    setNomorNota(u.nomorNota || "");
    setBiaya(u.biaya ? String(u.biaya) : "");
    const ltr = u.literBbm || 0;
    setLiterBbm(ltr ? String(ltr) : "");
    setHargaLiter(ltr > 0 && u.biaya ? String(Math.round(u.biaya / ltr)) : "");
    setBengkel(u.bengkel || (k === "bbm" ? "SPBU Pertamina" : ""));
    setKilometer(u.kilometer ? String(u.kilometer) : "");
    setKeterangan(u.keterangan || "");
    setSpareLines(normalizeSpareLines(u.sparePartLines, u.spareParts));
    setAttachments(u.attachments ?? []);
    setAsDraft(u.workflow === "draft");
  }

  useEffect(() => {
    if (!usageId) {
      if (loadedFor.current) {
        loadedFor.current = null;
        setTanggal(new Date().toISOString().slice(0, 10));
        setKind("servis");
        setJenisServis(SERVICE_TYPE_BY_KIND.servis[0]);
        setNomorNota("");
        setBiaya("");
        setLiterBbm("");
        setHargaLiter("");
        setSpareLines([]);
        setBengkel("Bengkel Umum Dishub");
        setKilometer("");
        setKeterangan("");
        setAttachments([]);
        setAsDraft(false);
        if (preselect) setVehicleId(preselect);
      }
      return;
    }
    if (loadedFor.current === usageId) return;
    if (!editing) return;
    loadedFor.current = usageId;
    fillFromUsage(editing);
  }, [usageId, editing, preselect]);

  useEffect(() => {
    if (preselect && !usageId) setVehicleId(preselect);
  }, [preselect, usageId]);

  useEffect(() => {
    if (isRevise) return;
    const options = SERVICE_TYPE_BY_KIND[kind];
    if (!options.includes(jenisServis)) {
      setJenisServis(options[0]);
    }
  }, [kind, jenisServis, isRevise]);

  const selected = useMemo(
    () => vehicles.find((v) => v.id === vehicleId),
    [vehicles, vehicleId],
  );
  const stats = selected ? getVehicleStats(selected, usages) : null;

  const sortedVehicles = useMemo(
    () => [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id")),
    [vehicles],
  );

  const vehicleHistory = useMemo(() => {
    if (!vehicleId || isRevise) return [];
    return usages
      .filter((u) => u.vehicleId === vehicleId)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      .slice(0, 4);
  }, [usages, vehicleId, isRevise]);

  const isBbm = kind === "bbm";
  const isPajak = kind === "pajak";
  const literNum = Number(String(literBbm).replace(",", ".")) || 0;
  const hargaNum = Number(hargaLiter) || 0;
  const biayaHitung = isBbm ? literNum * hargaNum : digits(biaya);
  const sisaKomponen = stats
    ? isBbm
      ? stats.sisaBbm
      : isPajak
        ? stats.sisaPkb
        : stats.sisaPemeliharaan
    : 0;
  const prevBiaya = editing && isRevise ? editing.biaya : 0;
  const overBy =
    stats && biayaHitung > 0
      ? Math.max(0, biayaHitung - (sisaKomponen + (isRevise ? prevBiaya : 0)))
      : 0;

  function onJenisBbm(next: BbmJenis) {
    setJenisBbm(next);
    setJenisServis(BBM_JENIS_SERVICE[next]);
    const h = bbmHarga[next] || selected?.bbmHargaPerLiter || 0;
    if (h > 0) setHargaLiter(String(h));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) {
      toast.error("Akun Anda hanya boleh melihat data");
      return;
    }
    if (!vehicleId) {
      toast.error("Pilih kendaraan terlebih dahulu");
      return;
    }
    if (!tanggal) {
      toast.error("Tanggal wajib diisi");
      return;
    }
    if (!nomorNota.trim()) {
      toast.error("Nomor nota dinas wajib diisi");
      return;
    }
    const nextLines = isBbm || isPajak ? [] : spareLines.filter((l) => l.name.trim());
    const spareSum = spareLinesTotal(nextLines);
    let nextBiaya = isBbm ? literNum * hargaNum : digits(biaya);
    if (!isBbm && !isPajak && spareSum > 0 && nextBiaya <= 0) nextBiaya = spareSum;
    if (!nextBiaya || nextBiaya <= 0) {
      toast.error("Biaya harus lebih dari 0");
      return;
    }
    if (isBbm && literNum <= 0) {
      toast.error("Volume liter harus lebih dari 0");
      return;
    }
    const nextJenis = isBbm ? BBM_JENIS_SERVICE[jenisBbm] : jenisServis.trim();
    if (!nextJenis) {
      toast.error("Jenis pekerjaan wajib diisi");
      return;
    }
    const kmNum = kilometer.trim() ? digits(kilometer) : undefined;
    const who = user?.primaryEmail || user?.displayName || roleLabel;
    const ket =
      keterangan.trim() ||
      (isBbm ? `${literNum} liter ${BBM_JENIS_LABELS[jenisBbm]} @ ${formatRp(hargaNum)}` : "");

    setSubmitting(true);

    if (isRevise) {
      if (!editing) {
        setSubmitting(false);
        toast.error("Catatan tidak ditemukan. Buka ulang dari tombol Revisi.");
        return;
      }
      updateUsage(editing.id, {
        vehicleId,
        tanggal,
        kategoriPekerjaan: kind,
        jenisServis: nextJenis,
        nomorNota: nomorNota.trim(),
        biaya: nextBiaya,
        spareParts: nextLines.map((l) => l.name).filter(Boolean),
        sparePartLines: nextLines,
        bengkel: bengkel.trim() || (isBbm ? "SPBU Pertamina" : ""),
        kilometer: kmNum && kmNum > 0 ? kmNum : undefined,
        literBbm: isBbm ? literNum : undefined,
        keterangan: ket,
        attachments,
        revisedBy: who,
        revisedAt: new Date().toISOString(),
        workflow: asDraft ? "draft" : editing.workflow,
      });
      const saved = useFleetStore.getState().usages.find((x) => x.id === editing.id);
      if (saved) void upsertServerUsage({ data: { usage: saved } }).catch(() => null);
      void logAudit({
        data: {
          action: "REVISE_USAGE",
          entityType: "usage",
          entityId: editing.id,
          after: { plat: selected?.plat, jenis: nextJenis, biaya: nextBiaya, liter: isBbm ? literNum : undefined },
        },
      }).catch(() => null);
      void waitForPersistWrite().then((ok) => {
        if (ok) {
          toast.success("Revisi tersimpan", {
            description: `${selected?.plat ?? "—"} · ${nextJenis} · ${formatRp(nextBiaya)}`,
          });
        } else {
          toast.error("Revisi tampil, tetapi gagal disimpan di perangkat. Coba lagi.");
        }
      });
      setSubmitting(false);
      navigate({ to: "/kendaraan/$id", params: { id: vehicleId } });
      return;
    }

    const newId = addUsage({
      vehicleId,
      tanggal,
      kategoriPekerjaan: kind,
      jenisServis: nextJenis,
      nomorNota: nomorNota.trim(),
      biaya: nextBiaya,
      spareParts: isBbm ? [] : nextLines.map((l) => l.name).filter(Boolean),
      sparePartLines: isBbm ? [] : nextLines,
      bengkel: isBbm ? bengkel.trim() || "SPBU Pertamina" : bengkel.trim(),
      kilometer: kmNum && kmNum > 0 ? kmNum : undefined,
      literBbm: isBbm && literNum > 0 ? literNum : undefined,
      keterangan: ket,
      workflow: asDraft ? "draft" : isAdmin ? "posted" : "diajukan",
      createdBy: user?.primaryEmail ?? roleLabel,
      attachments,
    });
    const saved = useFleetStore.getState().usages.find((u) => u.id === newId);
    if (saved) {
      void upsertServerUsage({ data: { usage: saved } }).catch(() => null);
    }
    void waitForPersistWrite().then((ok) => {
      if (!ok) {
        toast.error("Catatan tampil, tetapi gagal disimpan di perangkat. Coba lagi.");
      }
    });
    toast.success(
      asDraft
        ? "Disimpan sebagai draft"
        : isAdmin
          ? "Posted — pagu terpotong"
          : "Diajukan — menunggu verifikasi (belum potong pagu)",
      {
        description:
          overBy > 0
            ? `${selected?.plat} · Over ${formatRp(overBy)} — tutup lewat subsidi bersilang`
            : `${selected?.plat} · ${SERVICE_KIND_LABELS[kind]} · ${formatRp(nextBiaya)}`,
      },
    );
    setSubmitting(false);
    navigate({ to: "/kendaraan/$id", params: { id: vehicleId } });
  }

  if (isRevise && !hydrated) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center text-sm text-fg-muted">
        Memuat catatan untuk direvisi…
      </div>
    );
  }

  if (isRevise && hydrated && !editing) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-16 text-center">
        <h2 className="text-xl font-semibold">Catatan tidak ditemukan</h2>
        <p className="text-sm text-fg-muted">
          Data mungkin sudah dihapus. Buka daftar BBM atau pemeliharaan untuk memilih nota lain.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild variant="outline">
            <Link to="/bbm">Ke BBM</Link>
          </Button>
          <Button asChild variant="accent">
            <Link to="/pemeliharaan">Ke Pemeliharaan</Link>
          </Button>
        </div>
      </div>
    );
  }

  const title = isRevise
    ? isBbm
      ? "Revisi pengisian BBM"
      : isPajak
        ? "Revisi pajak / STNK"
        : "Revisi pemeliharaan"
    : "Input Pemakaian";

  return (
    <div className={isRevise ? "mx-auto max-w-5xl space-y-5" : "mx-auto max-w-3xl space-y-5"}>
      <div>
        {isRevise && (vehicleId || editing?.vehicleId) ? (
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
            <Link to="/kendaraan/$id" params={{ id: vehicleId || editing?.vehicleId || "" }}>
              <ArrowLeft className="size-4" />
              Kembali ke kartu kendaraan
            </Link>
          </Button>
        ) : null}
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          {isRevise ? "Koreksi data" : "Transaksi"}
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm text-fg-muted">
          {isRevise
            ? "Halaman penuh untuk koreksi liter, harga, spare part, bengkel, atau biaya. Pagu BBM / pemeliharaan menyesuaikan otomatis. Data resmi tidak tertimpa saat dimuat ulang."
            : "Catat servis, perbaikan, ganti part, BBM, dan pajak per unit. Data yang sudah tersimpan dikoreksi lewat tombol Revisi — membuka halaman ini."}
        </p>
        {editing?.revisedAt ? (
          <p className="mt-1 text-xs text-fg-muted">
            Terakhir direvisi {new Date(editing.revisedAt).toLocaleString("id-ID")}
            {editing.revisedBy ? ` · ${editing.revisedBy}` : ""}
          </p>
        ) : null}
      </div>

      <ReadOnlyBanner />

      <Card>
        <CardHeader>
          <CardTitle>{isRevise ? "Form revisi" : "Form catatan"}</CardTitle>
          <CardDescription>
            {isRevise
              ? `${selected?.plat ?? "—"} · ${editing?.nomorNota ?? ""} · ubah field yang salah lalu simpan`
              : "Data tersimpan di riwayat unit dan mengurangi sisa anggaran"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>Kendaraan</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Pilih plat / merk..." />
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

            {stats && selected && (
              <div className="rounded-[var(--radius-md)] border border-border bg-bg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Sisa pagu unit</span>
                  <span className="font-semibold tabular text-success">{formatRp(stats.sisa)}</span>
                </div>
                <BudgetBar progress={stats.progress} size="sm" />
                <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
                  <div>
                    <p className="text-fg-muted">BBM</p>
                    <p className="tabular font-medium">{formatRp(stats.sisaBbm)}</p>
                    <BudgetBar progress={stats.progressBbm} size="sm" />
                  </div>
                  <div>
                    <p className="text-fg-muted">PKB</p>
                    <p className="tabular font-medium">{formatRp(stats.sisaPkb)}</p>
                    <BudgetBar progress={stats.progressPkb} size="sm" />
                  </div>
                  <div>
                    <p className="text-fg-muted">Pelihara</p>
                    <p className="tabular font-medium">{formatRp(stats.sisaPemeliharaan)}</p>
                    <BudgetBar progress={stats.progressPemeliharaan} size="sm" />
                  </div>
                </div>
                {overBy > 0 && (
                  <div className="rounded-[var(--radius-sm)] bg-danger-soft px-2.5 py-2 text-xs text-danger">
                    Nilai ini melebihi sisa pagu {isBbm ? "BBM" : isPajak ? "PKB" : "pemeliharaan"} sebesar{" "}
                    <span className="font-semibold">{formatRp(overBy)}</span>. Tetap bisa disimpan, lalu tutup lewat{" "}
                    <Link to="/subsidi" className="underline font-medium">
                      subsidi bersilang
                    </Link>
                    .
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tanggal">Tanggal</Label>
                <Input
                  id="tanggal"
                  type="date"
                  className="h-11"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Kategori pekerjaan</Label>
                <Select value={kind} onValueChange={(v) => setKind(v as ServiceKind)}>
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KINDS.map((k) => (
                      <SelectItem key={k} value={k}>
                        {SERVICE_KIND_LABELS[k]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isBbm ? (
              <div className="space-y-4 rounded-[var(--radius-md)] border border-border p-4">
                <div className="space-y-2">
                  <Label>Jenis BBM</Label>
                  <Select value={jenisBbm} onValueChange={(v) => onJenisBbm(v as BbmJenis)}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BBM_JENIS_LIST.map((k) => (
                        <SelectItem key={k} value={k}>
                          {BBM_JENIS_LABELS[k]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="liter">Volume (liter)</Label>
                    <Input
                      id="liter"
                      className="h-11"
                      inputMode="decimal"
                      value={literBbm}
                      onChange={(e) => setLiterBbm(e.target.value.replace(/[^\d.]/g, ""))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="harga-ltr">Harga / liter</Label>
                    <Input
                      id="harga-ltr"
                      className="h-11"
                      inputMode="numeric"
                      value={hargaLiter}
                      onChange={(e) => setHargaLiter(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Biaya dihitung</Label>
                    <div className="flex h-11 items-center rounded-[var(--radius-sm)] border border-border bg-bg-subtle px-3 text-base font-semibold tabular">
                      {formatRp(biayaHitung)}
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bengkel-bbm">SPBU / tempat</Label>
                  <Input
                    id="bengkel-bbm"
                    className="h-11"
                    placeholder="SPBU Pertamina"
                    value={bengkel}
                    onChange={(e) => setBengkel(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="jenis">Jenis pekerjaan</Label>
                  <Input
                    id="jenis"
                    className="h-11"
                    list="jenis-options"
                    value={jenisServis}
                    onChange={(e) => setJenisServis(e.target.value)}
                    placeholder="Ketik sesuai nota, atau pilih dari daftar"
                  />
                  <datalist id="jenis-options">
                    {ALL_SERVICE_TYPES.map((j) => (
                      <option key={j} value={j} />
                    ))}
                  </datalist>
                  <p className="text-xs text-fg-muted">
                    {SERVICE_KIND_LABELS[kind]} — boleh ketik nama lengkap sesuai nota bengkel.
                  </p>
                </div>

                {!isPajak && (
                  <div className="space-y-2">
                    <Label>Rincian spare part / jasa</Label>
                    <SparePartsPicker
                      value={spareLines}
                      onChange={(next) => {
                        setSpareLines(next);
                        const sum = spareLinesTotal(next);
                        if (sum > 0) setBiaya(String(sum));
                      }}
                    />
                    <p className="text-xs text-fg-muted">
                      Isi nama, volume, satuan, dan harga satuan. Total otomatis menjadi biaya nota.
                    </p>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="bengkel">{isPajak ? "Tempat bayar" : "Bengkel"}</Label>
                    <Input
                      id="bengkel"
                      className="h-11"
                      placeholder="Bengkel Umum Dishub"
                      value={bengkel}
                      onChange={(e) => setBengkel(e.target.value)}
                    />
                  </div>
                  {!isPajak && (
                    <div className="space-y-2">
                      <Label htmlFor="km">Kilometer (opsional)</Label>
                      <Input
                        id="km"
                        className="h-11"
                        inputMode="numeric"
                        placeholder="45000"
                        value={kilometer}
                        onChange={(e) => setKilometer(e.target.value.replace(/\D/g, ""))}
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nota">Nomor nota dinas</Label>
                <Input
                  id="nota"
                  className="h-11"
                  placeholder={`ND-${getAnggaranYear()}-xxx`}
                  value={nomorNota}
                  onChange={(e) => setNomorNota(e.target.value)}
                  required
                />
              </div>
              {!isBbm && (
                <div className="space-y-2">
                  <Label htmlFor="biaya">Biaya nota (Rp)</Label>
                  <Input
                    id="biaya"
                    className="h-11"
                    inputMode="numeric"
                    placeholder="350000"
                    value={biaya}
                    onChange={(e) => setBiaya(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <p className="text-xs tabular text-fg-muted">{formatRp(digits(biaya))}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ket">Keterangan / hasil pekerjaan</Label>
              <Textarea
                id="ket"
                rows={4}
                placeholder="Contoh: ganti oli + filter, rem masih bagus, dll."
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
              />
            </div>

            <AttachmentPicker files={attachments} onChange={setAttachments} disabled={!canEdit} />

            {!isRevise && (
              <>
                <label className="flex items-center gap-2 text-sm text-fg">
                  <input
                    type="checkbox"
                    className="size-4 accent-current"
                    checked={asDraft}
                    disabled={!canEdit}
                    onChange={(e) => setAsDraft(e.target.checked)}
                  />
                  Simpan sebagai draft (belum diajukan)
                </label>
                <p className="text-xs text-fg-muted">
                  {asDraft
                    ? "Draft tidak memotong pagu."
                    : isAdmin
                      ? "Admin: langsung Posted dan memotong pagu."
                      : "Operator: masuk antrian Diajukan. Pagu terpotong setelah admin Posting."}
                </p>
              </>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-11 px-5"
                onClick={() =>
                  isRevise && vehicleId
                    ? navigate({ to: "/kendaraan/$id", params: { id: vehicleId } })
                    : navigate({ to: "/" })
                }
              >
                Batal
              </Button>
              <Button type="submit" variant="accent" className="h-11 px-6" disabled={submitting || !canEdit}>
                {isRevise ? "Simpan revisi" : "Simpan riwayat"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {vehicleHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Riwayat terbaru unit ini</CardTitle>
            <CardDescription>4 catatan terakhir — klik Revisi untuk membuka halaman koreksi</CardDescription>
          </CardHeader>
          <CardContent className="space-y-0 divide-y divide-border">
            {vehicleHistory.map((u) => (
              <div key={u.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate">{u.jenisServis}</p>
                  <p className="text-xs text-fg-muted">
                    {u.tanggal}
                    {u.bengkel ? ` · ${u.bengkel}` : ""}
                    {u.revisedAt ? " · direvisi" : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="tabular font-semibold">{formatRp(u.biaya)}</p>
                  {canEdit ? <RevisiLink usageId={u.id} /> : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {!isRevise ? <HapusPengisianAdmin /> : null}
    </div>
  );
}
