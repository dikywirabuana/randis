import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { n as persist, r as create } from "../_libs/zustand.mjs";
import { E as Moon, d as Sun } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/theme-toggle-B4yoNFKx.js
var import_jsx_runtime = require_jsx_runtime();
function applyThemeClass(theme) {
	if (typeof document === "undefined") return;
	document.documentElement.classList.toggle("dark", theme === "dark");
}
var useThemeStore = create()(persist((set, get) => ({
	theme: "light",
	setTheme: (theme) => {
		applyThemeClass(theme);
		set({ theme });
	},
	toggleTheme: () => {
		const next = get().theme === "dark" ? "light" : "dark";
		applyThemeClass(next);
		set({ theme: next });
	}
}), {
	name: "dishub-theme",
	onRehydrateStorage: () => (state) => {
		if (state) applyThemeClass(state.theme);
	}
}));
function ThemeToggle({ className }) {
	const theme = useThemeStore((s) => s.theme);
	const toggleTheme = useThemeStore((s) => s.toggleTheme);
	const isDark = theme === "dark";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		type: "button",
		variant: "outline",
		size: "icon-sm",
		className,
		onClick: toggleTheme,
		"aria-label": isDark ? "Aktifkan mode siang" : "Aktifkan mode malam",
		title: isDark ? "Mode siang" : "Mode malam",
		children: isDark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "size-4" })
	});
}
//#endregion
export { applyThemeClass as n, useThemeStore as r, ThemeToggle as t };
