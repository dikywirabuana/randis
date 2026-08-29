import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { Wt as object, qt as string } from "../_libs/@better-auth/core+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/input-9QQjh02x.js
var $$splitComponentImporter = () => import("./input-C8XMP875.mjs");
var searchSchema = object({ vehicleId: string().optional() });
var Route = createFileRoute("/input")({
	validateSearch: searchSchema,
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
