import type { UsageRecord, Vehicle } from "@/types";
import { applyTaxControl, ensureVehicleDueDates } from "@/lib/tax";
import {
  normalizePlat,
  TAX_CONTROL_BY_PLAT,
} from "@/lib/data/tax-control-seed";
import { officialRekening } from "@/lib/asset-groups";

function v(
  id: string,
  merk: string,
  jenis: string,
  tahun: number,
  plat: string,
  kategori: Vehicle["kategori"],
  _kodeRekening: string,
  _anggaranDokumen: number,
  paguBbm: number,
  paguPkb: number,
  paguPemeliharaan: number,
  bbmHargaPerLiter: number,
  bbmLiterPerBulan: number,
  bbmVolumeBulan: number,
  pemegang = "",
): Vehicle {
  const rek = officialRekening(kategori);
  return {
    id,
    merk,
    jenis,
    tahun,
    plat,
    pemegang,
    kategori,
    kodeRekening: rek.kodeRekening,
    kodeSubKegiatan: rek.kodeSubKegiatan,
    anggaran: paguBbm + paguPkb + paguPemeliharaan,
    paguBbm,
    paguPkb,
    paguPemeliharaan,
    bbmHargaPerLiter,
    bbmLiterPerBulan,
    bbmVolumeBulan,
    pajakJatuhTempo: "",
    stnkJatuhTempo: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

/** Data dari RUP 2026 PEMELIHARAAN KENDARAAN (unit berpagu saja) */
const _BASE_SEED_VEHICLES: Vehicle[] = [
  v("r2-001", "KAWASAKI", "D'Tracker 150", 2015, "A 5981 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 175000, 2116282, 13500, 27, 7, ""),
  v("r2-002", "KAWASAKI", "D'Tracker 150", 2015, "A 5982 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 175000, 2116282, 13500, 27, 7, ""),
  v("r2-003", "KAWASAKI", "D'Tracker 150", 2015, "A 5983 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 175000, 2116282, 13500, 27, 7, ""),
  v("r2-004", "KAWASAKI", "D'Tracker 150", 2015, "A 5984 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 175000, 2116282, 13500, 27, 7, ""),
  v("r2-005", "KAWASAKI", "D'Tracker 150", 2015, "A 5985 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 175000, 2116282, 13500, 27, 7, ""),
  v("r2-006", "KAWASAKI", "D'Tracker 150", 2016, "A 6240 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 275800, 2116282, 13500, 27, 7, ""),
  v("r2-007", "KAWASAKI", "D'Tracker 150", 2016, "A 6242 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 275800, 2116282, 13500, 27, 7, ""),
  v("r2-008", "KAWASAKI", "D'Tracker 150", 2016, "A 6243 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 275800, 2116282, 13500, 27, 7, ""),
  v("r2-009", "KAWASAKI", "D'Tracker 150", 2015, "A 5992 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 208400, 2116282, 13500, 27, 7, ""),
  v("r2-010", "KAWASAKI", "KLX 150", 2013, "A 2732 A", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 146000, 2116282, 13500, 27, 7, ""),
  v("r2-011", "KAWASAKI", "KLX 150", 2013, "A 2733 A", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 146000, 2116282, 13500, 27, 7, ""),
  v("r2-013", "HONDA", "Vario 150", 2016, "A 6227 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-014", "HONDA", "Vario 150", 2016, "A 6228 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-015", "HONDA", "Vario 150", 2016, "A 6229 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-016", "HONDA", "Vario 150", 2016, "A 6244 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-017", "HONDA", "Vario 150", 2016, "A 6230 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-018", "HONDA", "Vario 150", 2016, "A 6231 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-019", "HONDA", "Vario 150", 2016, "A 6232 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-020", "HONDA", "Vario 150", 2016, "A 6233 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-021", "HONDA", "Vario 150", 2016, "A 6234 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-022", "HONDA", "Vario 150", 2016, "A 6236 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 135000, 1669605, 13500, 27, 7, ""),
  v("r2-023", "HONDA", "VCX 150", 2019, "A 4284 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 220000, 1669605, 13500, 27, 7, ""),
  v("r2-024", "HONDA", "VCX 150", 2019, "A 4285 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 220000, 1669605, 13500, 27, 7, ""),
  v("r2-025", "HONDA", "VCX 150", 2019, "A 4288 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 220000, 1669605, 13500, 27, 7, ""),
  v("r2-026", "HONDA", "Mega Pro", 2015, "A 5977 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 209400, 1669605, 13500, 27, 7, ""),
  v("r2-027", "HONDA", "CB150R", 2016, "A 6146 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 196000, 1669605, 13500, 27, 7, ""),
  v("r2-028", "HONDA", "CB150R", 2016, "A 6143 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 212000, 1669605, 13500, 27, 7, ""),
  v("r2-029", "HONDA", "CB150R", 2016, "A 6144 Z", "r2_dinas", "5.1.02.03.02.0038", 4900000, 2551500, 204000, 1669605, 13500, 27, 7, ""),
  v("r2-030", "HONDA", "CB150R", 2016, "A 6145 Z", "r2_dinas", "5.1.02.03.02.0038", 1969605, 0, 300000, 1669605, 13500, 0, 0, ""),
  v("r2-031", "HONDA", "Mega Pro", 2015, "A 5961 Z", "r2_dinas", "5.1.02.03.02.0038", 1849605, 0, 180000, 1669605, 13500, 0, 0, ""),
  v("r2-032", "HONDA", "Revo", 2011, "A 2938 A", "r2_dinas", "5.1.02.03.02.0038", 1790605, 0, 121000, 1669605, 13500, 0, 0, ""),
  v("r2-012", "KAWASAKI", "D'Tracker 150", 2015, "A 5990 Z", "r2_dinas", "5.1.02.03.02.0038", 175800, 0, 175800, 0, 13500, 0, 0, ""),
  v("r2-033", "YAMAHA", "FJR 1300AP", 2014, "A 6222 Z", "r2_dinas", "5.1.02.03.02.0038", 1550000, 0, 1550000, 0, 0, 0, 0, ""),
  v("r2-034", "YAMAHA", "FJR 1300AP", 2014, "A 6223 Z", "r2_dinas", "5.1.02.03.02.0038", 1550000, 0, 1550000, 0, 0, 0, 0, ""),
  v("es-001", "TOYOTA", "All New Fortuner 4x2 2.4 VRZ A/T Diesel", 2016, "A 1639", "r4_eselon", "5.1.02.03.02.0035", 42180000, 16500000, 3200000, 22480000, 16500, 100, 10, ""),
  v("es-002", "TOYOTA", "All New Hilux Double Cabin V A/T Diesel", 2016, "A 8324", "r4_eselon", "5.1.02.03.02.0035", 36760000, 16500000, 3250000, 19657000, 16500, 100, 10, ""),
  v("es-003", "TOYOTA", "New Corolla Altis 1.8 V A/T", 2016, "A 1547", "r4_eselon", "5.1.02.03.02.0035", 36760000, 13500000, 2800000, 19657000, 13500, 100, 10, ""),
  v("es-004", "TOYOTA", "Rush S A/T", 2015, "A 1502", "r4_eselon", "5.1.02.03.02.0035", 36760000, 13500000, 1759000, 19657000, 13500, 100, 10, ""),
  v("es-005", "MITSUBISHI", "Pajero", 2015, "A 1491", "r4_eselon", "5.1.02.03.02.0035", 36760000, 16500000, 2926000, 18621000, 16500, 100, 10, ""),
  v("es-006", "MITSUBISHI", "Pajero", 2014, "A 1399", "r4_eselon", "5.1.02.03.02.0035", 36760000, 16500000, 2926000, 18621000, 16500, 100, 10, ""),
  v("es-007", "MITSUBISHI", "Outlander M/T", 2015, "A 1506", "r4_eselon", "5.1.02.03.02.0035", 36760000, 13500000, 2065000, 18621000, 13500, 100, 10, ""),
  v("op4-001", "TOYOTA", "All New Fortuner 4X2 2.4 G M/T", 2016, "A 1563", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 3200000, 21000000, 16500, 100, 10, ""),
  v("op4-002", "TOYOTA", "Hilux Double Cab", 2016, "A 8318", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 3250000, 21000000, 16500, 100, 10, ""),
  v("op4-003", "TOYOTA", "Hilux Double Cab", 2016, "A 8328", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 3250000, 21000000, 16500, 100, 10, ""),
  v("op4-004", "TOYOTA", "Hilux Double Cab", 2016, "A 8341", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 3250000, 21000000, 16500, 100, 10, ""),
  v("op4-005", "TOYOTA", "Hilux Double Cab", 2015, "A 8288", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 2926000, 21000000, 16500, 100, 10, ""),
  v("op4-006", "TOYOTA", "Hilux Double Cab", 2015, "A 8289", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 2926000, 21000000, 16500, 100, 10, ""),
  v("op4-007", "TOYOTA", "Hilux Double Cab", 2015, "A 8287", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 2926000, 21000000, 16500, 100, 10, ""),
  v("op4-008", "TOYOTA", "Rush M/T", 2011, "A 951", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1675000, 19500000, 13500, 100, 10, ""),
  v("op4-009", "TOYOTA", "Rush A/T", 2011, "A 1025", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1675000, 19993100, 13500, 100, 10, ""),
  v("op4-010", "TOYOTA", "Rush M/T", 2015, "A 1504", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1350000, 19500000, 13500, 100, 10, ""),
  v("op4-011", "TOYOTA", "Rush M/T", 2012, "A 1170", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1350000, 19500000, 13500, 100, 10, ""),
  v("op4-012", "TOYOTA", "Rush S A/T", 2015, "A 1503", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1759000, 20000000, 13500, 100, 10, ""),
  v("op4-013", "TOYOTA", "Rush S M/T", 2015, "A 1171", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1759000, 19500000, 13500, 100, 10, ""),
  v("op4-014", "TOYOTA", "Rush A/T", 2012, "A 506", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1350000, 19500000, 13500, 100, 10, ""),
  v("op4-015", "TOYOTA", "Avanza Veloz A/T", 2016, "A 1565", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 2200000, 20000000, 13500, 100, 10, ""),
  v("op4-016", "TOYOTA", "Avanza A/T", 2013, "A 1275", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1350600, 19500000, 13500, 100, 10, ""),
  v("op4-017", "TOYOTA", "HIACE", 2015, "A 7081", "r4_operasional", "5.1.02.03.02.0035", 36760000, 16500000, 3150000, 21000000, 16500, 100, 10, ""),
  v("op4-018", "TOYOTA", "Hilux Single Cab", 2016, "A 8334", "r4_operasional", "5.1.02.03.02.0035", 36760000, 16500000, 2500000, 21000000, 16500, 100, 10, ""),
  v("op4-019", "TOYOTA", "Hilux Single Cab", 2011, "A 8114", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 1728500, 19500000, 13500, 100, 10, ""),
  v("op4-020", "NISSAN", "Navara Double Cab", 2013, "A 8686", "r4_operasional", "5.1.02.03.02.0035", 39430000, 16500000, 3391500, 21000000, 16500, 100, 10, ""),
  v("op4-021", "HONDA", "CR-V A/T", 2011, "A 85", "r4_operasional", "5.1.02.03.02.0035", 36760000, 13500000, 2460300, 21000000, 13500, 100, 10, ""),
  v("op4-022", "ISUZU", "Elf Micro Bus", 2014, "A 7067", "r4_operasional", "5.1.02.03.02.0035", 36760000, 16500000, 2160000, 21000000, 16500, 100, 10, ""),
  v("mot-001", "KAWASAKI", "Versys 650", 2016, "A 6225 Z", "motoris", "5.1.02.03.02.0036", 15655000, 5346000, 1185000, 9124000, 13500, 36, 11, ""),
  v("mot-002", "KAWASAKI", "Versys 650", 2016, "A 6226 Z", "motoris", "5.1.02.03.02.0036", 15655000, 5346000, 1185000, 9124000, 13500, 36, 11, ""),
  v("mot-003", "HONDA", "CRF 250", 2019, "A 4338 Z", "motoris", "5.1.02.03.02.0036", 8349000, 5346000, 650000, 2353000, 13500, 36, 11, ""),
  v("mot-004", "HONDA", "CRF 250", 2019, "A 4332 Z", "motoris", "5.1.02.03.02.0036", 8349000, 5346000, 650000, 2353000, 13500, 36, 11, ""),
  v("r6-001", "HINO", "Mobil Crane", 2025, "A 8242", "r6_operasional", "5.1.02.03.02.0040", 37110000, 19800000, 2164000, 13656500, 16500, 120, 10, ""),
  v("r6-002", "HINO", "Light Truck Sky", 2015, "A 8302", "r6_operasional", "5.1.02.03.02.0040", 37110000, 19800000, 2599000, 13656500, 16500, 120, 10, ""),
  v("r6-003", "HINO", "Light Truck Dalmas", 2018, "A 8382", "r6_operasional", "5.1.02.03.02.0040", 37110000, 19800000, 3285000, 13656500, 16500, 120, 10, ""),
  v("r6-004", "HINO", "Tronton (Derek)", 2019, "A 8397", "r6_operasional", "5.1.02.03.02.0040", 37110000, 19800000, 6566000, 13656500, 16500, 120, 10, ""),
];

/** Unit merah di RUP ("proses hapus") — dihapus dari armada */
export const DELETE_PLATS = new Set(["A 2731 A"].map(normalizePlat));

/** Alias lama */
export const NO_PAGU_PLATS = DELETE_PLATS;

const EXCEL_PLATS = new Set(_BASE_SEED_VEHICLES.map((veh) => normalizePlat(veh.plat)));

export function isExcelVehicle(item: { plat?: string }): boolean {
  return EXCEL_PLATS.has(normalizePlat(item.plat ?? ""));
}

export const RUP_BY_PLAT = new Map(
  _BASE_SEED_VEHICLES.map((veh) => [normalizePlat(veh.plat), veh]),
);

export const RUP_BY_ID = new Map(_BASE_SEED_VEHICLES.map((veh) => [veh.id, veh]));

/** Overlay pagu + komponen BBM/PKB/pemeliharaan dari RUP, tanpa menimpa identitas/pajak user */
export function applyRupPagu(veh: Vehicle): Vehicle {
  const src = RUP_BY_ID.get(veh.id) ?? RUP_BY_PLAT.get(normalizePlat(veh.plat));
  if (!src) {
    const rek = officialRekening(veh.kategori);
    return {
      ...veh,
      kodeRekening: rek.kodeRekening,
      kodeSubKegiatan: rek.kodeSubKegiatan,
    };
  }
  const rek = officialRekening(src.kategori);
  return {
    ...veh,
    kategori: src.kategori,
    kodeRekening: rek.kodeRekening,
    kodeSubKegiatan: rek.kodeSubKegiatan,
    anggaran: src.anggaran,
    paguBbm: src.paguBbm,
    paguPkb: src.paguPkb,
    paguPemeliharaan: src.paguPemeliharaan,
    bbmHargaPerLiter: src.bbmHargaPerLiter,
    bbmLiterPerBulan: src.bbmLiterPerBulan,
    bbmVolumeBulan: src.bbmVolumeBulan,
  };
}

function mergeTaxControlIntoVehicles(list: Vehicle[]): Vehicle[] {
  return list.map((veh) => {
    const row = TAX_CONTROL_BY_PLAT.get(normalizePlat(veh.plat));
    if (row) return applyTaxControl(veh, row);
    return ensureVehicleDueDates(veh);
  });
}

export const SEED_VEHICLES: Vehicle[] = mergeTaxControlIntoVehicles(_BASE_SEED_VEHICLES);

export const SEED_TOTAL_ANGGARAN = SEED_VEHICLES.reduce((s, veh) => s + veh.anggaran, 0);
export const SEED_TOTAL_BBM = SEED_VEHICLES.reduce((s, veh) => s + veh.paguBbm, 0);

/** Tidak ada riwayat dummy — pencatatan dimulai dari input user */
export const SEED_USAGES: UsageRecord[] = [];
