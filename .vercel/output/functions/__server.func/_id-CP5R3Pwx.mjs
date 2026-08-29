import { o as __toESM } from "./_runtime.mjs";
import { a as formatNumber, i as formatDateShort, o as formatRp, r as formatDate } from "./_ssr/format-DavcFLih.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./_ssr/card-DSiLD0ZS.mjs";
import { r as useAccess } from "./_ssr/access-context-q0AJXzNN.mjs";
import { t as Button } from "./_ssr/button-BS8uwIzA.mjs";
import { i as CATEGORY_LABELS } from "./_ssr/types-ow_GVsyo.mjs";
import { n as getAnggaranYear } from "./_ssr/anggaran-year-C0JSAL8a.mjs";
import { A as summarizeServiceHistory, D as pkbNotaKey, E as officialRekening, M as useFleetStore, O as serviceKindBadgeVariant, _ as getServiceKind, m as dueCountdownText, s as SERVICE_KIND_LABELS, v as getVehicleStats } from "./_ssr/store-CuUFAphE.mjs";
import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { n as upsertServerUsage } from "./_ssr/usages.fns-DKb8rSML.mjs";
import { t as Route } from "./_id-B4Jzcx2T.mjs";
import { t as Badge } from "./_ssr/badge-DCy6_FV0.mjs";
import { i as analyzeUnitDamage, n as RISK_LABELS, t as DAMAGE_AREA_COLORS } from "./_ssr/damage-trends-PSYNwZCM.mjs";
import { t as BudgetBar } from "./_ssr/budget-bar-BHfLKMqY.mjs";
import { t as StatusBadge } from "./_ssr/status-badge-Cfe99Q6v.mjs";
import { t as DueBadge } from "./_ssr/due-badge-CHMwsJVk.mjs";
import { B as FileText, O as MapPin, R as Gauge, T as Package, it as ArrowLeft, n as Wrench, u as Trash2 } from "./_libs/lucide-react.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { a as nextWorkflow, o as parseWorkflow, t as AttachmentList } from "./_ssr/attachment-picker-ksiOgPXr.mjs";
import { t as WorkflowBadge } from "./_ssr/workflow-badge-46v08K9P.mjs";
import { t as vehicleHealth } from "./_ssr/health-P9nPxv1z.mjs";
import { t as PkbPayDialog } from "./_ssr/pkb-pay-dialog-CrsYFLKz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-CP5R3Pwx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function intervalKmFor(v) {
	return v.kategori.startsWith("r2") || v.kategori === "motoris" ? 3e3 : 5e3;
}
function addDays(iso, days) {
	const d = /* @__PURE__ */ new Date(`${iso.slice(0, 10)}T00:00:00`);
	d.setDate(d.getDate() + days);
	return d.toISOString().slice(0, 10);
}
function predictNextService(vehicle, usages) {
	const intervalKm = intervalKmFor(vehicle);
	const intervalDays = 90;
	const mine = usages.filter((u) => u.vehicleId === vehicle.id && (!u.workflow || u.workflow === "posted") && getServiceKind(u) !== "bbm" && getServiceKind(u) !== "pajak").sort((a, b) => b.tanggal.localeCompare(a.tanggal));
	const last = mine[0];
	const odoNow = (("lastOdometer" in vehicle ? vehicle.lastOdometer : null) ?? mine.reduce((m, u) => Math.max(m, u.kilometer || 0), 0)) || null;
	const lastKm = last?.kilometer && last.kilometer > 0 ? last.kilometer : odoNow;
	const dueKm = lastKm != null ? lastKm + intervalKm : odoNow != null ? odoNow + intervalKm : null;
	const remainKm = dueKm != null && odoNow != null ? dueKm - odoNow : dueKm != null ? intervalKm : null;
	const dueDate = last?.tanggal ? addDays(last.tanggal, intervalDays) : null;
	let remainDays = null;
	if (dueDate) {
		const a = /* @__PURE__ */ new Date(`${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}T00:00:00`);
		const b = /* @__PURE__ */ new Date(`${dueDate}T00:00:00`);
		remainDays = Math.round((b.getTime() - a.getTime()) / 864e5);
	}
	const overdue = remainKm != null && remainKm <= 0 || remainDays != null && remainDays < 0;
	let label = "Belum ada riwayat servis — isi KM saat input";
	if (overdue && remainKm != null && remainKm <= 0) label = `Servis berkala sudah lewat ${Math.abs(remainKm).toLocaleString("id-ID")} km`;
	else if (overdue && remainDays != null) label = `Servis berkala sudah lewat ${Math.abs(remainDays)} hari`;
	else if (remainKm != null) {
		label = `Servis berikutnya ±${remainKm.toLocaleString("id-ID")} km`;
		if (remainDays != null) label += ` atau ${remainDays} hari`;
	} else if (remainDays != null) label = `Servis berikutnya ±${remainDays} hari`;
	return {
		dueKm,
		remainKm,
		dueDate,
		remainDays,
		overdue,
		label,
		intervalKm
	};
}
function KendaraanDetailPage() {
	const { id } = Route.useParams();
	const vehicles = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	const deleteUsage = useFleetStore((s) => s.deleteUsage);
	const updateUsage = useFleetStore((s) => s.updateUsage);
	const { isAdmin, canDelete, canVerify, canEdit } = useAccess();
	const undoPkbPayment = useFleetStore((s) => s.undoPkbPayment);
	const [histFilter, setHistFilter] = (0, import_react.useState)("semua");
	const [payKind, setPayKind] = (0, import_react.useState)(null);
	const vehicle = vehicles.find((v) => v.id === id);
	const historyAll = (0, import_react.useMemo)(() => usages.filter((u) => u.vehicleId === id).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt)), [usages, id]);
	const summary = (0, import_react.useMemo)(() => summarizeServiceHistory(historyAll), [historyAll]);
	const damageTrend = (0, import_react.useMemo)(() => {
		const v = vehicles.find((x) => x.id === id);
		return v ? analyzeUnitDamage(v, usages) : null;
	}, [
		vehicles,
		usages,
		id
	]);
	const history = (0, import_react.useMemo)(() => {
		if (histFilter === "semua") return historyAll;
		return historyAll.filter((u) => getServiceKind(u) === histFilter);
	}, [historyAll, histFilter]);
	if (!vehicle) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md space-y-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Kendaraan tidak ditemukan"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-fg-muted",
				children: "Data mungkin sudah dihapus. Kembali ke daftar armada."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "accent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/kendaraan",
					children: "Ke Daftar Kendaraan"
				})
			})
		]
	});
	const stats = getVehicleStats(vehicle, usages);
	const year = getAnggaranYear();
	const pkbPaidUsage = usages.find((u) => u.nomorNota === pkbNotaKey("pkb", id, year));
	const stnkPaidUsage = usages.find((u) => u.nomorNota === pkbNotaKey("stnk", id, year));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/kendaraan",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), "Kembali"]
						})
					}),
					canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "accent",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/input",
							search: { vehicleId: id },
							children: "+ Catat Pemakaian / BBM"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/pajak-stnk",
							children: "Pajak & STNK"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Kartu Kendaraan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold tracking-tight",
						children: vehicle.plat
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: stats.status })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-fg-muted",
					children: [
						vehicle.merk,
						" ",
						vehicle.jenis,
						" · Tahun ",
						vehicle.tahun
					]
				})
			] }),
			(() => {
				const h = vehicleHealth(stats);
				const pred = predictNextService(stats, usages);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "pb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Kesehatan & prediksi servis"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
						h.label,
						" · skor ",
						h.score,
						"/100"
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "grid gap-3 sm:grid-cols-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-fg-muted text-xs",
							children: "Odometer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold tabular",
							children: h.odometer ? `${formatNumber(h.odometer)} km` : "—"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-fg-muted text-xs",
							children: "Prediksi"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("font-semibold", pred.overdue && "text-danger"),
							children: pred.label
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-fg-muted text-xs",
							children: "Interval"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold tabular",
							children: [formatNumber(pred.intervalKm), " km / 90 hari"]
						})] })
					]
				})] });
			})(),
			stats.status === "over" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 rounded-[var(--radius-md)] border border-danger/30 bg-danger-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-semibold text-danger",
					children: ["Over budget ", formatRp(stats.kelebihan)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-fg-muted",
					children: "Ambil sisa pagu dari unit lain agar komponen kembali seimbang."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/subsidi",
						children: "Redistribusi sisa pagu"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Informasi" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Plat Nomor",
							value: vehicle.plat
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Merk",
							value: vehicle.merk
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Jenis",
							value: vehicle.jenis
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Tahun",
							value: String(vehicle.tahun)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Pemegang",
							value: vehicle.pemegang || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Kategori",
							value: CATEGORY_LABELS[vehicle.kategori]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Kode Rekening",
							value: officialRekening(vehicle.kategori).kodeRekening
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Sub Kegiatan",
							value: `${officialRekening(vehicle.kategori).kodeSubKegiatan}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] leading-snug text-fg-subtle",
							children: officialRekening(vehicle.kategori).subKegiatanNama
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Pagu unit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["BBM + PKB + pemeliharaan · TA ", getAnggaranYear()] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyRow, {
									label: "Pagu total",
									value: stats.anggaran
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyRow, {
									label: "Sudah terpakai",
									value: stats.terpakai,
									accent: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyRow, {
									label: "Sisa",
									value: stats.sisa,
									muted: true
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg-muted",
									children: "Progress"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold tabular",
									children: [stats.progress, "%"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: stats.progress,
								size: "lg",
								showLabel: false
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 border-t border-border pt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-wide text-fg-muted",
									children: "Rincian pagu = BBM + PKB + pemeliharaan"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/bbm",
												className: "font-medium text-accent hover:underline",
												children: "BBM"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular",
												children: [
													formatRp(stats.terpakaiBbm),
													" / ",
													formatRp(stats.paguBbm)
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
											progress: stats.progressBbm,
											size: "sm"
										}),
										stats.bbmHargaPerLiter > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-fg-subtle",
											children: [
												formatRp(stats.bbmHargaPerLiter),
												"/ltr · ",
												stats.bbmLiterPerBulan,
												" ltr/bln ·",
												" ",
												stats.bbmVolumeBulan,
												" bulan"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PKB (pajak)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular",
											children: [
												formatRp(stats.terpakaiPkb),
												" / ",
												formatRp(stats.paguPkb)
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
										progress: stats.progressPkb,
										size: "sm"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pemeliharaan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular",
											children: [
												formatRp(stats.terpakaiPemeliharaan),
												" / ",
												formatRp(stats.paguPemeliharaan)
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
										progress: stats.progressPemeliharaan,
										size: "sm"
									})]
								})
							]
						})
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Total riwayat",
						value: String(summary.total),
						hint: "servis, BBM & perbaikan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Servis",
						value: String(summary.servis),
						hint: "berkala / rutin",
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "BBM",
						value: String(summary.bbm),
						hint: formatRp(summary.biayaBbm)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Total biaya",
						value: formatRp(summary.totalBiaya),
						hint: summary.lastDate ? `Terakhir ${formatDateShort(summary.lastDate)}` : "Belum ada riwayat"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Pajak & STNK" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["Isi nominal bayar — memotong pagu PKB unit · sisa ", formatRp(stats.sisaPkb)] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[var(--radius-md)] border border-border bg-bg p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-wide text-fg-muted",
							children: "Pajak tahunan (PKB)"
						}),
						stats.pajakMasaBerlaku && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-fg-muted",
							children: [
								"Masa berlaku acuan: ",
								formatDateShort(stats.pajakMasaBerlaku),
								stats.pajakBulan ? ` · ${stats.pajakBulan}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold",
							children: formatDateShort(stats.pajakJatuhTempo)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-fg-muted",
							children: dueCountdownText(stats.pajakJatuhTempo)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-fg-muted",
							children: [
								"Pagu PKB ",
								formatRp(stats.paguPkb),
								" · terpakai ",
								formatRp(stats.terpakaiPkb)
							]
						}),
						pkbPaidUsage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold tabular text-success",
							children: [
								"Dibayar ",
								formatRp(pkbPaidUsage.biaya),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-1 font-normal text-fg-muted",
									children: ["· ", formatDateShort(pkbPaidUsage.tanggal)]
								})
							]
						}) : null,
						stats.pajakSudahBayar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "success",
							children: ["Sudah bayar ", getAnggaranYear()]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, {
							status: stats.pajakStatus,
							due: stats.pajakJatuhTempo
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: stats.pajakSudahBayar ? "outline" : "accent",
								onClick: () => setPayKind("pkb"),
								children: stats.pajakSudahBayar ? "Ubah nominal PKB" : "Bayar pajak"
							}), stats.pajakSudahBayar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									undoPkbPayment(id, "pkb");
									toast.success("Pembayaran PKB dibatalkan");
								},
								children: "Batalkan"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[var(--radius-md)] border border-border bg-bg p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-wide text-fg-muted",
							children: "STNK 5 tahunan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold",
							children: formatDateShort(stats.stnkJatuhTempo)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-fg-muted",
							children: dueCountdownText(stats.stnkJatuhTempo)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-fg-muted",
							children: "Biaya ganti STNK juga memotong pagu PKB"
						}),
						stnkPaidUsage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold tabular text-success",
							children: [
								"Dibayar ",
								formatRp(stnkPaidUsage.biaya),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-1 font-normal text-fg-muted",
									children: ["· ", formatDateShort(stnkPaidUsage.tanggal)]
								})
							]
						}) : null,
						stats.stnkSudahBayar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "success",
							children: "Sudah ganti STNK"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, {
							status: stats.stnkStatus,
							due: stats.stnkJatuhTempo
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: stats.stnkSudahBayar ? "outline" : "accent",
								onClick: () => setPayKind("stnk"),
								children: stats.stnkSudahBayar ? "Ubah biaya STNK" : "Bayar ganti STNK"
							}), stats.stnkSudahBayar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									undoPkbPayment(id, "stnk");
									toast.success("Biaya STNK dibatalkan");
								},
								children: "Batalkan"
							})]
						})
					]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PkbPayDialog, {
				vehicle: stats,
				kind: payKind,
				open: payKind !== null,
				onOpenChange: (v) => {
					if (!v) setPayKind(null);
				}
			}),
			damageTrend && damageTrend.damageCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-warning/25",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex-row items-start justify-between space-y-0 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Tren Kerusakan Unit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
						"Skor risiko ",
						damageTrend.riskScore,
						" · ",
						RISK_LABELS[damageTrend.riskLevel],
						" ·",
						" ",
						damageTrend.damageCount,
						" event kerusakan"
					] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/analisis",
							children: "Analisis armada"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: damageTrend.byArea.slice(0, 5).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "size-2 rounded-full",
										style: { background: DAMAGE_AREA_COLORS[a.area] }
									}),
									a.label,
									" ",
									a.count,
									"x"
								]
							}, a.area))
						}),
						damageTrend.recurring.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-warning",
							children: [
								"Kerusakan berulang:",
								" ",
								damageTrend.recurring.map((r) => `${r.label} (${r.count}x)`).join(", ")
							]
						}),
						damageTrend.avgDaysBetweenDamage != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-fg-muted",
							children: [
								"Rata-rata interval kerusakan: ",
								damageTrend.avgDaysBetweenDamage,
								" hari · Biaya kerusakan ",
								formatRp(damageTrend.totalBiayaDamage)
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "size-4 text-accent" }), "Riwayat Servis & Perbaikan"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
						history.length,
						" dari ",
						historyAll.length,
						" catatan untuk unit ini"
					] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "accent",
						size: "sm",
						className: "shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/input",
							search: { vehicleId: id },
							children: "Tambah riwayat"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						["semua", "Semua"],
						["servis", "Servis"],
						["perbaikan", "Perbaikan"],
						["ganti_part", "Ganti Part"],
						["bbm", "BBM"],
						["pajak", "Pajak/STNK"],
						["lainnya", "Lainnya"]
					].map(([val, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setHistFilter(val),
						className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", histFilter === val ? "bg-primary text-primary-fg" : "bg-bg-subtle text-fg-muted hover:bg-border"),
						children: label
					}, val))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "px-0 pb-2",
				children: history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-12 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "mx-auto size-8 text-fg-subtle opacity-50" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm text-fg-muted",
							children: [
								"Belum ada riwayat servis atau perbaikan",
								histFilter !== "semua" ? " untuk filter ini" : "",
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "accent",
							size: "sm",
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/input",
								search: { vehicleId: id },
								children: "Catat sekarang"
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "relative space-y-0",
					children: history.map((u, idx) => {
						const kind = getServiceKind(u);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "relative flex gap-4 border-b border-border/70 px-5 py-4 last:border-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", kind === "servis" && "bg-success-soft text-success", kind === "perbaikan" && "bg-warning-soft text-warning", kind === "ganti_part" && "bg-info-soft text-info", kind === "pajak" && "bg-accent-soft text-accent", kind === "lainnya" && "bg-bg-subtle text-fg-muted"),
									children: idx + 1
								}), idx < history.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1 w-px flex-1 min-h-4 bg-border" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-semibold text-fg",
													children: u.jenisServis
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: serviceKindBadgeVariant(kind),
													children: SERVICE_KIND_LABELS[kind]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkflowBadge, { value: u.workflow })
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-xs text-fg-muted",
											children: [formatDate(u.tanggal), u.bengkel ? ` · ${u.bengkel}` : ""]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "tabular text-base font-semibold text-fg",
												children: formatRp(u.biaya)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "inline-flex items-center gap-1 text-xs text-fg-muted",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3" }), u.nomorNota]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-3 text-xs text-fg-muted",
										children: [typeof u.kilometer === "number" && u.kilometer > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "size-3.5" }),
												formatNumber(u.kilometer),
												" km"
											]
										}), u.bengkel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 sm:hidden",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-3.5" }), u.bengkel]
										})]
									}),
									u.spareParts?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: u.spareParts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "accent",
											className: "text-[10px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "size-2.5 mr-0.5" }), p]
										}, p))
									}),
									u.keterangan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-fg-muted leading-snug",
										children: u.keterangan
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttachmentList, { files: u.attachments }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2 pt-1",
										children: [
											parseWorkflow(u.workflow) === "diajukan" && canVerify && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												className: "h-7",
												onClick: () => {
													const n = nextWorkflow("diajukan", "verify");
													if (!n) return;
													updateUsage(u.id, { workflow: n });
													const saved = useFleetStore.getState().usages.find((x) => x.id === u.id);
													if (saved) upsertServerUsage({ data: { usage: saved } }).catch(() => null);
													toast.success("Diverifikasi");
												},
												children: "Verifikasi"
											}),
											(parseWorkflow(u.workflow) === "diajukan" || parseWorkflow(u.workflow) === "diverifikasi") && isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "accent",
												className: "h-7",
												onClick: () => {
													updateUsage(u.id, { workflow: "posted" });
													const saved = useFleetStore.getState().usages.find((x) => x.id === u.id);
													if (saved) upsertServerUsage({ data: { usage: saved } }).catch(() => null);
													toast.success("Posted — pagu terpotong");
												},
												children: "Posting"
											}),
											canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "ghost",
												size: "sm",
												className: "h-7 px-2 text-xs text-fg-subtle hover:text-danger",
												onClick: () => {
													if (confirm("Hapus catatan riwayat ini?")) {
														deleteUsage(u.id);
														toast.success("Riwayat dihapus");
													}
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), "Hapus"]
											})
										]
									})
								]
							})]
						}, u.id);
					})
				})
			})] })
		]
	});
}
function MiniStat({ label, value, hint, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: {
			default: "border-border",
			success: "border-success/25 bg-success-soft/30",
			warning: "border-warning/25 bg-warning-soft/30"
		}[tone],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-fg-muted",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-lg font-semibold tabular tracking-tight truncate",
					children: value
				}),
				hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-[11px] text-fg-subtle truncate",
					children: hint
				})
			]
		})
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex justify-between gap-4 border-b border-border/60 pb-2 last:border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-fg-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium text-right",
			children: value
		})]
	});
}
function MoneyRow({ label, value, accent, muted }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between rounded-[var(--radius-md)] bg-bg px-3 py-2.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm text-fg-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `tabular text-sm font-semibold ${accent ? "text-warning" : muted ? "text-success" : "text-fg"}`,
			children: formatRp(value)
		})]
	});
}
//#endregion
export { KendaraanDetailPage as component };
