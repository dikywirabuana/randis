import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { B as FileText, I as Image$1, u as Trash2, w as Paperclip } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-i9JyS93u.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/attachment-picker-ksiOgPXr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_FILES = 3;
var MAX_EDGE = 960;
function uid() {
	return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
async function fileToAttachment(file, kind) {
	const mime = file.type || "application/octet-stream";
	if (mime.startsWith("image/")) {
		const dataUrl = await compressImage(file);
		return {
			id: uid(),
			kind,
			name: file.name,
			mime: "image/jpeg",
			dataUrl
		};
	}
	if (mime === "application/pdf" && file.size <= 4e5) {
		const dataUrl = await readAsDataUrl(file);
		return {
			id: uid(),
			kind,
			name: file.name,
			mime,
			dataUrl
		};
	}
	if (mime === "application/pdf") throw new Error("PDF maksimal 400 KB. Kompres dulu atau unggah foto nota.");
	throw new Error("Hanya foto (JPG/PNG) atau PDF kecil");
}
function canAddAttachment(current) {
	return current.length < MAX_FILES;
}
function readAsDataUrl(file) {
	return new Promise((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => resolve(String(r.result ?? ""));
		r.onerror = () => reject(/* @__PURE__ */ new Error("Gagal membaca berkas"));
		r.readAsDataURL(file);
	});
}
function compressImage(file) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		const url = URL.createObjectURL(file);
		img.onload = () => {
			const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
			const w = Math.max(1, Math.round(img.width * scale));
			const h = Math.max(1, Math.round(img.height * scale));
			const canvas = document.createElement("canvas");
			canvas.width = w;
			canvas.height = h;
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				URL.revokeObjectURL(url);
				reject(/* @__PURE__ */ new Error("Canvas tidak tersedia"));
				return;
			}
			ctx.drawImage(img, 0, 0, w, h);
			URL.revokeObjectURL(url);
			resolve(canvas.toDataURL("image/jpeg", .72));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("Gambar tidak terbaca"));
		};
		img.src = url;
	});
}
var WORKFLOW_LABELS = {
	draft: "Draft",
	diajukan: "Diajukan",
	diverifikasi: "Diverifikasi",
	posted: "Posted",
	ditolak: "Ditolak"
};
var WORKFLOW_HINTS = {
	draft: "Belum diajukan — belum potong pagu",
	diajukan: "Menunggu verifikator — belum potong pagu",
	diverifikasi: "Siap posting admin — belum potong pagu",
	posted: "Masuk realisasi anggaran",
	ditolak: "Ditolak — tidak potong pagu"
};
function parseWorkflow(v) {
	const s = String(v ?? "");
	if (s === "draft" || s === "diajukan" || s === "diverifikasi" || s === "posted" || s === "ditolak") return s;
	return "posted";
}
var ATTACHMENT_KIND_LABELS = {
	nota: "Nota",
	spk: "SPK",
	foto: "Foto",
	bukti: "Bukti bayar"
};
function nextWorkflow(current, action) {
	if (action === "submit" && (current === "draft" || current === "ditolak")) return "diajukan";
	if (action === "verify" && current === "diajukan") return "diverifikasi";
	if (action === "post" && (current === "diverifikasi" || current === "diajukan")) return "posted";
	if (action === "reject" && (current === "diajukan" || current === "diverifikasi")) return "ditolak";
	if (action === "revise" && current === "ditolak") return "draft";
	return null;
}
function AttachmentPicker({ files, onChange, disabled }) {
	const inputRef = (0, import_react.useRef)(null);
	const [kind, setKind] = (0, import_react.useState)("nota");
	async function onPick(list) {
		if (!list?.length) return;
		if (!canAddAttachment(files)) {
			toast.error("Maksimal 3 lampiran per transaksi");
			return;
		}
		try {
			const att = await fileToAttachment(list[0], kind);
			onChange([...files, att]);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal unggah");
		}
		if (inputRef.current) inputRef.current.value = "";
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Lampiran nota / SPK / foto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: kind,
						onValueChange: (v) => setKind(v),
						disabled,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-36",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.keys(ATTACHMENT_KIND_LABELS).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: k,
							children: ATTACHMENT_KIND_LABELS[k]
						}, k)) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						disabled: disabled || !canAddAttachment(files),
						onClick: () => inputRef.current?.click(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-4" }), "Unggah"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: inputRef,
						type: "file",
						accept: "image/*,application/pdf",
						className: "sr-only",
						onChange: (e) => void onPick(e.target.files)
					})
				]
			}),
			files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1.5",
				children: files.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-bg-subtle px-2.5 py-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex min-w-0 items-center gap-1.5 truncate",
						children: [
							f.mime.startsWith("image/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image$1, { className: "size-3.5 shrink-0 text-fg-muted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3.5 shrink-0 text-fg-muted" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-fg-muted",
								children: ATTACHMENT_KIND_LABELS[f.kind]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: f.name
							})
						]
					}), !disabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-danger",
						onClick: () => onChange(files.filter((x) => x.id !== f.id)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
					})]
				}, f.id))
			})
		]
	});
}
function AttachmentList({ files }) {
	if (!files?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: files.map((f) => f.mime.startsWith("image/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: f.dataUrl,
			target: "_blank",
			rel: "noreferrer",
			className: "block",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: f.dataUrl,
				alt: f.name,
				className: "h-16 w-16 rounded-[var(--radius-sm)] border border-border object-cover"
			})
		}, f.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: f.dataUrl,
			download: f.name,
			className: "inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border px-2 py-1 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3.5" }), ATTACHMENT_KIND_LABELS[f.kind]]
		}, f.id))
	});
}
//#endregion
export { nextWorkflow as a, WORKFLOW_LABELS as i, AttachmentPicker as n, parseWorkflow as o, WORKFLOW_HINTS as r, AttachmentList as t };
