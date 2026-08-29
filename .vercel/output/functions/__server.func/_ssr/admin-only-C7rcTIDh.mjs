import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as useIsAdmin } from "./access-context-q0AJXzNN.mjs";
import { f as Shield } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-only-C7rcTIDh.js
var import_jsx_runtime = require_jsx_runtime();
function ReadOnlyBanner() {
	if (useIsAdmin()) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "rounded-[var(--radius-sm)] border border-border bg-bg-subtle px-3 py-2 text-sm text-fg-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "inline size-3.5 mr-1.5 align-text-bottom" }), "Mode lihat. Hanya admin yang boleh mengubah data, menghapus pengisian, atau sinkron ke Google Sheets."]
	});
}
//#endregion
export { ReadOnlyBanner as t };
