import type { UsageAttachment, UsageWorkflow } from "@/lib/workflow";
import type { SparePartLine } from "@/lib/spare-parts";

export type { UsageAttachment, UsageWorkflow };
export type { SparePartLine };

export const APP_NAME =
  "Monitoring Pemeliharaan Kendaraan Dinas Perhubungan Provinsi Banten";
export const APP_NAME_SHORT = "Monitoring Pemeliharaan Kendaraan";
export const APP_ORG = "Dinas Perhubungan Provinsi Banten";
export const APP_COPYRIGHT = "© dwirabuana 2026";

export type VehicleCategory =
  | "r2_dinas"
  | "r4_eselon"
  | "r4_operasional"
  | "motoris"
  | "r6_operasional";

export type UsageStatus = "belum" | "sebagian" | "habis" | "over";

export type DueStatus = "terlambat" | "segera" | "mendatang" | "aman";

export type ServiceKind = "servis" | "perbaikan" | "ganti_part" | "bbm" | "pajak" | "lainnya";

export type SubsidyKomponen = "pemeliharaan" | "bbm" | "pkb";

export interface Vehicle {
  id: string;
  merk: string;
  jenis: string;
  tahun: number;
  plat: string;
  pemegang: string;
  kategori: VehicleCategory;
  kodeRekening: string;
  kodeSubKegiatan: string;
  anggaran: number;
  paguBbm: number;
  paguPkb: number;
  paguPemeliharaan: number;
  bbmHargaPerLiter: number;
  bbmLiterPerBulan: number;
  bbmVolumeBulan: number;
  pajakJatuhTempo: string;
  stnkJatuhTempo: string;
  pajakMasaBerlaku?: string;
  pajakLunasTahun?: number[];
  stnkSudahBayar?: boolean;
  pajakBulan?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UsageRecord {
  id: string;
  vehicleId: string;
  tanggal: string;
  kategoriPekerjaan: ServiceKind;
  jenisServis: string;
  nomorNota: string;
  biaya: number;
  spareParts: string[];
  sparePartLines?: SparePartLine[];
  bengkel: string;
  kilometer?: number;
  literBbm?: number;
  keterangan: string;
  createdAt: string;
  updatedAt?: string;
  revisedAt?: string;
  revisedBy?: string;
  workflow?: UsageWorkflow;
  createdBy?: string;
  attachments?: UsageAttachment[];
}

export interface VehicleWithStats extends Vehicle {
  terpakai: number;
  sisa: number;
  progress: number;
  status: UsageStatus;
  usageCount: number;
  terpakaiBbm: number;
  terpakaiPkb: number;
  terpakaiPemeliharaan: number;
  sisaBbm: number;
  sisaPkb: number;
  sisaPemeliharaan: number;
  progressBbm: number;
  progressPkb: number;
  progressPemeliharaan: number;
  kelebihan: number;
  kelebihanBbm: number;
  kelebihanPkb: number;
  kelebihanPemeliharaan: number;
  pajakStatus: DueStatus;
  stnkStatus: DueStatus;
  pajakDays: number;
  stnkDays: number;
  pajakSudahBayar: boolean;
  stnkSudahBayar: boolean;
  lastServiceDate: string | null;
  lastServiceJenis: string | null;
  lastOdometer?: number | null;
}

export type FinanceBatchStatus = "draft" | "diajukan" | "selesai";

export interface FinanceBatch {
  id: string;
  nomor: string;
  tanggal: string;
  perihal: string;
  keterangan: string;
  usageIds: string[];
  diajukanOleh: string;
  status: FinanceBatchStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface SubsidyTransfer {
  id: string;
  fromVehicleId: string;
  toVehicleId: string;
  komponen: SubsidyKomponen;
  nominal: number;
  tanggal: string;
  alasan: string;
  createdAt: string;
  nomorDokumen?: string;
  dasarDokumen?: string;
  status?: "draft" | "diajukan" | "disetujui" | "ditolak" | "dibatalkan";
  disetujuiOleh?: string;
}

export const CATEGORY_LABELS: Record<VehicleCategory, string> = {
  r2_dinas: "Kendaraan R2 2026",
  r4_eselon: "Kendaraan Dinas Jabatan Eselon",
  r4_operasional: "Kendaraan Operasional R4",
  motoris: "Kendaraan Operasional Motoris",
  r6_operasional: "Kendaraan Operasional R6",
};

export const STATUS_LABELS: Record<UsageStatus, string> = {
  belum: "Belum Dipakai",
  sebagian: "Sebagian",
  habis: "Habis",
  over: "Over Budget",
};

export const SPARE_PART_OPTIONS = [
  "Oli mesin",
  "Oli transmisi",
  "Filter oli",
  "Filter udara",
  "Filter bensin",
  "Kampas rem",
  "Ban",
  "Aki",
  "Busi",
  "Rantai + gir",
  "Kampas kopling",
  "V-belt",
  "Lampu",
  "Wiper",
  "Radiator coolant",
  "Minyak rem",
  "Shockbreaker",
  "Bearing roda",
] as const;
