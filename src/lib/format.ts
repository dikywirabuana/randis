import type { UsageStatus } from "@/types";

export function formatRp(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatRpShort(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) {
    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n / 1_000_000_000)} M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n / 1_000_000)} jt`;
  }
  if (abs >= 1_000) {
    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n / 1_000)} rb`;
  }
  return formatRp(n);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(n);
}

function parseDate(iso?: string | null): Date | null {
  if (!iso || typeof iso !== "string") return null;
  const raw = iso.trim();
  if (!raw) return null;
  const d = new Date(raw.includes("T") ? raw : `${raw}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(iso: string): string {
  const d = parseDate(iso);
  if (!d) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatDateShort(iso: string): string {
  const d = parseDate(iso);
  if (!d) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function statusFromProgress(terpakai: number, anggaran: number): UsageStatus {
  if (terpakai <= 0) return "belum";
  if (anggaran <= 0) return "over";
  if (terpakai > anggaran) return "over";
  if (terpakai >= anggaran) return "habis";
  return "sebagian";
}

export function clampProgress(terpakai: number, anggaran: number): number {
  if (anggaran <= 0) return 0;
  return Math.min(100, Math.round((terpakai / anggaran) * 100));
}

export function monthKey(iso: string): string {
  const d = parseDate(iso);
  if (!d) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export const MONTH_NAMES_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
