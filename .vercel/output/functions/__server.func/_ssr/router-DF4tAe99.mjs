import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { a as isAdminEmail, r as ADMIN_EMAILS_LABEL } from "./access-kecyWv-c.mjs";
import { n as adminFromSnapshot, r as useAccess, t as AccessProvider } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { n as APP_NAME_SHORT, r as APP_ORG, t as APP_NAME } from "./types-ow_GVsyo.mjs";
import { t as anggaranYearLabel } from "./anggaran-year-C0JSAL8a.mjs";
import { j as useFleetHydrated } from "./store-CuUFAphE.mjs";
import { _ as Navigate, c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRoute, l as useRouterState, m as createFileRoute, p as lazyRouteComponent, s as Scripts } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Route$13 } from "../_id-B4Jzcx2T.mjs";
import { D as Menu, H as FileChartColumn, J as ClipboardCheck, M as LogIn, P as LayoutDashboard, W as Download, X as CirclePlus, at as ArrowLeftRight, g as Settings2, h as Share, j as LogOut, l as TrendingUp, m as ShieldAlert, nt as Car, ot as Activity, p as ShieldCheck, q as Clock, rt as Bell, t as X, z as Fuel } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { i as signOut } from "./client-Bm2YFrbd.mjs";
import { n as useCurrentUserState, t as useCurrentUser } from "./use-current-user-CbxAQZhM.mjs";
import { t as Route$14 } from "./input-9QQjh02x.mjs";
import { t as BrandLogos } from "./brand-logos-CZz6aM8g.mjs";
import { n as applyThemeClass, r as useThemeStore, t as ThemeToggle } from "./theme-toggle-B4yoNFKx.mjs";
import { c as syncMyAccess, r as listMyNotifications } from "./access.fns-BHAQiD6N.mjs";
import { t as Route$15 } from "./pajak-stnk-D5ACii--.mjs";
import { i as DriveStatusChip, t as DriveAutoSync } from "./drive-sync-BYEQ9PoU.mjs";
import { t as auth } from "./server-B1YnxK3G.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-DF4tAe99.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AppErrorComponent({ error, reset }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "md" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold text-fg",
				children: "Halaman gagal dibuka"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-fg-muted",
				children: error.message || "Terjadi gangguan sementara. Muat ulang halaman."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					try {
						reset?.();
					} catch {}
					window.location.reload();
				},
				className: "rounded-full bg-accent px-4 py-2 text-sm font-medium text-white",
				children: "Muat ulang"
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
/**
* Top branding bar for deployed apps. Visibility is deploy-controlled via
* VITE_* env (inlined by Vite at build time). Defaults off.
*/
var BANNER_HEIGHT = "2.25rem";
var BANNER_HEIGHT_VAR = "--grok-banner-h";
function readEnv(key) {
	const fromVite = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_DEV_SERVER_HOST": "0.0.0.0"
	}[key];
	if (fromVite !== void 0 && fromVite !== "") return fromVite;
}
function envFlag(key, defaultValue) {
	const raw = readEnv(key);
	if (raw === void 0) return defaultValue;
	const v = raw.trim().toLowerCase();
	if (v === "true" || v === "1" || v === "yes") return true;
	if (v === "false" || v === "0" || v === "no") return false;
	return defaultValue;
}
function RemixIcon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: "14",
		height: "14",
		viewBox: "0 0 14 14",
		fill: "none",
		xmlns: "http://www.w3.org/2000/svg",
		className: "block size-3.5 shrink-0",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M2.85059 3.5C3.42171 3.49757 3.9879 3.74949 4.36816 4.17562C5.82851 5.79822 7.28852 7.42134 8.74886 9.04394C8.91014 9.22468 9.14982 9.3323 9.39201 9.33333C9.39445 9.33335 9.39697 9.33333 9.39941 9.33333C9.69335 9.33354 9.98729 9.34136 10.2812 9.35612L9.50423 8.5791L10.3291 7.75423L12.4915 9.91667L10.3291 12.0791L9.50423 11.2542L10.2812 10.4766C9.98728 10.4914 9.69336 10.4998 9.39941 10.5C9.39371 10.5 9.38802 10.5 9.38232 10.5C8.81697 10.4976 8.25832 10.2462 7.88184 9.82438C6.42149 8.20178 4.96148 6.57866 3.50114 4.95605C3.33823 4.77345 3.09529 4.66561 2.85059 4.66667H1.75V3.5H2.85059Z",
				fill: "#417CFF"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M5.53597 8.52612C5.14663 8.95882 4.75754 9.39174 4.36816 9.82438C3.9879 10.2505 3.42171 10.5024 2.85059 10.5H1.75V9.33333H2.85059C3.09529 9.33439 3.33823 9.22655 3.50114 9.04394C3.91804 8.58073 4.33469 8.11725 4.75155 7.65397L5.53597 8.52612Z",
				fill: "#417CFF"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12.4915 4.08333L10.3291 6.24577L9.50423 5.4209L10.2801 4.64445C9.99185 4.65884 9.70361 4.66667 9.41536 4.66667H9.39941C9.15471 4.66561 8.91177 4.77346 8.74886 4.95605C8.33197 5.41926 7.91473 5.88219 7.49788 6.34546L6.71346 5.47331C7.10279 5.04063 7.49247 4.60825 7.88184 4.17562C8.2621 3.74949 8.8283 3.49757 9.39941 3.5H9.41536C9.7036 3.5 9.99186 3.50726 10.2801 3.52165L9.50423 2.74577L10.3291 1.9209L12.4915 4.08333Z",
				fill: "#417CFF"
			})
		]
	});
}
function CreatedWithGrokBanner() {
	const showBanner = envFlag("VITE_SHOW_BUILT_WITH_GROK", false);
	(0, import_react.useLayoutEffect)(() => {
		if (!showBanner || typeof document === "undefined") return;
		const root = document.documentElement;
		root.style.setProperty(BANNER_HEIGHT_VAR, BANNER_HEIGHT);
		return () => {
			root.style.removeProperty(BANNER_HEIGHT_VAR);
		};
	}, [showBanner]);
	if (!showBanner) return null;
	const projectId = (readEnv("VITE_PROJECT_ID") ?? "").trim();
	const showRemix = envFlag("VITE_ALLOW_FORKING", false) && projectId.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-9 w-full shrink-0",
		"aria-hidden": true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed top-0 left-0 right-0 z-[100] flex h-9 w-full items-center justify-center gap-4 bg-black px-3 text-[13px] leading-none text-white/90",
		"data-created-with-grok-banner": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "https://grok.com?m=build",
				target: "_blank",
				rel: "noopener noreferrer",
				className: "absolute inset-0",
				"aria-label": "Created with Grok"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "relative z-10 pointer-events-none select-none font-medium tracking-tight text-white/80",
				children: "Created with Grok"
			}),
			showRemix ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: `https://grok.com/remix?app_id=${encodeURIComponent(projectId)}`,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "relative z-10 inline-flex h-6 items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-white/15",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemixIcon, {}), "Remix"]
			}) : null
		]
	})] });
}
/**
* After sign-in: non-admin needs approval.
* Admin emails (diqwae@gmail.com, tbrifki001@gmail.com) ALWAYS pass — no request.
*/
function AccessGate({ children, onAccess }) {
	const { user, isPending } = useCurrentUserState();
	const [access, setAccess] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const clientIsAdmin = (0, import_react.useMemo)(() => isAdminEmail(user?.primaryEmail), [user?.primaryEmail]);
	const refresh = (0, import_react.useCallback)(async () => {
		if (!user) {
			setAccess(null);
			setLoading(false);
			onAccess?.(null);
			return;
		}
		if (isAdminEmail(user.primaryEmail)) {
			const adminSnap = {
				userId: user.id,
				email: user.primaryEmail ?? null,
				name: user.displayName ?? null,
				image: user.profileImageUrl ?? null,
				status: "approved",
				isAdmin: true,
				unreadCount: 0
			};
			setAccess(adminSnap);
			onAccess?.(adminSnap);
			setLoading(false);
			setError(null);
			return;
		}
		setLoading((prev) => access ? false : prev);
		setError(null);
		try {
			const snap = await syncMyAccess();
			if (isAdminEmail(snap.email)) {
				const adminSnap = {
					...snap,
					status: "approved",
					isAdmin: true
				};
				setAccess(adminSnap);
				onAccess?.(adminSnap);
			} else {
				setAccess(snap);
				onAccess?.(snap);
			}
		} catch (e) {
			if (!access) setError(e instanceof Error ? e.message : "Gagal memuat status akses");
		} finally {
			setLoading(false);
		}
	}, [user?.id, user?.primaryEmail]);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [user?.id]);
	const isAdminNow = adminFromSnapshot(access, user?.primaryEmail) || clientIsAdmin;
	const wrap = (node) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessProvider, {
		value: {
			access,
			isAdmin: isAdminNow
		},
		children: node
	});
	if (user && clientIsAdmin) return wrap(children);
	if (isPending || loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-fg-muted",
			children: "Memeriksa akses…"
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "max-w-md w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Login diperlukan" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Masuk dengan email/password atau Google untuk menggunakan aplikasi." })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "accent",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						children: "Ke halaman login"
					})
				})
			})]
		})
	});
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "max-w-md w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Gagal memuat akses" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: error })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "accent",
					onClick: () => void refresh(),
					children: "Coba lagi"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => void signOut(),
					children: "Keluar"
				})]
			})]
		})
	});
	if (access?.isAdmin || access?.status === "approved" || isAdminEmail(access?.email)) return wrap(children);
	if (access?.status === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "max-w-md w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-warning-soft text-warning",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Menunggu persetujuan admin" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
						"Akun ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-fg",
							children: access.email || user?.primaryEmail
						}),
						" sudah terdaftar. Akses akan aktif setelah disetujui oleh admin (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-fg",
							children: ADMIN_EMAILS_LABEL
						}),
						")."
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-center text-fg-muted",
					children: "Status diperiksa otomatis. Anda juga bisa memuat ulang."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "accent",
						onClick: () => void refresh(),
						children: "Periksa status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => {
							signOut();
							toast.message("Anda telah keluar");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), "Keluar"]
					})]
				})]
			})]
		})
	});
	if (access?.status === "rejected") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "max-w-md w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Akses ditolak" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
						"Permintaan akses Anda ditolak oleh admin. Hubungi",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-fg",
							children: ADMIN_EMAILS_LABEL
						}),
						" jika ini kesalahan."
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void signOut(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), "Keluar"]
				})
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var ITEMS = [
	{
		to: "/",
		label: "Beranda",
		icon: LayoutDashboard,
		match: (p) => p === "/"
	},
	{
		to: "/kendaraan",
		label: "Armada",
		icon: Car,
		match: (p) => p.startsWith("/kendaraan")
	},
	{
		to: "/input",
		label: "Input",
		icon: CirclePlus,
		match: (p) => p.startsWith("/input"),
		accent: true
	},
	{
		to: "/bbm",
		label: "BBM",
		icon: Fuel,
		match: (p) => p.startsWith("/bbm")
	}
];
/**
* Bottom tab bar for phones — primary destinations within thumb reach.
* “Lainnya” opens the full side drawer (handled by parent via onMore).
*/
function MobileBottomNav({ onMore }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "no-print md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg-elevated/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]",
		"aria-label": "Navigasi utama",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1",
			children: [ITEMS.map(({ to, label, icon: Icon, match, ...rest }) => {
				const accent = "accent" in rest && rest.accent;
				const active = match(pathname);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to,
					className: cn("flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition-colors", active ? "text-accent" : "text-fg-muted"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("flex size-9 items-center justify-center rounded-full transition-colors", accent && "bg-accent text-accent-fg shadow-sm", !accent && active && "bg-accent-soft", !accent && !active && "bg-transparent"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-5", accent && "size-5") })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate max-w-full",
						children: label
					})]
				}, to);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onMore,
				className: "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-fg-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-9 items-center justify-center rounded-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lainnya" })]
			})]
		})
	});
}
function NotificationsBell({ unreadHint, onUnread }) {
	const [unread, setUnread] = (0, import_react.useState)(unreadHint ?? 0);
	const load = (0, import_react.useCallback)(async () => {
		try {
			const n = (await listMyNotifications()).filter((x) => !x.isRead).length;
			setUnread(n);
			onUnread?.(n);
		} catch {}
	}, [onUnread]);
	(0, import_react.useEffect)(() => {
		load();
		const t = setInterval(() => void load(), 9e4);
		return () => clearInterval(t);
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (typeof unreadHint === "number") setUnread(unreadHint);
	}, [unreadHint]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		variant: "ghost",
		size: "icon-sm",
		className: "relative",
		"aria-label": "Notifikasi",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/notifikasi",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white", unread > 0 ? "bg-danger" : "hidden"),
				children: unread > 9 ? "9+" : unread
			})]
		})
	});
}
/** Register service worker for installable PWA (all devices). */
function registerServiceWorker() {
	if (typeof window === "undefined") return;
	if (!("serviceWorker" in navigator)) return;
	window.addEventListener("load", () => {
		navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((err) => {
			console.warn("[pwa] service worker registration failed", err);
		});
	});
}
function isStandaloneDisplay() {
	if (typeof window === "undefined") return false;
	const mql = window.matchMedia("(display-mode: standalone)");
	const iosStandalone = "standalone" in navigator && Boolean(navigator.standalone);
	return mql.matches || iosStandalone;
}
var DISMISS_KEY = "pwa-install-dismissed-v1";
function isIos() {
	if (typeof navigator === "undefined") return false;
	return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
/**
* Banner ajakan instal PWA — disembunyikan di halaman login agar tidak menghalangi tombol.
*/
function PwaInstallPrompt() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [deferred, setDeferred] = (0, import_react.useState)(null);
	const [visible, setVisible] = (0, import_react.useState)(false);
	const [iosHint, setIosHint] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isStandaloneDisplay()) return;
		try {
			if (localStorage.getItem(DISMISS_KEY) === "1") return;
		} catch {}
		const onBip = (e) => {
			e.preventDefault();
			setDeferred(e);
			setVisible(true);
		};
		window.addEventListener("beforeinstallprompt", onBip);
		if (isIos()) {
			const t = window.setTimeout(() => {
				setIosHint(true);
				setVisible(true);
			}, 2500);
			return () => {
				window.removeEventListener("beforeinstallprompt", onBip);
				window.clearTimeout(t);
			};
		}
		return () => window.removeEventListener("beforeinstallprompt", onBip);
	}, []);
	if (pathname === "/login") return null;
	if (!visible) return null;
	async function install() {
		if (!deferred) return;
		await deferred.prompt();
		try {
			await deferred.userChoice;
		} catch {}
		setDeferred(null);
		setVisible(false);
	}
	function dismiss() {
		setVisible(false);
		try {
			localStorage.setItem(DISMISS_KEY, "1");
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "no-print pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-4 md:left-auto md:right-4 md:max-w-sm md:px-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-auto rounded-[var(--radius-lg)] border border-border bg-bg-elevated shadow-md p-3 sm:p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/icons/icon-192.png",
						alt: "",
						className: "size-11 rounded-[var(--radius-md)] shrink-0"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-fg leading-snug",
								children: "Instal aplikasi di perangkat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs text-fg-muted leading-snug",
								children: iosHint ? "Ketuk Bagikan, lalu “Tambah ke Layar Utama” agar bisa dibuka seperti aplikasi." : "Pasang di HP, tablet, atau komputer — buka cepat tanpa browser."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2.5 flex flex-wrap gap-2",
								children: [
									deferred && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "accent",
										onClick: () => void install(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), "Instal"]
									}),
									iosHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-[11px] text-fg-muted",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "size-3.5" }), "Safari → Bagikan → Tambah ke Layar Utama"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: dismiss,
										children: "Nanti"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-fg-subtle hover:text-fg p-1 -mt-1 -mr-1",
						"aria-label": "Tutup",
						onClick: dismiss,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})
				]
			})
		})
	});
}
/**
* Auth state components — plain wrappers around `useCurrentUserState()`.
*/
/** Where `RedirectToSignIn` sends signed-out visitors. */
var SIGN_IN_PATH = "/login";
/** Render children only when a user is present. */
function SignedIn({ children }) {
	const { user } = useCurrentUserState();
	return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
}
/**
* Render children only once we KNOW the visitor is signed out.
*/
function SignedOut({ children }) {
	const { user, isPending } = useCurrentUserState();
	if (isPending || user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function RedirectToSignIn({ to = SIGN_IN_PATH }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to });
}
/**
* Chip identitas + tombol keluar (Bahasa Indonesia).
*/
function UserButton() {
	const user = useCurrentUser();
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Akun";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 min-w-0",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-border",
				onError: (e) => {
					e.currentTarget.style.display = "none";
				}
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium truncate max-w-[9rem]",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void signOut(),
				className: "cursor-pointer text-xs shrink-0 underline-offset-4 opacity-70 hover:underline hover:opacity-100",
				children: "Keluar"
			})
		]
	});
}
var NAV = [
	{
		to: "/",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		to: "/kendaraan",
		label: "Daftar Kendaraan",
		icon: Car
	},
	{
		to: "/analisis",
		label: "Tren Kerusakan",
		icon: Activity
	},
	{
		to: "/pajak-stnk",
		label: "Pajak & STNK",
		icon: ShieldCheck
	},
	{
		to: "/bbm",
		label: "BBM",
		icon: Fuel
	},
	{
		to: "/pimpinan",
		label: "Dashboard Pimpinan",
		icon: TrendingUp
	},
	{
		to: "/verifikasi",
		label: "Verifikasi",
		icon: ClipboardCheck
	},
	{
		to: "/subsidi",
		label: "Redistribusi Pagu",
		icon: ArrowLeftRight
	},
	{
		to: "/input",
		label: "Input Servis",
		icon: CirclePlus
	},
	{
		to: "/notifikasi",
		label: "Notifikasi",
		icon: Bell
	},
	{
		to: "/manajemen",
		label: "Manajemen",
		icon: Settings2
	},
	{
		to: "/rekap",
		label: "Rekap & Export",
		icon: FileChartColumn
	}
];
function AuthSlot() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-8 sm:w-24 animate-pulse rounded-full bg-bg-subtle" });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-center max-w-[40vw] sm:max-w-none overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		variant: "outline",
		size: "sm",
		className: "hidden sm:inline-flex",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/login",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden sm:inline",
				children: "Masuk"
			})]
		})
	});
}
function NavLinks({ pathname, onNavigate, dark }) {
	const { canEdit, canManageMaster, canVerify, isAdmin } = useAccess();
	const items = NAV.filter((item) => {
		if (item.to === "/input") return canEdit;
		if (item.to === "/manajemen") return canManageMaster;
		if (item.to === "/verifikasi") return canVerify || canEdit || isAdmin;
		if (item.to === "/subsidi") return canManageMaster;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "flex flex-col gap-0.5 px-2",
		children: items.map((item) => {
			const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
			const Icon = item.icon;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: item.to,
				onClick: onNavigate,
				className: cn("flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors", dark ? active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white" : active ? "bg-accent-soft text-accent" : "text-fg-muted hover:bg-bg-subtle hover:text-fg"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 shrink-0" }), item.label]
			}, item.to);
		})
	});
}
function ShellChrome({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [open, setOpen] = (0, import_react.useState)(false);
	const yearLabel = anggaranYearLabel();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-[calc(100dvh-var(--grok-banner-h,0px))] bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "no-print hidden w-64 shrink-0 flex-col bg-[var(--color-sidebar,#12363a)] text-white md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 border-b border-white/10 px-4 py-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "sm" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-medium uppercase tracking-wider text-white/55",
							children: APP_ORG
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-sm font-semibold leading-snug",
							children: APP_NAME_SHORT
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto py-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLinks, {
							pathname,
							dark: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-4 py-3 text-[10px] text-white/45",
						children: yearLabel
					})
				]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-50 md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "absolute inset-0 bg-black/40",
					"aria-label": "Tutup menu",
					onClick: () => setOpen(false)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "absolute inset-y-0 left-0 flex w-[min(18rem,86vw)] flex-col bg-[var(--color-sidebar,#12363a)] text-white shadow-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/10 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOpen(false),
								className: "rounded-full p-1.5 text-white/80 hover:bg-white/10",
								"aria-label": "Tutup",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto py-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLinks, {
								pathname,
								onNavigate: () => setOpen(false),
								dark: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 border-t border-white/10 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-white [&_button]:text-white/80 [&_span]:text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "w-full text-fg-on-dark border-white/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/login",
									onClick: () => setOpen(false),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-4" }), "Masuk"]
								})
							}) })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col max-w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "no-print sticky top-[var(--grok-banner-h,0px)] z-30 flex h-14 items-center gap-1.5 border-b border-border bg-bg-elevated/95 px-2 backdrop-blur-sm sm:gap-2 sm:px-3 md:gap-3 md:px-6 pt-[env(safe-area-inset-top)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon-sm",
							className: "md:hidden shrink-0",
							onClick: () => setOpen(true),
							"aria-label": "Buka menu",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "md:hidden shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "xs" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0 flex-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "text-xs font-semibold text-fg truncate sm:text-sm md:text-base",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sm:hidden",
									children: "PK Dishub Banten"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "Pemeliharaan Kendaraan Dinas Perhubungan Provinsi Banten"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:flex items-center gap-2 text-xs text-fg-muted shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-flex size-2 rounded-full bg-success" }), yearLabel]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriveStatusChip, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationsBell, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthSlot, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "flex-1 w-full max-w-full p-3 sm:p-4 md:p-6 lg:p-8 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-8 overflow-x-hidden",
					children
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileBottomNav, { onMore: () => setOpen(true) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PwaInstallPrompt, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriveAutoSync, {})
		]
	});
}
function AppShell({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const { user, isPending } = useCurrentUserState();
	const fleetReady = useFleetHydrated();
	if (pathname === "/login") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PwaInstallPrompt, {})] });
	if (!fleetReady) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center rounded-[var(--radius-md)] bg-white px-4 py-3 dark:bg-bg-elevated",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "md" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2 w-40 animate-pulse rounded-full bg-bg-subtle" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-fg-muted",
					children: "Memuat data tersimpan…"
				})
			]
		})
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex items-center justify-center bg-bg px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center rounded-[var(--radius-md)] bg-white px-4 py-3 dark:bg-bg-elevated",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogos, { size: "md" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2 w-40 animate-pulse rounded-full bg-bg-subtle" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-fg-muted",
					children: "Memeriksa sesi…"
				})
			]
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellChrome, { children }) });
}
/** Sync class `dark` on <html> from persisted theme */
function ThemeProvider({ children }) {
	const theme = useThemeStore((s) => s.theme);
	(0, import_react.useEffect)(() => {
		applyThemeClass(theme);
	}, [theme]);
	(0, import_react.useEffect)(() => {
		const unsub = useThemeStore.persist.onFinishHydration((state) => {
			applyThemeClass(state.theme);
		});
		if (useThemeStore.persist.hasHydrated()) applyThemeClass(useThemeStore.getState().theme);
		return unsub;
	}, []);
	return children;
}
var styles_default = "/assets/styles-Wy9pxbYy.css";
var Route$12 = createRootRoute({
	errorComponent: AppErrorComponent,
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=5"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Monitoring pemeliharaan, anggaran, spare part, pajak tahunan, STNK 5 tahunan kendaraan dinas Dishub Provinsi Banten. Bisa diinstal di HP, tablet, dan komputer."
			},
			{
				name: "theme-color",
				content: "#0d7377"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "default"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "PK Dishub Banten"
			},
			{
				name: "application-name",
				content: "PK Dishub Banten"
			},
			{
				name: "format-detection",
				content: "telephone=no"
			},
			...[]
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "icon",
				href: "/icons/favicon-32.png",
				sizes: "32x32",
				type: "image/png"
			},
			{
				rel: "icon",
				href: "/icons/favicon-16.png",
				sizes: "16x16",
				type: "image/png"
			},
			{
				rel: "apple-touch-icon",
				href: "/icons/apple-touch-icon.png",
				sizes: "180x180"
			},
			{
				rel: "mask-icon",
				href: "/icons/icon.svg",
				color: "#0d7377"
			}
		]
	}),
	component: RootComponent
});
function RootComponent() {
	(0, import_react.useEffect)(() => {
		registerServiceWorker();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "id",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "antialiased",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreatedWithGrokBanner, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ThemeProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
					richColors: true,
					position: "top-center",
					closeButton: true,
					className: "!top-[calc(var(--grok-banner-h,0px)+0.75rem)] sm:!top-4 sm:!right-4 sm:!left-auto sm:!translate-x-0"
				})] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	});
}
var $$splitComponentImporter$10 = () => import("./routes-6fLTfKV7.mjs");
var Route$11 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./analisis-DFLGI8pO.mjs");
var Route$10 = createFileRoute("/analisis")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./bbm-BnmYGiUT.mjs");
var Route$9 = createFileRoute("/bbm")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./login-Dnzld2Jk.mjs");
var Route$8 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./manajemen-BuHO-YdJ.mjs");
var Route$7 = createFileRoute("/manajemen")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./notifikasi-ll1u1S-F.mjs");
var Route$6 = createFileRoute("/notifikasi")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./pimpinan-BqKnFfGv.mjs");
var Route$5 = createFileRoute("/pimpinan")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./rekap-BVfpdbyW.mjs");
var Route$4 = createFileRoute("/rekap")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./subsidi-BHrq33u5.mjs");
var Route$3 = createFileRoute("/subsidi")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./verifikasi-Ga6ZY7ur.mjs");
var Route$2 = createFileRoute("/verifikasi")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./kendaraan-Ds1oBgt2.mjs");
var Route$1 = createFileRoute("/kendaraan/")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var Route = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var IndexRoute = Route$11.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$12
});
var AnalisisRoute = Route$10.update({
	id: "/analisis",
	path: "/analisis",
	getParentRoute: () => Route$12
});
var BbmRoute = Route$9.update({
	id: "/bbm",
	path: "/bbm",
	getParentRoute: () => Route$12
});
var InputRoute = Route$14.update({
	id: "/input",
	path: "/input",
	getParentRoute: () => Route$12
});
var LoginRoute = Route$8.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$12
});
var ManajemenRoute = Route$7.update({
	id: "/manajemen",
	path: "/manajemen",
	getParentRoute: () => Route$12
});
var NotifikasiRoute = Route$6.update({
	id: "/notifikasi",
	path: "/notifikasi",
	getParentRoute: () => Route$12
});
var PajakStnkRoute = Route$15.update({
	id: "/pajak-stnk",
	path: "/pajak-stnk",
	getParentRoute: () => Route$12
});
var PimpinanRoute = Route$5.update({
	id: "/pimpinan",
	path: "/pimpinan",
	getParentRoute: () => Route$12
});
var RekapRoute = Route$4.update({
	id: "/rekap",
	path: "/rekap",
	getParentRoute: () => Route$12
});
var SubsidiRoute = Route$3.update({
	id: "/subsidi",
	path: "/subsidi",
	getParentRoute: () => Route$12
});
var VerifikasiRoute = Route$2.update({
	id: "/verifikasi",
	path: "/verifikasi",
	getParentRoute: () => Route$12
});
var KendaraanIndexRoute = Route$1.update({
	id: "/kendaraan/",
	path: "/kendaraan/",
	getParentRoute: () => Route$12
});
var rootRouteChildren = {
	IndexRoute,
	AnalisisRoute,
	BbmRoute,
	InputRoute,
	LoginRoute,
	ManajemenRoute,
	NotifikasiRoute,
	PajakStnkRoute,
	PimpinanRoute,
	RekapRoute,
	SubsidiRoute,
	VerifikasiRoute,
	KendaraanIdRoute: Route$13.update({
		id: "/kendaraan/$id",
		path: "/kendaraan/$id",
		getParentRoute: () => Route$12
	}),
	KendaraanIndexRoute,
	ApiAuthSplatRoute: Route.update({
		id: "/api/auth/$",
		path: "/api/auth/$",
		getParentRoute: () => Route$12
	})
};
var routeTree = Route$12._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent,
		defaultPreload: "intent"
	});
}
//#endregion
export { getRouter };
