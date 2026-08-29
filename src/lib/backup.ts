import type { FinanceBatch, SubsidyTransfer, UsageRecord, Vehicle } from "@/types";
import { APP_NAME } from "@/types";
import { getAnggaranYear } from "@/lib/anggaran-year";
import type { GroupAnggaran } from "@/lib/asset-groups";
import { groupAnggaranFromVehicles } from "@/lib/asset-groups";

export const BACKUP_FORMAT = "pk-dishub-banten-backup" as const;
export const BACKUP_VERSION = 4 as const;

export type FleetBackup = {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  app: string;
  exportedAt: string;
  tahunAnggaran: number;
  totalAnggaran: number;
  groupAnggaran?: GroupAnggaran;
  unitAnggaran?: GroupAnggaran;
  vehicles: Vehicle[];
  usages: UsageRecord[];
  subsidies?: SubsidyTransfer[];
  deletedVehicleIds?: string[];
  deletedVehiclePlats?: string[];
  deletedUsageIds?: string[];
  financeBatches?: FinanceBatch[];
  deletedFinanceBatchIds?: string[];
  meta?: {
    vehicleCount: number;
    usageCount: number;
    note?: string;
  };
};

export type LastBackupMeta = {
  at: string;
  filename: string;
  method: "share" | "download";
  vehicleCount: number;
  usageCount: number;
};

const LAST_KEY = "pk-dishub-last-backup";

export function buildBackup(input: {
  vehicles: Vehicle[];
  usages: UsageRecord[];
  totalAnggaran: number;
  groupAnggaran?: GroupAnggaran;
  unitAnggaran?: GroupAnggaran;
  subsidies?: SubsidyTransfer[];
  lastChangedAt?: string;
  deletedVehicleIds?: string[];
  deletedVehiclePlats?: string[];
  deletedUsageIds?: string[];
  financeBatches?: FinanceBatch[];
  deletedFinanceBatchIds?: string[];
}): FleetBackup {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: APP_NAME,
    exportedAt: input.lastChangedAt || new Date().toISOString(),
    tahunAnggaran: getAnggaranYear(),
    totalAnggaran: input.totalAnggaran,
    groupAnggaran: input.groupAnggaran,
    unitAnggaran: input.unitAnggaran,
    vehicles: input.vehicles,
    usages: input.usages,
    subsidies: input.subsidies ?? [],
    deletedVehicleIds: input.deletedVehicleIds ?? [],
    deletedVehiclePlats: input.deletedVehiclePlats ?? [],
    deletedUsageIds: input.deletedUsageIds ?? [],
    financeBatches: input.financeBatches ?? [],
    deletedFinanceBatchIds: input.deletedFinanceBatchIds ?? [],
    meta: {
      vehicleCount: input.vehicles.length,
      usageCount: input.usages.length,
    },
  };
}

export function parseJsonPayload(text: string, label = "Data"): unknown {
  const t = (text ?? "").trim();
  if (!t || t.startsWith("<!") || t.startsWith("<html") || t.startsWith("<HTML")) {
    throw new Error(
      `${label} bukan JSON (halaman HTML). Google Drive/Sheets belum terhubung atau URL Web app salah.`,
    );
  }
  try {
    return JSON.parse(t) as unknown;
  } catch {
    throw new Error(`${label} rusak / bukan JSON yang valid`);
  }
}

export function parseBackup(raw: unknown): FleetBackup {
  if (!raw || typeof raw !== "object") {
    throw new Error("Cadangan kosong atau bukan objek JSON");
  }
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.vehicles) || !Array.isArray(o.usages)) {
    throw new Error("Cadangan tidak berisi daftar kendaraan / riwayat");
  }
  const totalAnggaran =
    typeof o.totalAnggaran === "number"
      ? o.totalAnggaran
      : (o.vehicles as Vehicle[]).reduce((s, v) => s + (v.anggaran || 0), 0);
  const groupAnggaran = o.groupAnggaran as GroupAnggaran | undefined;
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: typeof o.app === "string" ? o.app : APP_NAME,
    exportedAt: typeof o.exportedAt === "string" ? o.exportedAt : new Date().toISOString(),
    tahunAnggaran: typeof o.tahunAnggaran === "number" ? o.tahunAnggaran : getAnggaranYear(),
    totalAnggaran,
    groupAnggaran: groupAnggaran ?? groupAnggaranFromVehicles((o.vehicles as Vehicle[]) ?? []),
    unitAnggaran: (o.unitAnggaran as GroupAnggaran | undefined) ?? undefined,
    vehicles: o.vehicles as Vehicle[],
    usages: o.usages as UsageRecord[],
    subsidies: Array.isArray(o.subsidies) ? (o.subsidies as SubsidyTransfer[]) : [],
    deletedVehicleIds: Array.isArray(o.deletedVehicleIds)
      ? (o.deletedVehicleIds as string[])
      : [],
    deletedVehiclePlats: Array.isArray(o.deletedVehiclePlats)
      ? (o.deletedVehiclePlats as string[])
      : [],
    deletedUsageIds: Array.isArray(o.deletedUsageIds) ? (o.deletedUsageIds as string[]) : [],
    financeBatches: Array.isArray(o.financeBatches) ? (o.financeBatches as FinanceBatch[]) : [],
    deletedFinanceBatchIds: Array.isArray(o.deletedFinanceBatchIds)
      ? (o.deletedFinanceBatchIds as string[])
      : [],
    meta: {
      vehicleCount: (o.vehicles as unknown[]).length,
      usageCount: (o.usages as unknown[]).length,
    },
  };
}

export async function readBackupFromFile(file: File): Promise<FleetBackup> {
  const text = await file.text();
  return parseBackup(parseJsonPayload(text, "File cadangan"));
}

function backupFilename() {
  const d = new Date().toISOString().slice(0, 10);
  return `cadangan-pk-dishub-banten-${d}.json`;
}

export function backupToBlob(backup: FleetBackup): Blob {
  return new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
}

export function downloadBackupFile(backup: FleetBackup): string {
  const filename = backupFilename();
  const url = URL.createObjectURL(backupToBlob(backup));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return filename;
}

export async function shareOrDownloadBackup(backup: FleetBackup): Promise<{
  method: "share" | "download";
  filename: string;
}> {
  const filename = backupFilename();
  const blob = backupToBlob(backup);
  const file = new File([blob], filename, { type: "application/json" });

  const canShareFile =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  if (canShareFile) {
    try {
      await navigator.share({
        files: [file],
        title: "Cadangan PK Dishub Banten",
        text: "Cadangan aplikasi Monitoring Pemeliharaan Kendaraan",
      });
      return { method: "share", filename };
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") throw e;
    }
  }

  downloadBackupFile(backup);
  return { method: "download", filename };
}

export function rememberLastBackup(meta: LastBackupMeta) {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(meta));
  } catch {
    /* ignore */
  }
}

export function readLastBackup(): LastBackupMeta | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastBackupMeta;
  } catch {
    return null;
  }
}
