import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/roles-ZXa3iPSI.js
var roles_ZXa3iPSI_exports = /* @__PURE__ */ __exportAll({
	n: () => capsFor,
	r: () => roles_exports,
	t: () => ROLE_LABELS
});
var roles_exports = /* @__PURE__ */ __exportAll$1({
	ROLE_LABELS: () => ROLE_LABELS,
	capsFor: () => capsFor,
	parseRole: () => parseRole
});
var ROLE_LABELS = {
	super_admin: "Super Admin",
	admin: "Admin Armada",
	operator: "Operator",
	verifier: "Verifikator",
	pimpinan: "Pimpinan",
	auditor: "Auditor"
};
function parseRole(v) {
	const s = String(v ?? "");
	if (s === "super_admin" || s === "admin" || s === "operator" || s === "verifier" || s === "pimpinan" || s === "auditor") return s;
	return "operator";
}
function capsFor(role, isSeedAdmin = false) {
	const r = isSeedAdmin ? "super_admin" : role ?? "operator";
	const admin = r === "super_admin" || r === "admin";
	return {
		role: r,
		isAdmin: admin,
		isSuperAdmin: r === "super_admin",
		canEdit: admin || r === "operator",
		canManageMaster: admin,
		canDelete: admin,
		canSync: admin,
		canVerify: admin || r === "verifier",
		canReset: r === "super_admin",
		canViewAudit: admin || r === "auditor" || r === "pimpinan",
		readOnly: r === "pimpinan" || r === "auditor"
	};
}
//#endregion
export { capsFor as n, roles_ZXa3iPSI_exports as r, ROLE_LABELS as t };
