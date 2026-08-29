import { c as monthKey } from "./format-DavcFLih.mjs";
import { _ as getServiceKind } from "./store-CuUFAphE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/damage-trends-PSYNwZCM.js
var DAMAGE_AREA_LABELS = {
	mesin: "Mesin",
	rem: "Rem",
	ac: "AC",
	ban: "Ban & Roda",
	kelistrikan: "Kelistrikan",
	suspensi: "Suspensi",
	hidrolik: "Hidrolik",
	transmisi: "Transmisi",
	body: "Body / Cat",
	rutin: "Servis Rutin",
	lainnya: "Lainnya"
};
var DAMAGE_AREA_COLORS = {
	mesin: "#b42318",
	rem: "#a16207",
	ac: "#175cd3",
	ban: "#0d7377",
	kelistrikan: "#7c3aed",
	suspensi: "#c2410c",
	hidrolik: "#0369a1",
	transmisi: "#be185d",
	body: "#64748b",
	rutin: "#0f7a4e",
	lainnya: "#8b939e"
};
/** Klasifikasi area kerusakan dari jenis pekerjaan + spare part */
function classifyDamageArea(u) {
	const blob = `${u.jenisServis} ${(u.spareParts ?? []).join(" ")} ${u.keterangan ?? ""}`.toLowerCase();
	const kind = getServiceKind(u);
	if (/hidrolik|boom|silinder|crane/.test(blob)) return "hidrolik";
	if (/rem|kampas|minyak rem/.test(blob)) return "rem";
	if (/\bac\b|freon|kompresor|kabin/.test(blob)) return "ac";
	if (/ban|velg|bearing roda|balancing/.test(blob)) return "ban";
	if (/aki|lampu|kelistrikan|busi|kabel/.test(blob)) return "kelistrikan";
	if (/shock|suspensi|per/.test(blob)) return "suspensi";
	if (/transmisi|kopling|gardan|gir|rantai/.test(blob)) return "transmisi";
	if (/body|cat|dent|panel/.test(blob)) return "body";
	if (/mesin|overhaul|seal|radiator|oli mesin|filter oli|filter solar|filter udara|timing|belt/.test(blob)) {
		if (kind === "servis" && /ganti oli|servis berkala|servis ringan|tune|inspeksi|cuci/.test(blob) && !/perbaikan|overhaul/.test(blob)) return "rutin";
		if (kind === "perbaikan" || /perbaikan|overhaul/.test(blob)) return "mesin";
		if (kind === "servis") return "rutin";
		return "mesin";
	}
	if (kind === "servis") return "rutin";
	if (kind === "perbaikan") return "lainnya";
	if (kind === "ganti_part") return "lainnya";
	return "lainnya";
}
/** Hanya hitung sebagai "kerusakan" (bukan servis rutin murni) */
function isDamageEvent(u) {
	const area = classifyDamageArea(u);
	const kind = getServiceKind(u);
	if (area === "rutin" && kind === "servis") return false;
	if (kind === "pajak") return false;
	if (kind === "bbm") return false;
	return kind === "perbaikan" || kind === "ganti_part" || area !== "rutin";
}
var RISK_LABELS = {
	rendah: "Rendah",
	sedang: "Sedang",
	tinggi: "Tinggi",
	kritis: "Kritis"
};
function riskFromScore(score) {
	if (score >= 75) return "kritis";
	if (score >= 50) return "tinggi";
	if (score >= 25) return "sedang";
	return "rendah";
}
function monthLabel(key) {
	const labels = [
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
	const [, m] = key.split("-");
	return labels[Number(m) - 1] ?? key;
}
function analyzeUnitDamage(vehicle, usages) {
	const records = usages.filter((u) => u.vehicleId === vehicle.id).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
	const damages = records.filter(isDamageEvent);
	const areaMap = /* @__PURE__ */ new Map();
	let repairCount = 0;
	let partCount = 0;
	let serviceCount = 0;
	let totalBiayaAll = 0;
	let totalBiayaDamage = 0;
	for (const u of records) {
		totalBiayaAll += u.biaya;
		const kind = getServiceKind(u);
		if (kind === "servis") serviceCount += 1;
		if (kind === "perbaikan") repairCount += 1;
		if (kind === "ganti_part") partCount += 1;
	}
	for (const u of damages) {
		totalBiayaDamage += u.biaya;
		const area = classifyDamageArea(u);
		const cur = areaMap.get(area) ?? {
			count: 0,
			biaya: 0,
			dates: []
		};
		cur.count += 1;
		cur.biaya += u.biaya;
		cur.dates.push(u.tanggal);
		areaMap.set(area, cur);
	}
	const byArea = Array.from(areaMap.entries()).map(([area, v]) => ({
		area,
		label: DAMAGE_AREA_LABELS[area],
		count: v.count,
		biaya: v.biaya
	})).sort((a, b) => b.count - a.count || b.biaya - a.biaya);
	const top = byArea[0] ?? null;
	const recurring = Array.from(areaMap.entries()).filter(([, v]) => v.count >= 2).map(([area, v]) => ({
		area,
		label: DAMAGE_AREA_LABELS[area],
		count: v.count,
		dates: v.dates,
		totalBiaya: v.biaya
	})).sort((a, b) => b.count - a.count);
	let avgDaysBetweenDamage = null;
	if (damages.length >= 2) {
		const dates = damages.map((d) => (/* @__PURE__ */ new Date(`${d.tanggal}T00:00:00`)).getTime()).sort((a, b) => a - b);
		let sum = 0;
		for (let i = 1; i < dates.length; i++) sum += (dates[i] - dates[i - 1]) / 864e5;
		avgDaysBetweenDamage = Math.round(sum / (dates.length - 1));
	}
	const last = damages[damages.length - 1] ?? null;
	const monthMap = /* @__PURE__ */ new Map();
	for (const u of damages) {
		const k = monthKey(u.tanggal);
		const cur = monthMap.get(k) ?? {
			count: 0,
			biaya: 0
		};
		cur.count += 1;
		cur.biaya += u.biaya;
		monthMap.set(k, cur);
	}
	const monthly = Array.from(monthMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([key, v]) => ({
		key,
		label: monthLabel(key),
		count: v.count,
		biaya: v.biaya
	}));
	let score = 0;
	score += Math.min(35, damages.length * 8);
	score += Math.min(20, repairCount * 7);
	score += Math.min(15, recurring.length * 10);
	score += Math.min(15, totalBiayaDamage / 2e6);
	if (avgDaysBetweenDamage != null && avgDaysBetweenDamage < 45) score += 10;
	else if (avgDaysBetweenDamage != null && avgDaysBetweenDamage < 90) score += 5;
	if (last) {
		const days = Math.round((Date.now() - (/* @__PURE__ */ new Date(`${last.tanggal}T00:00:00`)).getTime()) / 864e5);
		if (days >= 0 && days <= 45) score += 5;
	}
	score = Math.min(100, Math.round(score));
	return {
		vehicleId: vehicle.id,
		plat: vehicle.plat,
		merk: vehicle.merk,
		jenis: vehicle.jenis,
		tahun: vehicle.tahun,
		kategori: vehicle.kategori,
		totalEvents: records.length,
		damageCount: damages.length,
		repairCount,
		partCount,
		serviceCount,
		totalBiayaDamage,
		totalBiayaAll,
		topArea: top?.area ?? null,
		topAreaCount: top?.count ?? 0,
		byArea,
		recurring,
		avgDaysBetweenDamage,
		lastDamageDate: last?.tanggal ?? null,
		lastDamageJenis: last?.jenisServis ?? null,
		riskScore: score,
		riskLevel: riskFromScore(score),
		monthly
	};
}
function analyzeFleetDamage(vehicles, usages) {
	vehicles.map((v) => analyzeUnitDamage(v, usages)).filter((u) => u.totalEvents > 0 || u.damageCount > 0).sort((a, b) => b.riskScore - a.riskScore || b.damageCount - a.damageCount);
	const allWithAny = vehicles.map((v) => analyzeUnitDamage(v, usages));
	const areaMap = /* @__PURE__ */ new Map();
	const monthMap = /* @__PURE__ */ new Map();
	let totalDamageEvents = 0;
	let totalRepairCost = 0;
	for (const u of usages) {
		if (!isDamageEvent(u)) continue;
		totalDamageEvents += 1;
		totalRepairCost += u.biaya;
		const area = classifyDamageArea(u);
		const a = areaMap.get(area) ?? {
			count: 0,
			biaya: 0
		};
		a.count += 1;
		a.biaya += u.biaya;
		areaMap.set(area, a);
		const mk = monthKey(u.tanggal);
		const m = monthMap.get(mk) ?? {
			count: 0,
			biaya: 0
		};
		m.count += 1;
		m.biaya += u.biaya;
		monthMap.set(mk, m);
	}
	const byArea = Array.from(areaMap.entries()).map(([area, v]) => ({
		area,
		label: DAMAGE_AREA_LABELS[area],
		count: v.count,
		biaya: v.biaya
	})).sort((a, b) => b.count - a.count);
	const monthly = Array.from(monthMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([key, v]) => ({
		key,
		label: monthLabel(key),
		count: v.count,
		biaya: v.biaya
	}));
	const withDamage = allWithAny.filter((u) => u.damageCount > 0);
	return {
		unitsWithDamage: withDamage.length,
		totalDamageEvents,
		totalRepairCost,
		highRiskUnits: allWithAny.filter((u) => u.riskLevel === "tinggi" || u.riskLevel === "kritis").length,
		recurringUnits: allWithAny.filter((u) => u.recurring.length > 0).length,
		byArea,
		monthly,
		units: allWithAny.sort((a, b) => b.riskScore - a.riskScore),
		topCostUnits: [...withDamage].sort((a, b) => b.totalBiayaDamage - a.totalBiayaDamage).slice(0, 8),
		topFrequentUnits: [...withDamage].sort((a, b) => b.damageCount - a.damageCount).slice(0, 8)
	};
}
//#endregion
export { analyzeUnitDamage as i, RISK_LABELS as n, analyzeFleetDamage as r, DAMAGE_AREA_COLORS as t };
