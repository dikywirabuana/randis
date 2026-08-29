import { o as __toESM } from "../_runtime.mjs";
import { i as formatDateShort, o as formatRp } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { M as useFleetStore } from "./store-CuUFAphE.mjs";
import { u as Trash2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { n as logAudit } from "./audit.fns-BztgvEdP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hapus-pengisian-U0cJ1Kg7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HapusPengisianAdmin() {
	const { canDelete } = useAccess();
	const usages = useFleetStore((s) => s.usages);
	const vehicles = useFleetStore((s) => s.vehicles);
	const deleteUsage = useFleetStore((s) => s.deleteUsage);
	const [q, setQ] = (0, import_react.useState)("");
	const rows = (0, import_react.useMemo)(() => {
		const map = new Map(vehicles.map((v) => [v.id, v]));
		const term = q.trim().toLowerCase();
		return usages.filter((u) => {
			if (!term) return true;
			return (map.get(u.vehicleId)?.plat ?? "").toLowerCase().includes(term) || u.jenisServis.toLowerCase().includes(term) || (u.nomorNota ?? "").toLowerCase().includes(term);
		}).slice(0, 80);
	}, [
		usages,
		vehicles,
		q
	]);
	if (!canDelete) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "hapus-pengisian",
		className: "border-danger/25",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Hapus pengisian (admin)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Hapus catatan servis / BBM / pajak yang salah. Tidak bisa dibatalkan." })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Cari plat / jenis / nota…"
			}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-4 text-center text-sm text-fg-muted",
				children: "Tidak ada pengisian"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-border",
				children: rows.map((u) => {
					const v = vehicles.find((x) => x.id === u.vehicleId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-medium truncate",
								children: [
									v?.plat ?? "—",
									" · ",
									u.jenisServis
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-fg-muted",
								children: [
									formatDateShort(u.tanggal),
									u.nomorNota ? ` · ${u.nomorNota}` : "",
									" · ",
									formatRp(u.biaya)
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							size: "sm",
							className: "text-danger hover:text-danger",
							onClick: () => {
								if (!confirm(`Hapus pengisian ${v?.plat ?? ""} ${u.jenisServis}?`)) return;
								deleteUsage(u.id);
								logAudit({ data: {
									action: "DELETE_USAGE",
									entityType: "usage",
									entityId: u.id,
									after: {
										plat: v?.plat,
										jenis: u.jenisServis,
										biaya: u.biaya
									}
								} }).catch(() => null);
								toast.success("Pengisian dihapus");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), "Hapus"]
						})]
					}, u.id);
				})
			})]
		})]
	});
}
//#endregion
export { HapusPengisianAdmin as t };
