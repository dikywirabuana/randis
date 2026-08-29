import { o as __toESM } from "../_runtime.mjs";
import { r as formatDate } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { t as ROLE_LABELS } from "./roles-ZXa3iPSI.mjs";
import { a as isAdminEmail, r as ADMIN_EMAILS_LABEL } from "./access-kecyWv-c.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Badge } from "./badge-DCy6_FV0.mjs";
import { t as Label } from "./label-CDtUG3Pq.mjs";
import { A as MailPlus, a as UserCheck, f as Shield, i as UserX, rt as Bell, tt as CheckCheck, u as Trash2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DELrt4Rw.mjs";
import { a as removeRegisteredEmail, i as registerEmailByAdmin, n as listRegisteredEmails } from "./email-login.fns-CeXo0Vyf.mjs";
import { t as useCurrentUser } from "./use-current-user-CbxAQZhM.mjs";
import { t as listAuditLogs } from "./audit.fns-BztgvEdP.mjs";
import { a as markAllNotificationsRead, c as syncMyAccess, i as listPendingUsers, n as listAllAppUsers, o as markNotificationRead, r as listMyNotifications, s as setUserRole, t as decideUserAccess } from "./access.fns-BHAQiD6N.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notifikasi-ll1u1S-F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NotifikasiPage() {
	const user = useCurrentUser();
	const [access, setAccess] = (0, import_react.useState)(null);
	const [notifs, setNotifs] = (0, import_react.useState)([]);
	const [pending, setPending] = (0, import_react.useState)([]);
	const [allUsers, setAllUsers] = (0, import_react.useState)([]);
	const [registered, setRegistered] = (0, import_react.useState)([]);
	const [audits, setAudits] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [regEmail, setRegEmail] = (0, import_react.useState)("");
	const [regName, setRegName] = (0, import_react.useState)("");
	const [regBusy, setRegBusy] = (0, import_react.useState)(false);
	const isAdmin = Boolean(access?.isAdmin) || isAdminEmail(user?.primaryEmail) || isAdminEmail(access?.email);
	const reload = (0, import_react.useCallback)(async () => {
		setLoading(true);
		try {
			const snap = await syncMyAccess();
			setAccess(snap);
			const admin = snap.isAdmin || isAdminEmail(snap.email) || isAdminEmail(user?.primaryEmail);
			const [n, p, a, r, auditsList] = await Promise.all([
				listMyNotifications(),
				admin ? listPendingUsers() : Promise.resolve([]),
				admin ? listAllAppUsers() : Promise.resolve([]),
				admin ? listRegisteredEmails() : Promise.resolve([]),
				admin ? listAuditLogs() : Promise.resolve([])
			]);
			setNotifs(n);
			setPending(p);
			setAllUsers(a);
			setRegistered(r);
			setAudits(auditsList);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal memuat notifikasi");
		} finally {
			setLoading(false);
		}
	}, [user?.primaryEmail]);
	(0, import_react.useEffect)(() => {
		reload();
	}, [reload]);
	async function handleDecide(userId, decision) {
		try {
			await decideUserAccess({ data: {
				userId,
				decision
			} });
			toast.success(decision === "approved" ? "User disetujui" : "User ditolak");
			await reload();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal memutuskan akses");
		}
	}
	async function handleRead(id) {
		try {
			await markNotificationRead({ data: { id } });
			setNotifs((prev) => prev.map((n) => n.id === id ? {
				...n,
				isRead: true
			} : n));
		} catch {}
	}
	async function handleReadAll() {
		try {
			await markAllNotificationsRead();
			setNotifs((prev) => prev.map((n) => ({
				...n,
				isRead: true
			})));
			toast.success("Semua ditandai dibaca");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal");
		}
	}
	async function handleRegisterEmail(e) {
		e.preventDefault();
		if (!regEmail.trim()) {
			toast.error("Isi email");
			return;
		}
		setRegBusy(true);
		try {
			await registerEmailByAdmin({ data: {
				email: regEmail.trim(),
				name: regName.trim() || void 0
			} });
			toast.success("Email didaftarkan", { description: `${regEmail.trim().toLowerCase()} sudah bisa login (password dari admin)` });
			setRegEmail("");
			setRegName("");
			await reload();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Gagal mendaftarkan email");
		} finally {
			setRegBusy(false);
		}
	}
	async function handleRemoveEmail(email) {
		if (!window.confirm(`Hapus ${email} dari daftar login?`)) return;
		try {
			await removeRegisteredEmail({ data: { email } });
			toast.success("Email dihapus dari daftar");
			await reload();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Gagal menghapus");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wider text-accent",
						children: "Akses"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-6 text-accent" }), "Notifikasi"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-fg-muted",
						children: isAdmin ? "Daftar email login, persetujuan user, dan notifikasi" : "Pemberitahuan status akses dan sistem"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => void reload(),
						disabled: loading,
						children: "Muat ulang"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => void handleReadAll(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "size-4" }), "Tandai semua dibaca"]
					})]
				})]
			}),
			isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-accent/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailPlus, { className: "size-4 text-accent" }), "Daftarkan email login"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					"Hanya email yang terdaftar di sini (atau admin",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ADMIN_EMAILS_LABEL }),
					") yang boleh masuk dengan email + password. Password aplikasi tidak ditampilkan di layar — sampaikan langsung ke pegawai."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (ev) => void handleRegisterEmail(ev),
						className: "grid gap-3 sm:grid-cols-[1fr_1fr_auto]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "reg-email",
									children: "Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "reg-email",
									type: "email",
									placeholder: "pegawai@email.com",
									value: regEmail,
									onChange: (ev) => setRegEmail(ev.target.value),
									disabled: regBusy
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "reg-name",
									children: "Nama (opsional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "reg-name",
									placeholder: "Nama pegawai",
									value: regName,
									onChange: (ev) => setRegName(ev.target.value),
									disabled: regBusy
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									variant: "accent",
									className: "w-full sm:w-auto",
									disabled: regBusy,
									children: regBusy ? "Menyimpan…" : "Daftarkan"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-[var(--radius-md)] border border-border divide-y divide-border",
						children: registered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-3 py-4 text-sm text-fg-muted",
							children: "Belum ada email terdaftar. Tambahkan email pegawai di atas."
						}) : registered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium truncate",
										children: [r.name || r.email, isAdminEmail(r.email) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "info",
											className: "ml-2 align-middle",
											children: "Admin"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-fg-muted truncate",
										children: r.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-fg-subtle",
										children: ["Didaftar ", formatDate(r.createdAt)]
									})
								]
							}), !isAdminEmail(r.email) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => void handleRemoveEmail(r.email),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), "Hapus"]
							})]
						}, r.email))
					})]
				})]
			}),
			isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-accent/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-4 text-accent" }), "Persetujuan user Google baru"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "User yang login Google tanpa email terdaftar menunggu persetujuan admin." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-3",
					children: pending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-fg-muted py-2",
						children: "Tidak ada permintaan tertunda."
					}) : pending.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-bg p-3 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [u.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: u.image,
								alt: "",
								className: "size-10 rounded-full object-cover border border-border"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-full bg-bg-subtle flex items-center justify-center text-xs font-semibold text-fg-muted",
								children: (u.name || u.email || "?").slice(0, 2).toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold truncate",
										children: u.name || "Tanpa nama"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-fg-muted truncate",
										children: u.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-fg-subtle",
										children: ["Daftar ", formatDate(u.createdAt)]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "accent",
								onClick: () => void handleDecide(u.userId, "approved"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "size-4" }), "Setujui"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => void handleDecide(u.userId, "rejected"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserX, { className: "size-4" }), "Tolak"]
							})]
						})]
					}, u.userId))
				})]
			}),
			isAdmin && allUsers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Semua pengguna"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [allUsers.length, " akun terdaftar"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-0 divide-y divide-border",
				children: allUsers.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 py-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-medium truncate",
								children: [u.name || u.email, isAdminEmail(u.email) || u.isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "info",
									className: "ml-2 align-middle",
									children: "Admin"
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-fg-muted truncate",
								children: u.email
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: u.status === "approved" ? "success" : u.status === "pending" ? "warning" : "danger",
							children: u.status
						}),
						!isAdminEmail(u.email) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "h-9 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-2 text-xs",
							defaultValue: u.isAdmin ? "admin" : "operator",
							onChange: (e) => {
								const role = e.target.value;
								(async () => {
									try {
										await setUserRole({ data: {
											email: u.email,
											role
										} });
										toast.success(`${u.email} → ${ROLE_LABELS[role]}`);
										await reload();
									} catch (err) {
										toast.error(err instanceof Error ? err.message : "Gagal");
									}
								})();
							},
							children: Object.keys(ROLE_LABELS).filter((r) => r !== "super_admin").map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: r,
								children: ROLE_LABELS[r]
							}, r))
						})
					]
				}, u.userId))
			})] }),
			isAdmin && audits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Jejak audit"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Perubahan penting terakhir" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-0 divide-y divide-border",
				children: audits.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [row.action, row.entityId ? ` · ${row.entityId}` : ""]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-fg-muted",
						children: [
							row.userEmail || row.userId || "—",
							" · ",
							formatDate(row.createdAt)
						]
					})]
				}, row.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Kotak masuk"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [notifs.filter((n) => !n.isRead).length, " belum dibaca"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-0 divide-y divide-border",
				children: [
					loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-center text-sm text-fg-muted",
						children: "Memuat…"
					}),
					!loading && notifs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-center text-sm text-fg-muted",
						children: "Belum ada notifikasi."
					}),
					notifs.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void handleRead(n.id),
						className: cn("w-full text-left py-3 px-1 transition-colors hover:bg-bg-subtle/50 rounded-sm", !n.isRead && "bg-accent-soft/30"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-fg",
										children: n.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-fg-muted mt-0.5",
										children: n.body
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-fg-subtle mt-1",
										children: formatDate(n.createdAt)
									})
								]
							}), !n.isRead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1 size-2 shrink-0 rounded-full bg-accent" })]
						})
					}, n.id))
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-fg-subtle text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-accent hover:underline",
					children: "Kembali ke dashboard"
				})
			})
		]
	});
}
//#endregion
export { NotifikasiPage as component };
