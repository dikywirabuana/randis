import { o as __toESM } from "../_runtime.mjs";
import { c as monthKey, l as statusFromProgress, n as clampProgress } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-CuUFAphE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var ASSET_GROUPS = [
	{
		id: "r2_dinas",
		label: "Kendaraan R2 2026",
		short: "R2 Dinas",
		kodeRekening: "5.1.02.03.02.0038",
		subKegiatan: "2.15.01.1.09.0001",
		subKegiatanNama: "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan dan Pajak Kendaraan Perorangan Dinas atau Kendaraan Dinas Jabatan"
	},
	{
		id: "r4_eselon",
		label: "Kendaraan Dinas Jabatan Eselon",
		short: "Jabatan Eselon",
		kodeRekening: "5.1.02.03.02.0035",
		subKegiatan: "2.15.01.1.09.0001",
		subKegiatanNama: "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan dan Pajak Kendaraan Perorangan Dinas atau Kendaraan Dinas Jabatan"
	},
	{
		id: "r4_operasional",
		label: "Kendaraan Operasional R4",
		short: "Ops. R4",
		kodeRekening: "5.1.02.03.02.0035",
		subKegiatan: "2.15.01.1.09.0002",
		subKegiatanNama: "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan"
	},
	{
		id: "motoris",
		label: "Kendaraan Operasional Motoris",
		short: "Motoris",
		kodeRekening: "5.1.02.03.02.0036",
		subKegiatan: "2.15.01.1.09.0002",
		subKegiatanNama: "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan"
	},
	{
		id: "r6_operasional",
		label: "Kendaraan Operasional R6",
		short: "Ops. R6",
		kodeRekening: "5.1.02.03.02.0040",
		subKegiatan: "2.15.01.1.09.0002",
		subKegiatanNama: "Penyediaan Jasa Pemeliharaan, Biaya Pemeliharaan, Pajak dan Perizinan Kendaraan Dinas Operasional atau Lapangan"
	}
];
var CATEGORY_ORDER = ASSET_GROUPS.map((g) => g.id);
var ASSET_GROUP_BY_ID = Object.fromEntries(ASSET_GROUPS.map((g) => [g.id, g]));
function officialRekening(kategori) {
	const g = ASSET_GROUP_BY_ID[kategori];
	return {
		kodeRekening: g.kodeRekening,
		kodeSubKegiatan: g.subKegiatan,
		subKegiatanNama: g.subKegiatanNama
	};
}
function emptyGroupAnggaran() {
	return {
		r2_dinas: 0,
		r4_eselon: 0,
		r4_operasional: 0,
		motoris: 0,
		r6_operasional: 0
	};
}
function sumGroupAnggaran(g) {
	return CATEGORY_ORDER.reduce((s, k) => s + (g[k] || 0), 0);
}
function groupAnggaranFromVehicles(vehicles) {
	const rec = emptyGroupAnggaran();
	for (const v of vehicles) rec[v.kategori] = (rec[v.kategori] || 0) + (v.anggaran || 0);
	return rec;
}
function normalizeGroupAnggaran(raw, fallback) {
	const next = emptyGroupAnggaran();
	for (const k of CATEGORY_ORDER) {
		const n = raw?.[k];
		next[k] = typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : fallback[k];
	}
	return next;
}
/** Jatah anggaran per unit (median) dari data existing tiap kelompok */
function inferUnitAnggaran(vehicles) {
	const rec = emptyGroupAnggaran();
	for (const k of CATEGORY_ORDER) {
		const amounts = vehicles.filter((v) => v.kategori === k).map((v) => v.paguPemeliharaan > 0 ? v.paguPemeliharaan : v.anggaran).filter((n) => n > 0).sort((a, b) => a - b);
		rec[k] = amounts.length ? amounts[Math.floor(amounts.length / 2)] : 0;
	}
	return rec;
}
function groupPaguFromUnit(unit, counts) {
	const rec = emptyGroupAnggaran();
	for (const k of CATEGORY_ORDER) rec[k] = (unit[k] || 0) * (counts[k] || 0);
	return rec;
}
function d(dd, mm, yyyy) {
	return `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}
function row(plat, merk, jenis, tahun, masaBerlaku, lunasTahun, bulan) {
	return {
		plat: plat.replace(/\s+/g, " ").trim().toUpperCase(),
		merk,
		jenis,
		tahun,
		masaBerlaku,
		lunasTahun,
		bulan
	};
}
/** ✓ di lembar → anggap lunas untuk tahun yang dicentang (utamanya 2024/2025) */
var Y = (paid) => paid ? [2024, 2025] : [];
var TAX_CONTROL_SEED = [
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
	row("A 506", "TOYOTA", "Rush A/T", 2012, d(21, 3, 2023), Y(false), "Maret"),
	row("A 507", "TOYOTA", "Rush A/T", 2012, d(21, 3, 2022), Y(false), "Maret"),
	row("A 2846 Z", "HONDA", "Supra X125", 2009, d(18, 4, 2017), Y(false), "April"),
	row("A 1547", "TOYOTA", "New Corolla Altis 1.8 V A/T", 2016, d(5, 4, 2022), Y(false), "April"),
	row("A 85", "HONDA", "CR-V A/T", 2011, d(5, 4, 2023), Y(true), "April"),
	row("A 951", "TOYOTA", "Rush M/T", 2011, d(14, 4, 2026), Y(true), "April"),
	row("A 8114", "TOYOTA", "Hilux Single Cab", 2011, d(28, 4, 2023), Y(true), "April"),
	row("A 8686", "NISSAN", "Navara Double Cab", 2013, d(21, 5, 2023), Y(true), "Mei"),
	row("A 6145 Z", "HONDA", "CB150R", 2016, d(6, 6, 2017), Y(false), "Juni"),
	row("A 6146 Z", "HONDA", "CB150R", 2016, d(6, 6, 2023), Y(true), "Juni"),
	row("A 6143 Z", "HONDA", "CB150R", 2016, d(6, 6, 2023), Y(true), "Juni"),
	row("A 6144 Z", "HONDA", "CB150R", 2016, d(6, 6, 2026), Y(true), "Juni"),
	row("A 1565", "TOYOTA", "Avanza Veloz A/T", 2016, d(25, 6, 2026), Y(true), "Juni"),
	row("A 8318", "TOYOTA", "Hilux Double Cab", 2016, d(14, 6, 2023), Y(true), "Juni"),
	row("A 8324", "TOYOTA", "All New Hilux Double Cabin V A/T Diesel", 2016, d(26, 7, 2023), Y(true), "Juli"),
	row("A 8327", "TOYOTA", "Hilux Single Cabin STD M/T", 2016, d(9, 8, 2022), Y(false), "Agustus"),
	row("A 1563", "TOYOTA", "All New Fortuner 4X2 2.4 G M/T", 2016, d(9, 8, 2022), Y(true), "Agustus"),
	row("A 8382", "HINO", "Light Truck Dalmas", 2018, d(2, 8, 2022), Y(true), "Agustus"),
	row("A 8328", "TOYOTA", "Hilux Double Cab", 2016, d(9, 8, 2026), Y(true), "Agustus"),
	row("A 7100", "ISUZU", "Minibus Sekolah", 2018, d(7, 9, 2022), Y(true), "September"),
	row("A 7111", "ISUZU", "Minibus Sekolah", 2018, d(7, 9, 2022), Y(true), "September"),
	row("A 7067", "ISUZU", "Elf Micro Bus", 2014, d(2, 9, 2021), Y(false), "September"),
	row("A 2938 A", "HONDA", "Revo", 2011, d(23, 10, 2026), Y(false), "Oktober"),
	row("A 2940 Z", "HONDA", "Revo", 2011, d(3, 10, 2022), Y(false), "Oktober"),
	row("A 1025", "TOYOTA", "Rush A/T", 2011, d(29, 10, 2022), Y(true), "Oktober"),
	row("A 8334", "TOYOTA", "Hilux Single Cabin STD M/T", 2016, d(27, 10, 2026), Y(true), "Oktober"),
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
	row("A 1506", "MITSUBISHI", "Outlander M/T", 2015, d(17, 12, 2022), Y(false), "Desember")
];
function normalizePlat(plat) {
	return plat.replace(/\s+/g, " ").trim().toUpperCase();
}
var TAX_CONTROL_BY_PLAT = new Map(TAX_CONTROL_SEED.map((r) => [normalizePlat(r.plat), r]));
/** "Hari ini" — gunakan tanggal sistem */
function todayISO(d = /* @__PURE__ */ new Date()) {
	return d.toISOString().slice(0, 10);
}
function daysUntil(iso, from = todayISO()) {
	if (!iso) return Number.POSITIVE_INFINITY;
	const a = /* @__PURE__ */ new Date(`${from}T00:00:00`);
	const raw = iso.includes("T") ? iso.slice(0, 10) : iso;
	if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return Number.POSITIVE_INFINITY;
	const b = /* @__PURE__ */ new Date(`${raw}T00:00:00`);
	if (Number.isNaN(b.getTime())) return Number.POSITIVE_INFINITY;
	return Math.round((b.getTime() - a.getTime()) / 864e5);
}
function dueStatus(iso, warnDays = 30) {
	if (!iso) return "aman";
	const d = daysUntil(iso);
	if (d < 0) return "terlambat";
	if (d <= warnDays) return "segera";
	if (d <= 90) return "mendatang";
	return "aman";
}
var DUE_STATUS_LABELS = {
	terlambat: "Terlambat",
	segera: "Segera (≤30 hari)",
	mendatang: "Mendatang (≤90 hari)",
	aman: "Aman"
};
function dueStatusLabel(status) {
	return DUE_STATUS_LABELS[status];
}
function dueCountdownText(iso) {
	if (!iso) return "Belum ada jadwal";
	const d = daysUntil(iso);
	if (d < 0) return `Terlambat ${Math.abs(d)} hari`;
	if (d === 0) return "Jatuh tempo hari ini";
	if (d === 1) return "1 hari lagi";
	return `${d} hari lagi`;
}
function pad(n) {
	return String(n).padStart(2, "0");
}
function parseISO(iso) {
	if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
	const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
	if (!y || !m || !d) return null;
	return {
		y,
		m,
		d
	};
}
/**
* Hitung jatuh tempo pajak tahunan berikutnya dari masa berlaku + daftar tahun lunas.
*/
function computeNextPajakDue(masaBerlaku, lunasTahun = [], from = todayISO()) {
	const masa = parseISO(masaBerlaku);
	const today = parseISO(from);
	if (!masa || !today) return "";
	const paid = new Set(lunasTahun);
	let year = today.y;
	if (paid.has(year)) year += 1;
	return `${year}-${pad(masa.m)}-${pad(masa.d)}`;
}
function computeStnkDue(masaBerlaku, from = todayISO()) {
	const masa = parseISO(masaBerlaku);
	const today = parseISO(from);
	if (!masa || !today) return "";
	if (masa.y >= today.y) return `${masa.y}-${pad(masa.m)}-${pad(masa.d)}`;
	let year = masa.y;
	while (year < today.y) year += 5;
	if (daysUntil(`${year}-${pad(masa.m)}-${pad(masa.d)}`, from) < 0) year += 5;
	return `${year}-${pad(masa.m)}-${pad(masa.d)}`;
}
function computeDefaultDueDates(id, tahun) {
	let h = 0;
	for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) >>> 0;
	const month = h % 12 + 1;
	const day = h % 27 + 1;
	const masa = `2023-${pad(month)}-${pad(day)}`;
	return {
		pajakJatuhTempo: computeNextPajakDue(masa, []),
		stnkJatuhTempo: computeStnkDue(masa)
	};
}
function isPajakSudahBayar(v, from = todayISO()) {
	const year = parseISO(from)?.y ?? (/* @__PURE__ */ new Date()).getFullYear();
	return (v.pajakLunasTahun ?? []).includes(year);
}
function isStnkSudahBayar(v) {
	return Boolean(v.stnkSudahBayar);
}
function applyTaxControl(v, row) {
	const pajakJatuhTempo = computeNextPajakDue(row.masaBerlaku, []);
	const stnkJatuhTempo = computeStnkDue(row.masaBerlaku);
	return {
		...v,
		pajakMasaBerlaku: row.masaBerlaku,
		pajakLunasTahun: [],
		pajakJatuhTempo,
		stnkJatuhTempo,
		stnkSudahBayar: false,
		pajakBulan: row.bulan
	};
}
/**
* Lengkapi field jatuh tempo yang masih kosong.
* Tidak menimpa nilai yang sudah diisi user.
*/
function ensureVehicleDueDates(v) {
	const hasPajak = Boolean(v.pajakJatuhTempo);
	const hasStnk = Boolean(v.stnkJatuhTempo);
	const hasLunas = Array.isArray(v.pajakLunasTahun);
	const hasStnkFlag = typeof v.stnkSudahBayar === "boolean";
	if (hasPajak && hasStnk && hasLunas && hasStnkFlag) return {
		...v,
		pajakLunasTahun: v.pajakLunasTahun ?? [],
		stnkSudahBayar: Boolean(v.stnkSudahBayar)
	};
	if (v.pajakMasaBerlaku) {
		const lunas = v.pajakLunasTahun ?? [];
		return {
			...v,
			pajakLunasTahun: lunas,
			pajakJatuhTempo: v.pajakJatuhTempo || computeNextPajakDue(v.pajakMasaBerlaku, lunas),
			stnkJatuhTempo: v.stnkJatuhTempo || computeStnkDue(v.pajakMasaBerlaku),
			stnkSudahBayar: hasStnkFlag ? Boolean(v.stnkSudahBayar) : false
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
			pajakLunasTahun: hasLunas ? v.pajakLunasTahun ?? [] : applied.pajakLunasTahun,
			stnkSudahBayar: hasStnkFlag ? Boolean(v.stnkSudahBayar) : applied.stnkSudahBayar,
			pajakMasaBerlaku: v.pajakMasaBerlaku || applied.pajakMasaBerlaku,
			pajakBulan: v.pajakBulan || applied.pajakBulan
		};
	}
	if (hasPajak && hasStnk) return {
		...v,
		pajakLunasTahun: v.pajakLunasTahun ?? [],
		stnkSudahBayar: Boolean(v.stnkSudahBayar)
	};
	return {
		...v,
		pajakLunasTahun: v.pajakLunasTahun ?? [],
		stnkSudahBayar: Boolean(v.stnkSudahBayar)
	};
}
function markPajakPaid(v, from = todayISO()) {
	const year = parseISO(from)?.y ?? (/* @__PURE__ */ new Date()).getFullYear();
	const lunas = new Set(v.pajakLunasTahun ?? []);
	lunas.add(year);
	const masa = v.pajakMasaBerlaku || v.pajakJatuhTempo;
	const lunasArr = Array.from(lunas).sort();
	return {
		pajakLunasTahun: lunasArr,
		pajakMasaBerlaku: masa,
		pajakJatuhTempo: computeNextPajakDue(masa, lunasArr, from)
	};
}
function markPajakUnpaid(v, from = todayISO()) {
	const year = parseISO(from)?.y ?? (/* @__PURE__ */ new Date()).getFullYear();
	const lunasArr = (v.pajakLunasTahun ?? []).filter((y) => y !== year);
	const masa = v.pajakMasaBerlaku || v.pajakJatuhTempo;
	return {
		pajakLunasTahun: lunasArr,
		pajakMasaBerlaku: masa,
		pajakJatuhTempo: computeNextPajakDue(masa, lunasArr, from)
	};
}
function markStnkPaid(_v) {
	return { stnkSudahBayar: true };
}
function markStnkUnpaid(_v) {
	return { stnkSudahBayar: false };
}
function pkbNotaKey(kind, vehicleId, year) {
	return kind === "pkb" ? `PKB-${year}-${vehicleId}` : `STNK-${year}-${vehicleId}`;
}
function pkbJenisServis(kind) {
	return kind === "pkb" ? "Pajak Tahunan" : "Ganti STNK 5 Tahunan";
}
/** Unit yang perlu perhatian pajak/STNK (≤90 hari atau terlambat), belum lunas */
function collectTaxAlerts(vehicles) {
	const alerts = [];
	for (const raw of vehicles) {
		const v = ensureVehicleDueDates(raw);
		if (!isPajakSudahBayar(v) && v.pajakJatuhTempo) {
			const status = dueStatus(v.pajakJatuhTempo);
			if (status === "terlambat" || status === "segera" || status === "mendatang") alerts.push({
				vehicle: v,
				kind: "pajak",
				due: v.pajakJatuhTempo,
				status,
				days: daysUntil(v.pajakJatuhTempo)
			});
		}
		if (!isStnkSudahBayar(v) && v.stnkJatuhTempo) {
			const status = dueStatus(v.stnkJatuhTempo);
			if (status === "terlambat" || status === "segera" || status === "mendatang") alerts.push({
				vehicle: v,
				kind: "stnk",
				due: v.stnkJatuhTempo,
				status,
				days: daysUntil(v.stnkJatuhTempo)
			});
		}
	}
	const rank = {
		terlambat: 0,
		segera: 1,
		mendatang: 2,
		aman: 3
	};
	return alerts.sort((a, b) => {
		const r = rank[a.status] - rank[b.status];
		if (r !== 0) return r;
		return a.days - b.days;
	});
}
function v(id, merk, jenis, tahun, plat, kategori, _kodeRekening, anggaran, paguBbm, paguPkb, paguPemeliharaan, bbmHargaPerLiter, bbmLiterPerBulan, bbmVolumeBulan, pemegang = "") {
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
		anggaran,
		paguBbm,
		paguPkb,
		paguPemeliharaan,
		bbmHargaPerLiter,
		bbmLiterPerBulan,
		bbmVolumeBulan,
		pajakJatuhTempo: "",
		stnkJatuhTempo: "",
		createdAt: "2026-01-01T00:00:00.000Z"
	};
}
/** Data dari RUP 2026 PEMELIHARAAN KENDARAAN (unit berpagu saja) */
var _BASE_SEED_VEHICLES = [
	v("r2-001", "KAWASAKI", "D'Tracker 150", 2015, "A 5981 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 175e3, 2116282, 13500, 27, 7, ""),
	v("r2-002", "KAWASAKI", "D'Tracker 150", 2015, "A 5982 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 175e3, 2116282, 13500, 27, 7, ""),
	v("r2-003", "KAWASAKI", "D'Tracker 150", 2015, "A 5983 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 175e3, 2116282, 13500, 27, 7, ""),
	v("r2-004", "KAWASAKI", "D'Tracker 150", 2015, "A 5984 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 175e3, 2116282, 13500, 27, 7, ""),
	v("r2-005", "KAWASAKI", "D'Tracker 150", 2015, "A 5985 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 175e3, 2116282, 13500, 27, 7, ""),
	v("r2-006", "KAWASAKI", "D'Tracker 150", 2016, "A 6240 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 275800, 2116282, 13500, 27, 7, ""),
	v("r2-007", "KAWASAKI", "D'Tracker 150", 2016, "A 6242 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 275800, 2116282, 13500, 27, 7, ""),
	v("r2-008", "KAWASAKI", "D'Tracker 150", 2016, "A 6243 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 275800, 2116282, 13500, 27, 7, ""),
	v("r2-009", "KAWASAKI", "D'Tracker 150", 2015, "A 5992 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 208400, 2116282, 13500, 27, 7, ""),
	v("r2-010", "KAWASAKI", "KLX 150", 2013, "A 2732 A", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 146e3, 2116282, 13500, 27, 7, ""),
	v("r2-011", "KAWASAKI", "KLX 150", 2013, "A 2733 A", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 146e3, 2116282, 13500, 27, 7, ""),
	v("r2-013", "HONDA", "Vario 150", 2016, "A 6227 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-014", "HONDA", "Vario 150", 2016, "A 6228 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-015", "HONDA", "Vario 150", 2016, "A 6229 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-016", "HONDA", "Vario 150", 2016, "A 6244 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-017", "HONDA", "Vario 150", 2016, "A 6230 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-018", "HONDA", "Vario 150", 2016, "A 6231 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-019", "HONDA", "Vario 150", 2016, "A 6232 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-020", "HONDA", "Vario 150", 2016, "A 6233 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-021", "HONDA", "Vario 150", 2016, "A 6234 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-022", "HONDA", "Vario 150", 2016, "A 6236 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 135e3, 1669605, 13500, 27, 7, ""),
	v("r2-023", "HONDA", "VCX 150", 2019, "A 4284 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 22e4, 1669605, 13500, 27, 7, ""),
	v("r2-024", "HONDA", "VCX 150", 2019, "A 4285 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 22e4, 1669605, 13500, 27, 7, ""),
	v("r2-025", "HONDA", "VCX 150", 2019, "A 4288 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 22e4, 1669605, 13500, 27, 7, ""),
	v("r2-026", "HONDA", "Mega Pro", 2015, "A 5977 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 209400, 1669605, 13500, 27, 7, ""),
	v("r2-027", "HONDA", "CB150R", 2016, "A 6146 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 196e3, 1669605, 13500, 27, 7, ""),
	v("r2-028", "HONDA", "CB150R", 2016, "A 6143 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 212e3, 1669605, 13500, 27, 7, ""),
	v("r2-029", "HONDA", "CB150R", 2016, "A 6144 Z", "r2_dinas", "5.1.02.03.02.0038", 49e5, 2551500, 204e3, 1669605, 13500, 27, 7, ""),
	v("r2-030", "HONDA", "CB150R", 2016, "A 6145 Z", "r2_dinas", "5.1.02.03.02.0038", 1969605, 0, 3e5, 1669605, 13500, 0, 0, ""),
	v("r2-031", "HONDA", "Mega Pro", 2015, "A 5961 Z", "r2_dinas", "5.1.02.03.02.0038", 1849605, 0, 18e4, 1669605, 13500, 0, 0, ""),
	v("r2-032", "HONDA", "Revo", 2011, "A 2938 A", "r2_dinas", "5.1.02.03.02.0038", 1790605, 0, 121e3, 1669605, 13500, 0, 0, ""),
	v("r2-012", "KAWASAKI", "D'Tracker 150", 2015, "A 5990 Z", "r2_dinas", "5.1.02.03.02.0038", 175800, 0, 175800, 0, 13500, 0, 0, ""),
	v("r2-033", "YAMAHA", "FJR 1300AP", 2014, "A 6222 Z", "r2_dinas", "5.1.02.03.02.0038", 155e4, 0, 155e4, 0, 0, 0, 0, ""),
	v("r2-034", "YAMAHA", "FJR 1300AP", 2014, "A 6223 Z", "r2_dinas", "5.1.02.03.02.0038", 155e4, 0, 155e4, 0, 0, 0, 0, ""),
	v("es-001", "TOYOTA", "All New Fortuner 4x2 2.4 VRZ A/T Diesel", 2016, "A 1639", "r4_eselon", "5.1.02.03.02.0035", 4218e4, 165e5, 32e5, 2248e4, 16500, 100, 10, ""),
	v("es-002", "TOYOTA", "All New Hilux Double Cabin V A/T Diesel", 2016, "A 8324", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 165e5, 325e4, 19657e3, 16500, 100, 10, ""),
	v("es-003", "TOYOTA", "New Corolla Altis 1.8 V A/T", 2016, "A 1547", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 135e5, 28e5, 19657e3, 13500, 100, 10, ""),
	v("es-004", "TOYOTA", "Rush S A/T", 2015, "A 1502", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 135e5, 1759e3, 19657e3, 13500, 100, 10, ""),
	v("es-005", "MITSUBISHI", "Pajero", 2015, "A 1491", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 165e5, 2926e3, 18621e3, 16500, 100, 10, ""),
	v("es-006", "MITSUBISHI", "Pajero", 2014, "A 1399", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 165e5, 2926e3, 18621e3, 16500, 100, 10, ""),
	v("es-007", "MITSUBISHI", "Outlander M/T", 2015, "A 1506", "r4_eselon", "5.1.02.03.02.0035", 3676e4, 135e5, 2065e3, 18621e3, 13500, 100, 10, ""),
	v("op4-001", "TOYOTA", "All New Fortuner 4X2 2.4 G M/T", 2016, "A 1563", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 32e5, 21e6, 16500, 100, 10, ""),
	v("op4-002", "TOYOTA", "Hilux Double Cab", 2016, "A 8318", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 325e4, 21e6, 16500, 100, 10, ""),
	v("op4-003", "TOYOTA", "Hilux Double Cab", 2016, "A 8328", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 325e4, 21e6, 16500, 100, 10, ""),
	v("op4-004", "TOYOTA", "Hilux Double Cab", 2016, "A 8341", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 325e4, 21e6, 16500, 100, 10, ""),
	v("op4-005", "TOYOTA", "Hilux Double Cab", 2015, "A 8288", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 2926e3, 21e6, 16500, 100, 10, ""),
	v("op4-006", "TOYOTA", "Hilux Double Cab", 2015, "A 8289", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 2926e3, 21e6, 16500, 100, 10, ""),
	v("op4-007", "TOYOTA", "Hilux Double Cab", 2015, "A 8287", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 2926e3, 21e6, 16500, 100, 10, ""),
	v("op4-008", "TOYOTA", "Rush M/T", 2011, "A 951", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1675e3, 195e5, 13500, 100, 10, ""),
	v("op4-009", "TOYOTA", "Rush A/T", 2011, "A 1025", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1675e3, 19993100, 13500, 100, 10, ""),
	v("op4-010", "TOYOTA", "Rush M/T", 2015, "A 1504", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 135e4, 195e5, 13500, 100, 10, ""),
	v("op4-011", "TOYOTA", "Rush M/T", 2012, "A 1170", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 135e4, 195e5, 13500, 100, 10, ""),
	v("op4-012", "TOYOTA", "Rush S A/T", 2015, "A 1503", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1759e3, 2e7, 13500, 100, 10, ""),
	v("op4-013", "TOYOTA", "Rush S M/T", 2015, "A 1171", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1759e3, 195e5, 13500, 100, 10, ""),
	v("op4-014", "TOYOTA", "Rush A/T", 2012, "A 506", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 135e4, 195e5, 13500, 100, 10, ""),
	v("op4-015", "TOYOTA", "Avanza Veloz A/T", 2016, "A 1565", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 22e5, 2e7, 13500, 100, 10, ""),
	v("op4-016", "TOYOTA", "Avanza A/T", 2013, "A 1275", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1350600, 195e5, 13500, 100, 10, ""),
	v("op4-017", "TOYOTA", "HIACE", 2015, "A 7081", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 165e5, 315e4, 21e6, 16500, 100, 10, ""),
	v("op4-018", "TOYOTA", "Hilux Single Cab", 2016, "A 8334", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 165e5, 25e5, 21e6, 16500, 100, 10, ""),
	v("op4-019", "TOYOTA", "Hilux Single Cab", 2011, "A 8114", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 1728500, 195e5, 13500, 100, 10, ""),
	v("op4-020", "NISSAN", "Navara Double Cab", 2013, "A 8686", "r4_operasional", "5.1.02.03.02.0035", 3943e4, 165e5, 3391500, 21e6, 16500, 100, 10, ""),
	v("op4-021", "HONDA", "CR-V A/T", 2011, "A 85", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 135e5, 2460300, 21e6, 13500, 100, 10, ""),
	v("op4-022", "ISUZU", "Elf Micro Bus", 2014, "A 7067", "r4_operasional", "5.1.02.03.02.0035", 3676e4, 165e5, 216e4, 21e6, 16500, 100, 10, ""),
	v("mot-001", "KAWASAKI", "Versys 650", 2016, "A 6225 Z", "motoris", "5.1.02.03.02.0036", 15655e3, 5346e3, 1185e3, 9124e3, 13500, 36, 11, ""),
	v("mot-002", "KAWASAKI", "Versys 650", 2016, "A 6226 Z", "motoris", "5.1.02.03.02.0036", 15655e3, 5346e3, 1185e3, 9124e3, 13500, 36, 11, ""),
	v("mot-003", "HONDA", "CRF 250", 2019, "A 4338 Z", "motoris", "5.1.02.03.02.0036", 8349e3, 5346e3, 65e4, 2353e3, 13500, 36, 11, ""),
	v("mot-004", "HONDA", "CRF 250", 2019, "A 4332 Z", "motoris", "5.1.02.03.02.0036", 8349e3, 5346e3, 65e4, 2353e3, 13500, 36, 11, ""),
	v("r6-001", "HINO", "Mobil Crane", 2025, "A 8242", "r6_operasional", "5.1.02.03.02.0040", 3711e4, 198e5, 2164e3, 13656500, 16500, 120, 10, ""),
	v("r6-002", "HINO", "Light Truck Sky", 2015, "A 8302", "r6_operasional", "5.1.02.03.02.0040", 3711e4, 198e5, 2599e3, 13656500, 16500, 120, 10, ""),
	v("r6-003", "HINO", "Light Truck Dalmas", 2018, "A 8382", "r6_operasional", "5.1.02.03.02.0040", 3711e4, 198e5, 3285e3, 13656500, 16500, 120, 10, ""),
	v("r6-004", "HINO", "Tronton (Derek)", 2019, "A 8397", "r6_operasional", "5.1.02.03.02.0040", 3711e4, 198e5, 6566e3, 13656500, 16500, 120, 10, "")
];
/** Unit merah di RUP ("proses hapus") — dihapus dari armada */
var DELETE_PLATS = new Set(["A 2731 A"].map(normalizePlat));
var EXCEL_PLATS = new Set(_BASE_SEED_VEHICLES.map((veh) => normalizePlat(veh.plat)));
function isExcelVehicle(item) {
	return EXCEL_PLATS.has(normalizePlat(item.plat ?? ""));
}
var RUP_BY_PLAT = new Map(_BASE_SEED_VEHICLES.map((veh) => [normalizePlat(veh.plat), veh]));
var RUP_BY_ID = new Map(_BASE_SEED_VEHICLES.map((veh) => [veh.id, veh]));
/** Overlay pagu + komponen BBM/PKB/pemeliharaan dari RUP, tanpa menimpa identitas/pajak user */
function applyRupPagu(veh) {
	const src = RUP_BY_ID.get(veh.id) ?? RUP_BY_PLAT.get(normalizePlat(veh.plat));
	if (!src) {
		const rek = officialRekening(veh.kategori);
		return {
			...veh,
			kodeRekening: rek.kodeRekening,
			kodeSubKegiatan: rek.kodeSubKegiatan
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
		bbmVolumeBulan: src.bbmVolumeBulan
	};
}
function mergeTaxControlIntoVehicles(list) {
	return list.map((veh) => {
		const row = TAX_CONTROL_BY_PLAT.get(normalizePlat(veh.plat));
		if (row) return applyTaxControl(veh, row);
		return ensureVehicleDueDates(veh);
	});
}
var SEED_VEHICLES = mergeTaxControlIntoVehicles(_BASE_SEED_VEHICLES);
var SEED_TOTAL_ANGGARAN = SEED_VEHICLES.reduce((s, veh) => s + veh.anggaran, 0);
SEED_VEHICLES.reduce((s, veh) => s + veh.paguBbm, 0);
var PAGU_KOMPONEN_LABEL = {
	bbm: "BBM",
	pkb: "PKB (pajak)",
	pemeliharaan: "Pemeliharaan"
};
function num(n) {
	return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}
/** Pagu BBM RUP = harga/liter × liter/bulan × volume bulan */
function hitungPaguBbm(v) {
	return num(v.bbmHargaPerLiter) * num(v.bbmLiterPerBulan) * num(v.bbmVolumeBulan);
}
/** Pagu total unit — selalu jumlah 3 komponen, bukan angka lepas */
function paguTotal(v) {
	return num(v.paguBbm) + num(v.paguPkb) + num(v.paguPemeliharaan);
}
/** Samakan anggaran dengan BBM + PKB + pemeliharaan */
function syncPaguUnit(v) {
	const paguBbm = num(v.paguBbm);
	const paguPkb = num(v.paguPkb);
	const paguPemeliharaan = num(v.paguPemeliharaan);
	return {
		...v,
		paguBbm,
		paguPkb,
		paguPemeliharaan,
		anggaran: paguBbm + paguPkb + paguPemeliharaan
	};
}
function paguField(k) {
	if (k === "bbm") return "paguBbm";
	if (k === "pkb") return "paguPkb";
	return "paguPemeliharaan";
}
function komponenSisa(v, k) {
	if (k === "bbm") return Math.max(0, (v.paguBbm || 0) - (v.terpakaiBbm || 0));
	if (k === "pkb") return Math.max(0, (v.paguPkb || 0) - (v.terpakaiPkb || 0));
	return Math.max(0, (v.paguPemeliharaan || 0) - (v.terpakaiPemeliharaan || 0));
}
function komponenKelebihan(v, k) {
	if (k === "bbm") return Math.max(0, (v.terpakaiBbm || 0) - (v.paguBbm || 0));
	if (k === "pkb") return Math.max(0, (v.terpakaiPkb || 0) - (v.paguPkb || 0));
	return Math.max(0, (v.terpakaiPemeliharaan || 0) - (v.paguPemeliharaan || 0));
}
function normalizeSubsidy(s) {
	if (!s || !s.fromVehicleId || !s.toVehicleId) return null;
	if (s.fromVehicleId === s.toVehicleId) return null;
	const nominal = typeof s.nominal === "number" && s.nominal > 0 ? Math.round(s.nominal) : 0;
	if (!nominal) return null;
	const komponen = s.komponen === "bbm" || s.komponen === "pkb" ? s.komponen : "pemeliharaan";
	return {
		id: s.id || `sub-${Date.now().toString(36)}`,
		fromVehicleId: s.fromVehicleId,
		toVehicleId: s.toVehicleId,
		komponen,
		nominal,
		tanggal: s.tanggal || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		alasan: s.alasan ?? "",
		createdAt: s.createdAt || (/* @__PURE__ */ new Date()).toISOString()
	};
}
var SERVICE_KIND_LABELS = {
	servis: "Servis",
	perbaikan: "Perbaikan",
	ganti_part: "Ganti Part",
	bbm: "BBM",
	pajak: "Pajak / STNK",
	lainnya: "Lainnya"
};
/** Jenis pekerjaan per kategori — dipakai di form input */
var SERVICE_TYPE_BY_KIND = {
	servis: [
		"Servis Berkala",
		"Servis Ringan",
		"Servis Besar",
		"Ganti Oli",
		"Ganti Oli + Filter",
		"Tune Up",
		"Cuci & Detailing",
		"Inspeksi Rutin"
	],
	perbaikan: [
		"Perbaikan Mesin",
		"Perbaikan Transmisi",
		"Perbaikan Rem",
		"Perbaikan AC",
		"Perbaikan Kelistrikan",
		"Perbaikan Suspensi",
		"Perbaikan Body / Cat",
		"Perbaikan Radiator",
		"Perbaikan Hidrolik",
		"Overhaul"
	],
	ganti_part: [
		"Ganti Ban",
		"Ganti Kampas Rem",
		"Ganti Aki",
		"Ganti Rantai + Gir",
		"Ganti Filter",
		"Ganti Busi",
		"Ganti Shock Absorber",
		"Ganti Spare Part Lain"
	],
	bbm: [
		"Isi BBM Pertalite",
		"Isi BBM Pertamax",
		"Isi BBM Solar",
		"Isi BBM Dexlite",
		"Isi BBM"
	],
	pajak: [
		"Pajak Tahunan",
		"Ganti STNK 5 Tahunan",
		"Pajak / STNK"
	],
	lainnya: [
		"Lainnya",
		"Towing / Derek",
		"Pemeriksaan Dinas"
	]
};
Object.values(SERVICE_TYPE_BY_KIND).flat();
/** Infer kategori dari jenis (untuk data lama tanpa field kind) */
function inferServiceKind(jenisServis) {
	const j = jenisServis.toLowerCase();
	if (/bbm|bensin|solar|pertalite|pertamax|dexlite|spbu|isi bahan bakar/.test(j)) return "bbm";
	if (/pajak|stnk/.test(j)) return "pajak";
	if (/perbaikan|overhaul|towing|derek|body|cat|radiator|hidrolik|transmisi|kelistrikan|suspensi/.test(j)) return "perbaikan";
	if (/ganti ban|ganti kampas|ganti aki|ganti rantai|ganti filter|ganti busi|ganti shock|ganti part|ganti oli/.test(j)) return "ganti_part";
	if (/servis|tune|inspeksi|cuci|oli/.test(j)) return "servis";
	return "lainnya";
}
function getServiceKind(u) {
	return u.kategoriPekerjaan ?? inferServiceKind(u.jenisServis);
}
function serviceKindBadgeVariant(kind) {
	switch (kind) {
		case "servis": return "success";
		case "perbaikan": return "warning";
		case "ganti_part": return "info";
		case "bbm": return "accent";
		case "pajak": return "accent";
		default: return "default";
	}
}
function summarizeServiceHistory(records) {
	let servis = 0;
	let perbaikan = 0;
	let gantiPart = 0;
	let bbm = 0;
	let totalBiaya = 0;
	let biayaBbm = 0;
	const sorted = [...records].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
	for (const u of records) {
		totalBiaya += u.biaya;
		const k = getServiceKind(u);
		if (k === "servis") servis += 1;
		else if (k === "perbaikan") perbaikan += 1;
		else if (k === "ganti_part") gantiPart += 1;
		else if (k === "bbm") {
			bbm += 1;
			biayaBbm += u.biaya;
		}
	}
	return {
		total: records.length,
		servis,
		perbaikan,
		gantiPart,
		bbm,
		totalBiaya,
		biayaBbm,
		lastDate: sorted[0]?.tanggal ?? null,
		lastJenis: sorted[0]?.jenisServis ?? null
	};
}
function usageKomponen(u) {
	const k = getServiceKind(u);
	if (k === "bbm") return "bbm";
	if (k === "pajak") return "pkb";
	return "pemeliharaan";
}
var BBM_JENIS_LIST = [
	"pertalite",
	"pertamax",
	"solar",
	"dexlite"
];
var BBM_JENIS_LABELS = {
	pertalite: "Pertalite",
	pertamax: "Pertamax",
	solar: "Solar",
	dexlite: "Dexlite"
};
var BBM_JENIS_SERVICE = {
	pertalite: "Isi BBM Pertalite",
	pertamax: "Isi BBM Pertamax",
	solar: "Isi BBM Solar",
	dexlite: "Isi BBM Dexlite"
};
/** Harga/liter resmi di RUP 2026. Pertamax & Dexlite diisi manual. */
var DEFAULT_BBM_HARGA = {
	pertalite: 13500,
	pertamax: 0,
	solar: 16500,
	dexlite: 0
};
function normalizeBbmHarga(raw) {
	const next = { ...DEFAULT_BBM_HARGA };
	for (const k of BBM_JENIS_LIST) {
		const n = raw?.[k];
		if (typeof n === "number" && Number.isFinite(n) && n >= 0) next[k] = n;
	}
	return next;
}
/** Jatah liter tahunan = liter/bulan × volume bulan (RUP) */
function jatahLiterTahunan(v) {
	return (v.bbmLiterPerBulan || 0) * (v.bbmVolumeBulan || 0);
}
function isBbmUsage(u) {
	return getServiceKind(u) === "bbm";
}
function literDariRiwayat(usages) {
	return usages.reduce((s, u) => s + (isBbmUsage(u) ? u.literBbm || 0 : 0), 0);
}
function literBulanIni(usages, now = /* @__PURE__ */ new Date()) {
	const key = monthKey(now.toISOString().slice(0, 10));
	return usages.reduce((s, u) => {
		if (!isBbmUsage(u)) return s;
		return monthKey(u.tanggal) === key ? s + (u.literBbm || 0) : s;
	}, 0);
}
function biayaBulanIni(usages, now = /* @__PURE__ */ new Date()) {
	const key = monthKey(now.toISOString().slice(0, 10));
	return usages.reduce((s, u) => {
		if (!isBbmUsage(u)) return s;
		return monthKey(u.tanggal) === key ? s + u.biaya : s;
	}, 0);
}
function inferBbmJenis(v) {
	const blob = `${v.merk} ${v.jenis}`.toLowerCase();
	if (/dexlite/.test(blob)) return "dexlite";
	if (/solar|diesel|hino|hilux|elf|hiace|tronton|crane|navara|pajero/.test(blob)) return "solar";
	if ((v.bbmHargaPerLiter || 0) >= 15e3) return "solar";
	if (/pertamax/.test(blob)) return "pertamax";
	return "pertalite";
}
function applyHargaBbm(v, harga) {
	const nextHarga = harga[inferBbmJenis(v)];
	if (!nextHarga || nextHarga <= 0) return v;
	const paguBbm = nextHarga * (v.bbmLiterPerBulan || 0) * (v.bbmVolumeBulan || 0);
	return {
		...v,
		bbmHargaPerLiter: nextHarga,
		paguBbm,
		anggaran: paguTotal({
			...v,
			paguBbm
		})
	};
}
var SEED_NOTA = /^ND-2026-(BBM-)?\d{3}$/i;
var SEED_BENGKEL = /bengkel umum dishub|bengkel r2 dishub|bengkel ac serang|toko ban banten/i;
/** Riwayat contoh/seed — bukan catatan user (`use-…`) */
function isDummyUsage(u) {
	if (!u?.id) return true;
	if (u.id.startsWith("use-")) return false;
	if (SEED_NOTA.test(u.nomorNota ?? "")) return true;
	if (SEED_BENGKEL.test(u.bengkel ?? "")) return true;
	return true;
}
function bbmAlert(v, usages) {
	if (v.paguBbm > 0 && (v.progressBbm >= 100 || v.sisaBbm <= 0)) return "habis";
	if (v.progressBbm >= 80) return "hampir";
	const monthLit = literBulanIni(usages);
	if (v.bbmLiterPerBulan > 0 && monthLit > v.bbmLiterPerBulan) return "over_month";
	return "ok";
}
var BBM_ALERT_LABELS = {
	ok: "Aman",
	over_month: "Lebih jatah bulan",
	hampir: "Hampir habis",
	habis: "Pagu habis"
};
function buildBbmRow(vehicle, usages) {
	const own = usages.filter((u) => u.vehicleId === vehicle.id);
	const literTerpakai = literDariRiwayat(own);
	const literJatah = jatahLiterTahunan(vehicle);
	return {
		vehicle,
		literTerpakai,
		literJatah,
		literSisa: Math.max(0, literJatah - literTerpakai),
		literBulan: literBulanIni(own),
		biayaBulan: biayaBulanIni(own),
		alert: bbmAlert(vehicle, own),
		jenisBbm: inferBbmJenis(vehicle)
	};
}
/**
* Penyimpanan ganda: localStorage + IndexedDB.
* Jangan tulis data default sebelum rehydrate selesai.
*/
var IDB_NAME = "pk-dishub-banten";
var IDB_STORE = "kv";
function openDb() {
	return new Promise((resolve, reject) => {
		if (typeof indexedDB === "undefined") {
			reject(/* @__PURE__ */ new Error("indexedDB unavailable"));
			return;
		}
		const req = indexedDB.open(IDB_NAME, 1);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("idb open failed"));
	});
}
async function idbGet(key) {
	try {
		const db = await openDb();
		return await new Promise((resolve, reject) => {
			const req = db.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).get(key);
			req.onsuccess = () => {
				const v = req.result;
				resolve(typeof v === "string" ? v : v == null ? null : String(v));
			};
			req.onerror = () => reject(req.error);
		});
	} catch {
		return null;
	}
}
async function idbSet(key, value) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(IDB_STORE, "readwrite");
		tx.objectStore(IDB_STORE).put(value, key);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}
async function idbDel(key) {
	try {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(IDB_STORE, "readwrite");
			tx.objectStore(IDB_STORE).delete(key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	} catch {}
}
function lsGet(key) {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
}
function lsSet(key, value) {
	try {
		window.localStorage.setItem(key, value);
		return true;
	} catch {
		return false;
	}
}
function lsDel(key) {
	try {
		window.localStorage.removeItem(key);
	} catch {}
}
var STORAGE_KEY = "fleet-monitor-dishub-banten-v10";
var LEGACY_KEYS = [
	"fleet-monitor-dishub-banten-2026",
	"fleet-monitor-dishub-banten-v5",
	"fleet-monitor-dishub-banten-v6",
	"fleet-monitor-dishub-banten-v7",
	"fleet-monitor-dishub-banten-v8"
];
var SEED_GROUP_ANGGARAN = groupAnggaranFromVehicles(SEED_VEHICLES);
var SEED_UNIT_ANGGARAN = inferUnitAnggaran(SEED_VEHICLES);
/** Snapshot terakhir yang sudah di-rehydrate — jangan ditimpa seed */
var lastGood = null;
var allowPersistWrite = false;
function uid(prefix) {
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function normalizeUsage(u) {
	return {
		...u,
		spareParts: Array.isArray(u.spareParts) ? u.spareParts : [],
		bengkel: u.bengkel ?? "",
		kategoriPekerjaan: u.kategoriPekerjaan ?? inferServiceKind(u.jenisServis ?? ""),
		literBbm: typeof u.literBbm === "number" ? u.literBbm : void 0,
		workflow: u.workflow ?? "posted",
		attachments: Array.isArray(u.attachments) ? u.attachments : [],
		createdBy: u.createdBy
	};
}
function normalizeVehicle(v) {
	const rek = officialRekening(v.kategori);
	const base = ensureVehicleDueDates({
		...v,
		merk: v.merk ?? "",
		jenis: v.jenis ?? "",
		plat: v.plat ?? "",
		pemegang: v.pemegang ?? "",
		kategori: v.kategori,
		kodeRekening: rek.kodeRekening,
		kodeSubKegiatan: rek.kodeSubKegiatan,
		anggaran: typeof v.anggaran === "number" ? v.anggaran : 0,
		paguBbm: typeof v.paguBbm === "number" ? v.paguBbm : 0,
		paguPkb: typeof v.paguPkb === "number" ? v.paguPkb : 0,
		paguPemeliharaan: typeof v.paguPemeliharaan === "number" ? v.paguPemeliharaan : 0,
		bbmHargaPerLiter: typeof v.bbmHargaPerLiter === "number" ? v.bbmHargaPerLiter : 0,
		bbmLiterPerBulan: typeof v.bbmLiterPerBulan === "number" ? v.bbmLiterPerBulan : 0,
		bbmVolumeBulan: typeof v.bbmVolumeBulan === "number" ? v.bbmVolumeBulan : 0
	});
	return syncPaguUnit(!base.paguBbm && !base.paguPkb && !base.paguPemeliharaan ? applyRupPagu(base) : base);
}
function isUserData(state) {
	if (!state) return false;
	if (!Array.isArray(state.vehicles) || state.vehicles.length === 0) return false;
	return true;
}
/** Hapus hanya unit seed pajak (tax-*), pertahankan unit Excel + yang ditambah user */
function keepVehicle(v) {
	if (!v) return false;
	if (typeof v.id === "string" && v.id.startsWith("tax-")) return false;
	if (DELETE_PLATS.has(normalizePlat(v.plat ?? ""))) return false;
	if (typeof v.id === "string" && v.id.startsWith("veh-")) return true;
	return isExcelVehicle(v);
}
function withMissingSeed(vehicles) {
	const byPlat = new Map(vehicles.map((veh) => [normalizePlat(veh.plat), veh]));
	for (const seed of SEED_VEHICLES) {
		const k = normalizePlat(seed.plat);
		if (DELETE_PLATS.has(k)) continue;
		if (!byPlat.has(k)) byPlat.set(k, seed);
	}
	return [...byPlat.values()];
}
function applyRupToFleet(p) {
	const vehicles = p.vehicles.map(applyRupPagu).map(normalizeVehicle);
	const groupAnggaran = groupAnggaranFromVehicles(vehicles);
	return {
		...p,
		vehicles,
		groupAnggaran,
		unitAnggaran: inferUnitAnggaran(vehicles),
		totalAnggaran: sumGroupAnggaran(groupAnggaran)
	};
}
function sanitizePersisted(p) {
	const rawVehicles = withMissingSeed((p.vehicles ?? []).filter(keepVehicle).map(normalizeVehicle));
	const keep = new Set(rawVehicles.map((veh) => veh.id));
	const usages = (p.usages ?? []).filter((u) => keep.has(u.vehicleId) && !isDummyUsage(u)).map(normalizeUsage);
	const subsidies = (p.subsidies ?? []).map(normalizeSubsidy).filter((s) => Boolean(s)).filter((s) => keep.has(s.fromVehicleId) && keep.has(s.toVehicleId));
	const vehicles = rawVehicles.length > 0 ? rawVehicles.map(normalizeVehicle) : SEED_VEHICLES.map(normalizeVehicle);
	const fallbackGroup = groupAnggaranFromVehicles(vehicles);
	const groupAnggaran = normalizeGroupAnggaran(p.groupAnggaran, fallbackGroup);
	return {
		vehicles,
		usages,
		subsidies,
		groupAnggaran,
		unitAnggaran: normalizeGroupAnggaran(p.unitAnggaran, inferUnitAnggaran(vehicles)),
		bbmHarga: normalizeBbmHarga(p.bbmHarga),
		lastChangedAt: typeof p.lastChangedAt === "string" ? p.lastChangedAt : "",
		totalAnggaran: typeof p.totalAnggaran === "number" && p.totalAnggaran > 0 ? p.totalAnggaran : sumGroupAnggaran(groupAnggaran)
	};
}
function createDualStorage() {
	const memory = /* @__PURE__ */ new Map();
	async function read(name) {
		if (typeof window === "undefined") return memory.get(name) ?? null;
		const fromLs = lsGet(name);
		if (fromLs) return fromLs;
		for (const legacy of LEGACY_KEYS) {
			const old = lsGet(legacy);
			if (old) {
				lsSet(name, old);
				return old;
			}
		}
		const fromIdb = await idbGet(name);
		if (fromIdb) {
			lsSet(name, fromIdb);
			return fromIdb;
		}
		for (const legacy of LEGACY_KEYS) {
			const old = await idbGet(legacy);
			if (old) {
				idbSet(name, old);
				return old;
			}
		}
		return memory.get(name) ?? null;
	}
	return {
		getItem: async (name) => read(name),
		setItem: async (name, value) => {
			memory.set(name, value);
			if (typeof window === "undefined") return;
			lsSet(name, value);
			try {
				await idbSet(name, value);
			} catch {}
		},
		removeItem: async (name) => {
			memory.delete(name);
			if (typeof window === "undefined") return;
			lsDel(name);
			await idbDel(name);
		}
	};
}
var useFleetStore = create()(persist((set) => ({
	vehicles: SEED_VEHICLES.map(normalizeVehicle),
	usages: [],
	totalAnggaran: SEED_TOTAL_ANGGARAN,
	groupAnggaran: SEED_GROUP_ANGGARAN,
	unitAnggaran: SEED_UNIT_ANGGARAN,
	bbmHarga: { ...DEFAULT_BBM_HARGA },
	subsidies: [],
	lastChangedAt: "",
	hydrated: false,
	persistOk: true,
	setHydrated: (v) => set({ hydrated: v }),
	setTotalAnggaran: (n) => set((s) => {
		return {
			totalAnggaran: Math.max(0, n),
			groupAnggaran: s.groupAnggaran
		};
	}),
	setGroupAnggaran: (k, n) => set((s) => {
		const groupAnggaran = {
			...s.groupAnggaran,
			[k]: Math.max(0, n)
		};
		return {
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	setAllGroupAnggaran: (g) => {
		const groupAnggaran = normalizeGroupAnggaran(g, SEED_GROUP_ANGGARAN);
		set({
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		});
	},
	applyUnitAnggaran: (units) => set((s) => {
		const unitAnggaran = normalizeGroupAnggaran(units, s.unitAnggaran);
		const vehicles = s.vehicles.map((v) => normalizeVehicle({
			...v,
			paguPemeliharaan: unitAnggaran[v.kategori] || v.paguPemeliharaan
		}));
		const groupAnggaran = groupAnggaranFromVehicles(vehicles);
		return {
			vehicles,
			unitAnggaran,
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	setBbmHarga: (harga, applyToUnits = true) => set((s) => {
		const bbmHarga = normalizeBbmHarga(harga);
		if (!applyToUnits) return { bbmHarga };
		const vehicles = s.vehicles.map((v) => normalizeVehicle(applyHargaBbm(v, bbmHarga)));
		const groupAnggaran = groupAnggaranFromVehicles(vehicles);
		return {
			bbmHarga,
			vehicles,
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	addVehicle: (data) => {
		const id = uid("veh");
		set((s) => {
			const vehicles = [...s.vehicles, normalizeVehicle({
				...data,
				paguPemeliharaan: data.paguPemeliharaan > 0 ? data.paguPemeliharaan : s.unitAnggaran[data.kategori] || 0,
				id,
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			})];
			const groupAnggaran = groupAnggaranFromVehicles(vehicles);
			return {
				vehicles,
				groupAnggaran,
				totalAnggaran: sumGroupAnggaran(groupAnggaran)
			};
		});
		return id;
	},
	updateVehicle: (id, patch) => set((s) => {
		const vehicles = s.vehicles.map((v) => {
			if (v.id !== id) return v;
			return normalizeVehicle({
				...v,
				...patch
			});
		});
		const groupAnggaran = groupAnggaranFromVehicles(vehicles);
		return {
			vehicles,
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	deleteVehicle: (id) => set((s) => {
		const vehicles = s.vehicles.filter((v) => v.id !== id);
		const groupAnggaran = groupAnggaranFromVehicles(vehicles);
		return {
			vehicles,
			usages: s.usages.filter((u) => u.vehicleId !== id),
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	addUsage: (data) => {
		const id = uid("use");
		set((s) => ({ usages: [normalizeUsage({
			...data,
			spareParts: data.spareParts ?? [],
			bengkel: data.bengkel ?? "",
			kategoriPekerjaan: data.kategoriPekerjaan ?? inferServiceKind(data.jenisServis),
			literBbm: data.literBbm,
			id,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		}), ...s.usages] }));
		return id;
	},
	updateUsage: (id, patch) => set((s) => ({ usages: s.usages.map((u) => u.id === id ? normalizeUsage({
		...u,
		...patch
	}) : u) })),
	deleteUsage: (id) => set((s) => ({ usages: s.usages.filter((u) => u.id !== id) })),
	setPajakPaid: (id, paid) => set((s) => ({ vehicles: s.vehicles.map((v) => {
		if (v.id !== id) return v;
		const patch = paid ? markPajakPaid(v) : markPajakUnpaid(v);
		return normalizeVehicle({
			...v,
			...patch
		});
	}) })),
	setStnkPaid: (id, paid) => set((s) => ({ vehicles: s.vehicles.map((v) => {
		if (v.id !== id) return v;
		const patch = paid ? markStnkPaid(v) : markStnkUnpaid(v);
		return normalizeVehicle({
			...v,
			...patch
		});
	}) })),
	recordPkbPayment: (id, data) => set((s) => {
		const year = Number(data.tanggal.slice(0, 4)) || getAnggaranYear();
		const nota = pkbNotaKey(data.kind, id, year);
		const existing = s.usages.find((u) => u.nomorNota === nota);
		const row = normalizeUsage({
			id: existing?.id ?? uid("use"),
			vehicleId: id,
			tanggal: data.tanggal,
			kategoriPekerjaan: "pajak",
			jenisServis: pkbJenisServis(data.kind),
			nomorNota: nota,
			biaya: data.biaya,
			spareParts: [],
			bengkel: "Samsat / Bapenda",
			keterangan: data.kind === "pkb" ? `Pembayaran PKB TA ${year}` : `Biaya ganti STNK 5 tahunan TA ${year}`,
			createdAt: existing?.createdAt ?? (/* @__PURE__ */ new Date()).toISOString()
		});
		return {
			usages: existing ? s.usages.map((u) => u.id === existing.id ? row : u) : [row, ...s.usages],
			vehicles: s.vehicles.map((v) => {
				if (v.id !== id) return v;
				const patch = data.kind === "pkb" ? markPajakPaid(v) : markStnkPaid(v);
				return normalizeVehicle({
					...v,
					...patch
				});
			})
		};
	}),
	undoPkbPayment: (id, kind) => set((s) => {
		const nota = pkbNotaKey(kind, id, getAnggaranYear());
		return {
			usages: s.usages.filter((u) => u.nomorNota !== nota),
			vehicles: s.vehicles.map((v) => {
				if (v.id !== id) return v;
				const patch = kind === "pkb" ? markPajakUnpaid(v) : markStnkUnpaid(v);
				return normalizeVehicle({
					...v,
					...patch
				});
			})
		};
	}),
	transferSubsidy: (data) => {
		const nominal = Math.round(Number(data.nominal) || 0);
		if (nominal <= 0) return {
			ok: false,
			error: "Nominal harus lebih dari 0"
		};
		if (!data.fromVehicleId || !data.toVehicleId) return {
			ok: false,
			error: "Pilih unit sumber dan tujuan"
		};
		if (data.fromVehicleId === data.toVehicleId) return {
			ok: false,
			error: "Unit sumber dan tujuan harus berbeda"
		};
		const state = useFleetStore.getState();
		const from = state.vehicles.find((v) => v.id === data.fromVehicleId);
		const to = state.vehicles.find((v) => v.id === data.toVehicleId);
		if (!from || !to) return {
			ok: false,
			error: "Kendaraan tidak ditemukan"
		};
		const fromStats = getVehicleStats(from, state.usages);
		const field = paguField(data.komponen);
		if ((data.komponen === "bbm" ? fromStats.sisaBbm : data.komponen === "pkb" ? fromStats.sisaPkb : fromStats.sisaPemeliharaan) < nominal) return {
			ok: false,
			error: "Sisa pagu unit sumber tidak mencukupi"
		};
		if ((from[field] || 0) < nominal) return {
			ok: false,
			error: "Pagu komponen sumber tidak mencukupi"
		};
		const id = uid("sub");
		const row = {
			id,
			fromVehicleId: data.fromVehicleId,
			toVehicleId: data.toVehicleId,
			komponen: data.komponen,
			nominal,
			tanggal: data.tanggal || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			alasan: (data.alasan ?? "").trim(),
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		set((s) => {
			const vehicles = s.vehicles.map((v) => {
				if (v.id === data.fromVehicleId) return syncPaguUnit({
					...v,
					[field]: Math.max(0, (v[field] || 0) - nominal)
				});
				if (v.id === data.toVehicleId) return syncPaguUnit({
					...v,
					[field]: (v[field] || 0) + nominal
				});
				return v;
			});
			const groupAnggaran = groupAnggaranFromVehicles(vehicles);
			return {
				subsidies: [...s.subsidies ?? [], row],
				vehicles,
				groupAnggaran,
				totalAnggaran: sumGroupAnggaran(groupAnggaran)
			};
		});
		return {
			ok: true,
			id
		};
	},
	undoSubsidy: (id) => set((s) => {
		const row = (s.subsidies ?? []).find((x) => x.id === id);
		if (!row) return s;
		const field = paguField(row.komponen);
		const vehicles = s.vehicles.map((v) => {
			if (v.id === row.fromVehicleId) return syncPaguUnit({
				...v,
				[field]: (v[field] || 0) + row.nominal
			});
			if (v.id === row.toVehicleId) return syncPaguUnit({
				...v,
				[field]: Math.max(0, (v[field] || 0) - row.nominal)
			});
			return v;
		});
		const groupAnggaran = groupAnggaranFromVehicles(vehicles);
		return {
			subsidies: (s.subsidies ?? []).filter((x) => x.id !== id),
			vehicles,
			groupAnggaran,
			totalAnggaran: sumGroupAnggaran(groupAnggaran)
		};
	}),
	restoreFromBackup: (data) => {
		const cleaned = sanitizePersisted({
			vehicles: data.vehicles,
			usages: data.usages,
			totalAnggaran: data.totalAnggaran,
			groupAnggaran: data.groupAnggaran,
			unitAnggaran: data.unitAnggaran,
			subsidies: data.subsidies,
			lastChangedAt: data.lastChangedAt
		});
		set({
			...cleaned,
			persistOk: true,
			lastChangedAt: data.lastChangedAt || cleaned.lastChangedAt || ""
		});
	},
	resetData: () => set({
		vehicles: SEED_VEHICLES.map(normalizeVehicle),
		usages: [],
		totalAnggaran: SEED_TOTAL_ANGGARAN,
		groupAnggaran: SEED_GROUP_ANGGARAN,
		unitAnggaran: SEED_UNIT_ANGGARAN,
		bbmHarga: { ...DEFAULT_BBM_HARGA },
		subsidies: [],
		lastChangedAt: (/* @__PURE__ */ new Date()).toISOString()
	})
}), {
	name: STORAGE_KEY,
	version: 16,
	skipHydration: true,
	storage: createJSONStorage(() => createDualStorage()),
	partialize: (s) => {
		const next = {
			vehicles: s.vehicles,
			usages: s.usages,
			totalAnggaran: s.totalAnggaran,
			groupAnggaran: s.groupAnggaran,
			unitAnggaran: s.unitAnggaran,
			bbmHarga: s.bbmHarga,
			subsidies: s.subsidies,
			lastChangedAt: s.lastChangedAt
		};
		if (!allowPersistWrite || !s.hydrated) return lastGood ?? next;
		lastGood = next;
		return next;
	},
	migrate: (persisted, fromVersion) => {
		const p = persisted ?? {};
		if (!isUserData(p)) return {
			vehicles: SEED_VEHICLES.map(normalizeVehicle),
			usages: [],
			totalAnggaran: SEED_TOTAL_ANGGARAN,
			groupAnggaran: SEED_GROUP_ANGGARAN,
			unitAnggaran: SEED_UNIT_ANGGARAN,
			bbmHarga: { ...DEFAULT_BBM_HARGA },
			subsidies: [],
			lastChangedAt: ""
		};
		const cleaned = sanitizePersisted(p);
		if (fromVersion < 10) return {
			...applyRupToFleet(cleaned),
			usages: [],
			subsidies: [],
			lastChangedAt: ""
		};
		if (fromVersion < 16) return {
			...cleaned,
			subsidies: cleaned.subsidies ?? [],
			usages: cleaned.usages.filter((u) => !isDummyUsage(u)),
			lastChangedAt: cleaned.lastChangedAt || ""
		};
		return cleaned;
	},
	merge: (persisted, current) => {
		const p = persisted ?? {};
		if (!isUserData(p)) return {
			...current,
			hydrated: false
		};
		const cleaned = sanitizePersisted(p);
		lastGood = cleaned;
		return {
			...current,
			...cleaned,
			hydrated: false
		};
	},
	onRehydrateStorage: () => (_state, error) => {
		if (error) console.warn("[fleet-store] rehydrate error", error);
		allowPersistWrite = true;
		Promise.resolve().then(() => {
			const current = useFleetStore.getState();
			const usages = (current.usages ?? []).filter((u) => !isDummyUsage(u));
			useFleetStore.setState({
				usages,
				subsidies: current.subsidies ?? [],
				hydrated: true
			});
		});
	}
}));
var skipLastTouch = false;
useFleetStore.subscribe((next, prev) => {
	if (skipLastTouch || !next.hydrated) return;
	if (next.lastChangedAt !== prev.lastChangedAt) return;
	if (next.vehicles === prev.vehicles && next.usages === prev.usages && next.subsidies === prev.subsidies && next.groupAnggaran === prev.groupAnggaran && next.unitAnggaran === prev.unitAnggaran && next.totalAnggaran === prev.totalAnggaran && next.bbmHarga === prev.bbmHarga) return;
	skipLastTouch = true;
	useFleetStore.setState({ lastChangedAt: (/* @__PURE__ */ new Date()).toISOString() });
	skipLastTouch = false;
});
function applyRemoteFleet(data) {
	skipLastTouch = true;
	useFleetStore.getState().restoreFromBackup(data);
	skipLastTouch = false;
}
function useFleetHydrated() {
	return useFleetStore((s) => s.hydrated);
}
function getVehicleStats(vehicle, usages) {
	const veh = ensureVehicleDueDates(vehicle);
	const vehicleUsages = usages.filter((u) => u.vehicleId === veh.id && (!u.workflow || u.workflow === "posted"));
	const terpakai = vehicleUsages.reduce((sum, u) => sum + u.biaya, 0);
	let terpakaiBbm = 0;
	let terpakaiPkb = 0;
	let terpakaiPemeliharaan = 0;
	for (const u of vehicleUsages) {
		const k = usageKomponen(u);
		if (k === "bbm") terpakaiBbm += u.biaya;
		else if (k === "pkb") terpakaiPkb += u.biaya;
		else terpakaiPemeliharaan += u.biaya;
	}
	const paguBbm = veh.paguBbm || 0;
	const paguPkb = veh.paguPkb || 0;
	const paguPem = veh.paguPemeliharaan || 0;
	const pagu = paguTotal(veh);
	const sisa = Math.max(0, pagu - terpakai);
	const kelebihan = Math.max(0, terpakai - pagu);
	const kelebihanBbm = Math.max(0, terpakaiBbm - paguBbm);
	const kelebihanPkb = Math.max(0, terpakaiPkb - paguPkb);
	const kelebihanPemeliharaan = Math.max(0, terpakaiPemeliharaan - paguPem);
	const progress = clampProgress(terpakai, pagu);
	const status = kelebihanBbm > 0 || kelebihanPkb > 0 || kelebihanPemeliharaan > 0 || kelebihan > 0 ? "over" : statusFromProgress(terpakai, pagu);
	const pajakSudahBayar = isPajakSudahBayar(veh);
	const stnkPaid = isStnkSudahBayar(veh);
	const svc = summarizeServiceHistory(vehicleUsages);
	const odo = vehicleUsages.reduce((m, u) => Math.max(m, u.kilometer || 0), 0);
	return {
		...veh,
		anggaran: pagu,
		terpakai,
		sisa,
		progress,
		status,
		usageCount: vehicleUsages.length,
		terpakaiBbm,
		terpakaiPkb,
		terpakaiPemeliharaan,
		sisaBbm: Math.max(0, paguBbm - terpakaiBbm),
		sisaPkb: Math.max(0, paguPkb - terpakaiPkb),
		sisaPemeliharaan: Math.max(0, paguPem - terpakaiPemeliharaan),
		progressBbm: clampProgress(terpakaiBbm, paguBbm),
		progressPkb: clampProgress(terpakaiPkb, paguPkb),
		progressPemeliharaan: clampProgress(terpakaiPemeliharaan, paguPem),
		kelebihan,
		kelebihanBbm,
		kelebihanPkb,
		kelebihanPemeliharaan,
		pajakStatus: pajakSudahBayar ? "aman" : dueStatus(veh.pajakJatuhTempo),
		stnkStatus: stnkPaid && daysUntil(veh.stnkJatuhTempo) > 0 ? "aman" : dueStatus(veh.stnkJatuhTempo),
		pajakDays: daysUntil(veh.pajakJatuhTempo),
		stnkDays: daysUntil(veh.stnkJatuhTempo),
		pajakSudahBayar,
		stnkSudahBayar: stnkPaid,
		lastServiceDate: svc.lastDate,
		lastServiceJenis: svc.lastJenis,
		lastOdometer: odo || null
	};
}
function useVehiclesWithStats() {
	const vehicles = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	return (0, import_react.useMemo)(() => {
		const byVeh = /* @__PURE__ */ new Map();
		for (const u of usages) {
			const list = byVeh.get(u.vehicleId);
			if (list) list.push(u);
			else byVeh.set(u.vehicleId, [u]);
		}
		return vehicles.map((v) => getVehicleStats(v, byVeh.get(v.id) ?? []));
	}, [vehicles, usages]);
}
function computeDashboard(vehicles, usages, totalAnggaranOverride, groupAnggaran) {
	const stats = vehicles.map((v) => getVehicleStats(v, usages));
	const groups = normalizeGroupAnggaran(groupAnggaran, groupAnggaranFromVehicles(vehicles));
	const sumAnggaran = sumGroupAnggaran(groups);
	const totalAnggaran = typeof totalAnggaranOverride === "number" && totalAnggaranOverride > 0 ? totalAnggaranOverride : sumAnggaran;
	const totalTerpakai = stats.reduce((s, v) => s + v.terpakai, 0);
	const totalSisa = Math.max(0, totalAnggaran - totalTerpakai);
	const progress = totalAnggaran > 0 ? Math.round(totalTerpakai / totalAnggaran * 100) : 0;
	const byCategory = [
		"r2_dinas",
		"r4_eselon",
		"r4_operasional",
		"motoris",
		"r6_operasional"
	].map((kategori) => {
		const list = stats.filter((v) => v.kategori === kategori);
		const terpakai = list.reduce((s, v) => s + v.terpakai, 0);
		const anggaran = groups[kategori] || list.reduce((s, v) => s + v.anggaran, 0);
		return {
			kategori,
			count: list.length,
			anggaran,
			terpakai,
			sisa: Math.max(0, anggaran - terpakai),
			progress: anggaran > 0 ? Math.round(terpakai / anggaran * 100) : 0
		};
	});
	const monthMap = /* @__PURE__ */ new Map();
	for (const u of usages) {
		const k = monthKey(u.tanggal);
		monthMap.set(k, (monthMap.get(k) ?? 0) + u.biaya);
	}
	const byMonth = Array.from(monthMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([key, total]) => {
		const [, m] = key.split("-");
		return {
			key,
			label: [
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
				"Des"
			][Number(m) - 1] ?? key,
			total
		};
	});
	return {
		totalKendaraan: stats.length,
		totalAnggaran,
		totalTerpakai,
		totalSisa,
		progress,
		aktif: stats.filter((v) => v.status !== "belum").length,
		belum: stats.filter((v) => v.status === "belum").length,
		habis: stats.filter((v) => v.status === "habis").length,
		sebagian: stats.filter((v) => v.status === "sebagian").length,
		over: stats.filter((v) => v.status === "over").length,
		totalKelebihan: stats.reduce((s, v) => s + v.kelebihan, 0),
		pajakTerlambat: stats.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat").length,
		pajakSegera: stats.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "segera").length,
		stnkTerlambat: stats.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat").length,
		stnkSegera: stats.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "segera").length,
		totalPaguBbm: stats.reduce((s, v) => s + (v.paguBbm || 0), 0),
		totalTerpakaiBbm: stats.reduce((s, v) => s + v.terpakaiBbm, 0),
		totalSisaBbm: Math.max(0, stats.reduce((s, v) => s + (v.paguBbm || 0), 0) - stats.reduce((s, v) => s + v.terpakaiBbm, 0)),
		progressBbm: (() => {
			const p = stats.reduce((s, v) => s + (v.paguBbm || 0), 0);
			const t = stats.reduce((s, v) => s + v.terpakaiBbm, 0);
			return p > 0 ? Math.round(t / p * 100) : 0;
		})(),
		totalPaguPkb: stats.reduce((s, v) => s + (v.paguPkb || 0), 0),
		totalTerpakaiPkb: stats.reduce((s, v) => s + v.terpakaiPkb, 0),
		totalPaguPemeliharaan: stats.reduce((s, v) => s + (v.paguPemeliharaan || 0), 0),
		totalTerpakaiPemeliharaan: stats.reduce((s, v) => s + v.terpakaiPemeliharaan, 0),
		byCategory,
		byMonth
	};
}
function filterVehicles(list, opts) {
	const q = (opts.q ?? "").trim().toLowerCase();
	return list.filter((v) => {
		if (opts.status && opts.status !== "semua" && v.status !== opts.status) return false;
		if (opts.kategori && opts.kategori !== "semua" && v.kategori !== opts.kategori) return false;
		if (!q) return true;
		return `${v.plat} ${v.merk} ${v.jenis} ${v.pemegang} ${v.tahun}`.toLowerCase().includes(q);
	});
}
if (typeof window !== "undefined") useFleetStore.persist.rehydrate();
//#endregion
export { summarizeServiceHistory as A, isBbmUsage as C, pkbNotaKey as D, officialRekening as E, useFleetStore as M, useVehiclesWithStats as N, serviceKindBadgeVariant as O, inferBbmJenis as S, komponenSisa as T, getServiceKind as _, BBM_JENIS_SERVICE as a, groupPaguFromUnit as b, SERVICE_TYPE_BY_KIND as c, collectTaxAlerts as d, computeDashboard as f, filterVehicles as g, dueStatusLabel as h, BBM_JENIS_LIST as i, useFleetHydrated as j, sumGroupAnggaran as k, applyRemoteFleet as l, dueCountdownText as m, BBM_ALERT_LABELS as n, PAGU_KOMPONEN_LABEL as o, computeDefaultDueDates as p, BBM_JENIS_LABELS as r, SERVICE_KIND_LABELS as s, ASSET_GROUPS as t, buildBbmRow as u, getVehicleStats as v, komponenKelebihan as w, hitungPaguBbm as x, groupAnggaranFromVehicles as y };
