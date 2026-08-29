import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access.fns-O5SuQ6wl.js
/**
* Client-safe createServerFn wrappers.
* Jangan import @/lib/auth/server, db, atau access.server secara statis.
*/
var syncMyAccess_createServerFn_handler = createServerRpc({
	id: "787af0b40cd4ec360f62923e1f920a7e5cedc9df7468ca5671d1cf52cbec9013",
	name: "syncMyAccess",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => syncMyAccess.__executeServer(opts));
var syncMyAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(syncMyAccess_createServerFn_handler, async ({ context }) => {
	const { buildSnapshot } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return buildSnapshot(context.userId, bearerToken);
});
var listMyNotifications_createServerFn_handler = createServerRpc({
	id: "6e930b9ce8e8df4c3a2abba3e7864fe452555e7f55d8db718a06ad0ac5e28ce6",
	name: "listMyNotifications",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => listMyNotifications.__executeServer(opts));
var listMyNotifications = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMyNotifications_createServerFn_handler, async ({ context }) => {
	const { handleListMyNotifications } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleListMyNotifications(context.userId, bearerToken);
});
var markNotificationRead_createServerFn_handler = createServerRpc({
	id: "b2647ea772916171e346dd1207b17f73d909eb1b6a35ebb364fda792cdd75b02",
	name: "markNotificationRead",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => markNotificationRead.__executeServer(opts));
var markNotificationRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(markNotificationRead_createServerFn_handler, async ({ context, data }) => {
	const { handleMarkNotificationRead } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleMarkNotificationRead(context.userId, data.id, bearerToken);
});
var markAllNotificationsRead_createServerFn_handler = createServerRpc({
	id: "3152b3fc4f05e4fb1bd1777cabade983c86ae0dc9edbdb6632c291b512285564",
	name: "markAllNotificationsRead",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => markAllNotificationsRead.__executeServer(opts));
var markAllNotificationsRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(markAllNotificationsRead_createServerFn_handler, async ({ context }) => {
	const { handleMarkAllNotificationsRead } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleMarkAllNotificationsRead(context.userId, bearerToken);
});
var listPendingUsers_createServerFn_handler = createServerRpc({
	id: "fdf3fa7ec790b711b9eb78ee1c1572a210991e80af0eee64a638ee0cc2ccad3b",
	name: "listPendingUsers",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => listPendingUsers.__executeServer(opts));
var listPendingUsers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listPendingUsers_createServerFn_handler, async ({ context }) => {
	const { handleListPendingUsers } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleListPendingUsers(context.userId, bearerToken);
});
var listAllAppUsers_createServerFn_handler = createServerRpc({
	id: "5f6209c697d909d9903cc94e123d72c92a18ee0bb1669537281f1d34c33b2bb0",
	name: "listAllAppUsers",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => listAllAppUsers.__executeServer(opts));
var listAllAppUsers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAllAppUsers_createServerFn_handler, async ({ context }) => {
	const { handleListAllAppUsers } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleListAllAppUsers(context.userId, bearerToken);
});
var decideUserAccess_createServerFn_handler = createServerRpc({
	id: "9b3a45c87e5d624e210eea08c1daeb3e48bc0b814ff0bf0364a0d09b3ea43888",
	name: "decideUserAccess",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => decideUserAccess.__executeServer(opts));
var decideUserAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(decideUserAccess_createServerFn_handler, async ({ context, data }) => {
	const { handleDecideUserAccess } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleDecideUserAccess(context.userId, data, bearerToken);
});
var setAppointedAdmin_createServerFn_handler = createServerRpc({
	id: "71e31ede4ed65402269b2dcff3d9f3ef49a9c8a90d56394fe94507340d97c635",
	name: "setAppointedAdmin",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => setAppointedAdmin.__executeServer(opts));
var setAppointedAdmin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	email: String(data.email ?? "").trim().toLowerCase(),
	makeAdmin: Boolean(data.makeAdmin)
})).handler(setAppointedAdmin_createServerFn_handler, async ({ context, data }) => {
	const { handleSetAppointedAdmin } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleSetAppointedAdmin(context.userId, data, bearerToken);
});
var setUserRole_createServerFn_handler = createServerRpc({
	id: "4e77edbbb9210f344d39d16685fa9f409f4f4417dbf072bcef8dae4efd63bfea",
	name: "setUserRole",
	filename: "src/lib/server/access.fns.ts"
}, (opts) => setUserRole.__executeServer(opts));
var setUserRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	email: String(data.email ?? "").trim().toLowerCase(),
	role: String(data.role ?? "operator")
})).handler(setUserRole_createServerFn_handler, async ({ context, data }) => {
	const { handleSetUserRole } = await import("./access.server-Cvm4QWU7.mjs");
	const bearerToken = context.bearerToken;
	return handleSetUserRole(context.userId, data, bearerToken);
});
//#endregion
export { decideUserAccess_createServerFn_handler, listAllAppUsers_createServerFn_handler, listMyNotifications_createServerFn_handler, listPendingUsers_createServerFn_handler, markAllNotificationsRead_createServerFn_handler, markNotificationRead_createServerFn_handler, setAppointedAdmin_createServerFn_handler, setUserRole_createServerFn_handler, syncMyAccess_createServerFn_handler };
