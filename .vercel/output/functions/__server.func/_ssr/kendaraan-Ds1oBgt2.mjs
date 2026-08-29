import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp, s as formatRpShort } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, t as Card } from "./card-DSiLD0ZS.mjs";
import { N as useVehiclesWithStats, g as filterVehicles, t as ASSET_GROUPS } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { t as StatusBadge } from "./status-badge-Cfe99Q6v.mjs";
import { _ as Search } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/kendaraan-Ds1oBgt2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUS_FILTERS = [
	{
		value: "semua",
		label: "Semua"
	},
	{
		value: "belum",
		label: "Belum Dipakai"
	},
	{
		value: "sebagian",
		label: "Sebagian"
	},
	{
		value: "habis",
		label: "Habis"
	},
	{
		value: "over",
		label: "Over Budget"
	}
];
function VehicleTable({ rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full min-w-[880px] text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-5 py-3 font-medium",
						children: "No"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium",
						children: "Plat Nomor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium",
						children: "Merk / Jenis"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium",
						children: "Tahun"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium",
						children: "Riwayat"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium text-right",
						children: "Anggaran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium text-right",
						children: "Terpakai"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium text-right",
						children: "Sisa"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-medium",
						children: "Status"
					})
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				colSpan: 9,
				className: "px-5 py-8 text-center text-fg-muted",
				children: "Tidak ada kendaraan di kelompok ini."
			}) }), rows.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-b border-border/70 transition-colors hover:bg-bg-subtle/50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-5 py-3 tabular text-fg-muted",
						children: i + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/kendaraan/$id",
							params: { id: v.id },
							className: "font-semibold text-accent hover:underline",
							children: v.plat
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "px-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-medium",
							children: v.merk
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-fg-muted",
							children: v.jenis
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3 tabular text-fg-muted",
						children: v.tahun
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3",
						children: v.usageCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium tabular",
							children: [v.usageCount, "x"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-fg-muted max-w-[10rem] truncate",
							children: [v.lastServiceJenis, v.lastServiceDate ? ` · ${formatDateShort(v.lastServiceDate)}` : ""]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-fg-subtle",
							children: "Belum ada"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "px-3 py-3 text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "tabular",
							children: formatRp(v.anggaran)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] leading-snug text-fg-muted",
							children: [
								"BBM ",
								formatRpShort(v.paguBbm),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"PKB ",
								formatRpShort(v.paguPkb),
								" · Pelihara ",
								formatRpShort(v.paguPemeliharaan)
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3 text-right tabular font-medium",
						children: formatRp(v.terpakai)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3 text-right tabular text-fg-muted",
						children: formatRp(v.sisa)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 min-w-28",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: v.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: v.progress,
								size: "sm"
							})]
						})
					})
				]
			}, v.id))] })]
		})
	});
}
function KendaraanListPage() {
	const vehicles = useVehiclesWithStats();
	const [q, setQ] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("semua");
	const [kategori, setKategori] = (0, import_react.useState)("r2_dinas");
	const filtered = (0, import_react.useMemo)(() => filterVehicles(vehicles, {
		q,
		status,
		kategori
	}), [
		vehicles,
		q,
		status,
		kategori
	]);
	const groupCounts = (0, import_react.useMemo)(() => {
		const base = filterVehicles(vehicles, {
			q,
			status,
			kategori: "semua"
		});
		return Object.fromEntries(ASSET_GROUPS.map((g) => [g.id, base.filter((v) => v.kategori === g.id).length]));
	}, [
		vehicles,
		q,
		status
	]);
	const activeGroup = ASSET_GROUPS.find((g) => g.id === kategori);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Armada"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Daftar Kendaraan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-fg-muted",
					children: [
						"Hanya unit dari dokumen RUP 2026 · pagu unit = BBM + PKB + pemeliharaan ·",
						" ",
						vehicles.length,
						" unit"
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "sr-only",
						children: "Filter"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative max-w-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "pl-9",
							placeholder: "Cari plat, merk, jenis, pemegang...",
							value: q,
							onChange: (e) => setQ(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: STATUS_FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setStatus(f.value),
							className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", status === f.value ? "bg-primary text-primary-fg" : "bg-bg-subtle text-fg-muted hover:bg-border"),
							children: f.label
						}, f.value))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: ASSET_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setKategori(g.id),
							className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", kategori === g.id ? "bg-accent text-white" : "bg-bg-subtle text-fg-muted hover:bg-border"),
							children: [g.short, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 tabular opacity-80",
								children: groupCounts[g.id] ?? 0
							})]
						}, g.id))
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden",
				children: [activeGroup && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "border-b border-border bg-bg-subtle/40 py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: activeGroup.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-0.5 text-[11px] text-fg-muted",
								children: [
									"Kode rekening ",
									activeGroup.kodeRekening,
									" · Sub kegiatan ",
									activeGroup.subKegiatan
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 max-w-2xl text-[11px] leading-snug text-fg-subtle",
								children: activeGroup.subKegiatanNama
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-medium tabular text-fg-muted",
							children: [filtered.length, " unit"]
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "overflow-x-auto px-0 pb-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VehicleTable, { rows: filtered })
				})]
			})
		]
	});
}
//#endregion
export { KendaraanListPage as component };
