import { o as formatRp } from "./format-DavcFLih.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as XAxis, c as Bar, d as ResponsiveContainer, f as Tooltip, i as YAxis, l as Pie, n as BarChart, o as Line, r as LineChart, s as CartesianGrid, t as PieChart, u as Cell } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/fleet-charts-DwWeElOA.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Semua komponen Recharts di satu modul — di-lazy-load agar tidak masuk bundle awal.
*/
var tooltipStyle = {
	borderRadius: 8,
	border: "1px solid var(--color-border)",
	background: "var(--color-bg-elevated)",
	color: "var(--color-fg)",
	fontSize: 12
};
function StatusPieChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-48",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
				data,
				dataKey: "value",
				nameKey: "name",
				innerRadius: 48,
				outerRadius: 72,
				paddingAngle: 2,
				children: data.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: entry.color }, entry.name))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
				formatter: (value) => [`${value} unit`, ""],
				contentStyle: tooltipStyle
			})] })
		})
	});
}
function CategoryBarChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-64",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data,
				margin: {
					top: 8,
					right: 8,
					left: 0,
					bottom: 40
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						stroke: "var(--color-border)",
						vertical: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "name",
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						},
						interval: 0,
						angle: -25,
						textAnchor: "end",
						height: 50
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						},
						tickFormatter: (v) => `${Math.round(Number(v) / 1e6)}jt`,
						width: 40
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value) => formatRp(value),
						contentStyle: tooltipStyle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "anggaran",
						name: "Anggaran",
						fill: "#c8ced6",
						radius: [
							4,
							4,
							0,
							0
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "terpakai",
						name: "Terpakai",
						fill: "#0d7377",
						radius: [
							4,
							4,
							0,
							0
						]
					})
				]
			})
		})
	});
}
function MonthlyBarChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-72 min-h-[16rem]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data,
				margin: {
					top: 8,
					right: 8,
					left: 0,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						stroke: "var(--color-border)",
						vertical: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "label",
						tick: {
							fontSize: 12,
							fill: "var(--color-fg-muted)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						tick: {
							fontSize: 11,
							fill: "var(--color-fg-muted)"
						},
						tickFormatter: (v) => `${Math.round(Number(v) / 1e6)}jt`,
						width: 44
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value) => formatRp(value),
						contentStyle: tooltipStyle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "total",
						name: "Pemakaian",
						fill: "#0d7377",
						radius: [
							6,
							6,
							0,
							0
						]
					})
				]
			})
		})
	});
}
function DamageAreaPieChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-52",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
				data,
				dataKey: "value",
				nameKey: "name",
				innerRadius: 48,
				outerRadius: 76,
				paddingAngle: 2,
				children: data.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: e.color }, e.name))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
				formatter: (value, _n, item) => {
					const p = item?.payload;
					return [`${value}x · ${formatRp(p?.biaya ?? 0)}`, ""];
				},
				contentStyle: tooltipStyle
			})] })
		})
	});
}
function DamageCostBarChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-60",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data,
				layout: "vertical",
				margin: {
					left: 8,
					right: 12,
					top: 4,
					bottom: 4
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						stroke: "var(--color-border)",
						horizontal: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						type: "number",
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						},
						tickFormatter: (v) => `${Math.round(Number(v) / 1e6)}jt`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						type: "category",
						dataKey: "name",
						width: 72,
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value) => formatRp(value),
						contentStyle: tooltipStyle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "biaya",
						name: "Biaya",
						fill: "#b42318",
						radius: [
							0,
							4,
							4,
							0
						]
					})
				]
			})
		})
	});
}
function DamageMonthLineChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-60",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
				data,
				margin: {
					left: 0,
					right: 8,
					top: 8,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						stroke: "var(--color-border)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "name",
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						allowDecimals: false,
						tick: {
							fontSize: 10,
							fill: "var(--color-fg-muted)"
						},
						width: 28
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value, name) => name === "biaya" ? formatRp(value) : `${value} event`,
						contentStyle: tooltipStyle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "count",
						name: "count",
						stroke: "#0d7377",
						strokeWidth: 2,
						dot: { r: 3 }
					})
				]
			})
		})
	});
}
function UnitMonthlyBarChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-40",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data,
				margin: {
					top: 4,
					right: 4,
					left: -16,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "label",
						tick: {
							fontSize: 9,
							fill: "var(--color-fg-muted)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						allowDecimals: false,
						tick: {
							fontSize: 9,
							fill: "var(--color-fg-muted)"
						},
						width: 24
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value) => [`${value} event`, "Kerusakan"],
						contentStyle: tooltipStyle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "count",
						fill: "#0d7377",
						radius: [
							3,
							3,
							0,
							0
						]
					})
				]
			})
		})
	});
}
//#endregion
export { CategoryBarChart, DamageAreaPieChart, DamageCostBarChart, DamageMonthLineChart, MonthlyBarChart, StatusPieChart, UnitMonthlyBarChart };
