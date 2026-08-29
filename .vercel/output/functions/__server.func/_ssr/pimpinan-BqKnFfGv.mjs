import { o as formatRp } from "./format-DavcFLih.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { M as useFleetStore, N as useVehiclesWithStats, d as collectTaxAlerts, f as computeDashboard } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { c as TriangleAlert, l as TrendingUp, nt as Car, r as Wallet, z as Fuel } from "../_libs/lucide-react.mjs";
import { t as vehicleHealth } from "./health-P9nPxv1z.mjs";
import { t as StatCard } from "./stat-card-Dax3Pf-L.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pimpinan-BqKnFfGv.js
var import_jsx_runtime = require_jsx_runtime();
function PimpinanPage() {
	const raw = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	const total = useFleetStore((s) => s.totalAnggaran);
	const group = useFleetStore((s) => s.groupAnggaran);
	const fleet = useVehiclesWithStats();
	const stats = computeDashboard(raw, usages, total, group);
	const tax = collectTaxAlerts(raw);
	const healths = fleet.map((v) => ({
		v,
		h: vehicleHealth(v)
	}));
	const risiko = healths.filter((x) => x.h.tone === "prioritas").length;
	const perhatian = healths.filter((x) => x.h.tone === "perhatian").length;
	const pajakBad = tax.filter((t) => t.kind === "pajak" && t.status === "terlambat").length;
	const stnkBad = tax.filter((t) => t.kind === "stnk" && (t.status === "terlambat" || t.status === "segera")).length;
	const mahal = [...fleet].sort((a, b) => b.terpakai - a.terpakai).slice(0, 6);
	const sering = [...fleet].sort((a, b) => b.usageCount - a.usageCount).slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: ["Executive Dashboard · TA ", getAnggaranYear()]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Dashboard Pimpinan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-fg-muted",
					children: "Ringkasan kondisi armada — tanpa form input."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total kendaraan",
						value: String(stats.totalKendaraan),
						icon: Car
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total pagu",
						value: formatRp(stats.totalAnggaran),
						icon: Wallet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Realisasi",
						value: formatRp(stats.totalTerpakai),
						icon: TrendingUp
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Serapan",
						value: `${stats.progress}%`,
						icon: Fuel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Over budget",
						value: String(stats.over),
						icon: TriangleAlert
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Kondisi armada"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					risiko,
					" prioritas · ",
					perhatian,
					" perlu perhatian"
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, { progress: Math.round(healths.reduce((s, x) => s + x.h.score, 0) / Math.max(1, healths.length)) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-fg-muted",
					children: "Skor rata-rata kesehatan unit"
				})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Alert"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Pajak terlambat: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: pajakBad })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["STNK bermasalah: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stnkBad })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Over budget: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: fleet.filter((v) => v.status === "over").length })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Risiko tinggi (health): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: risiko })] })
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Biaya tertinggi"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "divide-y divide-border",
					children: mahal.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/kendaraan/$id",
						params: { id: v.id },
						className: "flex justify-between py-2 text-sm hover:bg-bg-subtle/50 -mx-1 px-1 rounded",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							v.plat,
							" · ",
							v.merk
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular font-medium",
							children: formatRp(v.terpakai)
						})]
					}, v.id))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Paling sering dikerjakan"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "divide-y divide-border",
					children: sering.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/kendaraan/$id",
						params: { id: v.id },
						className: "flex justify-between py-2 text-sm hover:bg-bg-subtle/50 -mx-1 px-1 rounded",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: v.plat }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-fg-muted",
							children: [v.usageCount, " kali"]
						})]
					}, v.id))
				})] })]
			})
		]
	});
}
//#endregion
export { PimpinanPage as component };
