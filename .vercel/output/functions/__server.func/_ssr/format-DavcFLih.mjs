//#region node_modules/.nitro/vite/services/ssr/assets/format-DavcFLih.js
function formatRp(n) {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		minimumFractionDigits: 0,
		maximumFractionDigits: 0
	}).format(n);
}
function formatRpShort(n) {
	const abs = Math.abs(n);
	if (abs >= 1e9) return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n / 1e9)} M`;
	if (abs >= 1e6) return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n / 1e6)} jt`;
	if (abs >= 1e3) return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n / 1e3)} rb`;
	return formatRp(n);
}
function formatNumber(n) {
	return new Intl.NumberFormat("id-ID").format(n);
}
function parseDate(iso) {
	if (!iso || typeof iso !== "string") return null;
	const raw = iso.trim();
	if (!raw) return null;
	const d = new Date(raw.includes("T") ? raw : `${raw}T00:00:00`);
	return Number.isNaN(d.getTime()) ? null : d;
}
function formatDate(iso) {
	const d = parseDate(iso);
	if (!d) return "—";
	return new Intl.DateTimeFormat("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(d);
}
function formatDateShort(iso) {
	const d = parseDate(iso);
	if (!d) return "—";
	return new Intl.DateTimeFormat("id-ID", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	}).format(d);
}
function statusFromProgress(terpakai, anggaran) {
	if (terpakai <= 0) return "belum";
	if (anggaran <= 0) return "over";
	if (terpakai > anggaran) return "over";
	if (terpakai >= anggaran) return "habis";
	return "sebagian";
}
function clampProgress(terpakai, anggaran) {
	if (anggaran <= 0) return 0;
	return Math.min(100, Math.round(terpakai / anggaran * 100));
}
function monthKey(iso) {
	const d = parseDate(iso);
	if (!d) return "";
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
var MONTH_NAMES_ID = [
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
];
//#endregion
export { formatNumber as a, monthKey as c, formatDateShort as i, statusFromProgress as l, clampProgress as n, formatRp as o, formatDate as r, formatRpShort as s, MONTH_NAMES_ID as t };
