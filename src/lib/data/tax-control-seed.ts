/**
 * Data diimpor dari lembar "KONTROL PAJAK KENDARAAN DINAS RODA 2 & RODA 4
 * DINAS PERHUBUNGAN PROVINSI BANTEN"
 *
 * masaBerlaku: DD-MM-YYYY dari kolom "masa berlaku pajak"
 * lunasTahun: centang pada kolom tahun 2024–2027 di lembar
 */

export interface TaxControlRow {
  plat: string;
  merk: string;
  jenis: string;
  tahun: number;
  /** Masa berlaku pajak (acuan hari/bulan) YYYY-MM-DD */
  masaBerlaku: string;
  /** Tahun pajak yang sudah dicentang lunas di lembar */
  lunasTahun: number[];
  bulan: string;
}

function d(dd: number, mm: number, yyyy: number): string {
  return `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}

function row(
  plat: string,
  merk: string,
  jenis: string,
  tahun: number,
  masaBerlaku: string,
  lunasTahun: number[],
  bulan: string,
): TaxControlRow {
  return {
    plat: plat.replace(/\s+/g, " ").trim().toUpperCase(),
    merk,
    jenis,
    tahun,
    masaBerlaku,
    lunasTahun,
    bulan,
  };
}

/** ✓ di lembar → anggap lunas untuk tahun yang dicentang (utamanya 2024/2025) */
const Y = (paid: boolean): number[] => (paid ? [2024, 2025] : []);
const Y25 = (paid: boolean): number[] => (paid ? [2024, 2025] : [2024]);

export const TAX_CONTROL_SEED: TaxControlRow[] = [
  // —— JANUARI ——
  row("A 2309 A", "HONDA", "Supra X125", 2009, d(20, 1, 2023), Y(false), "Januari"),
  row("A 5977 Z", "HONDA", "Mega Pro", 2015, d(20, 1, 2023), Y(true), "Januari"),
  row("A 4338 Z", "HONDA", "CRF 250", 2019, d(28, 1, 2023), Y(true), "Januari"),
  row("A 4332 Z", "HONDA", "CRF 250", 2019, d(28, 1, 2023), Y(true), "Januari"),
  row("A 5982 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2022), Y(true), "Januari"),
  row("A 5983 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2023), Y(true), "Januari"),
  row("A 5981 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2023), Y(true), "Januari"),
  row("A 5984 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2023), Y(true), "Januari"),
  row("A 5985 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2023), Y(true), "Januari"),
  row("A 5990 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2021), Y(false), "Januari"),
  row("A 5992 Z", "KAWASAKI", "D'Tracker 150", 2015, d(26, 1, 2023), Y(true), "Januari"),
  row("A 8192", "HINO", "Mobil Crane", 2012, d(12, 1, 2023), Y(true), "Januari"),

  // —— MARET ——
  row("A 506", "TOYOTA", "Rush A/T", 2012, d(21, 3, 2023), Y(false), "Maret"),
  row("A 507", "TOYOTA", "Rush A/T", 2012, d(21, 3, 2022), Y(false), "Maret"),

  // —— APRIL ——
  row("A 2846 Z", "HONDA", "Supra X125", 2009, d(18, 4, 2017), Y(false), "April"),
  row("A 1547", "TOYOTA", "New Corolla Altis 1.8 V A/T", 2016, d(5, 4, 2022), Y(false), "April"),
  row("A 85", "HONDA", "CR-V A/T", 2011, d(5, 4, 2023), Y(true), "April"),
  row("A 951", "TOYOTA", "Rush M/T", 2011, d(14, 4, 2026), Y(true), "April"),
  row("A 8114", "TOYOTA", "Hilux Single Cab", 2011, d(28, 4, 2023), Y(true), "April"),

  // —— MEI ——
  row("A 8686", "NISSAN", "Navara Double Cab", 2013, d(21, 5, 2023), Y(true), "Mei"),

  // —— JUNI ——
  row("A 6145 Z", "HONDA", "CB150R", 2016, d(6, 6, 2017), Y(false), "Juni"),
  row("A 6146 Z", "HONDA", "CB150R", 2016, d(6, 6, 2023), Y(true), "Juni"),
  row("A 6143 Z", "HONDA", "CB150R", 2016, d(6, 6, 2023), Y(true), "Juni"),
  row("A 6144 Z", "HONDA", "CB150R", 2016, d(6, 6, 2026), Y(true), "Juni"),
  row("A 1565", "TOYOTA", "Avanza Veloz A/T", 2016, d(25, 6, 2026), Y(true), "Juni"),
  row("A 8318", "TOYOTA", "Hilux Double Cab", 2016, d(14, 6, 2023), Y(true), "Juni"),

  // —— JULI ——
  row("A 8324", "TOYOTA", "All New Hilux Double Cabin V A/T Diesel", 2016, d(26, 7, 2023), Y(true), "Juli"),

  // —— AGUSTUS ——
  row("A 8327", "TOYOTA", "Hilux Single Cabin STD M/T", 2016, d(9, 8, 2022), Y(false), "Agustus"),
  row("A 1563", "TOYOTA", "All New Fortuner 4X2 2.4 G M/T", 2016, d(9, 8, 2022), Y(true), "Agustus"),
  row("A 8382", "HINO", "Light Truck Dalmas", 2018, d(2, 8, 2022), Y(true), "Agustus"),
  row("A 8328", "TOYOTA", "Hilux Double Cab", 2016, d(9, 8, 2026), Y(true), "Agustus"),

  // —— SEPTEMBER ——
  row("A 7100", "ISUZU", "Minibus Sekolah", 2018, d(7, 9, 2022), Y(true), "September"),
  row("A 7111", "ISUZU", "Minibus Sekolah", 2018, d(7, 9, 2022), Y(true), "September"),
  row("A 7067", "ISUZU", "Elf Micro Bus", 2014, d(2, 9, 2021), Y(false), "September"),

  // —— OKTOBER ——
  row("A 2938 A", "HONDA", "Revo", 2011, d(23, 10, 2026), Y(false), "Oktober"),
  row("A 2940 Z", "HONDA", "Revo", 2011, d(3, 10, 2022), Y(false), "Oktober"),
  row("A 1025", "TOYOTA", "Rush A/T", 2011, d(29, 10, 2022), Y(true), "Oktober"),
  row("A 8334", "TOYOTA", "Hilux Single Cabin STD M/T", 2016, d(27, 10, 2026), Y(true), "Oktober"),

  // —— NOVEMBER ——
  row("A 6231 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6232 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2026), Y(true), "November"),
  row("A 6233 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6230 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6236 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6234 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6229 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(false), "November"),
  row("A 6227 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6235 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6244 Z", "HONDA", "Vario 150", 2016, d(28, 11, 2026), Y(true), "November"),
  row("A 6240 Z", "KAWASAKI", "D'Tracker 150", 2016, d(23, 11, 2022), Y(true), "November"),
  row("A 6242 Z", "KAWASAKI", "D'Tracker 150", 2016, d(23, 11, 2022), Y(true), "November"),
  row("A 6239 Z", "KAWASAKI", "D'Tracker 150", 2016, d(23, 11, 2022), Y(true), "November"),
  row("A 6226 Z", "KAWASAKI", "Versys 650", 2016, d(17, 11, 2022), Y(true), "November"),
  row("A 6228 Z", "HONDA", "Vario 150", 2016, d(11, 11, 2022), Y(true), "November"),
  row("A 6225 Z", "KAWASAKI", "Versys 650", 2016, d(17, 11, 2022), Y(true), "November"),
  row("A 6243 Z", "KAWASAKI", "D'Tracker 150", 2016, d(23, 11, 2022), Y(true), "November"),
  row("A 1467", "SUZUKI", "Ertiga", 2015, d(20, 11, 2022), Y(false), "November"),
  row("A 1275", "TOYOTA", "Avanza A/T", 2013, d(28, 11, 2022), Y(false), "November"),
  row("A 8287", "TOYOTA", "Hilux Double Cab", 2015, d(19, 11, 2021), Y(true), "November"),
  row("A 8288", "TOYOTA", "Hilux Double Cab", 2015, d(19, 11, 2025), Y(true), "November"),
  row("A 8289", "TOYOTA", "Hilux Double Cab", 2015, d(19, 11, 2021), Y(true), "November"),
  row("A 8397", "HINO", "Tronton (Derek)", 2019, d(20, 11, 2022), Y(true), "November"),

  // —— DESEMBER ——
  row("A 5961 Z", "HONDA", "Mega Pro", 2015, d(21, 12, 2022), Y(false), "Desember"),
  row("A 5960 Z", "HONDA", "Mega Pro", 2015, d(21, 12, 2022), Y(true), "Desember"),
  row("A 3824 Z", "HONDA", "Vario 125", 2018, d(17, 12, 2022), Y(false), "Desember"),
  row("A 3801 Z", "HONDA", "Vario 125", 2018, d(17, 12, 2022), Y(false), "Desember"),
  row("A 4284 Z", "HONDA", "VCX 150", 2019, d(4, 12, 2022), Y(true), "Desember"),
  row("A 4285 Z", "HONDA", "VCX 150", 2019, d(4, 12, 2022), Y(true), "Desember"),
  row("A 4288 Z", "HONDA", "VCX 150", 2019, d(4, 12, 2022), Y(true), "Desember"),
  row("A 2731 A", "KAWASAKI", "KLX 150", 2013, d(13, 12, 2028), Y(false), "Desember"),
  row("A 2732 A", "KAWASAKI", "KLX 150", 2013, d(13, 12, 2028), Y(false), "Desember"),
  row("A 2733 A", "KAWASAKI", "KLX 150", 2013, d(13, 12, 2028), Y(false), "Desember"),
  row("A 7081", "TOYOTA", "HIACE", 2015, d(29, 12, 2022), Y(true), "Desember"),
  row("A 1491", "MITSUBISHI", "Pajero", 2015, d(17, 12, 2022), Y(false), "Desember"),
  row("A 1399", "MITSUBISHI", "Pajero", 2014, d(17, 12, 2022), Y(false), "Desember"),
  row("A 1506", "MITSUBISHI", "Outlander M/T", 2015, d(17, 12, 2022), Y(false), "Desember"),
];

export function normalizePlat(plat: string): string {
  return plat.replace(/\s+/g, " ").trim().toUpperCase();
}

export const TAX_CONTROL_BY_PLAT = new Map(
  TAX_CONTROL_SEED.map((r) => [normalizePlat(r.plat), r]),
);
