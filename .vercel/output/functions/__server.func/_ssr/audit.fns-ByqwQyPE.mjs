import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit.fns-ByqwQyPE.js
var logAudit_createServerFn_handler = createServerRpc({
	id: "c39f2675c4d567c7393027fcc971d70d8bb9febb789271abc6d8694d30548bf5",
	name: "logAudit",
	filename: "src/lib/server/audit.fns.ts"
}, (opts) => logAudit.__executeServer(opts));
var logAudit = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(logAudit_createServerFn_handler, async ({ context, data }) => {
	const { handleLogAudit } = await import("./audit.server-n5jTB9CL.mjs");
	return handleLogAudit(context.userId, data);
});
var listAuditLogs_createServerFn_handler = createServerRpc({
	id: "96397504d040cac811b40fcee05c08c488acfc12f7f4e0592d89e7064f8a871f",
	name: "listAuditLogs",
	filename: "src/lib/server/audit.fns.ts"
}, (opts) => listAuditLogs.__executeServer(opts));
var listAuditLogs = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(listAuditLogs_createServerFn_handler, async ({ context }) => {
	const { handleListAuditLogs } = await import("./audit.server-n5jTB9CL.mjs");
	const bearer = context.bearerToken;
	return handleListAuditLogs(context.userId, bearer);
});
//#endregion
export { listAuditLogs_createServerFn_handler, logAudit_createServerFn_handler };
