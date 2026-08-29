import { n as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/middleware-CoA0SCdO.js
/**
* Auth middleware for server functions — verified user id (+ optional preview bearer).
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-Bm2YFrbd.mjs").then((n) => n.n).then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-Dc2y3yQ0.mjs");
	const { requireUserId } = await import("./verify.server-4d9FFoqi.mjs");
	assertSameSiteRequest();
	const bearerToken = context.bearerToken;
	return next({ context: {
		userId: await requireUserId(bearerToken),
		bearerToken
	} });
});
//#endregion
export { authMiddleware as t };
