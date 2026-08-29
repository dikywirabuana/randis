import { o as __toESM } from "../_runtime.mjs";
import { o as formatRp, r as formatDate } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { r as useAccess } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { M as useFleetStore } from "./store-CuUFAphE.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as upsertServerUsage } from "./usages.fns-DKb8rSML.mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { Q as CircleCheck, Y as CircleX, p as ShieldCheck } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as nextWorkflow, o as parseWorkflow, r as WORKFLOW_HINTS, t as AttachmentList } from "./attachment-picker-ksiOgPXr.mjs";
import { t as WorkflowBadge } from "./workflow-badge-46v08K9P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verifikasi-Ga6ZY7ur.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	{
		id: "antrian",
		label: "Antrian"
	},
	{
		id: "diajukan",
		label: "Diajukan"
	},
	{
		id: "diverifikasi",
		label: "Diverifikasi"
	},
	{
		id: "draft",
		label: "Draft"
	},
	{
		id: "ditolak",
		label: "Ditolak"
	},
	{
		id: "posted",
		label: "Posted"
	}
];
function VerifikasiPage() {
	const { canVerify, canEdit, isAdmin, roleLabel } = useAccess();
	const usages = useFleetStore((s) => s.usages);
	const vehicles = useFleetStore((s) => s.vehicles);
	const updateUsage = useFleetStore((s) => s.updateUsage);
	const [tab, setTab] = (0, import_react.useState)("antrian");
	const shown = (0, import_react.useMemo)(() => {
		const map = new Map(vehicles.map((v) => [v.id, v]));
		return usages.map((u) => ({
			u,
			v: map.get(u.vehicleId),
			wf: parseWorkflow(u.workflow)
		})).sort((a, b) => (b.u.createdAt || "").localeCompare(a.u.createdAt || ""));
	}, [usages, vehicles]).filter(({ wf }) => {
		if (tab === "antrian") return wf === "diajukan" || wf === "diverifikasi";
		return wf === tab;
	});
	function apply(id, action) {
		const cur = usages.find((x) => x.id === id);
		if (!cur) return;
		const next = nextWorkflow(parseWorkflow(cur.workflow), action);
		if (!next) {
			toast.error("Langkah tidak valid untuk status ini");
			return;
		}
		if (action === "verify" && !canVerify) {
			toast.error("Hanya verifikator / admin yang boleh memverifikasi");
			return;
		}
		if (action === "post" && !isAdmin) {
			toast.error("Hanya admin yang boleh posting (potong pagu)");
			return;
		}
		if ((action === "submit" || action === "revise") && !canEdit) {
			toast.error("Tidak berhak mengajukan");
			return;
		}
		updateUsage(id, { workflow: next });
		const saved = useFleetStore.getState().usages.find((x) => x.id === id);
		if (saved) upsertServerUsage({ data: { usage: saved } }).catch(() => null);
		toast.success(action === "post" ? "Posted — pagu terpotong" : action === "reject" ? "Ditolak" : action === "verify" ? "Diverifikasi" : "Status diperbarui");
	}
	if (!canVerify && !canEdit && !isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-xl font-semibold",
			children: "Akses terbatas"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-sm text-fg-muted",
			children: [
				"Role ",
				roleLabel,
				" hanya melihat laporan. Verifikasi dilakukan operator / verifikator / admin."
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wider text-accent",
					children: "Workflow"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-2xl font-semibold tracking-tight",
					children: "Verifikasi & Posting"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-fg-muted",
					children: "Draft → Diajukan → Diverifikasi → Posted. Hanya status Posted yang memotong pagu."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: tab === t.id ? "accent" : "outline",
					onClick: () => setTab(t.id),
					children: t.label
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [shown.length, " transaksi"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["Peran Anda: ", roleLabel] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-0 divide-y divide-border",
				children: [shown.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-sm text-fg-muted",
					children: "Tidak ada transaksi di tab ini."
				}), shown.map(({ u, v, wf }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/kendaraan/$id",
											params: { id: u.vehicleId },
											className: "font-semibold hover:underline",
											children: v?.plat ?? "—"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkflowBadge, { value: wf })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-fg",
										children: [
											u.jenisServis,
											" · ",
											formatDate(u.tanggal)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-fg-muted",
										children: [
											u.nomorNota,
											" · ",
											WORKFLOW_HINTS[wf],
											u.createdBy ? ` · oleh ${u.createdBy}` : ""
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "tabular font-semibold",
								children: formatRp(u.biaya)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttachmentList, { files: u.attachments }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								wf === "draft" && canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => apply(u.id, "submit"),
									children: "Ajukan"
								}),
								wf === "diajukan" && canVerify && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "accent",
									onClick: () => apply(u.id, "verify"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5" }), "Verifikasi"]
								}),
								(wf === "diajukan" || wf === "diverifikasi") && isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "accent",
									onClick: () => apply(u.id, "post"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }), "Posting"]
								}),
								(wf === "diajukan" || wf === "diverifikasi") && canVerify && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => apply(u.id, "reject"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "size-3.5" }), "Tolak"]
								}),
								wf === "ditolak" && canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => apply(u.id, "revise"),
									children: "Revisi ke draft"
								}),
								wf === "posted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "success",
									children: "Sudah realisasi"
								})
							]
						})
					]
				}, u.id))]
			})] })
		]
	});
}
//#endregion
export { VerifikasiPage as component };
