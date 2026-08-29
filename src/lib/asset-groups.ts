import type { Vehicle, VehicleCategory } from "@/types";

export const ASSET_GROUPS: {
  id: VehicleCategory;
  label: string;
  short: string;
  kodeRekening: string;
  subKegiatan: string;
  subKegiatanNama: string;
}[] = [
  {
    id: "r2_dinas",
    label: "Kendaraan R2 2026",
    short: "R2 Dinas",
    kodeRekening: "5.1.02.03.02.0038",
    subKegiatan: "2.15.01.1.09.0001",
    subKegiatanNama:
      "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan dan Pajak Kendaraan Perorangan Dinas atau Kendaraan Dinas Jabatan",
  },
  {
    id: "r4_eselon",
    label: "Kendaraan Dinas Jabatan Eselon",
    short: "Jabatan Eselon",
    kodeRekening: "5.1.02.03.02.0035",
    subKegiatan: "2.15.01.1.09.0001",
    subKegiatanNama:
      "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan dan Pajak Kendaraan Perorangan Dinas atau Kendaraan Dinas Jabatan",
  },
  {
    id: "r4_operasional",
    label: "Kendaraan Operasional R4",
    short: "Ops. R4",
    kodeRekening: "5.1.02.03.02.0035",
    subKegiatan: "2.15.01.1.09.0002",
    subKegiatanNama:
      "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan",
  },
  {
    id: "motoris",
    label: "Kendaraan Operasional Motoris",
    short: "Motoris",
    kodeRekening: "5.1.02.03.02.0036",
    subKegiatan: "2.15.01.1.09.0002",
    subKegiatanNama:
      "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan",
  },
  {
    id: "r6_operasional",
    label: "Kendaraan Operasional R6",
    short: "Ops. R6",
    kodeRekening: "5.1.02.03.02.0040",
    subKegiatan: "2.15.01.1.09.0002",
    subKegiatanNama:
      "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan",
  },
];

export const CATEGORY_ORDER: VehicleCategory[] = ASSET_GROUPS.map((g) => g.id);

export const ASSET_GROUP_BY_ID = Object.fromEntries(
  ASSET_GROUPS.map((g) => [g.id, g]),
) as Record<VehicleCategory, (typeof ASSET_GROUPS)[number]>;

export function officialRekening(kategori: VehicleCategory): {
  kodeRekening: string;
  kodeSubKegiatan: string;
  subKegiatanNama: string;
} {
  const g = ASSET_GROUP_BY_ID[kategori];
  return {
    kodeRekening: g.kodeRekening,
    kodeSubKegiatan: g.subKegiatan,
    subKegiatanNama: g.subKegiatanNama,
  };
}

export type GroupAnggaran = Record<VehicleCategory, number>;

export function emptyGroupAnggaran(): GroupAnggaran {
  return {
    r2_dinas: 0,
    r4_eselon: 0,
    r4_operasional: 0,
    motoris: 0,
    r6_operasional: 0,
  };
}

export function sumGroupAnggaran(g: GroupAnggaran): number {
  return CATEGORY_ORDER.reduce((s, k) => s + (g[k] || 0), 0);
}

export function groupAnggaranFromVehicles(vehicles: Pick<Vehicle, "kategori" | "anggaran">[]): GroupAnggaran {
  const rec = emptyGroupAnggaran();
  for (const v of vehicles) {
    rec[v.kategori] = (rec[v.kategori] || 0) + (v.anggaran || 0);
  }
  return rec;
}

export function normalizeGroupAnggaran(
  raw: Partial<GroupAnggaran> | null | undefined,
  fallback: GroupAnggaran,
): GroupAnggaran {
  const next = emptyGroupAnggaran();
  for (const k of CATEGORY_ORDER) {
    const n = raw?.[k];
    next[k] = typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : fallback[k];
  }
  return next;
}

/** Jatah anggaran per unit (median) dari data existing tiap kelompok */
export function inferUnitAnggaran(
  vehicles: Pick<Vehicle, "kategori" | "anggaran" | "paguPemeliharaan">[],
): GroupAnggaran {
  const rec = emptyGroupAnggaran();
  for (const k of CATEGORY_ORDER) {
    const amounts = vehicles
      .filter((v) => v.kategori === k)
      .map((v) => (v.paguPemeliharaan > 0 ? v.paguPemeliharaan : v.anggaran))
      .filter((n) => n > 0)
      .sort((a, b) => a - b);
    rec[k] = amounts.length ? amounts[Math.floor(amounts.length / 2)] : 0;
  }
  return rec;
}

export function groupPaguFromUnit(
  unit: GroupAnggaran,
  counts: Partial<Record<VehicleCategory, number>>,
): GroupAnggaran {
  const rec = emptyGroupAnggaran();
  for (const k of CATEGORY_ORDER) {
    rec[k] = (unit[k] || 0) * (counts[k] || 0);
  }
  return rec;
}
