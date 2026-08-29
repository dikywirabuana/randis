import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as CardContent, o as cn, t as Card } from "./card-DSiLD0ZS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stat-card-Dax3Pf-L.js
var import_jsx_runtime = require_jsx_runtime();
function StatCard({ label, value, hint, icon: Icon, tone = "default", onClick }) {
	const card = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: cn("overflow-hidden", onClick && "cursor-pointer transition-colors hover:border-accent/50 hover:bg-bg-subtle/40"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-4 md:p-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-fg-muted uppercase tracking-wide",
							children: label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 text-lg md:text-xl font-semibold tabular tracking-tight text-fg truncate",
							children: value
						}),
						hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-fg-subtle",
							children: hint
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]", {
						default: "bg-bg-subtle text-fg-muted",
						accent: "bg-accent-soft text-accent",
						success: "bg-success-soft text-success",
						warning: "bg-warning-soft text-warning",
						danger: "bg-danger-soft text-danger"
					}[tone]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
				})]
			})
		})
	});
	if (!onClick) return card;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: "block w-full text-left",
		children: card
	});
}
//#endregion
export { StatCard as t };
