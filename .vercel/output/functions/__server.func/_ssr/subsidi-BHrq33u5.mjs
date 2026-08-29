import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { M as useFleetStore, N as useVehiclesWithStats, T as komponenSisa, o as PAGU_KOMPONEN_LABEL, w as komponenKelebihan } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { t as StatusBadge } from "./status-badge-Cfe99Q6v.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { _ as Search, at as ArrowLeftRight, c as TriangleAlert, r as Wallet, s as Undo2 } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-i9JyS93u.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
import { t as StatCard } from "./stat-card-Dax3Pf-L.mjs";
import { t as Textarea } from "./textarea-CFkiCG6k.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/subsidi-BHrq33u5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KOMPONEN = [
	"pemeliharaan",
	"bbm",
	"pkb"
];
function platOf(list, id) {
	return list.find((v) => v.id === id)?.plat ?? id;
}
function SubsidiPage() {
	const vehicles = useVehiclesWithStats();
	const subsidies = useFleetStore((s) => s.subsidies);
	const transferSubsidy = useFleetStore((s) => s.transferSubsidy);
	const undoSubsidy = useFleetStore((s) => s.undoSubsidy);
	const { canManageMaster } = useAccess();
	const [tab, setTab] = (0, import_react.useState)("over");
	const [q, setQ] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [toId, setToId] = (0, import_react.useState)("");
	const [fromId, setFromId] = (0, import_react.useState)("");
	const [komponen, setKomponen] = (0, import_react.useState)("pemeliharaan");
	const [nominal, setNominal] = (0, import_react.useState)("");
	const [tanggal, setTanggal] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [alasan, setAlasan] = (0, import_react.useState)("");
	const overUnits = (0, import_react.useMemo)(() => vehicles.filter((v) => v.status === "over" || v.kelebihan > 0), [vehicles]);
	const sisaUnits = (0, import_react.useMemo)(() => vehicles.filter((v) => v.sisaBbm > 0 || v.sisaPkb > 0 || v.sisaPemeliharaan > 0).sort((a, b) => b.sisa - a.sisa), [vehicles]);
	const totalOver = overUnits.reduce((s, v) => s + v.kelebihan, 0);
	const totalSisa = sisaUnits.reduce((s, v) => s + v.sisa, 0);
	const hay = q.trim().toLowerCase();
	const shownOver = overUnits.filter((v) => hay ? `${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(hay) : true);
	const shownSisa = sisaUnits.filter((v) => hay ? `${v.plat} ${v.merk} ${v.jenis}`.toLowerCase().includes(hay) : true);
	const toVeh = vehicles.find((v) => v.id === toId);
	const fromVeh = vehicles.find((v) => v.id === fromId);
	const maxTransfer = fromVeh ? komponenSisa(fromVeh, komponen) : 0;
	const need = toVeh ? komponenKelebihan(toVeh, komponen) : 0;
	const sumberOpsi = (0, import_react.useMemo)(() => vehicles.filter((v) => v.id !== toId && komponenSisa(v, komponen) > 0).sort((a, b) => komponenSisa(b, komponen) - komponenSisa(a, komponen)), [
		vehicles,
		toId,
		komponen
	]);
	function openTransfer(target, k) {
		const pick = k ?? (target.kelebihanPemeliharaan > 0 ? "pemeliharaan" : target.kelebihanBbm > 0 ? "bbm" : target.kelebihanPkb > 0 ? "pkb" : "pemeliharaan");
		setToId(target.id);
		setKomponen(pick);
		const suggested = vehicles.filter((v) => v.id !== target.id && komponenSisa(v, pick) > 0).sort((a, b) => komponenSisa(b, pick) - komponenSisa(a, pick))[0];
		setFromId(suggested?.id ?? "");
		const kurang = komponenKelebihan(target, pick);
		const sisaSrc = suggested ? komponenSisa(suggested, pick) : 0;
		setNominal(kurang > 0 ? String(Math.min(kurang, sisaSrc || kurang)) : "");
		setAlasan(kurang > 0 ? `Menutup over ${PAGU_KOMPONEN_LABEL[pick]} ${target.plat}` : "");
		setOpen(true);
	}
	function submitTransfer() {
		if (!canManageMaster) {
			toast.error("Hanya admin armada yang boleh redistribusi pagu");
			return;
		}
		const n = Number(String(nominal).replace(/\D/g, ""));
		const res = transferSubsidy({
			fromVehicleId: fromId,
			toVehicleId: toId,
			komponen,
			nominal: n,
			tanggal,
			alasan,
			nomorDokumen: `RT-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(subsidies.length + 1).padStart(3, "0")}`,
			status: "disetujui"
		});
		if (!res.ok) {
			toast.error(res.error);
			return;
		}
		toast.success("Redistribusi pagu disimpan", { description: `${platOf(vehicles, fromId)} → ${platOf(vehicles, toId)} · ${formatRp(n)}` });
		setOpen(false);
	}
	const riwayat = (0, import_react.useMemo)(() => [...subsidies].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [subsidies]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wider text-accent",
						children: "Anggaran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight",
						children: "Redistribusi Sisa Pagu"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-2xl text-sm text-fg-muted",
						children: "Unit yang melebihi pagu bisa ditutup dengan sisa pagu unit lain. Total anggaran dinas tidak bertambah — hanya redistribusi antar unit."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => openTransfer(overUnits[0] ?? vehicles[0]),
					disabled: !vehicles.length,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, { className: "size-4" }), "Transfer subsidi"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Unit over budget",
						value: `${overUnits.length} unit`,
						icon: TriangleAlert,
						tone: "danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total kelebihan",
						value: formatRp(totalOver),
						icon: TriangleAlert,
						tone: "danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Unit masih bersisa",
						value: `${sisaUnits.length} unit`,
						icon: Wallet,
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Sisa yang bisa disubsidi",
						value: formatRp(totalSisa),
						icon: Wallet,
						tone: "success"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [[
					["over", `Over (${overUnits.length})`],
					["sisa", `Bersisa (${sisaUnits.length})`],
					["riwayat", `Riwayat (${riwayat.length})`]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: cn("rounded-full px-3 py-1.5 text-sm font-medium transition-colors", tab === id ? "bg-accent text-accent-fg" : "bg-bg-subtle text-fg-muted hover:text-fg"),
					children: label
				}, id)), tab !== "riwayat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative ml-auto w-full sm:w-64",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Cari plat / merk…",
						className: "pl-8"
					})]
				})]
			}),
			tab === "over" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Unit over budget"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Kelebihan terpakai dibanding pagu. Ambil sisa dari unit lain." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 font-medium",
								children: "Plat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Unit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Terpakai"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Pagu"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Kelebihan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Komponen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-3 py-2.5 font-medium" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [shownOver.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 7,
						className: "px-4 py-10 text-center text-fg-muted",
						children: "Tidak ada unit over budget."
					}) }), shownOver.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/kendaraan/$id",
									params: { id: v.id },
									className: "font-semibold text-accent hover:underline",
									children: v.plat
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-medium",
									children: [
										v.merk,
										" ",
										v.jenis
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: v.status })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular",
								children: formatRp(v.terpakai)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular text-fg-muted",
								children: formatRp(v.anggaran)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular font-semibold text-danger",
								children: formatRp(v.kelebihan)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-1",
									children: [
										v.kelebihanBbm > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "danger",
											children: ["BBM ", formatRp(v.kelebihanBbm)]
										}),
										v.kelebihanPkb > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "danger",
											children: ["PKB ", formatRp(v.kelebihanPkb)]
										}),
										v.kelebihanPemeliharaan > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "danger",
											children: ["Pelihara ", formatRp(v.kelebihanPemeliharaan)]
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => openTransfer(v),
									children: "Ambil subsidi"
								})
							})
						]
					}, v.id))] })]
				})
			})] }),
			tab === "sisa" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Unit yang masih bersisa"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Sumber potensial subsidi bersilang per komponen." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[680px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 font-medium",
								children: "Plat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Unit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Sisa BBM"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Sisa PKB"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Sisa pelihara"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Progress"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [shownSisa.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 6,
						className: "px-4 py-10 text-center text-fg-muted",
						children: "Tidak ada unit bersisa."
					}) }), shownSisa.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 font-semibold",
								children: v.plat
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3 text-fg-muted",
								children: [
									v.merk,
									" ",
									v.jenis
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular",
								children: formatRp(v.sisaBbm)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular",
								children: formatRp(v.sisaPkb)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular",
								children: formatRp(v.sisaPemeliharaan)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 min-w-[8rem]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
									progress: v.progress,
									size: "sm"
								})
							})
						]
					}, v.id))] })]
				})
			})] }),
			tab === "riwayat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Riwayat subsidi bersilang"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Setiap transfer tercatat. Bisa dibatalkan." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 font-medium",
								children: "Tanggal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Dari"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Ke"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Komponen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium text-right",
								children: "Nominal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 font-medium",
								children: "Alasan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-3 py-2.5 font-medium" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [riwayat.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 7,
						className: "px-4 py-10 text-center text-fg-muted",
						children: "Belum ada transfer subsidi."
					}) }), riwayat.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular",
								children: formatDateShort(s.tanggal)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 font-medium",
								children: platOf(vehicles, s.fromVehicleId)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 font-medium",
								children: platOf(vehicles, s.toVehicleId)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "info",
									children: PAGU_KOMPONEN_LABEL[s.komponen]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right tabular font-semibold",
								children: formatRp(s.nominal)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-fg-muted max-w-[14rem] truncate",
								children: s.alasan || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => {
										undoSubsidy(s.id);
										toast.success("Transfer subsidi dibatalkan");
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-3.5" }), "Batal"]
								})
							})
						]
					}, s.id))] })]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open,
				onOpenChange: setOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Transfer subsidi bersilang" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Pindahkan sisa pagu dari unit sumber ke unit tujuan. Total anggaran tidak berubah." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Unit tujuan (yang butuh)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: toId,
										onValueChange: setToId,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Pilih unit…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: vehicles.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
											value: v.id,
											children: [
												v.plat,
												" — ",
												v.merk,
												" ",
												v.kelebihan > 0 ? `(over ${formatRp(v.kelebihan)})` : ""
											]
										}, v.id)) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Komponen" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: komponen,
											onValueChange: (v) => setKomponen(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: KOMPONEN.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
												value: k,
												children: [PAGU_KOMPONEN_LABEL[k], need && komponen === k ? "" : ""]
											}, k)) })]
										}),
										toVeh && need > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-danger",
											children: ["Kelebihan komponen ini: ", formatRp(need)]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Unit sumber (yang bersisa)" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: fromId,
											onValueChange: setFromId,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Pilih unit sumber…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: sumberOpsi.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
												value: v.id,
												children: [
													v.plat,
													" — sisa ",
													formatRp(komponenSisa(v, komponen))
												]
											}, v.id)) })]
										}),
										fromVeh && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-fg-muted",
											children: ["Maksimal transfer: ", formatRp(maxTransfer)]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Nominal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											inputMode: "numeric",
											value: nominal,
											onChange: (e) => setNominal(e.target.value),
											placeholder: "0"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Tanggal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: tanggal,
											onChange: (e) => setTanggal(e.target.value)
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Alasan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										value: alasan,
										onChange: (e) => setAlasan(e.target.value),
										rows: 2,
										placeholder: "Contoh: unit tujuan over servis mesin"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setOpen(false),
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: submitTransfer,
							children: "Simpan transfer"
						})] })
					]
				})
			})
		]
	});
}
//#endregion
export { SubsidiPage as component };
