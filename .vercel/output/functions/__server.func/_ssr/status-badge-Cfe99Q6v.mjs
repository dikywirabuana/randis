import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { o as STATUS_LABELS } from "./types-ow_GVsyo.mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/status-badge-Cfe99Q6v.js
var import_jsx_runtime = require_jsx_runtime();
var variantMap = {
	belum: "default",
	sebagian: "warning",
	habis: "danger",
	over: "danger"
};
function StatusBadge({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: variantMap[status],
		children: STATUS_LABELS[status]
	});
}
//#endregion
export { StatusBadge as t };
