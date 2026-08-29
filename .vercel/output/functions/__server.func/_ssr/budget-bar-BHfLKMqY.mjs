import "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { o as cn } from "./card-DSiLD0ZS.mjs";
import { n as Root, t as Indicator } from "../_libs/radix-ui__react-progress.mjs";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function Progress({ className, value, indicatorClassName, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
		className: cn("relative h-2.5 w-full overflow-hidden rounded-full bg-bg-subtle", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Indicator, {
			className: cn("h-full w-full flex-1 rounded-full bg-accent transition-transform duration-300", indicatorClassName),
			style: { transform: `translateX(-${100 - (value || 0)}%)` }
		})
	});
}
function BudgetBar({ progress, className, showLabel = true, size = "md" }) {
	const indicator = progress >= 100 ? "bg-danger" : progress >= 70 ? "bg-warning" : "bg-accent";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex items-center gap-3", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
			value: Math.min(100, progress),
			className: cn(size === "sm" && "h-1.5", size === "lg" && "h-3"),
			indicatorClassName: indicator
		}), showLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "tabular text-xs font-medium text-fg-muted w-10 text-right shrink-0",
			children: [progress, "%"]
		})]
	});
}
//#endregion
export { BudgetBar as t };
