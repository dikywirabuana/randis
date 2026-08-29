import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime, r as Slot } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { o as cn } from "./card-DSiLD0ZS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/button-BS8uwIzA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]", {
	variants: {
		variant: {
			default: "bg-primary text-primary-fg hover:bg-primary/90",
			accent: "bg-accent text-accent-fg hover:bg-accent/90",
			secondary: "bg-bg-subtle text-fg hover:bg-border",
			outline: "border border-border-strong bg-bg-elevated text-fg hover:bg-bg-subtle",
			ghost: "hover:bg-bg-subtle text-fg",
			danger: "bg-danger text-white hover:bg-danger/90",
			soft: "bg-accent-soft text-accent hover:bg-accent/15"
		},
		size: {
			default: "h-10 px-4 py-2",
			sm: "h-8 rounded-[var(--radius-xs)] px-3 text-xs",
			lg: "h-11 rounded-[var(--radius-md)] px-6",
			icon: "h-10 w-10",
			"icon-sm": "h-8 w-8"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
//#endregion
export { Button as t };
