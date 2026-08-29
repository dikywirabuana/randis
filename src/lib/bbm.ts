import { getServiceKind } from "@/lib/service";
import { monthKey, statusFromProgress } from "@/lib/format";
import { paguTotal } from "@/lib/pagu";
import type { UsageRecord, UsageStatus, Vehicle, VehicleWithStats } from "@/types";

export type BbmJenis = "pertalite" | "pertamax" | "solar" | "dexlite" | "pertamina_dex";

export const BBM_JENIS_LIST: BbmJenis[] = [
  "pertalite",
  "pertamax",
  "solar",
  "dexlite",
  "pertamina_dex",
];

export const BBM_JENIS_LABELS: Record<BbmJenis, string> = {
  pertalite: "Pertalite",
  pertamax: "Pertamax",
  solar: "Solar",
  dexlite: "Dexlite",
  pertamina_dex: "Pertamina Dex",
};

export const BBM_JENIS_SERVICE: Record<BbmJenis, string> = {
  pertalite: "Isi BBM Pertalite",
  pertamax: "Isi BBM Pertamax",
  solar: "Isi BBM Solar",
  dexlite: "Isi BBM Dexlite",
  pertamina_dex: "Isi BBM Pertamina Dex",
};

/** Harga/liter default. Admin bisa ubah di menu BBM. */
export const DEFAULT_BBM_HARGA: Record<BbmJenis, number> = {
  pertalite: 13_500,
  pertamax: 12_300,
  solar: 16_500,
  dexlite: 13_600,
  pertamina_dex: 14_050,
};

export type BbmHargaMap = Record<BbmJenis, number>;

export function normalizeBbmHarga(raw: Partial<BbmHargaMap> | null | undefined): BbmHargaMap {
  const next = { ...DEFAULT_BBM_HARGA };
  for (const k of BBM_JENIS_LIST) {
    const n = raw?.[k];
    if (typeof n === "number" && Number.isFinite(n) && n >= 0) next[k] = n;
  }
  return next;
}

/** Jatah liter tahunan = liter/bulan × volume bulan (RUP) */
export function jatahLiterTahunan(v: Pick<Vehicle, "bbmLiterPerBulan" | "bbmVolumeBulan">): number {
  return (v.bbmLiterPerBulan || 0) * (v.bbmVolumeBulan || 0);
}

/** Pagu BBM resmi RUP = harga/ltr × liter/bulan × volume bulan */
export function paguBbmHitung(
  v: Pick<Vehicle, "bbmHargaPerLiter" | "bbmLiterPerBulan" | "bbmVolumeBulan">,
): number {
  return (v.bbmHargaPerLiter || 0) * (v.bbmLiterPerBulan || 0) * (v.bbmVolumeBulan || 0);
}

export function isBbmUsage(u: UsageRecord): boolean {
  return getServiceKind(u) === "bbm";
}

export function literDariRiwayat(usages: UsageRecord[]): number {
  return usages.reduce((s, u) => s + (isBbmUsage(u) ? u.literBbm || 0 : 0), 0);
}

export function biayaDariRiwayat(usages: UsageRecord[]): number {
  return usages.reduce((s, u) => s + (isBbmUsage(u) ? u.biaya : 0), 0);
}

export function literBulanIni(usages: UsageRecord[], now: Date = new Date()): number {
  const key = monthKey(now.toISOString().slice(0, 10));
  return usages.reduce((s, u) => {
    if (!isBbmUsage(u)) return s;
    return monthKey(u.tanggal) === key ? s + (u.literBbm || 0) : s;
  }, 0);
}

export function biayaBulanIni(usages: UsageRecord[], now: Date = new Date()): number {
  const key = monthKey(now.toISOString().slice(0, 10));
  return usages.reduce((s, u) => {
    if (!isBbmUsage(u)) return s;
    return monthKey(u.tanggal) === key ? s + u.biaya : s;
  }, 0);
}

export function inferBbmJenisFromUsage(
  u: Pick<UsageRecord, "jenisServis" | "keterangan">,
): BbmJenis {
  const blob = `${u.jenisServis ?? ""} ${u.keterangan ?? ""}`.toLowerCase();
  if (/pertamina dex/.test(blob)) return "pertamina_dex";
  if (/dexlite/.test(blob)) return "dexlite";
  if (/pertalite/.test(blob)) return "pertalite";
  if (/\bsolar\b/.test(blob)) return "solar";
  if (/pertamax/.test(blob)) return "pertamax";
  return "pertamax";
}

export function inferBbmJenis(v: Pick<Vehicle, "merk" | "jenis" | "bbmHargaPerLiter">): BbmJenis {
  const blob = `${v.merk} ${v.jenis}`.toLowerCase();
  if (/pertamina dex/.test(blob)) return "pertamina_dex";
  if (/dexlite/.test(blob)) return "dexlite";
  if (/solar|diesel|hino|hilux|elf|hiace|tronton|crane|navara|pajero|fortuner|dalmas|skylift|derek/.test(blob)) {
    return "dexlite";
  }
  if ((v.bbmHargaPerLiter || 0) >= 15_000) return "dexlite";
  return "pertamax";
}

export function applyHargaBbm(v: Vehicle, harga: BbmHargaMap): Vehicle {
  const jenis = inferBbmJenis(v);
  const nextHarga = harga[jenis];
  if (!nextHarga || nextHarga <= 0) return v;
  const paguBbm = nextHarga * (v.bbmLiterPerBulan || 0) * (v.bbmVolumeBulan || 0);
  return {
    ...v,
    bbmHargaPerLiter: nextHarga,
    paguBbm,
    anggaran: paguTotal({ ...v, paguBbm }),
  };
}

const SEED_NOTA = /^ND-2026-(BBM-)?\d{3}$/i;
const SEED_BENGKEL =
  /bengkel umum dishub|bengkel r2 dishub|bengkel ac serang|toko ban banten/i;

/** Riwayat contoh/seed — bukan catatan user (`use-…`) */
export function isDummyUsage(u: {
  id?: string;
  nomorNota?: string;
  bengkel?: string;
}): boolean {
  if (!u?.id) return true;
  // Sisa percobaan QA, jangan potong pagu produksi
  if (/^ND-2026-QA/i.test(u.nomorNota ?? "")) return true;
  if (u.id.startsWith("use-") || u.id.startsWith("bbm-off-") || u.id.startsWith("svc-off-") || u.id.startsWith("pkb-off-")) return false;
  if (SEED_NOTA.test(u.nomorNota ?? "")) return true;
  if (SEED_BENGKEL.test(u.bengkel ?? "")) return true;
  return true;
}

export type BbmAlert = "ok" | "over_month" | "hampir" | "habis";

export function bbmAlert(
  v: Pick<VehicleWithStats, "paguBbm" | "sisaBbm" | "progressBbm" | "bbmLiterPerBulan">,
  usages: UsageRecord[],
): BbmAlert {
  if (v.paguBbm > 0 && (v.progressBbm >= 100 || v.sisaBbm <= 0)) return "habis";
  if (v.progressBbm >= 80) return "hampir";
  const monthLit = literBulanIni(usages);
  if (v.bbmLiterPerBulan > 0 && monthLit > v.bbmLiterPerBulan) return "over_month";
  return "ok";
}

export const BBM_ALERT_LABELS: Record<BbmAlert, string> = {
  ok: "Aman",
  over_month: "Lebih jatah bulan",
  hampir: "Hampir habis",
  habis: "Pagu habis",
};

export function bbmStatus(terpakai: number, pagu: number): UsageStatus {
  return statusFromProgress(terpakai, pagu);
}

export interface BbmUnitRow {
  vehicle: VehicleWithStats;
  literTerpakai: number;
  literJatah: number;
  literSisa: number;
  literBulan: number;
  biayaBulan: number;
  alert: BbmAlert;
  jenisBbm: BbmJenis;
}

export function buildBbmRow(vehicle: VehicleWithStats, usages: UsageRecord[]): BbmUnitRow {
  const own = usages.filter((u) => u.vehicleId === vehicle.id);
  const literTerpakai = literDariRiwayat(own);
  const literJatah = jatahLiterTahunan(vehicle);
  return {
    vehicle,
    literTerpakai,
    literJatah,
    literSisa: Math.max(0, literJatah - literTerpakai),
    literBulan: literBulanIni(own),
    biayaBulan: biayaBulanIni(own),
    alert: bbmAlert(vehicle, own),
    jenisBbm: inferBbmJenis(vehicle),
  };
}
