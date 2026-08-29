import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { M as useFleetStore } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { r as analyzeFleetDamage, t as DAMAGE_AREA_COLORS } from "./damage-trends-PSYNwZCM.mjs";
import { _ as Search, c as TriangleAlert, l as TrendingUp, n as Wrench, ot as Activity } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { i as DamageMonthLineChart, n as DamageAreaPieChart, r as DamageCostBarChart, s as UnitMonthlyBarChart } from "./lazy-Qb6NHwFd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analisis-DFLGI8pO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RISK_BADGE = {
	rendah: "success",
	sedang: "info",
	tinggi: "warning",
	kritis: "danger"
};
var RISK_FILTERS = [
	{
		value: "semua",
		label: "Semua risiko"
	},
	{
		value: "kritis",
		label: "Kritis"
	},
	{
		value: "tinggi",
		label: "Tinggi"
	},
	{
		value: "sedang",
		label: "Sedang"
	},
	{
		value: "rendah",
		label: "Rendah"
	}
];
function AnalisisPage() {
	const vehicles = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	const [q, setQ] = (0, import_react.useState)("");
	const [risk, setRisk] = (0, import_react.useState)("semua");
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const fleet = (0, import_react.useMemo)(() => analyzeFleetDamage(vehicles, usages), [vehicles, usages]);
	const rows = (0, import_react.useMemo)(() => {
		const query = q.trim().toLowerCase();
		return fleet.units.filter((u) => u.damageCount > 0 || u.totalEvents > 0).filter((u) => risk === "semua" ? true : u.riskLevel === risk).filter((u) => {
			if (!query) return true;
			return `${u.plat} ${u.merk} ${u.jenis}`.toLowerCase().includes(query);
		});
	}, [
		fleet.units,
		q,
		risk
	]);
	const selected = selectedId && fleet.units.find((u) => u.vehicleId === selectedId) || rows[0] || null;
	const pieData = fleet.byArea.map((a) => ({
		name: a.label,
		value: a.count,
		biaya: a.biaya,
		color: DAMAGE_AREA_COLORS[a.area]
	}));
	const costBar = fleet.topCostUnits.map((u) => ({
		name: u.plat,
		biaya: u.totalBiayaDamage,
		count: u.damageCount
	}));
	const monthLine = fleet.monthly.map((m) => ({
		name: m.label,
		count: m.count,
		biaya: m.biaya
	}));
	const topRisk = fleet.units.filter((u) => u.riskLevel === "kritis" || u.riskLevel === "tinggi").slice(0, 5);
	const topArea = fleet.byArea[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Analitik"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Analisis Tren Kerusakan per Unit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-fg-muted max-w-2xl",
					children: "Menghitung frekuensi perbaikan, ganti part, area kerusakan berulang, dan skor risiko setiap kendaraan berdasarkan riwayat servis & perbaikan."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: Wrench,
						label: "Event kerusakan",
						value: String(fleet.totalDamageEvents),
						hint: `${fleet.unitsWithDamage} unit terdampak`,
						tone: "warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: TrendingUp,
						label: "Biaya kerusakan",
						value: formatRp(fleet.totalRepairCost),
						hint: "perbaikan + ganti part",
						tone: "danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: TriangleAlert,
						label: "Risiko tinggi / kritis",
						value: String(fleet.highRiskUnits),
						hint: "perlu perhatian prioritas",
						tone: "danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: Activity,
						label: "Unit berulang",
						value: String(fleet.recurringUnits),
						hint: "area rusak ≥2 kali",
						tone: "accent"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "lg:col-span-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Area Kerusakan Armada"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Distribusi jenis kerusakan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: pieData.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DamageAreaPieChart, { data: pieData }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2 justify-center",
							children: pieData.slice(0, 6).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 text-[11px] text-fg-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "size-2 rounded-full",
										style: { background: d.color }
									}),
									d.name,
									" (",
									d.value,
									")"
								]
							}, d.name))
						})] }) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "lg:col-span-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Biaya Kerusakan Tertinggi"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Top unit by biaya perbaikan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: costBar.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DamageCostBarChart, { data: costBar }) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "lg:col-span-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Tren Bulanan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Jumlah event kerusakan per bulan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: monthLine.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DamageMonthLineChart, { data: monthLine }) })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Peringkat Risiko per Unit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
							"Klik baris untuk detail tren unit · ",
							rows.length,
							" unit"
						] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2 sm:flex-row sm:items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1 max-w-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "pl-9",
									placeholder: "Cari plat / merk...",
									value: q,
									onChange: (e) => setQ(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: RISK_FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setRisk(f.value),
									className: cn("rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors", risk === f.value ? "bg-primary text-primary-fg" : "bg-bg-subtle text-fg-muted hover:bg-border"),
									children: f.label
								}, f.value))
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "overflow-x-auto table-scroll p-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[640px] text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "border-y border-border bg-bg-subtle/50 text-[11px] uppercase tracking-wide text-fg-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2 font-medium",
										children: "Plat"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "Event"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "Area utama"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium text-right",
										children: "Biaya"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "Risiko"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y divide-border",
								children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 5,
									className: "px-3 py-10 text-center text-sm text-fg-muted",
									children: "Tidak ada unit yang cocok."
								}) }), rows.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: cn("cursor-pointer transition-colors hover:bg-bg-subtle/60", selected?.vehicleId === u.vehicleId && "bg-accent-soft/50"),
									onClick: () => setSelectedId(u.vehicleId),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-3 py-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold text-fg",
													children: u.plat
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-fg-muted truncate max-w-[10rem]",
													children: [
														u.merk,
														" ",
														u.jenis
													]
												}),
												u.recurring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 flex flex-wrap gap-1",
													children: u.recurring.slice(0, 2).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning",
														children: [
															r.label,
															"×",
															r.count
														]
													}, r.area))
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-2 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular font-medium",
												children: u.damageCount
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-fg-muted",
												children: [" / ", u.totalEvents]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: u.topArea ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "size-2 rounded-full",
														style: { background: DAMAGE_AREA_COLORS[u.topArea] }
													}),
													u.byArea[0]?.label,
													" (",
													u.topAreaCount,
													"x)"
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-fg-subtle",
												children: "—"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3 text-right tabular font-medium",
											children: formatRp(u.totalBiayaDamage)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-col gap-1 items-start",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: RISK_BADGE[u.riskLevel],
													children: [
														u.riskLevel,
														" · ",
														u.riskScore
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-1.5 w-16 rounded-full bg-bg-subtle overflow-hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: cn("h-full rounded-full", u.riskLevel === "kritis" && "bg-danger", u.riskLevel === "tinggi" && "bg-warning", u.riskLevel === "sedang" && "bg-info", u.riskLevel === "rendah" && "bg-success"),
														style: { width: `${u.riskScore}%` }
													})
												})]
											})
										})
									]
								}, u.vehicleId))]
							})]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Tren unit",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/kendaraan/$id",
								params: { id: selected.vehicleId },
								className: "text-accent hover:underline",
								children: selected.plat
							})
						] }) : "Detail unit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: selected ? `${selected.merk} ${selected.jenis} · skor ${selected.riskScore}` : "Pilih unit dari tabel" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [!selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-fg-muted py-8 text-center",
							children: "Belum ada unit dipilih."
						}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatBox, {
										label: "Kerusakan",
										value: String(selected.damageCount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatBox, {
										label: "Biaya rusak",
										value: formatRp(selected.totalBiayaDamage)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatBox, {
										label: "Servis rutin",
										value: String(selected.serviceCount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatBox, {
										label: "Rata interval",
										value: selected.avgDaysBetweenDamage != null ? `${selected.avgDaysBetweenDamage} hari` : "—"
									})
								]
							}),
							selected.lastDamageDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-fg-muted",
								children: [
									"Terakhir: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-fg",
										children: selected.lastDamageJenis
									}),
									" ·",
									" ",
									formatDateShort(selected.lastDamageDate)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium uppercase tracking-wide text-fg-muted mb-2",
								children: "Komposisi area"
							}), selected.byArea.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-fg-subtle",
								children: "Belum ada kerusakan tercatat."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: selected.byArea.map((a) => {
									const pct = selected.damageCount > 0 ? Math.round(a.count / selected.damageCount * 100) : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs mb-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "size-2 rounded-full",
												style: { background: DAMAGE_AREA_COLORS[a.area] }
											}), a.label]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-fg-muted tabular",
											children: [
												a.count,
												"x · ",
												formatRp(a.biaya),
												" · ",
												pct,
												"%"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 rounded-full bg-bg-subtle overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full",
											style: {
												width: `${pct}%`,
												background: DAMAGE_AREA_COLORS[a.area]
											}
										})
									})] }, a.area);
								})
							})] }),
							selected.recurring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft/40 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-warning flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3.5" }), "Kerusakan berulang"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1.5",
									children: selected.recurring.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "text-xs text-fg",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.label }),
											" ",
											r.count,
											"x · ",
											formatRp(r.totalBiaya),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-fg-muted",
												children: r.dates.map(formatDateShort).join(" → ")
											})
										]
									}, r.area))
								})]
							}),
							selected.monthly.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium uppercase tracking-wide text-fg-muted mb-2",
								children: "Event per bulan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnitMonthlyBarChart, { data: selected.monthly })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/kendaraan/$id",
								params: { id: selected.vehicleId },
								className: "inline-flex text-sm font-medium text-accent hover:underline",
								children: "Buka detail & riwayat lengkap →"
							})
						] })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Temuan utama"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Ringkasan otomatis untuk prioritas pemeliharaan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-2 text-sm text-fg",
				children: [
					topArea ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Area kerusakan terbanyak:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							topArea.label,
							" (",
							topArea.count,
							"x · ",
							formatRp(topArea.biaya),
							")"
						] })
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-fg-muted",
						children: "Belum ada data kerusakan untuk dianalisis."
					}),
					topRisk.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Prioritas unit:",
						" ",
						topRisk.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							i > 0 && ", ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/kendaraan/$id",
								params: { id: u.vehicleId },
								className: "font-medium text-accent hover:underline",
								children: u.plat
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-fg-muted text-xs",
								children: [
									" (",
									u.riskLevel,
									")"
								]
							})
						] }, u.vehicleId))
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-fg-muted",
						children: [
							fleet.recurringUnits,
							" unit memiliki area kerusakan berulang · total biaya kerusakan",
							" ",
							formatRp(fleet.totalRepairCost)
						]
					})
				]
			})] })
		]
	});
}
function EmptyChart() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-48 items-center justify-center text-sm text-fg-muted",
		children: "Belum ada data untuk ditampilkan"
	});
}
function Kpi({ icon: Icon, label, value, hint, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[var(--radius-md)] border border-border bg-bg-elevated px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `inline-flex size-8 items-center justify-center rounded-full ${tone === "warning" ? "bg-warning-soft text-warning" : tone === "danger" ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-fg-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tabular text-lg font-semibold leading-tight",
				children: value
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[11px] text-fg-subtle",
				children: hint
			})
		]
	});
}
function StatBox({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[var(--radius-sm)] border border-border bg-bg px-2.5 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] uppercase tracking-wide text-fg-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "tabular text-sm font-semibold mt-0.5",
			children: value
		})]
	});
}
//#endregion
export { AnalisisPage as component };
