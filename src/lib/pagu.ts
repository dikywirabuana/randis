import type { SubsidyKomponen, SubsidyTransfer, Vehicle } from "@/types";

export type PaguKomponen = SubsidyKomponen;

export const PAGU_KOMPONEN_LABEL: Record<PaguKomponen, string> = {
  bbm: "BBM",
  pkb: "PKB (pajak)",
  pemeliharaan: "Pemeliharaan",
};

export function num(n: unknown): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}

/** Pagu BBM RUP = harga/liter × liter/bulan × volume bulan */
export function hitungPaguBbm(
  v: Pick<Vehicle, "bbmHargaPerLiter" | "bbmLiterPerBulan" | "bbmVolumeBulan">,
): number {
  return num(v.bbmHargaPerLiter) * num(v.bbmLiterPerBulan) * num(v.bbmVolumeBulan);
}

/** Pagu total unit — selalu jumlah 3 komponen, bukan angka lepas */
export function paguTotal(v: Pick<Vehicle, "paguBbm" | "paguPkb" | "paguPemeliharaan">): number {
  return num(v.paguBbm) + num(v.paguPkb) + num(v.paguPemeliharaan);
}

/** Samakan anggaran dengan BBM + PKB + pemeliharaan */
export function syncPaguUnit<T extends Pick<Vehicle, "paguBbm" | "paguPkb" | "paguPemeliharaan" | "anggaran">>(
  v: T,
): T {
  const paguBbm = num(v.paguBbm);
  const paguPkb = num(v.paguPkb);
  const paguPemeliharaan = num(v.paguPemeliharaan);
  return {
    ...v,
    paguBbm,
    paguPkb,
    paguPemeliharaan,
    anggaran: paguBbm + paguPkb + paguPemeliharaan,
  };
}

export function paguField(
  k: PaguKomponen,
): "paguBbm" | "paguPkb" | "paguPemeliharaan" {
  if (k === "bbm") return "paguBbm";
  if (k === "pkb") return "paguPkb";
  return "paguPemeliharaan";
}

export function komponenSisa(
  v: { paguBbm: number; paguPkb: number; paguPemeliharaan: number; terpakaiBbm: number; terpakaiPkb: number; terpakaiPemeliharaan: number },
  k: PaguKomponen,
): number {
  if (k === "bbm") return Math.max(0, (v.paguBbm || 0) - (v.terpakaiBbm || 0));
  if (k === "pkb") return Math.max(0, (v.paguPkb || 0) - (v.terpakaiPkb || 0));
  return Math.max(0, (v.paguPemeliharaan || 0) - (v.terpakaiPemeliharaan || 0));
}

export function komponenKelebihan(
  v: { paguBbm: number; paguPkb: number; paguPemeliharaan: number; terpakaiBbm: number; terpakaiPkb: number; terpakaiPemeliharaan: number },
  k: PaguKomponen,
): number {
  if (k === "bbm") return Math.max(0, (v.terpakaiBbm || 0) - (v.paguBbm || 0));
  if (k === "pkb") return Math.max(0, (v.terpakaiPkb || 0) - (v.paguPkb || 0));
  return Math.max(0, (v.terpakaiPemeliharaan || 0) - (v.paguPemeliharaan || 0));
}

/** Terapkan riwayat subsidi di atas pagu dasar (RUP) */
export function applySubsidies(vehicles: Vehicle[], subsidies: SubsidyTransfer[]): Vehicle[] {
  if (!subsidies.length) return vehicles;
  const map = new Map(vehicles.map((v) => [v.id, { ...v }]));
  const ordered = [...subsidies].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const s of ordered) {
    if (!(s.nominal > 0)) continue;
    if (s.status && s.status !== "disetujui") continue;
    const from = map.get(s.fromVehicleId);
    const to = map.get(s.toVehicleId);
    if (!from || !to || from.id === to.id) continue;
    const field = paguField(s.komponen);
    const ambil = Math.min(s.nominal, from[field] || 0);
    if (ambil <= 0) continue;
    from[field] = (from[field] || 0) - ambil;
    to[field] = (to[field] || 0) + ambil;
    map.set(from.id, syncPaguUnit(from));
    map.set(to.id, syncPaguUnit(to));
  }
  return vehicles.map((v) => map.get(v.id) ?? v);
}

export function normalizeSubsidy(s: SubsidyTransfer): SubsidyTransfer | null {
  if (!s || !s.fromVehicleId || !s.toVehicleId) return null;
  if (s.fromVehicleId === s.toVehicleId) return null;
  const nominal = typeof s.nominal === "number" && s.nominal > 0 ? Math.round(s.nominal) : 0;
  if (!nominal) return null;
  const komponen: SubsidyKomponen =
    s.komponen === "bbm" || s.komponen === "pkb" ? s.komponen : "pemeliharaan";
  return {
    id: s.id || `sub-${Date.now().toString(36)}`,
    fromVehicleId: s.fromVehicleId,
    toVehicleId: s.toVehicleId,
    komponen,
    nominal,
    tanggal: s.tanggal || new Date().toISOString().slice(0, 10),
    alasan: s.alasan ?? "",
    createdAt: s.createdAt || new Date().toISOString(),
  };
}