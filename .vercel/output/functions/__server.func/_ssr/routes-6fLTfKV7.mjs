import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { i as CATEGORY_LABELS, r as APP_ORG, t as APP_NAME } from "./types-ow_GVsyo.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { M as useFleetStore, N as useVehiclesWithStats, b as groupPaguFromUnit, d as collectTaxAlerts, f as computeDashboard, k as sumGroupAnggaran, m as dueCountdownText, t as ASSET_GROUPS } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { t as DueBadge } from "./due-badge-CHMwsJVk.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { C as Pencil, J as ClipboardCheck, U as FileBadge, Z as CircleDollarSign, b as Receipt, c as TriangleAlert, l as TrendingUp, nt as Car, r as Wallet, z as Fuel } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
import { o as StatusPieChart, t as CategoryBarChart } from "./lazy-Qb6NHwFd.mjs";
import { t as StatCard } from "./stat-card-Dax3Pf-L.mjs";
import { t as BrandLogos } from "./brand-logos-CZz6aM8g.mjs";
import { d as useCloudSyncInfo, r as DriveStatusBanner } from "./drive-sync-BYEQ9PoU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-6fLTfKV7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TAX_FOCUS = {
	"pajak-terlambat": {
		title: "Pajak terlambat",
		desc: "Unit yang masa pajak tahunannya sudah lewat",
		tab: "pajak",
		urgency: "terlambat",
		match: (v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat",
		due: (v) => v.pajakJatuhTempo,
		status: (v) => v.pajakStatus
	},
	"pajak-segera": {
		title: "Pajak segera",
		desc: "Unit dengan pajak jatuh tempo dalam 30 hari",
		tab: "pajak",
		urgency: "segera",
		match: (v) => !v.pajakSudahBayar && v.pajakStatus === "segera",
		due: (v) => v.pajakJatuhTempo,
		status: (v) => v.pajakStatus
	},
	"stnk-terlambat": {
		title: "STNK terlambat",
		desc: "Unit yang ganti STNK 5 tahunan sudah lewat",
		tab: "stnk",
		urgency: "terlambat",
		match: (v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat",
		due: (v) => v.stnkJatuhTempo,
		status: (v) => v.stnkStatus
	},
	"stnk-segera": {
		title: "STNK segera",
		desc: "Unit dengan ganti STNK dalam 30 hari",
		tab: "stnk",
		urgency: "segera",
		match: (v) => !v.stnkSudahBayar && v.stnkStatus === "segera",
		due: (v) => v.stnkJatuhTempo,
		status: (v) => v.stnkStatus
	}
};
function DashboardPage() {
	const rawVehicles = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	const totalAnggaran = useFleetStore((s) => s.totalAnggaran);
	const groupAnggaran = useFleetStore((s) => s.groupAnggaran);
	const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
	const applyUnitAnggaran = useFleetStore((s) => s.applyUnitAnggaran);
	const { canManageMaster } = useAccess();
	const fleet = useVehiclesWithStats();
	const stats = computeDashboard(rawVehicles, usages, totalAnggaran, groupAnggaran);
	const [editOpen, setEditOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)(unitAnggaran);
	const [taxFocus, setTaxFocus] = (0, import_react.useState)(null);
	const sync = useCloudSyncInfo();
	const recent = [...usages].sort((a, b) => (b.createdAt || b.tanggal).localeCompare(a.createdAt || a.tanggal)).slice(0, 8);
	const vehicleMap = new Map(rawVehicles.map((v) => [v.id, v]));
	const taxAlerts = collectTaxAlerts(rawVehicles).slice(0, 8);
	const pieData = [
		{
			name: "Belum",
			value: stats.belum,
			color: "#8b939e"
		},
		{
			name: "Sebagian",
			value: stats.sebagian,
			color: "#a16207"
		},
		{
			name: "Habis",
			value: stats.habis,
			color: "#b42318"
		},
		{
			name: "Over",
			value: stats.over,
			color: "#7f1d1d"
		}
	].filter((d) => d.value > 0);
	const catData = stats.byCategory.filter((c) => c.count > 0).map((c) => ({
		name: CATEGORY_LABELS[c.kategori].replace("Kendaraan ", ""),
		terpakai: c.terpakai,
		anggaran: c.anggaran,
		count: c.count
	}));
	const groupStats = ASSET_GROUPS.map((g) => {
		const cat = stats.byCategory.find((c) => c.kategori === g.id);
		return {
			...g,
			count: cat?.count ?? 0,
			terpakai: cat?.terpakai ?? 0,
			anggaran: cat?.anggaran ?? groupAnggaran[g.id] ?? 0,
			sisa: cat?.sisa ?? 0,
			progress: cat?.progress ?? 0
		};
	});
	function openEditAnggaran() {
		setDraft({ ...unitAnggaran });
		setEditOpen(true);
	}
	function saveAnggaran() {
		for (const g of ASSET_GROUPS) if (!draft[g.id] || draft[g.id] <= 0) {
			toast.error(`Jatah per unit ${g.short} belum diisi`);
			return;
		}
		applyUnitAnggaran(draft);
		setEditOpen(false);
		const counts = {};
		for (const v of rawVehicles) counts[v.kategori] = (counts[v.kategori] ?? 0) + 1;
		toast.success("Jatah per unit diterapkan ke seluruh kelompok", { description: `Total pagu ${formatRp(sumGroupAnggaran(groupPaguFromUnit(draft, counts)))}` });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden sm:flex items-center rounded-[var(--radius-md)] border border-border bg-bg-elevated px-3 py-2 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "md" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-wider text-accent",
							children: APP_ORG
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl",
							children: "Dashboard Monitoring"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-fg-muted",
							children: [
								APP_NAME,
								" · TA ",
								getAnggaranYear(),
								sync.lastInputAt ? ` · input terakhir ${new Date(sync.lastInputAt).toLocaleString("id-ID")}` : recent[0] ? ` · input terakhir ${formatDateShort(recent[0].tanggal)}` : ""
							]
						})
					] })]
				}), canManageMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: openEditAnggaran,
					className: "shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3.5" }), "Atur Jatah per Unit"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriveStatusBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-accent/25",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Penginputan terakhir"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: sync.phase === "pulling" ? "Mengambil data terakhir…" : sync.inputCount > 0 ? `${sync.inputCount} catatan tersinkron` : usages.length > 0 ? `${usages.length} catatan di perangkat ini` : "Belum ada penginputan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/input",
							className: "text-xs font-medium text-accent hover:underline",
							children: "Input baru →"
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "divide-y divide-border",
					children: [recent.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-5 text-center text-sm text-fg-muted",
						children: "Belum ada penginputan. Setelah disimpan, catatan terbaru tampil di sini saat aplikasi dibuka."
					}), recent.map((u) => {
						const v = vehicleMap.get(u.vehicleId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/kendaraan/$id",
							params: { id: u.vehicleId },
							className: "flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-bg-subtle/60 -mx-1 px-1 rounded-[var(--radius-xs)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-medium truncate",
									children: [
										v?.plat ?? "Unit",
										" · ",
										u.jenisServis
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-fg-muted",
									children: [
										formatDateShort(u.tanggal),
										u.nomorNota ? ` · ${u.nomorNota}` : "",
										u.keterangan ? ` · ${u.keterangan}` : ""
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold tabular",
								children: formatRp(u.biaya)
							})]
						}, u.id);
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Kendaraan",
						value: `${stats.totalKendaraan} Unit`,
						icon: Car
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Anggaran",
						value: formatRp(stats.totalAnggaran),
						icon: Wallet,
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Sudah Digunakan",
						value: formatRp(stats.totalTerpakai),
						icon: CircleDollarSign,
						tone: "warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Sisa Anggaran",
						value: formatRp(stats.totalSisa),
						icon: TrendingUp,
						tone: "success"
					})
				]
			}),
			stats.over > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/subsidi",
				className: "block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "border-danger/30 bg-danger-soft/40 hover:bg-danger-soft/70 transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex flex-wrap items-center justify-between gap-3 py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold text-danger",
							children: [
								stats.over,
								" unit over budget · ",
								formatRp(stats.totalKelebihan)
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-fg-muted",
							children: "Tutup kelebihan dengan subsidi bersilang dari unit yang masih bersisa"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium text-accent",
							children: "Buka tab Subsidi →"
						})]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pajak Terlambat",
						value: `${stats.pajakTerlambat} unit`,
						icon: TriangleAlert,
						tone: "danger",
						hint: "Klik untuk lihat unit",
						onClick: () => setTaxFocus("pajak-terlambat")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pajak Segera",
						value: `${stats.pajakSegera} unit`,
						icon: Receipt,
						tone: "warning",
						hint: "Klik untuk lihat unit",
						onClick: () => setTaxFocus("pajak-segera")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "STNK Terlambat",
						value: `${stats.stnkTerlambat} unit`,
						icon: FileBadge,
						tone: "danger",
						hint: "Klik untuk lihat unit",
						onClick: () => setTaxFocus("stnk-terlambat")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "STNK Segera",
						value: `${stats.stnkSegera} unit`,
						icon: ClipboardCheck,
						tone: "warning",
						hint: "Klik untuk lihat unit",
						onClick: () => setTaxFocus("stnk-segera")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Progress Pemakaian Anggaran"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					stats.progress,
					"% terpakai · ",
					stats.belum,
					" belum · ",
					stats.sebagian,
					" sebagian ·",
					" ",
					stats.habis,
					" habis",
					stats.over > 0 ? ` · ${stats.over} over` : ""
				] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, { progress: stats.progress }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Komponen Pagu RUP 2026"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Setiap unit: pagu = BBM + PKB (pajak) + pemeliharaan" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/bbm",
									className: "inline-flex items-center gap-1.5 font-medium hover:underline",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fuel, { className: "size-3.5 text-accent" }), "BBM"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular font-semibold",
									children: [stats.progressBbm, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: stats.progressBbm,
								size: "sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-fg-muted",
								children: [
									"Pagu ",
									formatRp(stats.totalPaguBbm),
									" · terpakai ",
									formatRp(stats.totalTerpakaiBbm),
									" · sisa ",
									formatRp(stats.totalSisaBbm)
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "PKB"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular text-fg-muted",
									children: formatRp(stats.totalPaguPkb)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: stats.totalPaguPkb > 0 ? Math.round(stats.totalTerpakaiPkb / stats.totalPaguPkb * 100) : 0,
								size: "sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-fg-muted",
								children: ["Terpakai ", formatRp(stats.totalTerpakaiPkb)]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Pemeliharaan"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular text-fg-muted",
									children: formatRp(stats.totalPaguPemeliharaan)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: stats.totalPaguPemeliharaan > 0 ? Math.round(stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan * 100) : 0,
								size: "sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-fg-muted",
								children: ["Terpakai ", formatRp(stats.totalTerpakaiPemeliharaan)]
							})
						]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 flex items-end justify-between gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Anggaran per Kelompok Aset"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-fg-muted",
					children: "Pagu unit = BBM + PKB + pemeliharaan"
				})] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-5",
				children: groupStats.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/kendaraan",
					className: "rounded-[var(--radius-md)] border border-border bg-bg-elevated p-3 transition-colors hover:border-accent/50 hover:bg-bg-subtle/40",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium uppercase tracking-wide text-accent",
							children: g.short
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm font-semibold leading-snug",
							children: g.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-mono text-[10px] text-fg-muted",
							children: g.kodeRekening
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-[10px] text-fg-subtle",
							children: g.subKegiatan
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-lg font-semibold tabular",
							children: formatRp(g.anggaran)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-fg-muted",
							children: [g.count, " unit · pagu RUP"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: g.progress,
								size: "sm"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-[11px] text-fg-subtle",
							children: [
								"Terpakai ",
								formatRp(g.terpakai),
								" · sisa ",
								formatRp(g.sisa)
							]
						})
					]
				}, g.id))
			})] }),
			taxAlerts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Peringatan Pajak & STNK"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Jatuh tempo segera atau terlambat" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-2",
				children: taxAlerts.map((a) => {
					const v = a.vehicle;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/kendaraan/$id",
						params: { id: v.id },
						className: "flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border px-3 py-2 hover:bg-bg-subtle/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-medium truncate",
								children: [
									v.plat,
									" · ",
									a.kind === "pajak" ? "Pajak tahunan" : "STNK 5 tahunan"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-fg-muted",
								children: dueCountdownText(a.due)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, { status: a.status })]
					}, `${v.id}-${a.kind}`);
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Status Pemakaian"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPieChart, { data: pieData }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Anggaran per Kelompok"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryBarChart, { data: catData }) })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: editOpen,
				onOpenChange: setEditOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90dvh] overflow-y-auto sm:max-w-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Jatah pemeliharaan per unit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
							"Mengubah pagu pemeliharaan saja. Pagu BBM dan PKB tidak ikut diubah. Total unit = BBM + PKB + pemeliharaan. TA ",
							getAnggaranYear(),
							"."
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [ASSET_GROUPS.map((g) => {
								const count = rawVehicles.filter((v) => v.kategori === g.id).length;
								const pagu = (draft[g.id] || 0) * count;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 rounded-[var(--radius-sm)] border border-border p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
											htmlFor: `ag-${g.id}`,
											children: [g.label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ml-1 font-normal text-fg-muted",
												children: [
													"· ",
													count,
													" unit · ",
													g.kodeRekening
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: `ag-${g.id}`,
											inputMode: "numeric",
											placeholder: "Jatah per unit (Rp)",
											value: draft[g.id] ? String(draft[g.id]) : "",
											onChange: (e) => {
												const n = Number(String(e.target.value).replace(/\D/g, ""));
												setDraft((d) => ({
													...d,
													[g.id]: n || 0
												}));
											}
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-fg-muted",
											children: ["Pagu kelompok: ", formatRp(pagu)]
										})
									]
								}, g.id);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold",
								children: [
									"Total pagu:",
									" ",
									formatRp(sumGroupAnggaran(groupPaguFromUnit(draft, Object.fromEntries(ASSET_GROUPS.map((g) => [g.id, rawVehicles.filter((v) => v.kategori === g.id).length])))))
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setEditOpen(false),
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "accent",
							onClick: saveAnggaran,
							children: "Terapkan ke semua unit"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaxFocusDialog, {
				focus: taxFocus,
				vehicles: fleet,
				onClose: () => setTaxFocus(null)
			})
		]
	});
}
function TaxFocusDialog({ focus, vehicles, onClose }) {
	const meta = focus ? TAX_FOCUS[focus] : null;
	const list = meta ? vehicles.filter(meta.match).sort((a, b) => meta.due(a).localeCompare(meta.due(b))) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: Boolean(focus),
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90dvh] overflow-y-auto sm:max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: meta?.title ?? "Daftar unit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					meta?.desc,
					" · ",
					list.length,
					" unit"
				] })] }),
				list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-sm text-fg-muted",
					children: "Tidak ada unit pada kategori ini."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: list.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start justify-between gap-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/kendaraan/$id",
									params: { id: v.id },
									className: "font-semibold text-accent hover:underline",
									onClick: onClose,
									children: v.plat
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-xs text-fg-muted",
									children: [
										v.merk,
										" ",
										v.jenis,
										" · ",
										v.pemegang || "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-0.5 text-xs tabular text-fg-muted",
									children: [
										"Jatuh tempo ",
										formatDateShort(meta.due(v)),
										" · ",
										dueCountdownText(meta.due(v))
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, {
							status: meta.status(v),
							compact: true
						})]
					}, v.id))
				}),
				meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "accent",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/pajak-stnk",
						search: {
							tab: meta.tab,
							urgency: meta.urgency
						},
						onClick: onClose,
						children: "Kelola di Pajak & STNK"
					})
				}) })
			]
		})
	});
}
//#endregion
export { DashboardPage as component };
