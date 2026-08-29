import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { i as useCanEdit } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { M as useFleetStore, N as useVehiclesWithStats, m as dueCountdownText } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DueBadge } from "./due-badge-CHMwsJVk.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { U as FileBadge, _ as Search, b as Receipt, et as Check, t as X } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
import { t as PkbPayDialog } from "./pkb-pay-dialog-CrsYFLKz.mjs";
import { t as Route } from "./pajak-stnk-D5ACii--.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pajak-stnk-CdB_xRKj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PajakStnkPage() {
	const vehicles = useVehiclesWithStats();
	const updateVehicle = useFleetStore((s) => s.updateVehicle);
	const undoPkbPayment = useFleetStore((s) => s.undoPkbPayment);
	const canEdit = useCanEdit();
	const navigate = Route.useNavigate();
	const search = Route.useSearch();
	const tab = search.tab ?? "semua";
	const urgency = search.urgency ?? "semua";
	const [q, setQ] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [pajak, setPajak] = (0, import_react.useState)("");
	const [stnk, setStnk] = (0, import_react.useState)("");
	const [payTarget, setPayTarget] = (0, import_react.useState)(null);
	function setTab(next) {
		navigate({ search: (prev) => ({
			...prev,
			tab: next
		}) });
	}
	function setUrgency(next) {
		navigate({ search: (prev) => ({
			...prev,
			urgency: next
		}) });
	}
	const summary = (0, import_react.useMemo)(() => {
		return {
			pajakBelum: vehicles.filter((v) => !v.pajakSudahBayar).length,
			pajakLunas: vehicles.filter((v) => v.pajakSudahBayar).length,
			pajakTerlambat: vehicles.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat").length,
			pajakSegera: vehicles.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "segera").length,
			stnkBelum: vehicles.filter((v) => !v.stnkSudahBayar).length,
			stnkLunas: vehicles.filter((v) => v.stnkSudahBayar).length,
			stnkTerlambat: vehicles.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat").length,
			stnkSegera: vehicles.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "segera").length
		};
	}, [vehicles]);
	const rows = (0, import_react.useMemo)(() => {
		const query = q.trim().toLowerCase();
		return [...vehicles].filter((v) => {
			if (query && !`${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(query)) return false;
			if (urgency === "belum_lunas") {
				if (tab === "pajak" && v.pajakSudahBayar) return false;
				if (tab === "stnk" && v.stnkSudahBayar) return false;
				if (tab === "semua" && v.pajakSudahBayar && v.stnkSudahBayar) return false;
			} else if (urgency === "sudah_lunas") {
				if (tab === "pajak" && !v.pajakSudahBayar) return false;
				if (tab === "stnk" && !v.stnkSudahBayar) return false;
				if (tab === "semua" && !(v.pajakSudahBayar || v.stnkSudahBayar)) return false;
			} else if (urgency !== "semua") {
				if (tab === "pajak" && (v.pajakSudahBayar || v.pajakStatus !== urgency)) return false;
				if (tab === "stnk" && (v.stnkSudahBayar || v.stnkStatus !== urgency)) return false;
				if (tab === "semua" && (v.pajakSudahBayar || v.pajakStatus !== urgency) && (v.stnkSudahBayar || v.stnkStatus !== urgency)) return false;
			}
			return true;
		}).sort((a, b) => {
			const pa = a.pajakSudahBayar ? 1 : 0;
			const pb = b.pajakSudahBayar ? 1 : 0;
			if (pa !== pb) return pa - pb;
			return Math.min(a.pajakDays, a.stnkDays) - Math.min(b.pajakDays, b.stnkDays);
		});
	}, [
		vehicles,
		q,
		tab,
		urgency
	]);
	function openEdit(v) {
		setEditing(v);
		setPajak((v.pajakMasaBerlaku || v.pajakJatuhTempo)?.slice(0, 10) ?? "");
		setStnk(v.stnkJatuhTempo?.slice(0, 10) ?? "");
	}
	function saveEdit() {
		if (!editing) return;
		if (!pajak || !stnk) {
			toast.error("Isi kedua tanggal");
			return;
		}
		updateVehicle(editing.id, {
			pajakMasaBerlaku: pajak,
			pajakJatuhTempo: pajak,
			stnkJatuhTempo: stnk
		});
		toast.success("Jadwal diperbarui", { description: editing.plat });
		setEditing(null);
	}
	function togglePajak(v) {
		if (!canEdit) {
			toast.error("Hanya operator / admin yang boleh mencatat pajak");
			return;
		}
		if (v.pajakSudahBayar) {
			undoPkbPayment(v.id, "pkb");
			toast.success(`PKB ${v.plat} dibatalkan`);
			return;
		}
		setPayTarget({
			vehicle: v,
			kind: "pkb"
		});
	}
	function toggleStnk(v) {
		if (!canEdit) {
			toast.error("Hanya operator / admin yang boleh mencatat STNK");
			return;
		}
		if (v.stnkSudahBayar) {
			undoPkbPayment(v.id, "stnk");
			toast.success(`STNK ${v.plat} dibatalkan`);
			return;
		}
		setPayTarget({
			vehicle: v,
			kind: "stnk"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Lembar Kontrol Pajak"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Pajak Tahunan & STNK 5 Tahunan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-fg-muted max-w-3xl",
					children: [
						"Data diimpor dari lembar kontrol pajak Dishub Provinsi Banten. Jatuh tempo dihitung dari",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-medium text-fg",
							children: "masa berlaku pajak"
						}),
						" (hari/bulan). Gunakan ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-medium text-fg",
							children: "Sudah bayar"
						}),
						" untuk mengisi nominal PKB / biaya STNK — jumlahnya memotong pagu PKB unit."
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
						icon: Receipt,
						label: "Pajak belum bayar",
						value: summary.pajakBelum,
						hint: `${summary.pajakTerlambat} terlambat · ${summary.pajakSegera} ≤30 hari`,
						tone: "danger",
						active: tab === "pajak" && urgency === "belum_lunas",
						onClick: () => {
							setTab("pajak");
							setUrgency("belum_lunas");
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
						icon: Receipt,
						label: `Pajak sudah bayar (${getAnggaranYear()})`,
						value: summary.pajakLunas,
						tone: "success",
						active: tab === "pajak" && urgency === "sudah_lunas",
						onClick: () => {
							setTab("pajak");
							setUrgency("sudah_lunas");
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
						icon: FileBadge,
						label: "STNK belum ganti",
						value: summary.stnkBelum,
						hint: `${summary.stnkTerlambat} terlambat · ${summary.stnkSegera} ≤30 hari`,
						tone: "danger",
						active: tab === "stnk" && urgency === "belum_lunas",
						onClick: () => {
							setTab("stnk");
							setUrgency("belum_lunas");
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
						icon: FileBadge,
						label: "STNK sudah ganti",
						value: summary.stnkLunas,
						tone: "success",
						active: tab === "stnk" && urgency === "sudah_lunas",
						onClick: () => {
							setTab("stnk");
							setUrgency("sudah_lunas");
						}
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Jadwal & Status Pembayaran" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [rows.length, " unit · klik tombol status untuk menandai sudah/belum"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative max-w-xs w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "pl-9",
							placeholder: "Cari plat / merk...",
							value: q,
							onChange: (e) => setQ(e.target.value)
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							["semua", "Semua"],
							["pajak", "Pajak tahunan"],
							["stnk", "STNK 5 th"]
						].map(([val, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab(val),
							className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", tab === val ? "bg-primary text-primary-fg" : "bg-bg-subtle text-fg-muted hover:bg-border"),
							children: label
						}, val))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							["semua", "Semua status"],
							["belum_lunas", "Belum bayar"],
							["sudah_lunas", "Sudah bayar"],
							["terlambat", "Terlambat"],
							["segera", "Segera"]
						].map(([val, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setUrgency(val),
							className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", urgency === val ? "bg-accent text-accent-fg" : "bg-bg-subtle text-fg-muted hover:bg-border"),
							children: label
						}, val))
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto px-0 pb-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[1040px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3 font-medium",
								children: "Plat / Unit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium",
								children: "Bulan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium",
								children: "Masa berlaku"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium",
								children: "Jatuh tempo pajak"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-center",
								children: "Pajak sudah bayar?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-right",
								children: "Pagu / sisa PKB"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium",
								children: "Jatuh tempo STNK"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-center",
								children: "STNK sudah ganti?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-right",
								children: "Aksi"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 9,
						className: "px-5 py-12 text-center text-fg-muted",
						children: "Tidak ada data yang cocok."
					}) }), rows.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70 hover:bg-bg-subtle/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/kendaraan/$id",
									params: { id: v.id },
									className: "font-semibold text-accent hover:underline",
									children: v.plat
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-fg-muted",
									children: [
										v.merk,
										" ",
										v.jenis,
										" · ",
										v.tahun
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-xs text-fg-muted",
								children: v.pajakBulan || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-xs tabular",
								children: v.pajakMasaBerlaku ? formatDateShort(v.pajakMasaBerlaku) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium tabular",
									children: formatDateShort(v.pajakJatuhTempo)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 flex flex-wrap items-center gap-1",
									children: v.pajakSudahBayar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-medium text-success",
										children: ["Lunas ", getAnggaranYear()]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, {
										status: v.pajakStatus,
										compact: true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-fg-muted",
										children: dueCountdownText(v.pajakJatuhTempo)
									})] })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaidToggle, {
									paid: v.pajakSudahBayar,
									onToggle: () => togglePajak(v),
									labelPaid: "Sudah bayar",
									labelUnpaid: "Bayar PKB"
								}), v.terpakaiPkb > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-[11px] tabular text-fg-muted",
									children: formatRp(v.terpakaiPkb)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3 text-right text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "tabular",
									children: formatRp(v.paguPkb)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-fg-muted",
									children: ["sisa ", formatRp(v.sisaPkb)]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium tabular",
									children: formatDateShort(v.stnkJatuhTempo)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 flex flex-wrap items-center gap-1",
									children: v.stnkSudahBayar && v.stnkDays > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-success",
										children: "Sudah ganti"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueBadge, {
										status: v.stnkStatus,
										compact: true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-fg-muted",
										children: dueCountdownText(v.stnkJatuhTempo)
									})] })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaidToggle, {
									paid: v.stnkSudahBayar,
									onToggle: () => toggleStnk(v),
									labelPaid: "Sudah ganti",
									labelUnpaid: "Bayar STNK"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => openEdit(v),
									children: "Ubah tgl"
								})
							})
						]
					}, v.id))] })]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(editing),
				onOpenChange: (o) => !o && setEditing(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Ubah jadwal ", editing?.plat] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Masa berlaku pajak dan jatuh tempo STNK 5 tahunan" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "pajak-due",
								children: "Masa berlaku / jatuh tempo pajak"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pajak-due",
								type: "date",
								value: pajak,
								onChange: (e) => setPajak(e.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "stnk-due",
								children: "Jatuh tempo STNK 5 tahunan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "stnk-due",
								type: "date",
								value: stnk,
								onChange: (e) => setStnk(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setEditing(null),
						children: "Batal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "accent",
						onClick: saveEdit,
						children: "Simpan"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PkbPayDialog, {
				vehicle: payTarget?.vehicle ?? null,
				kind: payTarget?.kind ?? null,
				open: payTarget !== null,
				onOpenChange: (v) => {
					if (!v) setPayTarget(null);
				}
			})
		]
	});
}
function SummaryCard({ icon: Icon, label, value, hint, tone, active, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: "text-left",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: cn("transition-colors", onClick && "cursor-pointer hover:border-accent/50", active && "border-accent"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex items-start justify-between gap-3 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wide text-fg-muted",
						children: label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xl font-semibold tabular",
						children: value
					}),
					hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[11px] text-fg-subtle",
						children: hint
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("flex size-9 items-center justify-center rounded-[var(--radius-md)]", tone === "danger" ? "bg-danger-soft text-danger" : "bg-success-soft text-success"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
				})]
			})
		})
	});
}
function PaidToggle({ paid, onToggle, labelPaid, labelUnpaid }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onToggle,
		className: cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", paid ? "bg-success-soft text-success" : "bg-bg-subtle text-fg-muted hover:bg-border"),
		children: [paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" }), paid ? labelPaid : labelUnpaid]
	});
}
//#endregion
export { PajakStnkPage as component };
