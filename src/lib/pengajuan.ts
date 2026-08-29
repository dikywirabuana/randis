import { officialRekening } from "@/lib/asset-groups";
import { formatDate } from "@/lib/format";
import { getServiceKind, SERVICE_KIND_LABELS, usageKomponen } from "@/lib/service";
import { normalizeSpareLines, type SparePartLine } from "@/lib/spare-parts";
import { parseWorkflow } from "@/lib/workflow";
import type { FinanceBatch, ServiceKind, UsageRecord, Vehicle } from "@/types";

export const ROMAN_MONTHS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
] as const;

const SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];

function threeDigits(n: number): string {
  const ratus = Math.floor(n / 100);
  const puluh = Math.floor((n % 100) / 10);
  const satu = n % 10;
  const parts: string[] = [];
  if (ratus === 1) parts.push("seratus");
  else if (ratus > 1) parts.push(`${SATUAN[ratus]} ratus`);
  if (puluh === 1) {
    if (satu === 0) parts.push("sepuluh");
    else if (satu === 1) parts.push("sebelas");
    else parts.push(`${SATUAN[satu]} belas`);
  } else {
    if (puluh > 1) parts.push(`${SATUAN[puluh]} puluh`);
    if (satu > 0) parts.push(SATUAN[satu]);
  }
  return parts.join(" ");
}

/** Terbilang rupiah untuk kop surat pengajuan. */
export function terbilangRp(n: number): string {
  const abs = Math.abs(Math.round(n));
  if (abs === 0) return "Nol rupiah";
  const miliar = Math.floor(abs / 1_000_000_000);
  const juta = Math.floor((abs % 1_000_000_000) / 1_000_000);
  const ribu = Math.floor((abs % 1_000_000) / 1_000);
  const sisa = abs % 1_000;
  const parts: string[] = [];
  if (miliar) parts.push(`${miliar === 1 ? "satu" : threeDigits(miliar)} miliar`);
  if (juta) parts.push(`${threeDigits(juta)} juta`);
  if (ribu) parts.push(ribu === 1 ? "seribu" : `${threeDigits(ribu)} ribu`);
  if (sisa) parts.push(threeDigits(sisa));
  const text = parts.join(" ").replace(/\s+/g, " ").trim();
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} rupiah`;
}

export function formatNomorPengajuan(seq: number, date: Date = new Date()): string {
  const m = ROMAN_MONTHS[date.getMonth()] ?? "I";
  return `INV/DISHUB/${m}/${date.getFullYear()}/${String(seq).padStart(3, "0")}`;
}

/** Parse YYYY-MM-DD sebagai tanggal lokal (hindari UTC mundur 1 hari). */
export function dateFromIsoDay(iso: string, fallback = new Date()): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!m) return fallback;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function nextPengajuanNomor(batches: FinanceBatch[], date: Date = new Date()): string {
  const prefix = `INV/DISHUB/${ROMAN_MONTHS[date.getMonth()] ?? "I"}/${date.getFullYear()}/`;
  let max = 0;
  for (const b of batches) {
    if (!b.nomor.startsWith(prefix)) continue;
    const n = Number(b.nomor.slice(prefix.length));
    if (Number.isFinite(n) && n > max) max = n;
  }
  return formatNomorPengajuan(max + 1, date);
}

export function isEligiblePengajuan(u: UsageRecord): boolean {
  const k = usageKomponen(u);
  if (k === "pkb") return false;
  const wf = parseWorkflow(u.workflow);
  return wf === "posted" || wf === "diverifikasi";
}

export type PengajuanLine = {
  usage: UsageRecord;
  vehicle: Vehicle | undefined;
  kind: ServiceKind;
  komponen: "bbm" | "pemeliharaan";
  spare: SparePartLine[];
};

export function resolvePengajuanLines(
  usageIds: string[],
  usages: UsageRecord[],
  vehicles: Vehicle[],
): PengajuanLine[] {
  const usageMap = new Map(usages.map((u) => [u.id, u]));
  const vehMap = new Map(vehicles.map((v) => [v.id, v]));
  const lines: PengajuanLine[] = [];
  for (const id of usageIds) {
    const usage = usageMap.get(id);
    if (!usage) continue;
    const komponen = usageKomponen(usage);
    if (komponen === "pkb") continue;
    lines.push({
      usage,
      vehicle: vehMap.get(usage.vehicleId),
      kind: getServiceKind(usage),
      komponen,
      spare: normalizeSpareLines(usage.sparePartLines, usage.spareParts),
    });
  }
  return lines.sort((a, b) => {
    const plat = (a.vehicle?.plat ?? "").localeCompare(b.vehicle?.plat ?? "");
    if (plat) return plat;
    return (a.usage.tanggal || "").localeCompare(b.usage.tanggal || "");
  });
}

export type PengajuanUnitRow = {
  vehicleId: string;
  plat: string;
  merk: string;
  jenis: string;
  pemegang: string;
  kategori: Vehicle["kategori"] | "";
  pekerjaan: string;
  nota: number;
  nilai: number;
  lines: PengajuanLine[];
};

export function groupPengajuanByUnit(lines: PengajuanLine[]): PengajuanUnitRow[] {
  const map = new Map<string, PengajuanUnitRow>();
  for (const line of lines) {
    const id = line.vehicle?.id ?? line.usage.vehicleId;
    const cur = map.get(id);
    const label = SERVICE_KIND_LABELS[line.kind];
    if (!cur) {
      map.set(id, {
        vehicleId: id,
        plat: line.vehicle?.plat ?? "—",
        merk: line.vehicle?.merk ?? "",
        jenis: line.vehicle?.jenis ?? "",
        pemegang: line.vehicle?.pemegang ?? "",
        kategori: line.vehicle?.kategori ?? "",
        pekerjaan: label,
        nota: 1,
        nilai: line.usage.biaya || 0,
        lines: [line],
      });
      continue;
    }
    cur.nota += 1;
    cur.nilai += line.usage.biaya || 0;
    cur.lines.push(line);
    if (!cur.pekerjaan.split(" · ").includes(label)) {
      cur.pekerjaan = `${cur.pekerjaan} · ${label}`;
    }
  }
  return [...map.values()].sort((a, b) => a.plat.localeCompare(b.plat));
}

export function pengajuanTotal(lines: PengajuanLine[]): number {
  return lines.reduce((s, l) => s + (l.usage.biaya || 0), 0);
}

export function usageAlreadyInBatch(
  usageId: string,
  batches: FinanceBatch[],
  exceptId?: string,
): FinanceBatch | undefined {
  return batches.find(
    (b) => b.id !== exceptId && b.status !== "selesai" && b.usageIds.includes(usageId),
  );
}

export function kodeRekeningPengajuan(units: PengajuanUnitRow[]): string {
  const codes = new Set<string>();
  for (const u of units) {
    if (!u.kategori) continue;
    codes.add(officialRekening(u.kategori).kodeRekening);
  }
  if (codes.size === 1) return [...codes][0];
  if (codes.size > 1) return "Berbagai kode rekening (lihat rincian unit)";
  return "—";
}

export function lampiranCount(lines: PengajuanLine[]): number {
  return lines.reduce((s, l) => s + (l.usage.attachments?.length ?? 0), 0);
}

export function perihalDefault(): string {
  return "Pengajuan pembayaran pemeliharaan dan BBM kendaraan dinas";
}

export function kotaSuratTanggal(iso: string): string {
  return `Serang, ${formatDate(iso)}`;
}
