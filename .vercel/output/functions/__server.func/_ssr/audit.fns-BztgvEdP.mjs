import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit.fns-BztgvEdP.js
var logAudit = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("c39f2675c4d567c7393027fcc971d70d8bb9febb789271abc6d8694d30548bf5"));
var listAuditLogs = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("96397504d040cac811b40fcee05c08c488acfc12f7f4e0592d89e7064f8a871f"));
//#endregion
export { logAudit as n, listAuditLogs as t };
