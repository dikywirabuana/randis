import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { i as WORKFLOW_LABELS, o as parseWorkflow } from "./attachment-picker-ksiOgPXr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/workflow-badge-46v08K9P.js
var import_jsx_runtime = require_jsx_runtime();
var VARIANT = {
	draft: "default",
	diajukan: "warning",
	diverifikasi: "info",
	posted: "success",
	ditolak: "danger"
};
function WorkflowBadge({ value }) {
	const wf = parseWorkflow(value);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: VARIANT[wf],
		children: WORKFLOW_LABELS[wf]
	});
}
//#endregion
export { WorkflowBadge as t };
