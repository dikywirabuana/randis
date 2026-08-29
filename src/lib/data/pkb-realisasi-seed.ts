/** Realisasi PKB TA 2026 — dari berkas "Realisasi pajak.xlsx" Dishub Banten. */
import { normalizePlat } from "@/lib/data/tax-control-seed";
import { RUP_BY_PLAT } from "@/lib/data/vehicles-seed";
import type { UsageRecord } from "@/types";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { preferRevisedUsage } from "@/lib/revise";

export const OFFICIAL_PKB_PREFIX = "pkb-off-";

export type PkbRealisasi = {
  plat: string;
  merk: string;
  rangka: string;
  mesin: string;
  pokok: number;
  sanksi: number;
  jumlah: number;
};

const ROWS: PkbRealisasi[] = [
  { plat: "A 1547", merk: "TOYOTA New Corolla ALTIS 1.8 V A/T", rangka: "MR053REH2G4102489", mesin: "2ZRX563366", pokok: 2656000, sanksi: 57000, jumlah: 2713000 },
  { plat: "A 85", merk: "HONDA C-RV A/T", rangka: "MHRRE1840BJ100462", mesin: "R20A15810840", pokok: 2125000, sanksi: 68000, jumlah: 2193000 },
  { plat: "A 5992 Z", merk: "KAWASAKI D'Tracker 150", rangka: "MH4LX150HFJP03581", mesin: "LX150CEPR0368", pokok: 318000, sanksi: 21000, jumlah: 339000 },
  { plat: "A 5977 Z", merk: "HONDA Mega Pro", rangka: "MH1KC61166K042501", mesin: "KC61E-1042488", pokok: 305000, sanksi: 21000, jumlah: 326000 },
  { plat: "A 506", merk: "TOYOTA Rush A/T", rangka: "MHFE2CK3JCK015487", mesin: "DCP3518", pokok: 1337000, sanksi: 59000, jumlah: 1396000 },
  { plat: "A 8114", merk: "TOYOTA Hilux Single", rangka: "MROAW12G9B0025633", mesin: "ITR7058016", pokok: 1316000, sanksi: 43000, jumlah: 1359000 },
  { plat: "A 951", merk: "TOYOTA Rush S.M/T", rangka: "MHFE2CJ3JBK033106", mesin: "DCA4434", pokok: 1524000, sanksi: 46000, jumlah: 1570000 },
  { plat: "A 8686", merk: "NISSAN Navara", rangka: "MNTVCUD40Z06040", mesin: "YD25-4895441", pokok: 2424000, sanksi: 0, jumlah: 2424000 },
  { plat: "A 8318", merk: "TOYOTA All New HILUX Double Cabin G M/T", rangka: "MROKS8CD6G1033803", mesin: "2KD-U878613", pokok: 3011000, sanksi: 0, jumlah: 3011000 },
  { plat: "A 8192", merk: "HINO Mobil Crane", rangka: "MJEC1JG43C5067475", mesin: "W04DTRJ-68717", pokok: 2084000, sanksi: 176000, jumlah: 2260000 },
  { plat: "A 8324", merk: "TOYOTA All New HILUX Double Cabin V A/T", rangka: "MRDHS3CD8G0690072", mesin: "2KD-U874944", pokok: 3200000, sanksi: 67000, jumlah: 3267000 },
  { plat: "A 6143 Z", merk: "HONDA CB150R", rangka: "MH1KC8117GK105035", mesin: "KC81E-1104530", pokok: 320000, sanksi: 11000, jumlah: 331000 },
  { plat: "A 6144 Z", merk: "HONDA CB150R", rangka: "MH1KC8119GK103870", mesin: "KC81E-1103284", pokok: 320000, sanksi: 11000, jumlah: 331000 },
  { plat: "A 5990 Z", merk: "KAWASAKI D'Tracker 150", rangka: "MH4LX150HFJP04377", mesin: "LX150CEPR3707", pokok: 318000, sanksi: 32000, jumlah: 350000 },
  { plat: "A 5981 Z", merk: "KAWASAKI D'Tracker 150", rangka: "MH4LX150HFJP04058", mesin: "LX150CEPR1865", pokok: 318000, sanksi: 32000, jumlah: 350000 },
  { plat: "A 5982 Z", merk: "KAWASAKI D'Tracker 150", rangka: "MH4LX150HFJP04069", mesin: "LX150CEPR2141", pokok: 318000, sanksi: 32000, jumlah: 350000 },
  { plat: "A 5984 Z", merk: "KAWASAKI D'Tracker 150", rangka: "MH4LX150HFJP03581", mesin: "LX150CEPR0368", pokok: 318000, sanksi: 32000, jumlah: 350000 },
  { plat: "A 1563", merk: "TOYOTA All New Fortuner 4X2 2.4 G M/T", rangka: "MHFJB8GSXG1500115", mesin: "2GD 4070868", pokok: 2752000, sanksi: 81000, jumlah: 2833000 },
  { plat: "A 1565", merk: "TOYOTA / Avanza Veloz A/T", rangka: "MHKM5FB4JGK006598", mesin: "2NRF547453", pokok: 1733000, sanksi: 48000, jumlah: 1781000 },
  { plat: "A 8388", merk: "HINO Light Truck Sky Life", rangka: "MJEACA4F4S5003719", mesin: "N04CWVJ17365", pokok: 2138000, sanksi: 60000, jumlah: 2198000 },
  { plat: "A 8382", merk: "HINO LIGHT TRUCK Dalmas", rangka: "MJEC1JG43J5-163637", mesin: "W04DTRR-54108", pokok: 3088000, sanksi: 0, jumlah: 3088000 },
];

export const PKB_REALISASI: PkbRealisasi[] = ROWS.map((r) => ({
  ...r,
  plat: normalizePlat(r.plat),
}));

export const PKB_REALISASI_BY_PLAT = new Map(
  PKB_REALISASI.map((r) => [r.plat, r]),
);

export function pkbRowForPlat(plat: string): PkbRealisasi | undefined {
  return PKB_REALISASI_BY_PLAT.get(normalizePlat(plat));
}

type PlatRef = { id: string; plat: string };

function vehicleForPkbPlat(plat: string, extra?: PlatRef[]): PlatRef | undefined {
  const n = normalizePlat(plat);
  const rup = RUP_BY_PLAT.get(n);
  if (rup) return rup;
  return extra?.find((v) => normalizePlat(v.plat) === n);
}

export function officialPkbUsages(
  year = getAnggaranYear(),
  extraVehicles?: PlatRef[],
): UsageRecord[] {
  const out: UsageRecord[] = [];
  for (const r of PKB_REALISASI) {
    const veh = vehicleForPkbPlat(r.plat, extraVehicles);
    if (!veh) continue;
    const tanggal = `${year}-03-15`;
    out.push({
      id: `${OFFICIAL_PKB_PREFIX}${year}-${veh.id}`,
      vehicleId: veh.id,
      tanggal,
      kategoriPekerjaan: "pajak",
      jenisServis: "PKB / Pajak tahunan",
      nomorNota: `PKB-${year}-${veh.id.toUpperCase()}`,
      biaya: r.pokok,
      spareParts: [],
      sparePartLines: [
        { name: "PKB pokok (memotong pagu)", qty: 1, satuan: "thn", hargaSatuan: r.pokok, jumlah: r.pokok },
        ...(r.sanksi > 0
          ? [{ name: "Denda / sanksi (tidak memotong pagu)", qty: 1, satuan: "thn", hargaSatuan: r.sanksi, jumlah: r.sanksi }]
          : []),
      ],
      bengkel: "Samsat / Bapenda",
      keterangan:
        r.sanksi > 0
          ? `Sudah bayar PKB ${year} · pokok ${r.pokok} · denda ${r.sanksi} (denda tidak memotong pagu)`
          : `Sudah bayar PKB ${year} · pokok ${r.pokok} · tanpa denda`,
      createdAt: `${tanggal}T00:00:00.000Z`,
      workflow: "posted",
      createdBy: "realisasi-pajak-2026",
    });
  }
  return out;
}

export const PKB_REALISASI_TOTAL = PKB_REALISASI.reduce((s, r) => s + r.jumlah, 0);
export const PKB_REALISASI_POKOK = PKB_REALISASI.reduce((s, r) => s + r.pokok, 0);
export const PKB_REALISASI_SANKSI = PKB_REALISASI.reduce((s, r) => s + r.sanksi, 0);

export function pkbUnmatched(vehicles: PlatRef[]): PkbRealisasi[] {
  const plats = new Set(vehicles.map((v) => normalizePlat(v.plat)));
  return PKB_REALISASI.filter((r) => !plats.has(r.plat));
}

export function mergeOfficialPkb(
  usages: UsageRecord[],
  extraVehicles?: PlatRef[],
): UsageRecord[] {
  const official = officialPkbUsages(getAnggaranYear(), extraVehicles);
  const byId = new Map(usages.map((u) => [u.id, u]));
  const officialIds = new Set(official.map((u) => u.id));
  const vehIds = new Set(official.map((u) => u.vehicleId));
  const kept = official.map((seed) => preferRevisedUsage(seed, byId.get(seed.id)));
  const rest = usages.filter((u) => {
    if (officialIds.has(u.id) || String(u.id).startsWith(OFFICIAL_PKB_PREFIX)) return false;
    const nota = String(u.nomorNota ?? "");
    if (vehIds.has(u.vehicleId) && nota.startsWith("PKB-")) return false;
    return true;
  });
  return [...kept, ...rest];
}

export function applyPkbRealisasiToVehicle<T extends { plat: string; pajakLunasTahun?: number[] }>(
  v: T,
  year = getAnggaranYear(),
): T {
  const row = pkbRowForPlat(v.plat);
  if (!row) return v;
  const lunas = new Set(v.pajakLunasTahun ?? []);
  lunas.add(year);
  return { ...v, pajakLunasTahun: [...lunas] };
}
