//#region node_modules/.nitro/vite/services/ssr/assets/health-P9nPxv1z.js
function vehicleHealth(v) {
	let score = 70;
	if (v.pajakStatus === "aman") score += 8;
	if (v.pajakStatus === "terlambat") score -= 18;
	if (v.pajakStatus === "segera") score -= 8;
	if (v.stnkStatus === "aman") score += 6;
	if (v.stnkStatus === "terlambat") score -= 14;
	if (v.stnkStatus === "segera") score -= 6;
	if (v.status === "over") score -= 12;
	if (v.progressPemeliharaan > 85) score -= 8;
	const age = Math.max(0, (/* @__PURE__ */ new Date()).getFullYear() - (v.tahun || 2015));
	score -= Math.min(15, age);
	if (v.usageCount > 8) score -= 6;
	score = Math.max(0, Math.min(100, Math.round(score)));
	const tone = score >= 75 ? "sehat" : score >= 50 ? "perhatian" : "prioritas";
	const odometer = v.lastOdometer ?? null;
	const interval = v.kategori.startsWith("r2") || v.kategori === "motoris" ? 3e3 : 5e3;
	const nextServiceKm = odometer != null ? odometer + interval : null;
	return {
		score,
		tone,
		label: tone === "sehat" ? "Sehat" : tone === "perhatian" ? "Perlu perhatian" : "Prioritas",
		nextServiceKm,
		odometer
	};
}
//#endregion
export { vehicleHealth as t };
