import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { o as cn } from "./card-DSiLD0ZS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lazy-Qb6NHwFd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChartSkeleton({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center justify-center rounded-[var(--radius-md)] bg-bg-subtle/80", className),
		role: "status",
		"aria-label": "Memuat grafik…",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2 w-24 animate-pulse rounded-full bg-border" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2 w-16 animate-pulse rounded-full bg-border/70" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] text-fg-subtle",
					children: "Memuat grafik…"
				})
			]
		})
	});
}
var ChartErrorBoundary = class extends import_react.Component {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	render() {
		if (this.state.failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("flex items-center justify-center text-xs text-fg-muted", this.props.fallbackClass),
			children: "Grafik tidak dapat ditampilkan"
		});
		return this.props.children;
	}
};
function withChartLazy(loader, skeletonClass) {
	const LazyComp = (0, import_react.lazy)(loader);
	return function LazyChartWrapper(props) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartErrorBoundary, {
			fallbackClass: skeletonClass,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartSkeleton, { className: skeletonClass }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyComp, { ...props })
			})
		});
	};
}
var StatusPieChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.StatusPieChart })), "h-48");
var CategoryBarChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.CategoryBarChart })), "h-64");
var MonthlyBarChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.MonthlyBarChart })), "h-72 min-h-[16rem]");
var DamageAreaPieChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.DamageAreaPieChart })), "h-52");
var DamageCostBarChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.DamageCostBarChart })), "h-60");
var DamageMonthLineChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.DamageMonthLineChart })), "h-60");
var UnitMonthlyBarChart = withChartLazy(() => import("./fleet-charts-DwWeElOA.mjs").then((m) => ({ default: m.UnitMonthlyBarChart })), "h-40");
//#endregion
export { MonthlyBarChart as a, DamageMonthLineChart as i, DamageAreaPieChart as n, StatusPieChart as o, DamageCostBarChart as r, UnitMonthlyBarChart as s, CategoryBarChart as t };
