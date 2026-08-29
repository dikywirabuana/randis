import { o as __toESM } from "../_runtime.mjs";
import { o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { a as useIsAdmin, i as useCanEdit, r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { a as SPARE_PART_OPTIONS } from "./types-ow_GVsyo.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { M as useFleetStore, S as inferBbmJenis, c as SERVICE_TYPE_BY_KIND, s as SERVICE_KIND_LABELS, v as getVehicleStats } from "./store-CuUFAphE.mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as upsertServerUsage } from "./usages.fns-DKb8rSML.mjs";
import { t as BudgetBar } from "./budget-bar-BHfLKMqY.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { et as Check } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-i9JyS93u.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as AttachmentPicker } from "./attachment-picker-ksiOgPXr.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { t as ReadOnlyBanner } from "./admin-only-C7rcTIDh.mjs";
import { t as useCurrentUser } from "./use-current-user-CbxAQZhM.mjs";
import { t as Route } from "./input-9QQjh02x.mjs";
import { t as Textarea } from "./textarea-CFkiCG6k.mjs";
import { t as HapusPengisianAdmin } from "./hapus-pengisian-U0cJ1Kg7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/input-C8XMP875.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SparePartsPicker({ value, onChange }) {
	const [custom, setCustom] = (0, import_react.useState)("");
	function toggle(part) {
		if (value.includes(part)) onChange(value.filter((p) => p !== part));
		else onChange([...value, part]);
	}
	function addCustom() {
		const name = custom.trim();
		if (!name) return;
		if (!value.includes(name)) onChange([...value, name]);
		setCustom("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-1.5 max-h-44 overflow-y-auto rounded-[var(--radius-md)] border border-border bg-bg p-2",
				children: [SPARE_PART_OPTIONS.map((part) => {
					const active = value.includes(part);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => toggle(part),
						className: cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors", active ? "bg-accent text-accent-fg" : "bg-bg-elevated text-fg-muted border border-border hover:border-border-strong"),
						children: [active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), part]
					}, part);
				}), value.filter((p) => !SPARE_PART_OPTIONS.includes(p)).map((part) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => toggle(part),
					className: "inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), part]
				}, part))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Tambah spare part lain...",
					value: custom,
					onChange: (e) => setCustom(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							addCustom();
						}
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: addCustom,
					children: "Tambah"
				})]
			}),
			value.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-fg-muted",
				children: ["Dipilih: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-fg",
					children: value.join(", ")
				})]
			})
		]
	});
}
var KINDS = Object.keys(SERVICE_TYPE_BY_KIND);
function InputPemakaianPage() {
	const navigate = useNavigate();
	const { vehicleId: preselect } = Route.useSearch();
	const vehicles = useFleetStore((s) => s.vehicles);
	const usages = useFleetStore((s) => s.usages);
	const addUsage = useFleetStore((s) => s.addUsage);
	const bbmHarga = useFleetStore((s) => s.bbmHarga);
	const isAdmin = useIsAdmin();
	const canEdit = useCanEdit();
	const { roleLabel } = useAccess();
	const user = useCurrentUser();
	const [attachments, setAttachments] = (0, import_react.useState)([]);
	const [asDraft, setAsDraft] = (0, import_react.useState)(false);
	const [vehicleId, setVehicleId] = (0, import_react.useState)(preselect ?? "");
	const [tanggal, setTanggal] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [kind, setKind] = (0, import_react.useState)("servis");
	const [jenisServis, setJenisServis] = (0, import_react.useState)(SERVICE_TYPE_BY_KIND.servis[0]);
	const [nomorNota, setNomorNota] = (0, import_react.useState)("");
	const [biaya, setBiaya] = (0, import_react.useState)("");
	const [literBbm, setLiterBbm] = (0, import_react.useState)("");
	const [spareParts, setSpareParts] = (0, import_react.useState)([]);
	const [bengkel, setBengkel] = (0, import_react.useState)("Bengkel Umum Dishub");
	const [kilometer, setKilometer] = (0, import_react.useState)("");
	const [keterangan, setKeterangan] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (preselect) setVehicleId(preselect);
	}, [preselect]);
	(0, import_react.useEffect)(() => {
		const options = SERVICE_TYPE_BY_KIND[kind];
		if (!options.includes(jenisServis)) setJenisServis(options[0]);
	}, [kind, jenisServis]);
	const selected = (0, import_react.useMemo)(() => vehicles.find((v) => v.id === vehicleId), [vehicles, vehicleId]);
	const stats = selected ? getVehicleStats(selected, usages) : null;
	const sortedVehicles = (0, import_react.useMemo)(() => [...vehicles].sort((a, b) => a.plat.localeCompare(b.plat, "id")), [vehicles]);
	const vehicleHistory = (0, import_react.useMemo)(() => {
		if (!vehicleId) return [];
		return usages.filter((u) => u.vehicleId === vehicleId).sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 4);
	}, [usages, vehicleId]);
	const biayaNumPreview = Number(String(biaya).replace(/\D/g, "")) || 0;
	const sisaKomponen = stats ? kind === "bbm" ? stats.sisaBbm : kind === "pajak" ? stats.sisaPkb : stats.sisaPemeliharaan : 0;
	const overBy = stats && biayaNumPreview > 0 ? Math.max(0, biayaNumPreview - sisaKomponen) : 0;
	function handleSubmit(e) {
		e.preventDefault();
		if (!canEdit) {
			toast.error("Akun Anda hanya boleh melihat data");
			return;
		}
		if (!vehicleId) {
			toast.error("Pilih kendaraan terlebih dahulu");
			return;
		}
		if (!nomorNota.trim()) {
			toast.error("Nomor nota dinas wajib diisi");
			return;
		}
		const biayaNum = Number(String(biaya).replace(/\D/g, ""));
		if (!biayaNum || biayaNum <= 0) {
			toast.error("Biaya harus lebih dari 0");
			return;
		}
		const kmNum = kilometer.trim() ? Number(String(kilometer).replace(/\D/g, "")) : void 0;
		const literNum = literBbm.trim() ? Number(String(literBbm).replace(/\D/g, "")) : void 0;
		setSubmitting(true);
		const newId = addUsage({
			vehicleId,
			tanggal,
			kategoriPekerjaan: kind,
			jenisServis,
			nomorNota: nomorNota.trim(),
			biaya: biayaNum,
			spareParts: kind === "bbm" ? [] : spareParts,
			bengkel: kind === "bbm" ? bengkel.trim() || "SPBU Pertamina" : bengkel.trim(),
			kilometer: kmNum && kmNum > 0 ? kmNum : void 0,
			literBbm: kind === "bbm" && literNum && literNum > 0 ? literNum : void 0,
			keterangan: keterangan.trim(),
			workflow: asDraft ? "draft" : isAdmin ? "posted" : "diajukan",
			createdBy: user?.primaryEmail ?? roleLabel,
			attachments
		});
		const saved = useFleetStore.getState().usages.find((u) => u.id === newId);
		if (saved) upsertServerUsage({ data: { usage: saved } }).catch(() => null);
		toast.success(asDraft ? "Disimpan sebagai draft" : isAdmin ? "Posted — pagu terpotong" : "Diajukan — menunggu verifikasi (belum potong pagu)", { description: overBy > 0 ? `${selected?.plat} · Over ${formatRp(overBy)} — tutup lewat subsidi bersilang` : `${selected?.plat} · ${SERVICE_KIND_LABELS[kind]} · ${formatRp(biayaNum)}` });
		setSubmitting(false);
		navigate({
			to: "/kendaraan/$id",
			params: { id: vehicleId }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Transaksi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Input Pemakaian"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-fg-muted",
					children: "Catat servis, perbaikan, ganti part, BBM, dan pajak per unit."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadOnlyBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HapusPengisianAdmin, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Form Catatan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Data tersimpan di riwayat unit dan mengurangi sisa anggaran" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Pilih Kendaraan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: vehicleId,
							onValueChange: setVehicleId,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Pilih plat / merk..." }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: sortedVehicles.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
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
					stats && selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-[var(--radius-md)] border border-border bg-bg p-3 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg-muted",
									children: "Sisa pagu unit"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold tabular text-success",
									children: formatRp(stats.sisa)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
								progress: stats.progress,
								size: "sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 pt-1 text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-fg-muted",
											children: "BBM"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "tabular",
											children: formatRp(stats.sisaBbm)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
											progress: stats.progressBbm,
											size: "sm"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-fg-muted",
											children: "PKB"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "tabular",
											children: formatRp(stats.sisaPkb)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
											progress: stats.progressPkb,
											size: "sm"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-fg-muted",
											children: "Pelihara"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "tabular",
											children: formatRp(stats.sisaPemeliharaan)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetBar, {
											progress: stats.progressPemeliharaan,
											size: "sm"
										})
									] })
								]
							}),
							stats.lastServiceDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-fg-muted",
								children: [
									"Terakhir: ",
									stats.lastServiceJenis,
									" · ",
									stats.lastServiceDate,
									" ·",
									" ",
									stats.usageCount,
									" riwayat"
								]
							}),
							overBy > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[var(--radius-sm)] bg-danger-soft px-2.5 py-2 text-xs text-danger",
								children: [
									"Input ini melebihi sisa pagu ",
									kind === "bbm" ? "BBM" : kind === "pajak" ? "PKB" : "pemeliharaan",
									" sebesar",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: formatRp(overBy)
									}),
									". Tetap bisa disimpan, lalu tutup lewat",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/subsidi",
										className: "underline font-medium",
										children: "subsidi bersilang"
									}),
									"."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "tanggal",
								children: "Tanggal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "tanggal",
								type: "date",
								value: tanggal,
								onChange: (e) => setTanggal(e.target.value),
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Kategori Pekerjaan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: kind,
								onValueChange: (v) => setKind(v),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: k,
									children: SERVICE_KIND_LABELS[k]
								}, k)) })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Jenis Pekerjaan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: jenisServis,
							onValueChange: setJenisServis,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SERVICE_TYPE_BY_KIND[kind].map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: j,
								children: j
							}, j)) })]
						})]
					}),
					kind !== "bbm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Spare Part yang Digunakan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SparePartsPicker, {
							value: spareParts,
							onChange: setSpareParts
						})]
					}),
					kind === "bbm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "liter",
									children: "Volume (liter)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "liter",
									inputMode: "numeric",
									placeholder: selected ? String(selected.bbmLiterPerBulan || 100) : "100",
									value: literBbm,
									onChange: (e) => {
										const n = String(e.target.value).replace(/\D/g, "");
										setLiterBbm(n);
										const liter = Number(n);
										const jenis = selected ? inferBbmJenis(selected) : "pertalite";
										const harga = bbmHarga[jenis] || selected?.bbmHargaPerLiter || 0;
										if (liter > 0 && harga > 0) setBiaya(String(liter * harga));
									}
								}),
								selected && (bbmHarga[inferBbmJenis(selected)] || selected.bbmHargaPerLiter) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-fg-muted",
									children: [
										"Harga ",
										formatRp(bbmHarga[inferBbmJenis(selected)] || selected.bbmHargaPerLiter),
										"/liter · standar ",
										selected.bbmLiterPerBulan,
										" ltr/bulan"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "bengkel-bbm",
								children: "SPBU / Tempat"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "bengkel-bbm",
								placeholder: "SPBU Pertamina",
								value: bengkel,
								onChange: (e) => setBengkel(e.target.value)
							})]
						})]
					}),
					kind !== "bbm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "bengkel",
								children: "Bengkel / Tempat"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "bengkel",
								placeholder: "Bengkel Umum Dishub",
								value: bengkel,
								onChange: (e) => setBengkel(e.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "km",
								children: "Kilometer (opsional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "km",
								inputMode: "numeric",
								placeholder: "45000",
								value: kilometer,
								onChange: (e) => setKilometer(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "nota",
								children: "Nomor Nota Dinas"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "nota",
								placeholder: `ND-${getAnggaranYear()}-xxx`,
								value: nomorNota,
								onChange: (e) => setNomorNota(e.target.value),
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "biaya",
								children: "Biaya (Rp)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "biaya",
								inputMode: "numeric",
								placeholder: "350000",
								value: biaya,
								onChange: (e) => setBiaya(e.target.value),
								required: true
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ket",
							children: "Keterangan / Hasil pekerjaan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "ket",
							placeholder: "Contoh: ganti oli + filter, rem masih bagus, dll.",
							value: keterangan,
							onChange: (e) => setKeterangan(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttachmentPicker, {
						files: attachments,
						onChange: setAttachments,
						disabled: !canEdit
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "size-4 accent-current",
							checked: asDraft,
							disabled: !canEdit,
							onChange: (e) => setAsDraft(e.target.checked)
						}), "Simpan sebagai draft (belum diajukan)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-fg-muted",
						children: asDraft ? "Draft tidak memotong pagu." : isAdmin ? "Admin: langsung Posted dan memotong pagu." : "Operator: masuk antrian Diajukan. Pagu terpotong setelah admin Posting."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => navigate({ to: "/" }),
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "accent",
							disabled: submitting || !canEdit,
							children: "Simpan Riwayat"
						})]
					})
				]
			}) })] }),
			vehicleHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Riwayat terbaru unit ini"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "4 catatan terakhir" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-0 divide-y divide-border",
				children: vehicleHistory.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-3 py-2.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium truncate",
							children: u.jenisServis
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-fg-muted",
							children: [u.tanggal, u.bengkel ? ` · ${u.bengkel}` : ""]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tabular font-semibold shrink-0",
						children: formatRp(u.biaya)
					})]
				}, u.id))
			})] })
		]
	});
}
//#endregion
export { InputPemakaianPage as component };
