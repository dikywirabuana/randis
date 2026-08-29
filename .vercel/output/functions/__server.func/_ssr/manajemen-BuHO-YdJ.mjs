import { o as __toESM } from "../_runtime.mjs";
import { o as formatRp, s as formatRpShort } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-DSiLD0ZS.mjs";
import { r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { i as CATEGORY_LABELS } from "./types-ow_GVsyo.mjs";
import { E as officialRekening, M as useFleetStore, p as computeDefaultDueDates, t as ASSET_GROUPS, x as hitungPaguBbm } from "./store-CuUFAphE.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { C as Pencil, S as Plus, u as Trash2 } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-i9JyS93u.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
import { t as ReadOnlyBanner } from "./admin-only-C7rcTIDh.mjs";
import { t as useCurrentUser } from "./use-current-user-CbxAQZhM.mjs";
import { n as logAudit } from "./audit.fns-BztgvEdP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/manajemen-BuHO-YdJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EMPTY_FORM = {
	merk: "",
	jenis: "",
	tahun: String((/* @__PURE__ */ new Date()).getFullYear()),
	plat: "",
	pemegang: "",
	kategori: "r2_dinas",
	kodeRekening: "5.1.02.03.02.0038",
	paguBbm: "",
	paguPkb: "",
	paguPemeliharaan: "",
	bbmHargaPerLiter: "",
	bbmLiterPerBulan: "",
	bbmVolumeBulan: "",
	pajakJatuhTempo: "",
	stnkJatuhTempo: ""
};
var KODE_BY_KATEGORI = {
	r2_dinas: officialRekening("r2_dinas").kodeRekening,
	r4_eselon: officialRekening("r4_eselon").kodeRekening,
	r4_operasional: officialRekening("r4_operasional").kodeRekening,
	motoris: officialRekening("motoris").kodeRekening,
	r6_operasional: officialRekening("r6_operasional").kodeRekening
};
function ManajemenPage() {
	const vehicles = useFleetStore((s) => s.vehicles);
	const addVehicle = useFleetStore((s) => s.addVehicle);
	const updateVehicle = useFleetStore((s) => s.updateVehicle);
	const deleteVehicle = useFleetStore((s) => s.deleteVehicle);
	const resetData = useFleetStore((s) => s.resetData);
	const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
	const applyUnitAnggaran = useFleetStore((s) => s.applyUnitAnggaran);
	const { canManageMaster, canReset } = useAccess();
	useCurrentUser();
	const isSuperAdmin = canReset;
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(EMPTY_FORM);
	const [q, setQ] = (0, import_react.useState)("");
	const [unitDraft, setUnitDraft] = (0, import_react.useState)(unitAnggaran);
	const list = (0, import_react.useMemo)(() => {
		const query = q.trim().toLowerCase();
		const sorted = [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id"));
		if (!query) return sorted;
		return sorted.filter((v) => `${v.plat} ${v.merk} ${v.jenis} ${v.pemegang}`.toLowerCase().includes(query));
	}, [vehicles, q]);
	function openCreate() {
		setEditing(null);
		const due = computeDefaultDueDates("new", (/* @__PURE__ */ new Date()).getFullYear());
		setForm({
			...EMPTY_FORM,
			paguPemeliharaan: String(unitAnggaran.r2_dinas || ""),
			pajakJatuhTempo: due.pajakJatuhTempo,
			stnkJatuhTempo: due.stnkJatuhTempo
		});
		setOpen(true);
	}
	function openEdit(v) {
		setEditing(v);
		setForm({
			merk: v.merk,
			jenis: v.jenis,
			tahun: String(v.tahun),
			plat: v.plat,
			pemegang: v.pemegang,
			kategori: v.kategori,
			kodeRekening: v.kodeRekening,
			paguBbm: String(v.paguBbm || ""),
			paguPkb: String(v.paguPkb || ""),
			paguPemeliharaan: String(v.paguPemeliharaan || ""),
			bbmHargaPerLiter: String(v.bbmHargaPerLiter || ""),
			bbmLiterPerBulan: String(v.bbmLiterPerBulan || ""),
			bbmVolumeBulan: String(v.bbmVolumeBulan || ""),
			pajakJatuhTempo: v.pajakJatuhTempo?.slice(0, 10) ?? "",
			stnkJatuhTempo: v.stnkJatuhTempo?.slice(0, 10) ?? ""
		});
		setOpen(true);
	}
	function handleSave() {
		if (!canManageMaster) {
			toast.error("Hanya admin yang boleh mengubah kendaraan");
			return;
		}
		if (!form.merk.trim() || !form.jenis.trim() || !form.plat.trim()) {
			toast.error("Merk, jenis, dan plat wajib diisi");
			return;
		}
		const tahun = Number(form.tahun);
		const paguBbm = Number(String(form.paguBbm).replace(/\D/g, "")) || 0;
		const paguPkb = Number(String(form.paguPkb).replace(/\D/g, "")) || 0;
		const paguPemeliharaan = Number(String(form.paguPemeliharaan).replace(/\D/g, "")) || 0;
		const anggaran = paguBbm + paguPkb + paguPemeliharaan;
		if (!tahun || tahun < 1980) {
			toast.error("Tahun tidak valid");
			return;
		}
		if (anggaran <= 0) {
			toast.error("Isi minimal satu komponen pagu (BBM, PKB, atau pemeliharaan)");
			return;
		}
		const defaults = computeDefaultDueDates(editing?.id ?? form.plat, tahun);
		const rek = officialRekening(form.kategori);
		const payload = {
			merk: form.merk.trim().toUpperCase(),
			jenis: form.jenis.trim(),
			tahun,
			plat: form.plat.trim().toUpperCase(),
			pemegang: form.pemegang.trim(),
			kategori: form.kategori,
			kodeRekening: rek.kodeRekening,
			kodeSubKegiatan: rek.kodeSubKegiatan,
			anggaran,
			paguBbm,
			paguPkb,
			paguPemeliharaan,
			bbmHargaPerLiter: Number(String(form.bbmHargaPerLiter).replace(/\D/g, "")) || 0,
			bbmLiterPerBulan: Number(String(form.bbmLiterPerBulan).replace(/\D/g, "")) || 0,
			bbmVolumeBulan: Number(String(form.bbmVolumeBulan).replace(/\D/g, "")) || 0,
			pajakJatuhTempo: form.pajakJatuhTempo || defaults.pajakJatuhTempo,
			stnkJatuhTempo: form.stnkJatuhTempo || defaults.stnkJatuhTempo
		};
		if (editing) {
			updateVehicle(editing.id, payload);
			toast.success("Kendaraan diperbarui");
		} else {
			addVehicle(payload);
			toast.success("Kendaraan ditambahkan");
		}
		setOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadOnlyBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wider text-accent",
						children: "Master Data"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight",
						children: "Manajemen Kendaraan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-fg-muted",
						children: [
							"Tambah, ubah, atau hapus data armada · ",
							vehicles.length,
							" unit"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [isSuperAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => {
							if (window.prompt("Pulihkan data awal 2026 akan menghapus semua perubahan.\nKetik RESET untuk konfirmasi:") !== "RESET") {
								toast.message("Dibatalkan");
								return;
							}
							resetData();
							logAudit({ data: {
								action: "RESET_SEED",
								entityType: "fleet"
							} }).catch(() => null);
							toast.success("Data dikembalikan ke seed awal 2026");
						},
						children: "Pulihkan Data Awal 2026"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "accent",
						onClick: openCreate,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Tambah Kendaraan"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Jatah pemeliharaan per unit"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-fg-muted",
						children: "Hanya mengubah pagu pemeliharaan. Pagu BBM tetap dari harga × liter × bulan, PKB tetap dari pajak unit. Total unit = BBM + PKB + pemeliharaan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-5",
						children: ASSET_GROUPS.map((g) => {
							const n = vehicles.filter((v) => v.kategori === g.id).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: `unit-${g.id}`,
									children: [
										g.short,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-normal text-fg-muted",
											children: [
												"(",
												n,
												" unit)"
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: `unit-${g.id}`,
									inputMode: "numeric",
									value: unitDraft[g.id] ? String(unitDraft[g.id]) : "",
									onChange: (e) => {
										const val = Number(String(e.target.value).replace(/\D/g, ""));
										setUnitDraft((d) => ({
											...d,
											[g.id]: val || 0
										}));
									}
								})]
							}, g.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "accent",
						onClick: () => {
							applyUnitAnggaran(unitDraft);
							toast.success("Jatah pemeliharaan diterapkan ke semua unit");
						},
						children: "Terapkan ke semua unit"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex-row items-center justify-between gap-3 space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Daftar Master"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "max-w-xs",
					placeholder: "Cari...",
					value: q,
					onChange: (e) => setQ(e.target.value)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto px-0 pb-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[880px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase tracking-wide text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-5 py-3 font-medium",
								children: "Plat"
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
								children: "Pajak"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium",
								children: "STNK"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-right",
								children: "Anggaran"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3 font-medium text-right",
								children: "Aksi"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: list.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-3 font-semibold",
								children: v.plat
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: v.merk }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-fg-muted",
									children: v.jenis
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 tabular",
								children: v.tahun
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-xs text-fg-muted tabular",
								children: v.pajakJatuhTempo || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3 text-xs text-fg-muted tabular",
								children: v.stnkJatuhTempo || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-3 text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "tabular font-medium",
									children: formatRp(v.anggaran)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-fg-muted",
									children: [
										"BBM ",
										formatRpShort(v.paguBbm),
										" · PKB ",
										formatRpShort(v.paguPkb),
										" · Pelihara",
										" ",
										formatRpShort(v.paguPemeliharaan)
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon-sm",
										onClick: () => openEdit(v),
										"aria-label": "Edit",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon-sm",
										className: "text-fg-subtle hover:text-danger",
										onClick: () => {
											if (confirm(`Hapus ${v.plat}? Riwayat pemakaian ikut terhapus.`)) {
												deleteVehicle(v.id);
												toast.success("Kendaraan dihapus");
											}
										},
										"aria-label": "Hapus",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
									})]
								})
							})
						]
					}, v.id)) })]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open,
				onOpenChange: setOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90dvh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: editing ? "Edit Kendaraan" : "Tambah Kendaraan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: editing ? `Ubah data ${editing.plat}` : "Isi data kendaraan dinas baru" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Merk",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.merk,
											onChange: (e) => setForm((f) => ({
												...f,
												merk: e.target.value
											})),
											placeholder: "TOYOTA"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Jenis",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.jenis,
											onChange: (e) => setForm((f) => ({
												...f,
												jenis: e.target.value
											})),
											placeholder: "Avanza A/T"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Tahun",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: form.tahun,
											onChange: (e) => setForm((f) => ({
												...f,
												tahun: e.target.value
											}))
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Plat Nomor",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: form.plat,
											onChange: (e) => setForm((f) => ({
												...f,
												plat: e.target.value
											})),
											placeholder: "A 1234 Z"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Pemegang",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.pemegang,
										onChange: (e) => setForm((f) => ({
											...f,
											pemegang: e.target.value
										})),
										placeholder: "Nama pejabat / unit"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Kategori",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: form.kategori,
										onValueChange: (val) => setForm((f) => {
											const kategori = val;
											return {
												...f,
												kategori,
												kodeRekening: KODE_BY_KATEGORI[kategori],
												paguPemeliharaan: String(unitAnggaran[kategori] || f.paguPemeliharaan)
											};
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.keys(CATEGORY_LABELS).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: k,
											children: CATEGORY_LABELS[k]
										}, k)) })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Kode Rekening (RUP)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: officialRekening(form.kategori).kodeRekening,
											readOnly: true
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Sub Kegiatan",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: officialRekening(form.kategori).kodeSubKegiatan,
											readOnly: true
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] leading-snug text-fg-muted",
									children: officialRekening(form.kategori).subKegiatanNama
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Pagu BBM (Rp)",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.paguBbm,
												onChange: (e) => setForm((f) => ({
													...f,
													paguBbm: e.target.value
												})),
												placeholder: "2551500"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Pagu PKB / pajak (Rp)",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.paguPkb,
												onChange: (e) => setForm((f) => ({
													...f,
													paguPkb: e.target.value
												})),
												placeholder: "175000"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Pagu pemeliharaan (Rp)",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.paguPemeliharaan,
												onChange: (e) => setForm((f) => ({
													...f,
													paguPemeliharaan: e.target.value
												})),
												placeholder: "2116282"
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[var(--radius-sm)] border border-border bg-bg-subtle/50 px-3 py-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg-muted",
										children: "Pagu total unit = BBM + PKB + pemeliharaan · "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold tabular",
										children: formatRp((Number(String(form.paguBbm).replace(/\D/g, "")) || 0) + (Number(String(form.paguPkb).replace(/\D/g, "")) || 0) + (Number(String(form.paguPemeliharaan).replace(/\D/g, "")) || 0))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Harga BBM / liter",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.bbmHargaPerLiter,
												onChange: (e) => setForm((f) => ({
													...f,
													bbmHargaPerLiter: e.target.value
												})),
												placeholder: "13500"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Liter / bulan",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.bbmLiterPerBulan,
												onChange: (e) => setForm((f) => ({
													...f,
													bbmLiterPerBulan: e.target.value
												})),
												placeholder: "27"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Volume (bulan)",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												inputMode: "numeric",
												value: form.bbmVolumeBulan,
												onChange: (e) => setForm((f) => ({
													...f,
													bbmVolumeBulan: e.target.value
												})),
												placeholder: "7"
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: () => {
										const hitung = hitungPaguBbm({
											bbmHargaPerLiter: Number(String(form.bbmHargaPerLiter).replace(/\D/g, "")) || 0,
											bbmLiterPerBulan: Number(String(form.bbmLiterPerBulan).replace(/\D/g, "")) || 0,
											bbmVolumeBulan: Number(String(form.bbmVolumeBulan).replace(/\D/g, "")) || 0
										});
										if (hitung <= 0) {
											toast.error("Isi harga, liter/bulan, dan volume bulan");
											return;
										}
										setForm((f) => ({
											...f,
											paguBbm: String(hitung)
										}));
										toast.success(`Pagu BBM ${formatRp(hitung)}`);
									},
									children: "Hitung pagu BBM dari formula"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Jatuh tempo pajak tahunan",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: form.pajakJatuhTempo,
											onChange: (e) => setForm((f) => ({
												...f,
												pajakJatuhTempo: e.target.value
											}))
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Jatuh tempo STNK 5 tahunan",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: form.stnkJatuhTempo,
											onChange: (e) => setForm((f) => ({
												...f,
												stnkJatuhTempo: e.target.value
											}))
										})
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
							onClick: handleSave,
							children: "Simpan"
						})] })
					]
				})
			})
		]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: label }), children]
	});
}
//#endregion
export { ManajemenPage as component };
