import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatRp, formatRpShort } from "@/lib/format";
import { hitungPaguBbm } from "@/lib/pagu";
import { ASSET_GROUPS, type GroupAnggaran, officialRekening } from "@/lib/asset-groups";
import { computeDefaultDueDates } from "@/lib/tax";
import { useFleetStore, waitForPersistWrite } from "@/lib/store";
import { useAccess } from "@/lib/auth/access-context";
import { isAdminEmail } from "@/lib/access";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { ReadOnlyBanner } from "@/components/admin-only";
import { logAudit } from "@/lib/server/audit.fns";
import {
  CATEGORY_LABELS,
  type Vehicle,
  type VehicleCategory,
} from "@/types";

export const Route = createFileRoute("/manajemen")({ component: ManajemenPage });

const EMPTY_FORM = {
  merk: "",
  jenis: "",
  tahun: String(new Date().getFullYear()),
  plat: "",
  pemegang: "",
  kategori: "r2_dinas" as VehicleCategory,
  kodeRekening: "5.1.02.03.02.0038",
  paguBbm: "",
  paguPkb: "",
  paguPemeliharaan: "",
  bbmHargaPerLiter: "",
  bbmLiterPerBulan: "",
  bbmVolumeBulan: "",
  pajakJatuhTempo: "",
  stnkJatuhTempo: "",
};

const KODE_BY_KATEGORI: Record<VehicleCategory, string> = {
  r2_dinas: officialRekening("r2_dinas").kodeRekening,
  r4_eselon: officialRekening("r4_eselon").kodeRekening,
  r4_operasional: officialRekening("r4_operasional").kodeRekening,
  motoris: officialRekening("motoris").kodeRekening,
  r6_operasional: officialRekening("r6_operasional").kodeRekening,
};

function ManajemenPage() {
  const vehicles = useFleetStore((s) => s.vehicles);
  const addVehicle = useFleetStore((s) => s.addVehicle);
  const updateVehicle = useFleetStore((s) => s.updateVehicle);
  const deleteVehicle = useFleetStore((s) => s.deleteVehicle);
  const resetData = useFleetStore((s) => s.resetData);
  const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
  const applyUnitAnggaran = useFleetStore((s) => s.applyUnitAnggaran);
  const hydrated = useFleetStore((s) => s.hydrated);
  const persistOk = useFleetStore((s) => s.persistOk);
  const { canManageMaster, canReset } = useAccess();
  const user = useCurrentUser();
  const isSuperAdmin = canReset;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [q, setQ] = useState("");
  const [unitDraft, setUnitDraft] = useState<GroupAnggaran>(unitAnggaran);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    const sorted = [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id"));
    if (!query) return sorted;
    return sorted.filter((v) =>
      `${v.plat} ${v.merk} ${v.jenis} ${v.pemegang}`.toLowerCase().includes(query),
    );
  }, [vehicles, q]);

  function openCreate() {
    setEditing(null);
    const due = computeDefaultDueDates("new", new Date().getFullYear());
    setForm({
      ...EMPTY_FORM,
      paguPemeliharaan: String(unitAnggaran.r2_dinas || ""),
      pajakJatuhTempo: due.pajakJatuhTempo,
      stnkJatuhTempo: due.stnkJatuhTempo,
    });
    setOpen(true);
  }

  function openEdit(v: Vehicle) {
    setEditing(v);
    setForm({
      merk: v.merk,
      jenis: v.jenis,
      tahun: String(v.tahun),
      plat: v.plat,
      pemegang: v.pemegang,
      kategori: v.kategori,
      kodeRekening: v.kodeRekening,
      paguBbm: String(v.paguBbm || ""),
      paguPkb: String(v.paguPkb || ""),
      paguPemeliharaan: String(v.paguPemeliharaan || ""),
      bbmHargaPerLiter: String(v.bbmHargaPerLiter || ""),
      bbmLiterPerBulan: String(v.bbmLiterPerBulan || ""),
      bbmVolumeBulan: String(v.bbmVolumeBulan || ""),
      pajakJatuhTempo: v.pajakJatuhTempo?.slice(0, 10) ?? "",
      stnkJatuhTempo: v.stnkJatuhTempo?.slice(0, 10) ?? "",
    });
    setOpen(true);
  }

  async function handleSave() {
    if (!canManageMaster) {
      toast.error("Hanya admin yang boleh mengubah kendaraan");
      return;
    }
    if (!hydrated) {
      toast.error("Data perangkat belum siap. Tunggu sebentar lalu simpan lagi.");
      return;
    }
    if (!form.merk.trim() || !form.jenis.trim() || !form.plat.trim()) {
      toast.error("Merk, jenis, dan plat wajib diisi");
      return;
    }
    const tahun = Number(form.tahun);
    const paguBbm = Number(String(form.paguBbm).replace(/\D/g, "")) || 0;
    const paguPkb = Number(String(form.paguPkb).replace(/\D/g, "")) || 0;
    const paguPemeliharaan = Number(String(form.paguPemeliharaan).replace(/\D/g, "")) || 0;
    const anggaran = paguBbm + paguPkb + paguPemeliharaan;
    if (!tahun || tahun < 1980) {
      toast.error("Tahun tidak valid");
      return;
    }
    if (anggaran <= 0) {
      toast.error("Isi minimal satu komponen pagu (BBM, PKB, atau pemeliharaan)");
      return;
    }

    const defaults = computeDefaultDueDates(editing?.id ?? form.plat, tahun);
    const rek = officialRekening(form.kategori);
    const payload = {
      merk: form.merk.trim().toUpperCase(),
      jenis: form.jenis.trim(),
      tahun,
      plat: form.plat.trim().toUpperCase(),
      pemegang: form.pemegang.trim(),
      kategori: form.kategori,
      kodeRekening: rek.kodeRekening,
      kodeSubKegiatan: rek.kodeSubKegiatan,
      anggaran,
      paguBbm,
      paguPkb,
      paguPemeliharaan,
      bbmHargaPerLiter: Number(String(form.bbmHargaPerLiter).replace(/\D/g, "")) || 0,
      bbmLiterPerBulan: Number(String(form.bbmLiterPerBulan).replace(/\D/g, "")) || 0,
      bbmVolumeBulan: Number(String(form.bbmVolumeBulan).replace(/\D/g, "")) || 0,
      pajakJatuhTempo: form.pajakJatuhTempo || defaults.pajakJatuhTempo,
      stnkJatuhTempo: form.stnkJatuhTempo || defaults.stnkJatuhTempo,
    };

    if (editing) {
      updateVehicle(editing.id, payload);
    } else {
      addVehicle(payload);
    }
    const ok = await waitForPersistWrite();
    if (ok) {
      toast.success(editing ? "Kendaraan diperbarui dan tersimpan" : "Kendaraan ditambahkan dan tersimpan");
    } else {
      toast.error("Perubahan tampil, tetapi gagal disimpan di perangkat. Coba lagi.");
    }
    setOpen(false);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <ReadOnlyBanner />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">Master Data</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Manajemen Kendaraan</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Tambah, ubah, atau hapus data armada · {vehicles.length} unit
            {!persistOk ? " · gagal menyimpan di perangkat" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isSuperAdmin && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const typed = window.prompt(
                "Pulihkan data awal 2026 akan menghapus semua perubahan.\nKetik RESET untuk konfirmasi:",
              );
              if (typed !== "RESET") {
                toast.message("Dibatalkan");
                return;
              }
              resetData();
              void logAudit({
                data: { action: "RESET_SEED", entityType: "fleet" },
              }).catch(() => null);
              toast.success("Data dikembalikan ke seed awal 2026");
            }}
          >
            Pulihkan Data Awal 2026
          </Button>
          )}
          <Button variant="accent" onClick={openCreate}>
            <Plus className="size-4" />
            Tambah Kendaraan
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jatah pemeliharaan per unit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-fg-muted">
            Hanya mengubah pagu pemeliharaan. Pagu BBM tetap dari harga × liter × bulan, PKB tetap
            dari pajak unit. Total unit = BBM + PKB + pemeliharaan.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {ASSET_GROUPS.map((g) => {
              const n = vehicles.filter((v) => v.kategori === g.id).length;
              return (
                <div key={g.id} className="space-y-1">
                  <Label htmlFor={`unit-${g.id}`}>
                    {g.short} <span className="font-normal text-fg-muted">({n} unit)</span>
                  </Label>
                  <Input
                    id={`unit-${g.id}`}
                    inputMode="numeric"
                    value={unitDraft[g.id] ? String(unitDraft[g.id]) : ""}
                    onChange={(e) => {
                      const val = Number(String(e.target.value).replace(/\D/g, ""));
                      setUnitDraft((d) => ({ ...d, [g.id]: val || 0 }));
                    }}
                  />
                </div>
              );
            })}
          </div>
          <Button
            variant="accent"
            onClick={() => {
              applyUnitAnggaran(unitDraft);
              toast.success("Jatah pemeliharaan diterapkan ke semua unit");
            }}
          >
            Terapkan ke semua unit
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Daftar Master</CardTitle>
          <Input
            className="max-w-xs"
            placeholder="Cari..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </CardHeader>
        <CardContent className="overflow-x-auto px-0 pb-0">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted">
                <th className="px-5 py-3 font-medium">Plat</th>
                <th className="px-3 py-3 font-medium">Merk / Jenis</th>
                <th className="px-3 py-3 font-medium">Tahun</th>
                <th className="px-3 py-3 font-medium">Pajak</th>
                <th className="px-3 py-3 font-medium">STNK</th>
                <th className="px-3 py-3 font-medium text-right">Anggaran</th>
                <th className="px-3 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id} className="border-b border-border/70">
                  <td className="px-5 py-3 font-semibold">{v.plat}</td>
                  <td className="px-3 py-3">
                    <div>{v.merk}</div>
                    <div className="text-xs text-fg-muted">{v.jenis}</div>
                  </td>
                  <td className="px-3 py-3 tabular">{v.tahun}</td>
                  <td className="px-3 py-3 text-xs text-fg-muted tabular">
                    {v.pajakJatuhTempo || "—"}
                  </td>
                  <td className="px-3 py-3 text-xs text-fg-muted tabular">
                    {v.stnkJatuhTempo || "—"}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="tabular font-medium">{formatRp(v.anggaran)}</div>
                    <div className="text-[11px] text-fg-muted">
                      BBM {formatRpShort(v.paguBbm)} · PKB {formatRpShort(v.paguPkb)} · Pelihara{" "}
                      {formatRpShort(v.paguPemeliharaan)}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(v)}
                        aria-label="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-fg-subtle hover:text-danger"
                        onClick={() => {
                          if (confirm(`Hapus ${v.plat}? Riwayat pemakaian ikut terhapus.`)) {
                            deleteVehicle(v.id);
                            void waitForPersistWrite().then((ok) => {
                              if (ok) toast.success("Kendaraan dihapus dan tersimpan");
                              else toast.error("Penghapusan tampil, tetapi gagal disimpan di perangkat");
                            });
                          }
                        }}
                        aria-label="Hapus"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Kendaraan" : "Tambah Kendaraan"}</DialogTitle>
            <DialogDescription>
              {editing ? `Ubah data ${editing.plat}` : "Isi data kendaraan dinas baru"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Merk">
                <Input
                  value={form.merk}
                  onChange={(e) => setForm((f) => ({ ...f, merk: e.target.value }))}
                  placeholder="TOYOTA"
                />
              </Field>
              <Field label="Jenis">
                <Input
                  value={form.jenis}
                  onChange={(e) => setForm((f) => ({ ...f, jenis: e.target.value }))}
                  placeholder="Avanza A/T"
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tahun">
                <Input
                  type="number"
                  value={form.tahun}
                  onChange={(e) => setForm((f) => ({ ...f, tahun: e.target.value }))}
                />
              </Field>
              <Field label="Plat Nomor">
                <Input
                  value={form.plat}
                  onChange={(e) => setForm((f) => ({ ...f, plat: e.target.value }))}
                  placeholder="A 1234 Z"
                />
              </Field>
            </div>
            <Field label="Pemegang">
              <Input
                value={form.pemegang}
                onChange={(e) => setForm((f) => ({ ...f, pemegang: e.target.value }))}
                placeholder="Nama pejabat / unit"
              />
            </Field>
            <Field label="Kategori">
              <Select
                value={form.kategori}
                onValueChange={(val) =>
                  setForm((f) => {
                    const kategori = val as VehicleCategory;
                    return {
                      ...f,
                      kategori,
                      kodeRekening: KODE_BY_KATEGORI[kategori],
                      paguPemeliharaan: String(unitAnggaran[kategori] || f.paguPemeliharaan),
                    };
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_LABELS) as VehicleCategory[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {CATEGORY_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Kode Rekening (RUP)">
                <Input
                  value={officialRekening(form.kategori).kodeRekening}
                  readOnly
                />
              </Field>
              <Field label="Sub Kegiatan">
                <Input
                  value={officialRekening(form.kategori).kodeSubKegiatan}
                  readOnly
                />
              </Field>
            </div>
            <p className="text-[11px] leading-snug text-fg-muted">
              {officialRekening(form.kategori).subKegiatanNama}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Pagu BBM (Rp)">
                <Input
                  inputMode="numeric"
                  value={form.paguBbm}
                  onChange={(e) => setForm((f) => ({ ...f, paguBbm: e.target.value }))}
                  placeholder="2551500"
                />
              </Field>
              <Field label="Pagu PKB / pajak (Rp)">
                <Input
                  inputMode="numeric"
                  value={form.paguPkb}
                  onChange={(e) => setForm((f) => ({ ...f, paguPkb: e.target.value }))}
                  placeholder="175000"
                />
              </Field>
              <Field label="Pagu pemeliharaan (Rp)">
                <Input
                  inputMode="numeric"
                  value={form.paguPemeliharaan}
                  onChange={(e) => setForm((f) => ({ ...f, paguPemeliharaan: e.target.value }))}
                  placeholder="2116282"
                />
              </Field>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-border bg-bg-subtle/50 px-3 py-2 text-sm">
              <span className="text-fg-muted">Pagu total unit = BBM + PKB + pemeliharaan · </span>
              <span className="font-semibold tabular">
                {formatRp(
                  (Number(String(form.paguBbm).replace(/\D/g, "")) || 0) +
                    (Number(String(form.paguPkb).replace(/\D/g, "")) || 0) +
                    (Number(String(form.paguPemeliharaan).replace(/\D/g, "")) || 0),
                )}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Harga BBM / liter">
                <Input
                  inputMode="numeric"
                  value={form.bbmHargaPerLiter}
                  onChange={(e) => setForm((f) => ({ ...f, bbmHargaPerLiter: e.target.value }))}
                  placeholder="13500"
                />
              </Field>
              <Field label="Liter / bulan">
                <Input
                  inputMode="numeric"
                  value={form.bbmLiterPerBulan}
                  onChange={(e) => setForm((f) => ({ ...f, bbmLiterPerBulan: e.target.value }))}
                  placeholder="27"
                />
              </Field>
              <Field label="Volume (bulan)">
                <Input
                  inputMode="numeric"
                  value={form.bbmVolumeBulan}
                  onChange={(e) => setForm((f) => ({ ...f, bbmVolumeBulan: e.target.value }))}
                  placeholder="7"
                />
              </Field>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const hitung = hitungPaguBbm({
                  bbmHargaPerLiter: Number(String(form.bbmHargaPerLiter).replace(/\D/g, "")) || 0,
                  bbmLiterPerBulan: Number(String(form.bbmLiterPerBulan).replace(/\D/g, "")) || 0,
                  bbmVolumeBulan: Number(String(form.bbmVolumeBulan).replace(/\D/g, "")) || 0,
                });
                if (hitung <= 0) {
                  toast.error("Isi harga, liter/bulan, dan volume bulan");
                  return;
                }
                setForm((f) => ({ ...f, paguBbm: String(hitung) }));
                toast.success(`Pagu BBM ${formatRp(hitung)}`);
              }}
            >
              Hitung pagu BBM dari formula
            </Button>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Jatuh tempo pajak tahunan">
                <Input
                  type="date"
                  value={form.pajakJatuhTempo}
                  onChange={(e) => setForm((f) => ({ ...f, pajakJatuhTempo: e.target.value }))}
                />
              </Field>
              <Field label="Jatuh tempo STNK 5 tahunan">
                <Input
                  type="date"
                  value={form.stnkJatuhTempo}
                  onChange={(e) => setForm((f) => ({ ...f, stnkJatuhTempo: e.target.value }))}
                />
              </Field>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              variant="accent"
              onClick={() => void handleSave()}
              disabled={!hydrated}
            >
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
