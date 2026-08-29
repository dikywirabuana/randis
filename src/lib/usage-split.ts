import { getAnggaranYear } from "@/lib/anggaran-year";
import { MONTH_NAMES_ID, monthKey } from "@/lib/format";
import { getServiceKind, usageKomponen } from "@/lib/service";
import type { UsageRecord } from "@/types";

export type BbmMonthRow = {
  month: number;
  key: string;
  label: string;
  liter: number;
  biaya: number;
  nota: number;
  jenis: string;
  hargaPerLiter: number;
  usageIds: string[];
};

function isPosted(u: UsageRecord) {
  return !u.workflow || u.workflow === "posted";
}

export function bbmUsagesOf(usages: UsageRecord[], vehicleId?: string) {
  return usages.filter((u) => {
    if (vehicleId && u.vehicleId !== vehicleId) return false;
    if (!isPosted(u)) return false;
    return usageKomponen(u) === "bbm";
  });
}

export function pemeliharaanUsagesOf(usages: UsageRecord[], vehicleId?: string) {
  return usages
    .filter((u) => {
      if (vehicleId && u.vehicleId !== vehicleId) return false;
      if (!isPosted(u)) return false;
      const k = usageKomponen(u);
      return k === "pemeliharaan";
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt));
}

/** Realisasi BBM Jan–Agt tahun anggaran, per bulan. */
export function bbmMonthlyRows(usages: UsageRecord[], vehicleId?: string): BbmMonthRow[] {
  const year = getAnggaranYear();
  const list = bbmUsagesOf(usages, vehicleId);
  return Array.from({ length: 8 }, (_, i) => {
    const month = i + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;
    const recs = list.filter((u) => monthKey(u.tanggal) === key);
    const liter = recs.reduce((s, u) => s + (u.literBbm || 0), 0);
    const biaya = recs.reduce((s, u) => s + (u.biaya || 0), 0);
    const jenis = recs[0]?.jenisServis?.replace(/^Isi BBM\s*/i, "") || "";
    return {
      month,
      key,
      label: MONTH_NAMES_ID[i],
      liter,
      biaya,
      nota: recs.length,
      jenis,
      hargaPerLiter: liter > 0 ? Math.round(biaya / liter) : 0,
      usageIds: recs.map((u) => u.id),
    };
  });
}

export function bbmTotals(rows: BbmMonthRow[]) {
  return {
    liter: rows.reduce((s, r) => s + r.liter, 0),
    biaya: rows.reduce((s, r) => s + r.biaya, 0),
    nota: rows.reduce((s, r) => s + r.nota, 0),
  };
}

export function pemeliharaanTotal(usages: UsageRecord[], vehicleId?: string) {
  const list = pemeliharaanUsagesOf(usages, vehicleId);
  return {
    nota: list.length,
    biaya: list.reduce((s, u) => s + u.biaya, 0),
    last: list[0]?.tanggal ?? null,
    kinds: list.reduce<Record<string, number>>((acc, u) => {
      const k = getServiceKind(u);
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {}),
  };
}
