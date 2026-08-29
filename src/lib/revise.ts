import type { UsageRecord } from "@/types";

export function isRevisedUsage(u?: UsageRecord | null): boolean {
  if (!u) return false;
  return Boolean(u.revisedAt || u.revisedBy);
}

function usageContentChanged(a: UsageRecord, b: UsageRecord): boolean {
  if (a.vehicleId !== b.vehicleId) return true;
  if (a.tanggal !== b.tanggal) return true;
  if (a.jenisServis !== b.jenisServis) return true;
  if (a.nomorNota !== b.nomorNota) return true;
  if (a.biaya !== b.biaya) return true;
  if ((a.literBbm || 0) !== (b.literBbm || 0)) return true;
  if ((a.bengkel || "") !== (b.bengkel || "")) return true;
  if ((a.keterangan || "") !== (b.keterangan || "")) return true;
  if ((a.kilometer || 0) !== (b.kilometer || 0)) return true;
  const aParts = (a.sparePartLines ?? []).map((l) => `${l.name}|${l.qty}|${l.hargaSatuan}`).join(";");
  const bParts = (b.sparePartLines ?? []).map((l) => `${l.name}|${l.qty}|${l.hargaSatuan}`).join(";");
  if (aParts !== bParts) return true;
  return false;
}

/** Seed resmi vs data tersimpan: revisi / input terakhir yang menang. */
export function preferRevisedUsage(seed: UsageRecord, current?: UsageRecord): UsageRecord {
  if (!current) return seed;
  if (isRevisedUsage(current)) return current;
  if (usageContentChanged(current, seed)) return current;
  return seed;
}
