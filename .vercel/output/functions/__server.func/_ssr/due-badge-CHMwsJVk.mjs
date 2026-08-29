import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { h as dueStatusLabel, m as dueCountdownText } from "./store-CuUFAphE.mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/due-badge-CHMwsJVk.js
var import_jsx_runtime = require_jsx_runtime();
var variantMap = {
	terlambat: "danger",
	segera: "warning",
	mendatang: "info",
	aman: "success"
};
function DueBadge({ status, due, compact }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: variantMap[status],
		className: "whitespace-nowrap",
		children: [compact ? dueStatusLabel(status).split(" ")[0] : dueStatusLabel(status), due && status !== "aman" ? ` · ${dueCountdownText(due)}` : ""]
	});
}
//#endregion
export { DueBadge as t };
