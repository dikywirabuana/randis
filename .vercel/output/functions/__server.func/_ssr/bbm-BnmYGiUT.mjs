import { o as __toESM } from "../_runtime.mjs";
import { a as formatNumber, c as monthKey, i as formatDateShort, o as formatRp, t as MONTH_NAMES_ID } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { i as useCanEdit, r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { C as isBbmUsage, M as useFleetStore, N as useVehiclesWithStats, S as inferBbmJenis, a as BBM_JENIS_SERVICE, i as BBM_JENIS_LIST, n as BBM_ALERT_LABELS, r as BBM_JENIS_LABELS, t as ASSET_GROUPS, u as buildBbmRow } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { t as StatusBadge } from "./status-badge-Cfe99Q6v.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { S as Plus, _ as Search, z as Fuel } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-i9JyS93u.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
import { a as MonthlyBarChart } from "./lazy-Qb6NHwFd.mjs";
import { t as StatCard } from "./stat-card-Dax3Pf-L.mjs";
import { t as ReadOnlyBanner } from "./admin-only-C7rcTIDh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bbm-BnmYGiUT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		value: "semua",
		label: "Semua"
	},
	{
		value: "belum",
		label: "Belum dipakai"
	},
	{
		value: "sebagian",
		label: "Sebagian"
	},
	{
		value: "hampir",
		label: "Hampir habis"
	},
	{
		value: "habis",
		label: "Pagu habis"
	},
	{
		value: "over_month",
		label: "Lebih jatah bulan"
	}
];
function alertBadge(alert) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: alert === "habis" ? "danger" : alert === "hampir" ? "warning" : alert === "over_month" ? "info" : "success",
		children: BBM_ALERT_LABELS[alert]
	});
}
function BbmPage() {
	const vehicles = useVehiclesWithStats();
	const usages = useFleetStore((s) => s.usages);
	const addUsage = useFleetStore((s) => s.addUsage);
	const bbmHarga = useFleetStore((s) => s.bbmHarga);
	const setBbmHarga = useFleetStore((s) => s.setBbmHarga);
	const canEdit = useCanEdit();
	const { isAdmin } = useAccess();
	const [hargaDraft, setHargaDraft] = (0, import_react.useState)(bbmHarga);
	(0, import_react.useEffect)(() => {
		setHargaDraft(bbmHarga);
	}, [bbmHarga]);
	const [q, setQ] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("semua");
	const [group, setGroup] = (0, import_react.useState)("semua");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [vehicleId, setVehicleId] = (0, import_react.useState)("");
	const [tanggal, setTanggal] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [jenis, setJenis] = (0, import_react.useState)("pertalite");
	const [liter, setLiter] = (0, import_react.useState)("");
	const [harga, setHarga] = (0, import_react.useState)("");
	const [nota, setNota] = (0, import_react.useState)("");
	const [spbu, setSpbu] = (0, import_react.useState)("SPBU Pertamina");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const bbmUsages = (0, import_react.useMemo)(() => usages.filter(isBbmUsage), [usages]);
	const rows = (0, import_react.useMemo)(() => vehicles.map((v) => buildBbmRow(v, bbmUsages)), [vehicles, bbmUsages]);
	const summary = (0, import_react.useMemo)(() => {
		const pagu = rows.reduce((s, r) => s + (r.vehicle.paguBbm || 0), 0);
		const terpakai = rows.reduce((s, r) => s + r.vehicle.terpakaiBbm, 0);
		const literTerpakai = rows.reduce((s, r) => s + r.literTerpakai, 0);
		const literJatah = rows.reduce((s, r) => s + r.literJatah, 0);
		const habis = rows.filter((r) => r.alert === "habis").length;
		const hampir = rows.filter((r) => r.alert === "hampir").length;
		const over = rows.filter((r) => r.alert === "over_month").length;
		return {
			pagu,
			terpakai,
			sisa: Math.max(0, pagu - terpakai),
			progress: pagu > 0 ? Math.min(100, Math.round(terpakai / pagu * 100)) : 0,
			literTerpakai,
			literJatah,
			habis,
			hampir,
			over,
			isi: bbmUsages.length
		};
	}, [rows, bbmUsages.length]);
	const groupCards = (0, import_react.useMemo)(() => ASSET_GROUPS.map((g) => {
		const list = rows.filter((r) => r.vehicle.kategori === g.id);
		const pagu = list.reduce((s, r) => s + r.vehicle.paguBbm, 0);
		const terpakai = list.reduce((s, r) => s + r.vehicle.terpakaiBbm, 0);
		return {
			...g,
			count: list.length,
			pagu,
			terpakai,
			progress: pagu > 0 ? Math.min(100, Math.round(terpakai / pagu * 100)) : 0
		};
	}), [rows]);
	const filtered = (0, import_react.useMemo)(() => {
		const query = q.trim().toLowerCase();
		return rows.filter((r) => {
			if (group !== "semua" && r.vehicle.kategori !== group) return false;
			if (query) {
				if (!`${r.vehicle.plat} ${r.vehicle.merk} ${r.vehicle.jenis} ${r.vehicle.pemegang}`.toLowerCase().includes(query)) return false;
			}
			if (filter === "semua") return true;
			if (filter === "belum") return r.vehicle.progressBbm <= 0;
			if (filter === "sebagian") return r.vehicle.progressBbm > 0 && r.vehicle.progressBbm < 100 && r.alert === "ok";
			if (filter === "habis" || filter === "hampir" || filter === "over_month") return r.alert === filter;
			return true;
		}).sort((a, b) => b.vehicle.progressBbm - a.vehicle.progressBbm || a.vehicle.plat.localeCompare(b.vehicle.plat, "id"));
	}, [
		rows,
		q,
		filter,
		group
	]);
	const monthly = (0, import_react.useMemo)(() => {
		const year = getAnggaranYear();
		const buckets = Array.from({ length: 12 }, (_, i) => ({
			label: MONTH_NAMES_ID[i],
			total: 0,
			key: `${year}-${String(i + 1).padStart(2, "0")}`
		}));
		for (const u of bbmUsages) {
			const k = monthKey(u.tanggal);
			const row = buckets.find((b) => b.key === k);
			if (row) row.total += u.biaya;
		}
		return buckets;
	}, [bbmUsages]);
	const recent = (0, import_react.useMemo)(() => {
		const byId = new Map(vehicles.map((v) => [v.id, v]));
		return [...bbmUsages].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map((u) => ({
			u,
			v: byId.get(u.vehicleId)
		}));
	}, [bbmUsages, vehicles]);
	const selected = vehicles.find((v) => v.id === vehicleId);
	const biayaHitung = (Number(liter) || 0) * (Number(harga) || 0);
	function openForm(id) {
		const v = vehicles.find((x) => x.id === (id || vehicleId)) ?? vehicles[0];
		const nextId = id || v?.id || "";
		const pick = vehicles.find((x) => x.id === nextId);
		setVehicleId(nextId);
		if (pick) {
			const jenisBbm = inferBbmJenis(pick);
			setJenis(jenisBbm);
			const sisaBulan = Math.max(0, (pick.bbmLiterPerBulan || 0) - literBulanFor(pick.id));
			setLiter(String(sisaBulan || pick.bbmLiterPerBulan || ""));
			setHarga(String(bbmHarga[jenisBbm] || pick.bbmHargaPerLiter || ""));
		}
		setTanggal((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		setNota(`ND-${getAnggaranYear()}-BBM-${String(bbmUsages.length + 1).padStart(3, "0")}`);
		setSpbu("SPBU Pertamina");
		setOpen(true);
	}
	function literBulanFor(id) {
		return rows.find((r) => r.vehicle.id === id)?.literBulan ?? 0;
	}
	function onPickVehicle(id) {
		setVehicleId(id);
		const pick = vehicles.find((x) => x.id === id);
		if (!pick) return;
		const jenisBbm = inferBbmJenis(pick);
		setJenis(jenisBbm);
		const sisaBulan = Math.max(0, (pick.bbmLiterPerBulan || 0) - literBulanFor(id));
		setLiter(String(sisaBulan || pick.bbmLiterPerBulan || ""));
		setHarga(String(bbmHarga[jenisBbm] || pick.bbmHargaPerLiter || ""));
	}
	function handleSave() {
		if (!canEdit) {
			toast.error("Akun Anda hanya boleh melihat data");
			return;
		}
		if (!vehicleId || !selected) {
			toast.error("Pilih kendaraan");
			return;
		}
		const literNum = Number(liter);
		const hargaNum = Number(harga);
		if (!literNum || literNum <= 0) {
			toast.error("Volume liter harus lebih dari 0");
			return;
		}
		if (!hargaNum || hargaNum <= 0) {
			toast.error("Harga per liter harus diisi");
			return;
		}
		if (!nota.trim()) {
			toast.error("Nomor nota dinas wajib diisi");
			return;
		}
		const biaya = literNum * hargaNum;
		if (selected.sisaBbm > 0 && biaya > selected.sisaBbm) toast.message("Melebihi sisa pagu BBM", { description: `Sisa ${formatRp(selected.sisaBbm)} · pencatatan ${formatRp(biaya)} tetap disimpan` });
		setBusy(true);
		addUsage({
			vehicleId,
			tanggal,
			kategoriPekerjaan: "bbm",
			jenisServis: BBM_JENIS_SERVICE[jenis],
			nomorNota: nota.trim(),
			biaya,
			spareParts: [],
			bengkel: spbu.trim() || "SPBU Pertamina",
			literBbm: literNum,
			keterangan: `${literNum} liter ${BBM_JENIS_LABELS[jenis]} @ ${formatRp(hargaNum)}`,
			workflow: isAdmin ? "posted" : "diajukan"
		});
		toast.success("Pengisian BBM tersimpan", { description: `${selected.plat} · ${literNum} ltr · ${formatRp(biaya)}` });
		setBusy(false);
		setOpen(false);
	}
	const sortedVehicles = (0, import_react.useMemo)(() => [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id")), [vehicles]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadOnlyBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wider text-accent",
						children: "Komponen RUP · Bahan Bakar"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight",
						children: "Monitoring BBM"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 max-w-2xl text-sm text-fg-muted",
						children: [
							"Jatah tahunan = harga/liter × liter/bulan × volume bulan, sesuai RUP TA",
							" ",
							getAnggaranYear(),
							". Setiap pengisian mengurangi pagu BBM unit."
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "accent",
					onClick: () => openForm(),
					className: "shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Catat Pengisian"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Harga BBM / liter"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Pertalite Rp 13.500 dan Solar Rp 16.500 sesuai RUP 2026. Ubah lalu terapkan ke semua unit — pagu BBM dihitung ulang (harga × liter/bulan × volume bulan)." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
					children: BBM_JENIS_LIST.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `harga-${k}`,
								children: BBM_JENIS_LABELS[k]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: `harga-${k}`,
								inputMode: "numeric",
								value: hargaDraft[k] ? String(hargaDraft[k]) : "",
								placeholder: k === "pertalite" || k === "solar" ? "sesuai RUP" : "isi manual",
								onChange: (e) => {
									const n = Number(String(e.target.value).replace(/\D/g, ""));
									setHargaDraft((d) => ({
										...d,
										[k]: n || 0
									}));
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-fg-muted tabular",
								children: [hargaDraft[k] > 0 ? formatRp(hargaDraft[k]) : "Belum diisi", " / liter"]
							})
						]
					}, k))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setHargaDraft(bbmHarga),
						children: "Batal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "accent",
						onClick: () => {
							setBbmHarga(hargaDraft, true);
							toast.success("Harga BBM diterapkan ke semua unit");
						},
						children: "Simpan & terapkan"
					})]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pagu BBM",
						value: formatRp(summary.pagu),
						hint: `${formatNumber(summary.literJatah)} liter jatah tahunan`,
						icon: Fuel,
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Sudah dipakai",
						value: formatRp(summary.terpakai),
						hint: `${formatNumber(summary.literTerpakai)} liter · ${summary.isi} nota`,
						icon: Fuel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Sisa pagu",
						value: formatRp(summary.sisa),
						hint: `${summary.progress}% terpakai`,
						icon: Fuel,
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Perlu perhatian",
						value: `${summary.habis + summary.hampir + summary.over} unit`,
						hint: `${summary.habis} habis · ${summary.hampir} hampir · ${summary.over} lebih jatah`,
						icon: Fuel,
						tone: summary.habis ? "danger" : summary.hampir || summary.over ? "warning" : "default"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Progress pagu BBM armada"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					summary.progress,
					"% dari pagu ",
					formatRp(summary.pagu)
				] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, { progress: summary.progress }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-5",
				children: groupCards.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setGroup(group === g.id ? "semua" : g.id),
					className: cn("rounded-[var(--radius-md)] border p-3 text-left transition-colors", group === g.id ? "border-accent bg-accent-soft" : "border-border bg-bg-elevated hover:border-accent/40"),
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
							className: "mt-2 text-base font-semibold tabular",
							children: formatRp(g.pagu)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-fg-muted",
							children: [
								g.count,
								" unit · terpakai ",
								formatRp(g.terpakai)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: g.progress,
								size: "sm"
							})
						})
					]
				}, g.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Pagu & realisasi per unit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					filtered.length,
					" unit ditampilkan",
					group !== "semua" ? ` · ${ASSET_GROUPS.find((g) => g.id === group)?.short}` : ""
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full sm:max-w-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Cari plat / merk / pemegang",
						className: "pl-8"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFilter(f.value),
						className: cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", filter === f.value ? "bg-accent text-white" : "bg-bg-subtle text-fg-muted hover:bg-border"),
						children: f.label
					}, f.value))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[960px] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Plat"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-medium",
									children: "Jenis / BBM"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-medium text-right",
									children: "Pagu"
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
									children: "Progress"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-medium text-right",
									children: "Liter"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-medium text-right",
									children: "Bulan ini"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-medium",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-3 py-3 font-medium" })
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 10,
							className: "px-4 py-10 text-center text-fg-muted",
							children: "Tidak ada unit pada filter ini."
						}) }), filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border/70 hover:bg-bg-subtle/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/kendaraan/$id",
										params: { id: r.vehicle.id },
										className: "font-semibold text-accent hover:underline",
										children: r.vehicle.plat
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-fg-muted",
										children: r.vehicle.merk
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "max-w-[12rem] truncate",
										children: r.vehicle.jenis
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-fg-muted",
										children: [
											BBM_JENIS_LABELS[r.jenisBbm],
											" · ",
											formatRp(r.vehicle.bbmHargaPerLiter),
											"/ltr"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 text-right tabular",
									children: formatRp(r.vehicle.paguBbm)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 text-right tabular",
									children: formatRp(r.vehicle.terpakaiBbm)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 text-right tabular text-success",
									children: formatRp(r.vehicle.sisaBbm)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3 min-w-[8rem]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
										progress: r.vehicle.progressBbm,
										size: "sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-0.5 text-[11px] tabular text-fg-muted",
										children: [r.vehicle.progressBbm, "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3 text-right tabular",
									children: [formatNumber(r.literTerpakai), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-fg-muted",
										children: ["/", formatNumber(r.literJatah)]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-3 text-right tabular",
									children: [
										formatNumber(r.literBulan),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-fg-muted",
											children: ["/", formatNumber(r.vehicle.bbmLiterPerBulan)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-fg-muted",
											children: "ltr"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: r.vehicle.progressBbm <= 0 ? "belum" : r.vehicle.progressBbm >= 100 ? "habis" : "sebagian" }), r.alert !== "ok" && alertBadge(r.alert)]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => openForm(r.vehicle.id),
										children: "Isi"
									})
								})
							]
						}, r.vehicle.id))] })]
					})
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Realisasi BBM per bulan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["Akumulasi nota pengisian TA ", getAnggaranYear()] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthlyBarChart, { data: monthly }) })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Pengisian terbaru"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "8 nota BBM terakhir" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "divide-y divide-border",
						children: [recent.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-6 text-center text-sm text-fg-muted",
							children: "Belum ada pengisian BBM."
						}), recent.map(({ u, v }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-sm font-medium",
									children: [
										v?.plat ?? "—",
										" · ",
										u.jenisServis
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-fg-muted",
									children: [
										formatDateShort(u.tanggal),
										u.literBbm ? ` · ${formatNumber(u.literBbm)} ltr` : "",
										u.bengkel ? ` · ${u.bengkel}` : ""
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "shrink-0 text-sm font-semibold tabular",
								children: formatRp(u.biaya)
							})]
						}, u.id))]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open,
				onOpenChange: setOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90dvh] overflow-y-auto sm:max-w-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Catat pengisian BBM" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Volume × harga RUP = biaya. Biaya memotong pagu BBM unit." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Kendaraan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: vehicleId,
										onValueChange: onPickVehicle,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Pilih plat" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: sortedVehicles.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
											value: v.id,
											children: [
												v.plat,
												" — ",
												v.merk,
												" ",
												v.jenis
											]
										}, v.id)) })]
									})]
								}),
								selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[var(--radius-sm)] border border-border bg-bg-subtle/50 p-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-fg-muted",
												children: "Sisa pagu BBM"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold tabular text-success",
												children: formatRp(selected.sisaBbm)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1 flex justify-between text-fg-muted",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jatah bulan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular",
												children: [
													selected.bbmLiterPerBulan,
													" ltr · ",
													formatRp(selected.bbmHargaPerLiter),
													"/ltr"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
												progress: selected.progressBbm,
												size: "sm"
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "bbm-tgl",
											children: "Tanggal"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "bbm-tgl",
											type: "date",
											value: tanggal,
											onChange: (e) => setTanggal(e.target.value)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Jenis BBM" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: jenis,
											onValueChange: (v) => setJenis(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.keys(BBM_JENIS_LABELS).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: k,
												children: BBM_JENIS_LABELS[k]
											}, k)) })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "bbm-liter",
											children: "Volume (liter)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "bbm-liter",
											inputMode: "decimal",
											value: liter,
											onChange: (e) => setLiter(e.target.value.replace(/[^\d.]/g, ""))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "bbm-harga",
											children: "Harga / liter"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "bbm-harga",
											inputMode: "numeric",
											value: harga,
											onChange: (e) => setHarga(e.target.value.replace(/\D/g, ""))
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[var(--radius-sm)] border border-border px-3 py-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg-muted",
										children: "Biaya dihitung "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold tabular",
										children: formatRp(biayaHitung)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "bbm-nota",
											children: "Nomor Nota Dinas"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "bbm-nota",
											value: nota,
											onChange: (e) => setNota(e.target.value)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "bbm-spbu",
											children: "SPBU / Tempat"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "bbm-spbu",
											value: spbu,
											onChange: (e) => setSpbu(e.target.value)
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setOpen(false),
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "accent",
							disabled: busy,
							onClick: handleSave,
							children: "Simpan"
						})] })
					]
				})
			})
		]
	});
}
//#endregion
export { BbmPage as component };
