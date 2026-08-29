import { o as __toESM } from "../_runtime.mjs";
import { o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { D as pkbNotaKey, M as useFleetStore } from "./store-CuUFAphE.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-BfXkIjKF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pkb-pay-dialog-CrsYFLKz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PkbPayDialog({ vehicle, kind, open, onOpenChange }) {
	const recordPkbPayment = useFleetStore((s) => s.recordPkbPayment);
	const usages = useFleetStore((s) => s.usages);
	const [biaya, setBiaya] = (0, import_react.useState)("");
	const [tanggal, setTanggal] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	(0, import_react.useEffect)(() => {
		if (!open || !vehicle || !kind) return;
		const year = getAnggaranYear();
		const nota = pkbNotaKey(kind, vehicle.id, year);
		const existing = usages.find((u) => u.nomorNota === nota);
		const defaultBiaya = existing?.biaya || (kind === "pkb" ? vehicle.sisaPkb || vehicle.paguPkb : 0);
		setBiaya(defaultBiaya > 0 ? String(defaultBiaya) : "");
		setTanggal(existing?.tanggal || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	}, [
		open,
		vehicle,
		kind,
		usages
	]);
	if (!vehicle || !kind) return null;
	const unit = vehicle;
	const payKind = kind;
	const title = payKind === "pkb" ? "Bayar pajak tahunan (PKB)" : "Biaya ganti STNK 5 tahunan";
	const year = getAnggaranYear();
	function save() {
		const n = Number(String(biaya).replace(/\D/g, ""));
		if (!n || n <= 0) {
			toast.error("Isi nominal yang dibayar");
			return;
		}
		recordPkbPayment(unit.id, {
			kind: payKind,
			biaya: n,
			tanggal
		});
		toast.success(payKind === "pkb" ? "PKB tercatat" : "Biaya STNK tercatat", { description: `${unit.plat} · ${formatRp(n)} memotong pagu PKB` });
		onOpenChange(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					unit.plat,
					" · ",
					unit.merk,
					" ",
					unit.jenis,
					" · TA ",
					year,
					". Nominal mengurangi pagu PKB unit."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-[var(--radius-sm)] border border-border bg-bg-subtle/50 px-3 py-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg-muted",
									children: "Pagu PKB"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular",
									children: formatRp(unit.paguPkb)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg-muted",
									children: "Sudah terpakai"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular",
									children: formatRp(unit.terpakaiPkb)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex justify-between font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sisa PKB" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular text-success",
									children: formatRp(unit.sisaPkb)
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "pkb-tgl",
								children: "Tanggal bayar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pkb-tgl",
								type: "date",
								value: tanggal,
								onChange: (e) => setTanggal(e.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "pkb-biaya",
								children: "Nominal (Rp)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pkb-biaya",
								inputMode: "numeric",
								value: biaya,
								onChange: (e) => setBiaya(e.target.value.replace(/\D/g, "")),
								placeholder: payKind === "pkb" ? String(unit.paguPkb || "") : "0"
							})]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => onOpenChange(false),
					children: "Batal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "accent",
					onClick: save,
					children: "Simpan & potong PKB"
				})] })
			]
		})
	});
}
//#endregion
export { PkbPayDialog as t };
