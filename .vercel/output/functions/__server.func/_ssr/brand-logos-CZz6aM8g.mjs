import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { o as cn } from "./card-DSiLD0ZS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/brand-logos-CZz6aM8g.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var logo_banten_default = "/assets/logo-banten-BAHQkV_5.png";
var logo_kemenhub_default = "/assets/logo-kemenhub-BBUqvfe-.png";
var H = {
	xs: "h-6",
	sm: "h-8",
	md: "h-11",
	lg: "h-14"
};
function SafeLogo({ src, alt, className, fallback }) {
	const [ok, setOk] = (0, import_react.useState)(true);
	if (!ok) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center justify-center rounded-full bg-accent-soft px-2 text-[10px] font-bold text-accent", className),
		"aria-label": alt,
		children: fallback
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		className: cn("w-auto object-contain", className),
		onError: () => setOk(false),
		decoding: "async"
	});
}
function BrandLogos({ size = "md", className }) {
	const h = H[size];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex items-center gap-2 shrink-0", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeLogo, {
			src: logo_banten_default,
			alt: "Lambang Provinsi Banten",
			className: h,
			fallback: "B"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeLogo, {
			src: logo_kemenhub_default,
			alt: "Logo Kementerian Perhubungan",
			className: h,
			fallback: "K"
		})]
	});
}
//#endregion
export { BrandLogos as t };
