import {
  normalizePlat,
  TAX_CONTROL_BY_PLAT,
  type TaxControlRow,
} from "@/lib/data/tax-control-seed";
import type { DueStatus, Vehicle } from "@/types";

/** "Hari ini" — gunakan tanggal sistem */
export function todayISO(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function daysUntil(iso: string, from = todayISO()): number {
  if (!iso) return Number.POSITIVE_INFINITY;
  const a = new Date(`${from}T00:00:00`);
  const raw = iso.includes("T") ? iso.slice(0, 10) : iso;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return Number.POSITIVE_INFINITY;
  const b = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(b.getTime())) return Number.POSITIVE_INFINITY;
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function dueStatus(iso: string | undefined | null, warnDays = 30): DueStatus {
  if (!iso) return "aman";
  const d = daysUntil(iso);
  if (d < 0) return "terlambat";
  if (d <= warnDays) return "segera";
  if (d <= 90) return "mendatang";
  return "aman";
}

export const DUE_STATUS_LABELS: Record<DueStatus, string> = {
  terlambat: "Terlambat",
  segera: "Segera (≤30 hari)",
  mendatang: "Mendatang (≤90 hari)",
  aman: "Aman",
};

export function dueStatusLabel(status: DueStatus): string {
  return DUE_STATUS_LABELS[status];
}

export function dueCountdownText(iso: string): string {
  if (!iso) return "Belum ada jadwal";
  const d = daysUntil(iso);
  if (d < 0) return `Terlambat ${Math.abs(d)} hari`;
  if (d === 0) return "Jatuh tempo hari ini";
  if (d === 1) return "1 hari lagi";
  return `${d} hari lagi`;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function parseISO(iso: string): { y: number; m: number; d: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d };
}

/**
 * Hitung jatuh tempo pajak tahunan berikutnya dari masa berlaku + daftar tahun lunas.
 */
export function computeNextPajakDue(
  masaBerlaku: string,
  lunasTahun: number[] = [],
  from = todayISO(),
): string {
  const masa = parseISO(masaBerlaku);
  const today = parseISO(from);
  if (!masa || !today) return "";
  const paid = new Set(lunasTahun);

  let year = today.y;
  if (paid.has(year)) {
    year += 1;
  }
  return `${year}-${pad(masa.m)}-${pad(masa.d)}`;
}

export function computeStnkDue(masaBerlaku: string, from = todayISO()): string {
  const masa = parseISO(masaBerlaku);
  const today = parseISO(from);
  if (!masa || !today) return "";
  if (masa.y >= today.y) {
    return `${masa.y}-${pad(masa.m)}-${pad(masa.d)}`;
  }
  let year = masa.y;
  while (year < today.y) year += 5;
  const candidate = `${year}-${pad(masa.m)}-${pad(masa.d)}`;
  if (daysUntil(candidate, from) < 0) {
    year += 5;
  }
  return `${year}-${pad(masa.m)}-${pad(masa.d)}`;
}

export function computeDefaultDueDates(id: string, tahun: number): {
  pajakJatuhTempo: string;
  stnkJatuhTempo: string;
} {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const month = (h % 12) + 1;
  const day = (h % 27) + 1;
  const masa = `2023-${pad(month)}-${pad(day)}`;
  return {
    pajakJatuhTempo: computeNextPajakDue(masa, []),
    stnkJatuhTempo: computeStnkDue(masa),
  };
}

export function isPajakSudahBayar(v: Vehicle, from = todayISO()): boolean {
  const parsed = parseISO(from);
  const year = parsed?.y ?? new Date().getFullYear();
  return (v.pajakLunasTahun ?? []).includes(year);
}

export function isStnkSudahBayar(v: Vehicle): boolean {
  return Boolean(v.stnkSudahBayar);
}

export function applyTaxControl(v: Vehicle, row: TaxControlRow): Vehicle {
  const pajakJatuhTempo = computeNextPajakDue(row.masaBerlaku, []);
  const stnkJatuhTempo = computeStnkDue(row.masaBerlaku);

  return {
    ...v,
    pajakMasaBerlaku: row.masaBerlaku,
    pajakLunasTahun: [],
    pajakJatuhTempo,
    stnkJatuhTempo,
    stnkSudahBayar: false,
    pajakBulan: row.bulan,
  };
}

/**
 * Lengkapi field jatuh tempo yang masih kosong.
 * Tidak menimpa nilai yang sudah diisi user.
 */
export function ensureVehicleDueDates(v: Vehicle): Vehicle {
  const hasPajak = Boolean(v.pajakJatuhTempo);
  const hasStnk = Boolean(v.stnkJatuhTempo);
  const hasLunas = Array.isArray(v.pajakLunasTahun);
  const hasStnkFlag = typeof v.stnkSudahBayar === "boolean";

  if (hasPajak && hasStnk && hasLunas && hasStnkFlag) {
    return {
      ...v,
      pajakLunasTahun: v.pajakLunasTahun ?? [],
      stnkSudahBayar: Boolean(v.stnkSudahBayar),
    };
  }

  if (v.pajakMasaBerlaku) {
    const lunas = v.pajakLunasTahun ?? [];
    return {
      ...v,
      pajakLunasTahun: lunas,
      pajakJatuhTempo:
        v.pajakJatuhTempo || computeNextPajakDue(v.pajakMasaBerlaku, lunas),
      stnkJatuhTempo: v.stnkJatuhTempo || computeStnkDue(v.pajakMasaBerlaku),
      stnkSudahBayar: hasStnkFlag ? Boolean(v.stnkSudahBayar) : false,
    };
  }

  const platKey = normalizePlat(v.plat);
  const control = TAX_CONTROL_BY_PLAT.get(platKey);
  if (control) {
    const applied = applyTaxControl(v, control);
    return {
      ...applied,
      pajakJatuhTempo: v.pajakJatuhTempo || applied.pajakJatuhTempo,
      stnkJatuhTempo: v.stnkJatuhTempo || applied.stnkJatuhTempo,
      pajakLunasTahun: hasLunas ? (v.pajakLunasTahun ?? []) : applied.pajakLunasTahun,
      stnkSudahBayar: hasStnkFlag ? Boolean(v.stnkSudahBayar) : applied.stnkSudahBayar,
      pajakMasaBerlaku: v.pajakMasaBerlaku || applied.pajakMasaBerlaku,
      pajakBulan: v.pajakBulan || applied.pajakBulan,
    };
  }

  if (hasPajak && hasStnk) {
    return {
      ...v,
      pajakLunasTahun: v.pajakLunasTahun ?? [],
      stnkSudahBayar: Boolean(v.stnkSudahBayar),
    };
  }

  return {
    ...v,
    pajakLunasTahun: v.pajakLunasTahun ?? [],
    stnkSudahBayar: Boolean(v.stnkSudahBayar),
  };
}

export function markPajakPaid(v: Vehicle, from = todayISO()): Partial<Vehicle> {
  const year = parseISO(from)?.y ?? new Date().getFullYear();
  const lunas = new Set(v.pajakLunasTahun ?? []);
  lunas.add(year);
  const masa = v.pajakMasaBerlaku || v.pajakJatuhTempo;
  const lunasArr = Array.from(lunas).sort();
  return {
    pajakLunasTahun: lunasArr,
    pajakMasaBerlaku: masa,
    pajakJatuhTempo: computeNextPajakDue(masa, lunasArr, from),
  };
}

export function markPajakUnpaid(v: Vehicle, from = todayISO()): Partial<Vehicle> {
  const year = parseISO(from)?.y ?? new Date().getFullYear();
  const lunasArr = (v.pajakLunasTahun ?? []).filter((y) => y !== year);
  const masa = v.pajakMasaBerlaku || v.pajakJatuhTempo;
  return {
    pajakLunasTahun: lunasArr,
    pajakMasaBerlaku: masa,
    pajakJatuhTempo: computeNextPajakDue(masa, lunasArr, from),
  };
}

export function markStnkPaid(_v: Vehicle): Partial<Vehicle> {
  return { stnkSudahBayar: true };
}

export function markStnkUnpaid(_v: Vehicle): Partial<Vehicle> {
  return { stnkSudahBayar: false };
}

export type PkbBayarKind = "pkb" | "stnk";

export function pkbNotaKey(kind: PkbBayarKind, vehicleId: string, year: number): string {
  const id = String(vehicleId || "").toUpperCase();
  return kind === "pkb" ? `PKB-${year}-${id}` : `STNK-${year}-${id}`;
}

/** Cari nota PKB/STNK — id lama (huruf kecil) dan resmi (huruf besar). */
export function findPkbUsage<T extends { nomorNota?: string }>(
  usages: T[],
  vehicleId: string,
  year: number,
  kind: PkbBayarKind,
): T | undefined {
  const keys = new Set(
    [vehicleId, vehicleId.toUpperCase(), vehicleId.toLowerCase()].map((id) =>
      kind === "pkb" ? `PKB-${year}-${id}` : `STNK-${year}-${id}`,
    ),
  );
  return usages.find((u) => keys.has(String(u.nomorNota ?? "")));
}

export function pkbJenisServis(kind: PkbBayarKind): string {
  return kind === "pkb" ? "Pajak Tahunan" : "Ganti STNK 5 Tahunan";
}

export type TaxAlert = {
  vehicle: Vehicle;
  kind: "pajak" | "stnk";
  due: string;
  status: DueStatus;
  days: number;
};

/** Unit yang perlu perhatian pajak/STNK (≤90 hari atau terlambat), belum lunas */
export function collectTaxAlerts(vehicles: Vehicle[]): TaxAlert[] {
  const alerts: TaxAlert[] = [];
  for (const raw of vehicles) {
    const v = ensureVehicleDueDates(raw);
    if (!isPajakSudahBayar(v) && v.pajakJatuhTempo) {
      const status = dueStatus(v.pajakJatuhTempo);
      if (status === "terlambat" || status === "segera" || status === "mendatang") {
        alerts.push({
          vehicle: v,
          kind: "pajak",
          due: v.pajakJatuhTempo,
          status,
          days: daysUntil(v.pajakJatuhTempo),
        });
      }
    }
    if (!isStnkSudahBayar(v) && v.stnkJatuhTempo) {
      const status = dueStatus(v.stnkJatuhTempo);
      if (status === "terlambat" || status === "segera" || status === "mendatang") {
        alerts.push({
          vehicle: v,
          kind: "stnk",
          due: v.stnkJatuhTempo,
          status,
          days: daysUntil(v.stnkJatuhTempo),
        });
      }
    }
  }
  // Terlambat dulu, lalu segera, lalu mendatang; di dalam grup by days
  const rank: Record<DueStatus, number> = {
    terlambat: 0,
    segera: 1,
    mendatang: 2,
    aman: 3,
  };
  return alerts.sort((a, b) => {
    const r = rank[a.status] - rank[b.status];
    if (r !== 0) return r;
    return a.days - b.days;
  });
}
