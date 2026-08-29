import type { ServiceKind, UsageRecord } from "@/types";

export const SERVICE_KIND_LABELS: Record<ServiceKind, string> = {
  servis: "Servis",
  perbaikan: "Perbaikan",
  ganti_part: "Ganti Part",
  bbm: "BBM",
  pajak: "Pajak / STNK",
  lainnya: "Lainnya",
};

/** Jenis pekerjaan per kategori — dipakai di form input */
export const SERVICE_TYPE_BY_KIND: Record<ServiceKind, string[]> = {
  servis: [
    "Servis Berkala",
    "Servis Ringan",
    "Servis Besar",
    "Ganti Oli",
    "Ganti Oli + Filter",
    "Tune Up",
    "Cuci & Detailing",
    "Inspeksi Rutin",
  ],
  perbaikan: [
    "Perbaikan Mesin",
    "Perbaikan Transmisi",
    "Perbaikan Rem",
    "Perbaikan AC",
    "Perbaikan Kelistrikan",
    "Perbaikan Suspensi",
    "Perbaikan Body / Cat",
    "Perbaikan Radiator",
    "Perbaikan Hidrolik",
    "Overhaul",
  ],
  ganti_part: [
    "Ganti Ban",
    "Ganti Kampas Rem",
    "Ganti Aki",
    "Ganti Rantai + Gir",
    "Ganti Filter",
    "Ganti Busi",
    "Ganti Shock Absorber",
    "Ganti Spare Part Lain",
  ],
  bbm: [
    "Isi BBM Pertalite",
    "Isi BBM Pertamax",
    "Isi BBM Solar",
    "Isi BBM Dexlite",
    "Isi BBM Pertamina Dex",
    "Isi BBM",
  ],
  pajak: ["Pajak Tahunan", "Ganti STNK 5 Tahunan", "Pajak / STNK"],
  lainnya: ["Lainnya", "Towing / Derek", "Pemeriksaan Dinas"],
};

export const ALL_SERVICE_TYPES = Object.values(SERVICE_TYPE_BY_KIND).flat();

/** Infer kategori dari jenis (untuk data lama tanpa field kind) */
export function inferServiceKind(jenisServis: string): ServiceKind {
  const j = jenisServis.toLowerCase();
  if (/bbm|bensin|solar|pertalite|pertamax|dexlite|pertamina dex|spbu|isi bahan bakar/.test(j)) return "bbm";
  if (/pajak|stnk/.test(j)) return "pajak";
  if (/perbaikan|overhaul|towing|derek|body|cat|radiator|hidrolik|transmisi|kelistrikan|suspensi/.test(j)) {
    return "perbaikan";
  }
  if (/ganti ban|ganti kampas|ganti aki|ganti rantai|ganti filter|ganti busi|ganti shock|ganti part|ganti oli/.test(j)) {
    return "ganti_part";
  }
  if (/servis|tune|inspeksi|cuci|oli/.test(j)) return "servis";
  return "lainnya";
}

export function getServiceKind(u: UsageRecord): ServiceKind {
  return u.kategoriPekerjaan ?? inferServiceKind(u.jenisServis);
}

export function serviceKindBadgeVariant(
  kind: ServiceKind,
): "success" | "warning" | "info" | "accent" | "default" {
  switch (kind) {
    case "servis":
      return "success";
    case "perbaikan":
      return "warning";
    case "ganti_part":
      return "info";
    case "bbm":
      return "accent";
    case "pajak":
      return "accent";
    default:
      return "default";
  }
}

export interface VehicleServiceSummary {
  total: number;
  servis: number;
  perbaikan: number;
  gantiPart: number;
  bbm: number;
  totalBiaya: number;
  biayaBbm: number;
  lastDate: string | null;
  lastJenis: string | null;
}

export function summarizeServiceHistory(records: UsageRecord[]): VehicleServiceSummary {
  let servis = 0;
  let perbaikan = 0;
  let gantiPart = 0;
  let bbm = 0;
  let totalBiaya = 0;
  let biayaBbm = 0;
  const sorted = [...records].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  for (const u of records) {
    totalBiaya += u.biaya;
    const k = getServiceKind(u);
    if (k === "servis") servis += 1;
    else if (k === "perbaikan") perbaikan += 1;
    else if (k === "ganti_part") gantiPart += 1;
    else if (k === "bbm") {
      bbm += 1;
      biayaBbm += u.biaya;
    }
  }
  return {
    total: records.length,
    servis,
    perbaikan,
    gantiPart,
    bbm,
    totalBiaya,
    biayaBbm,
    lastDate: sorted[0]?.tanggal ?? null,
    lastJenis: sorted[0]?.jenisServis ?? null,
  };
}

export function usageKomponen(u: UsageRecord): "bbm" | "pkb" | "pemeliharaan" {
  const k = getServiceKind(u);
  if (k === "bbm") return "bbm";
  if (k === "pajak") return "pkb";
  return "pemeliharaan";
}
