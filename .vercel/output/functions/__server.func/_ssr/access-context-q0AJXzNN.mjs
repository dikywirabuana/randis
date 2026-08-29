import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as capsFor, t as ROLE_LABELS } from "./roles-ZXa3iPSI.mjs";
import { a as isAdminEmail } from "./access-kecyWv-c.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-context-q0AJXzNN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEFAULT = {
	access: null,
	isAdmin: false,
	role: "operator",
	roleLabel: ROLE_LABELS.operator,
	canEdit: false,
	canManageMaster: false,
	canDelete: false,
	canSync: false,
	canVerify: false,
	canReset: false,
	canViewAudit: false,
	readOnly: true
};
var AccessContext = (0, import_react.createContext)(DEFAULT);
function AccessProvider({ value, children }) {
	const ctx = (0, import_react.useMemo)(() => {
		const seed = isAdminEmail(value.access?.email);
		const caps = capsFor(value.access?.role, seed);
		const role = seed ? "super_admin" : caps.role;
		const final = capsFor(role, seed);
		return {
			access: value.access,
			isAdmin: final.isAdmin,
			role,
			roleLabel: ROLE_LABELS[role],
			canEdit: final.canEdit,
			canManageMaster: final.canManageMaster,
			canDelete: final.canDelete,
			canSync: final.canSync,
			canVerify: final.canVerify,
			canReset: final.canReset,
			canViewAudit: final.canViewAudit,
			readOnly: final.readOnly
		};
	}, [value.access, value.isAdmin]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessContext.Provider, {
		value: ctx,
		children
	});
}
function useAccess() {
	return (0, import_react.useContext)(AccessContext);
}
function useIsAdmin() {
	return (0, import_react.useContext)(AccessContext).isAdmin;
}
function useCanEdit() {
	return (0, import_react.useContext)(AccessContext).canEdit;
}
function adminFromSnapshot(snap, email) {
	return Boolean(snap?.isAdmin || isAdminEmail(snap?.email) || isAdminEmail(email));
}
//#endregion
export { useIsAdmin as a, useCanEdit as i, adminFromSnapshot as n, useAccess as r, AccessProvider as t };
