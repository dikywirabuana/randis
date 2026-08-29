import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usages.fns-DKb8rSML.js
var listServerUsages = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("e2f63d3809a133124d6135175ef4bc24b0419d0326ccda20d1399610dee32ea7"));
var upsertServerUsage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("83b69d8eb1bbcd03eeef6a46fc38b5ad0c1f06a74b108bc2e7240c7386e48eeb"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("6f09f02e34d90084eb9f67b1d19c4a676461dbd0a6073f03e4feb79b4a863c7c"));
//#endregion
export { upsertServerUsage as n, listServerUsages as t };
