//#region node_modules/.nitro/vite/services/ssr/assets/anggaran-year-C0JSAL8a.js
/**
* Tahun anggaran mengikuti tahun kalender berjalan.
* Otomatis berganti saat tahun berganti (tanpa edit manual).
*/
function getAnggaranYear(now = /* @__PURE__ */ new Date()) {
	return now.getFullYear();
}
function anggaranYearLabel(now) {
	return `Tahun Anggaran ${getAnggaranYear(now)}`;
}
//#endregion
export { getAnggaranYear as n, anggaranYearLabel as t };
