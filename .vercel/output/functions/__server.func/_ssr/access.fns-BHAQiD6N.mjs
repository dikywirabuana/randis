import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access.fns-BHAQiD6N.js
/**
* Client-safe createServerFn wrappers.
* Jangan import @/lib/auth/server, db, atau access.server secara statis.
*/
var syncMyAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("787af0b40cd4ec360f62923e1f920a7e5cedc9df7468ca5671d1cf52cbec9013"));
var listMyNotifications = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6e930b9ce8e8df4c3a2abba3e7864fe452555e7f55d8db718a06ad0ac5e28ce6"));
var markNotificationRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("b2647ea772916171e346dd1207b17f73d909eb1b6a35ebb364fda792cdd75b02"));
var markAllNotificationsRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("3152b3fc4f05e4fb1bd1777cabade983c86ae0dc9edbdb6632c291b512285564"));
var listPendingUsers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("fdf3fa7ec790b711b9eb78ee1c1572a210991e80af0eee64a638ee0cc2ccad3b"));
var listAllAppUsers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5f6209c697d909d9903cc94e123d72c92a18ee0bb1669537281f1d34c33b2bb0"));
var decideUserAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("9b3a45c87e5d624e210eea08c1daeb3e48bc0b814ff0bf0364a0d09b3ea43888"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	email: String(data.email ?? "").trim().toLowerCase(),
	makeAdmin: Boolean(data.makeAdmin)
})).handler(createSsrRpc("71e31ede4ed65402269b2dcff3d9f3ef49a9c8a90d56394fe94507340d97c635"));
var setUserRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	email: String(data.email ?? "").trim().toLowerCase(),
	role: String(data.role ?? "operator")
})).handler(createSsrRpc("4e77edbbb9210f344d39d16685fa9f409f4f4417dbf072bcef8dae4efd63bfea"));
//#endregion
export { markAllNotificationsRead as a, syncMyAccess as c, listPendingUsers as i, listAllAppUsers as n, markNotificationRead as o, listMyNotifications as r, setUserRole as s, decideUserAccess as t };
