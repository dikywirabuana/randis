import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps-script.fns-BOHLOpr0.js
var pushAppsScript = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	url: String(data.url ?? ""),
	payload: String(data.payload ?? "")
})).handler(createSsrRpc("71eb4ab9bbd8e781b0ee43f96cd913be22a1c9439198b3af46abdf2700cbe786"));
var pullAppsScript = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({ url: String(data.url ?? "") })).handler(createSsrRpc("f8da30dd8c8515f64722c8bc5422aa9b936df029edb7b216a7f638a7e9dd5fea"));
//#endregion
export { pullAppsScript, pushAppsScript };
