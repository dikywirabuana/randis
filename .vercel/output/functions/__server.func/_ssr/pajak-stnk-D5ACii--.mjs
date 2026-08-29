import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pajak-stnk-D5ACii--.js
var $$splitComponentImporter = () => import("./pajak-stnk-CdB_xRKj.mjs");
var TABS = [
	"semua",
	"pajak",
	"stnk"
];
var URGENCIES = [
	"semua",
	"terlambat",
	"segera",
	"mendatang",
	"aman",
	"belum_lunas",
	"sudah_lunas"
];
var Route = createFileRoute("/pajak-stnk")({
	validateSearch: (s) => ({
		tab: TABS.includes(s.tab) ? s.tab : void 0,
		urgency: URGENCIES.includes(s.urgency) ? s.urgency : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
