import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, o as cn, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { a as useIsAdmin } from "./access-context-q0AJXzNN.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { t as APP_NAME } from "./types-ow_GVsyo.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { M as useFleetStore, l as applyRemoteFleet, y as groupAnggaranFromVehicles } from "./store-CuUFAphE.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as listServerUsages } from "./usages.fns-DKb8rSML.mjs";
import { G as CloudUpload, K as CloudOff, N as LoaderCircle, Q as CircleCheck, o as Upload, y as RefreshCw } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/drive-sync-BYEQ9PoU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BACKUP_FORMAT = "pk-dishub-banten-backup";
var LAST_KEY = "pk-dishub-last-backup";
function buildBackup(input) {
	return {
		format: BACKUP_FORMAT,
		version: 2,
		app: APP_NAME,
		exportedAt: input.lastChangedAt || (/* @__PURE__ */ new Date()).toISOString(),
		tahunAnggaran: getAnggaranYear(),
		totalAnggaran: input.totalAnggaran,
		groupAnggaran: input.groupAnggaran,
		unitAnggaran: input.unitAnggaran,
		vehicles: input.vehicles,
		usages: input.usages,
		subsidies: input.subsidies ?? [],
		meta: {
			vehicleCount: input.vehicles.length,
			usageCount: input.usages.length
		}
	};
}
function parseJsonPayload(text, label = "Data") {
	const t = (text ?? "").trim();
	if (!t || t.startsWith("<!") || t.startsWith("<html") || t.startsWith("<HTML")) throw new Error(`${label} bukan JSON (halaman HTML). Google Drive/Sheets belum terhubung atau URL Web app salah.`);
	try {
		return JSON.parse(t);
	} catch {
		throw new Error(`${label} rusak / bukan JSON yang valid`);
	}
}
function parseBackup(raw) {
	if (!raw || typeof raw !== "object") throw new Error("Cadangan kosong atau bukan objek JSON");
	const o = raw;
	if (!Array.isArray(o.vehicles) || !Array.isArray(o.usages)) throw new Error("Cadangan tidak berisi daftar kendaraan / riwayat");
	const totalAnggaran = typeof o.totalAnggaran === "number" ? o.totalAnggaran : o.vehicles.reduce((s, v) => s + (v.anggaran || 0), 0);
	const groupAnggaran = o.groupAnggaran;
	return {
		format: BACKUP_FORMAT,
		version: 2,
		app: typeof o.app === "string" ? o.app : APP_NAME,
		exportedAt: typeof o.exportedAt === "string" ? o.exportedAt : (/* @__PURE__ */ new Date()).toISOString(),
		tahunAnggaran: typeof o.tahunAnggaran === "number" ? o.tahunAnggaran : getAnggaranYear(),
		totalAnggaran,
		groupAnggaran: groupAnggaran ?? groupAnggaranFromVehicles(o.vehicles ?? []),
		unitAnggaran: o.unitAnggaran ?? void 0,
		vehicles: o.vehicles,
		usages: o.usages,
		subsidies: Array.isArray(o.subsidies) ? o.subsidies : [],
		meta: {
			vehicleCount: o.vehicles.length,
			usageCount: o.usages.length
		}
	};
}
async function readBackupFromFile(file) {
	return parseBackup(parseJsonPayload(await file.text(), "File cadangan"));
}
function backupFilename() {
	return `cadangan-pk-dishub-banten-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
}
function backupToBlob(backup) {
	return new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
}
function downloadBackupFile(backup) {
	const filename = backupFilename();
	const url = URL.createObjectURL(backupToBlob(backup));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 2e3);
	return filename;
}
async function shareOrDownloadBackup(backup) {
	const filename = backupFilename();
	const blob = backupToBlob(backup);
	const file = new File([blob], filename, { type: "application/json" });
	if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) try {
		await navigator.share({
			files: [file],
			title: "Cadangan PK Dishub Banten",
			text: "Cadangan aplikasi Monitoring Pemeliharaan Kendaraan"
		});
		return {
			method: "share",
			filename
		};
	} catch (e) {
		if (e instanceof DOMException && e.name === "AbortError") throw e;
	}
	downloadBackupFile(backup);
	return {
		method: "download",
		filename
	};
}
function rememberLastBackup(meta) {
	try {
		localStorage.setItem(LAST_KEY, JSON.stringify(meta));
	} catch {}
}
function readLastBackup() {
	try {
		const raw = localStorage.getItem(LAST_KEY);
		if (!raw) return null;
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
/** Spreadsheet resmi Dishub Banten — terhubung otomatis di semua akun. */
var PINNED_SHEETS_URL = "https://script.google.com/macros/s/AKfycbyz_6Dg7j2gEC1vlEgu8iWZ7hsyDj4-zKHnoe35WRdFdStssK4ayk6hDcIijvV1zRiJVg/exec";
var PINNED_SHEETS_LABEL = "Sheets resmi Dishub Banten";
/** Koneksi Google Drive (GIS + Drive API) + folder lokal + Apps Script. */
var DRIVE_FOLDER_NAME = "PK Dishub Banten";
var DRIVE_LIVE_FILE = "cadangan-otomatis.json";
var DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email";
var STATE_KEY = "pk-dishub-drive-state";
var TOKEN_KEY = "pk-dishub-drive-token";
var EMPTY = {
	clientId: "",
	email: "",
	folderId: "",
	fileId: "",
	autoSync: true,
	lastSyncAt: null,
	lastError: null,
	backend: null,
	folderLabel: "",
	scriptUrl: ""
};
function readJson(key, fallback) {
	if (typeof window === "undefined") return fallback;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fallback;
		return {
			...fallback,
			...JSON.parse(raw)
		};
	} catch {
		return fallback;
	}
}
function readDriveState() {
	return readJson(STATE_KEY, EMPTY);
}
function writeDriveState(partial) {
	const next = {
		...readDriveState(),
		...partial
	};
	try {
		localStorage.setItem(STATE_KEY, JSON.stringify(next));
	} catch {}
	notifyDrive();
	return next;
}
function isDriveConnected(s = readDriveState()) {
	if (s.backend === "google") return Boolean(s.clientId && s.folderId);
	if (s.backend === "folder") return Boolean(s.folderLabel);
	if (s.backend === "script") return Boolean(s.scriptUrl);
	return false;
}
function readToken() {
	if (typeof window === "undefined") return null;
	try {
		const raw = sessionStorage.getItem(TOKEN_KEY);
		if (!raw) return null;
		const t = JSON.parse(raw);
		if (!t.accessToken || t.expiresAt < Date.now() + 15e3) return null;
		return t;
	} catch {
		return null;
	}
}
function writeToken(t) {
	if (typeof window === "undefined") return;
	try {
		if (t) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t));
		else sessionStorage.removeItem(TOKEN_KEY);
	} catch {}
}
var gisPromise = null;
function loadGis() {
	if (typeof window === "undefined") return Promise.reject(/* @__PURE__ */ new Error("Browser only"));
	if (window.google?.accounts?.oauth2) return Promise.resolve();
	if (gisPromise) return gisPromise;
	gisPromise = new Promise((resolve, reject) => {
		const existing = document.querySelector("script[data-pk-gis=\"1\"]");
		if (existing) {
			existing.addEventListener("load", () => resolve());
			existing.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Gagal memuat Google")));
			return;
		}
		const s = document.createElement("script");
		s.src = "https://accounts.google.com/gsi/client";
		s.async = true;
		s.defer = true;
		s.dataset.pkGis = "1";
		s.onload = () => resolve();
		s.onerror = () => {
			gisPromise = null;
			reject(/* @__PURE__ */ new Error("Gagal memuat Google Identity"));
		};
		document.head.appendChild(s);
	});
	return gisPromise;
}
function requestToken(clientId, prompt) {
	return loadGis().then(() => new Promise((resolve, reject) => {
		const init = window.google?.accounts?.oauth2?.initTokenClient;
		if (!init) {
			reject(/* @__PURE__ */ new Error("Google Identity tidak tersedia"));
			return;
		}
		init({
			client_id: clientId.trim(),
			scope: DRIVE_SCOPE,
			callback: (resp) => {
				if (resp.error || !resp.access_token) {
					reject(new Error(resp.error || "Izin Google Drive ditolak"));
					return;
				}
				const token = {
					accessToken: resp.access_token,
					expiresAt: Date.now() + Math.max(60, resp.expires_in ?? 3600) * 1e3
				};
				writeToken(token);
				resolve(token);
			},
			error_callback: (err) => {
				reject(new Error(err.message || err.type || "Login Google dibatalkan"));
			}
		}).requestAccessToken({ prompt });
	}));
}
async function ensureAccessToken(opts) {
	const cached = readToken();
	if (cached) return cached.accessToken;
	const state = readDriveState();
	if (!state.clientId) throw new Error("Client ID Google belum diisi");
	return (await requestToken(state.clientId, opts?.interactive ? "consent" : "")).accessToken;
}
async function driveFetch(path, init = {}) {
	const token = await ensureAccessToken();
	const headers = new Headers(init.headers);
	headers.set("Authorization", `Bearer ${token}`);
	const res = await fetch(`https://www.googleapis.com${path}`, {
		...init,
		headers
	});
	if (res.status === 401) {
		writeToken(null);
		const retry = await ensureAccessToken({ interactive: true });
		headers.set("Authorization", `Bearer ${retry}`);
		return fetch(`https://www.googleapis.com${path}`, {
			...init,
			headers
		});
	}
	return res;
}
async function driveJson(path, init = {}) {
	const res = await driveFetch(path, init);
	if (!res.ok) {
		const text = await res.text().catch(() => "");
		throw new Error(text.slice(0, 180) || `Drive error ${res.status}`);
	}
	if (res.status === 204) return {};
	return await res.json();
}
async function findOrCreateFolder() {
	const list = await driveJson(`/drive/v3/files?q=${encodeURIComponent(`name='${DRIVE_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`)}&fields=files(id,name)&pageSize=1&spaces=drive`);
	if (list.files?.[0]?.id) return list.files[0].id;
	return (await driveJson("/drive/v3/files", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			name: DRIVE_FOLDER_NAME,
			mimeType: "application/vnd.google-apps.folder"
		})
	})).id;
}
async function findOrCreateFile(folderId) {
	const list = await driveJson(`/drive/v3/files?q=${encodeURIComponent(`name='${DRIVE_LIVE_FILE}' and '${folderId}' in parents and trashed=false`)}&fields=files(id,name)&pageSize=1&spaces=drive`);
	if (list.files?.[0]?.id) return list.files[0].id;
	const meta = {
		name: DRIVE_LIVE_FILE,
		parents: [folderId],
		mimeType: "application/json"
	};
	const boundary = "pkdishub" + Date.now().toString(36);
	const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n{}\r\n--${boundary}--`;
	return (await driveJson("/upload/drive/v3/files?uploadType=multipart&fields=id", {
		method: "POST",
		headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
		body
	})).id;
}
async function uploadBackupToDrive(json) {
	const state = readDriveState();
	if (state.backend !== "google") throw new Error("Google Drive belum terhubung");
	let fileId = state.fileId;
	if (!fileId || !state.folderId) {
		const folderId = await findOrCreateFolder();
		fileId = await findOrCreateFile(folderId);
		writeDriveState({
			folderId,
			fileId
		});
	}
	const res = await driveFetch(`/upload/drive/v3/files/${fileId}?uploadType=media`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json; charset=UTF-8" },
		body: json
	});
	if (!res.ok) {
		const text = await res.text().catch(() => "");
		throw new Error(text.slice(0, 180) || `Gagal unggah (${res.status})`);
	}
}
async function downloadBackupFromDrive() {
	const state = readDriveState();
	if (state.backend !== "google" || !state.fileId) throw new Error("Belum ada file cadangan di Drive");
	const res = await driveFetch(`/drive/v3/files/${state.fileId}?alt=media`);
	if (!res.ok) throw new Error("Gagal membaca file dari Drive");
	return res.text();
}
var IDB_NAME = "pk-dishub-drive-folder";
var IDB_STORE = "handles";
function idb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(IDB_NAME, 1);
		req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
async function loadFolderHandle() {
	try {
		const db = await idb();
		const handle = await new Promise((resolve, reject) => {
			const req = db.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).get("dir");
			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error);
		});
		db.close();
		return handle;
	} catch {
		return null;
	}
}
async function ensureFolderPermission(handle) {
	try {
		if (await handle.queryPermission?.({ mode: "readwrite" }) === "granted") return true;
		return await handle.requestPermission?.({ mode: "readwrite" }) === "granted";
	} catch {
		return false;
	}
}
async function writeBackupToLocalFolder(json) {
	const handle = await loadFolderHandle();
	if (!handle) throw new Error("Folder Drive belum dipilih");
	if (!await ensureFolderPermission(handle)) throw new Error("Izin folder Drive dicabut — pilih ulang foldernya");
	const writable = await (await handle.getFileHandle(DRIVE_LIVE_FILE, { create: true })).createWritable();
	await writable.write(json);
	await writable.close();
}
async function readBackupFromLocalFolder() {
	const handle = await loadFolderHandle();
	if (!handle) throw new Error("Folder Drive belum dipilih");
	if (!await ensureFolderPermission(handle)) throw new Error("Izin folder Drive dicabut — pilih ulang foldernya");
	return (await (await handle.getFileHandle(DRIVE_LIVE_FILE)).getFile()).text();
}
function ensurePinnedSheets() {
	return writeDriveState({
		backend: "script",
		scriptUrl: PINNED_SHEETS_URL,
		folderLabel: PINNED_SHEETS_LABEL,
		autoSync: true,
		lastError: null
	});
}
async function pushBackup(json) {
	const state = readDriveState();
	try {
		if (state.backend === "google") await uploadBackupToDrive(json);
		else if (state.backend === "folder") await writeBackupToLocalFolder(json);
		else if (state.backend === "script") {
			const { pushAppsScript } = await import("./apps-script.fns-BOHLOpr0.mjs");
			await pushAppsScript({ data: {
				url: state.scriptUrl,
				payload: json
			} });
		} else throw new Error("Google Drive / Sheets belum terhubung");
		return writeDriveState({
			lastSyncAt: (/* @__PURE__ */ new Date()).toISOString(),
			lastError: null
		});
	} catch (e) {
		writeDriveState({ lastError: e instanceof Error ? e.message : "Gagal sinkron" });
		throw e;
	}
}
async function pullBackup() {
	const state = readDriveState();
	if (state.backend === "google") return downloadBackupFromDrive();
	if (state.backend === "folder") return readBackupFromLocalFolder();
	if (state.backend === "script") {
		const { pullAppsScript } = await import("./apps-script.fns-BOHLOpr0.mjs");
		return (await pullAppsScript({ data: { url: state.scriptUrl } })).payload;
	}
	throw new Error("Google Drive / Sheets belum terhubung");
}
var listeners = /* @__PURE__ */ new Set();
function notifyDrive() {
	listeners.forEach((fn) => fn());
}
function subscribeDrive(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}
var pullFleetCloud = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("83ef1ac1598515823b67808f3f9d21a270f59effff545fdcdc04bd07082b0833"));
var pushFleetCloud = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => ({
	payload: String(data.payload ?? ""),
	exportedAt: String(data.exportedAt ?? ""),
	basedOnRevision: typeof data.basedOnRevision === "number" ? data.basedOnRevision : void 0
})).handler(createSsrRpc("144a480eff850da584952e89a640e35a5c308e260402ad5d67dbd6e94309f060"));
function rpcError(e) {
	const msg = e instanceof Error ? e.message : String(e);
	if (msg.includes("<!DOCTYPE") || msg.includes("Unexpected token") || msg.includes("not valid JSON")) return "Server mengembalikan halaman, bukan data. Muat ulang aplikasi, atau periksa URL Web app (/exec).";
	return msg;
}
var info = {
	phase: "idle",
	message: "",
	source: null,
	lastPulledAt: null,
	lastInputAt: null,
	inputCount: 0,
	savedBy: null,
	revision: null
};
var infoListeners = /* @__PURE__ */ new Set();
function setInfo(partial) {
	info = {
		...info,
		...partial
	};
	infoListeners.forEach((fn) => fn());
}
function subscribeCloudSync(fn) {
	infoListeners.add(fn);
	return () => {
		infoListeners.delete(fn);
	};
}
function useCloudSyncInfo() {
	const [s, set] = (0, import_react.useState)(info);
	(0, import_react.useEffect)(() => subscribeCloudSync(() => set({ ...info })), []);
	return s;
}
function snapshotJson() {
	const s = useFleetStore.getState();
	return JSON.stringify(buildBackup({
		vehicles: s.vehicles,
		usages: s.usages,
		totalAnggaran: s.totalAnggaran,
		groupAnggaran: s.groupAnggaran,
		unitAnggaran: s.unitAnggaran,
		subsidies: s.subsidies,
		lastChangedAt: s.lastChangedAt
	}));
}
function backupStamp(b) {
	return b.exportedAt || "";
}
function localStamp() {
	const s = useFleetStore.getState();
	let max = s.lastChangedAt || "";
	for (const u of s.usages) {
		const t = u.createdAt || u.tanggal || "";
		if (t > max) max = t;
	}
	for (const x of s.subsidies ?? []) if (x.createdAt > max) max = x.createdAt;
	return max;
}
function applyBackup(b) {
	applyRemoteFleet({
		vehicles: b.vehicles,
		usages: b.usages,
		totalAnggaran: b.totalAnggaran,
		groupAnggaran: b.groupAnggaran,
		unitAnggaran: b.unitAnggaran,
		subsidies: b.subsidies,
		lastChangedAt: b.exportedAt
	});
}
function lastInputIso(usages) {
	let max = "";
	for (const u of usages) {
		const t = u.createdAt || u.tanggal || "";
		if (t > max) max = t;
	}
	return max || null;
}
var syncTimer = null;
var syncing = false;
var startupDone = false;
var adminCanPush = false;
function setSheetsAdminPush(on) {
	adminCanPush = on;
}
function scheduleDriveSync(delay = 5e3) {
	if (syncTimer) clearTimeout(syncTimer);
	syncTimer = setTimeout(() => {
		pushAllRemotes();
	}, delay);
}
async function pushAllRemotes() {
	if (syncing) return false;
	syncing = true;
	try {
		const json = snapshotJson();
		const stamp = localStamp() || (/* @__PURE__ */ new Date()).toISOString();
		const jobs = [];
		if (adminCanPush) jobs.push(pushFleetCloud({ data: {
			payload: json,
			exportedAt: stamp,
			basedOnRevision: info.revision ?? void 0
		} }).then((r) => {
			if (r && "revision" in r) setInfo({ revision: r.revision });
		}).catch(() => null));
		if (isDriveConnected() && readDriveState().autoSync && adminCanPush) jobs.push(pushBackup(json));
		if (jobs.length === 0) {
			setInfo({
				phase: "ok",
				message: "Mode lihat — tidak menulis cloud"
			});
			return true;
		}
		await Promise.all(jobs);
		setInfo({
			phase: "ok",
			message: "Data terbaru tersimpan",
			lastPulledAt: (/* @__PURE__ */ new Date()).toISOString()
		});
		return true;
	} catch (e) {
		setInfo({
			phase: "error",
			message: rpcError(e)
		});
		return false;
	} finally {
		syncing = false;
	}
}
async function pullDriveBackup() {
	if (!isDriveConnected()) return null;
	try {
		return parseBackup(parseJsonPayload(await pullBackup(), "Cadangan Drive"));
	} catch {
		return null;
	}
}
async function pullServerBackup() {
	try {
		const row = await pullFleetCloud();
		if (!row?.payload) return null;
		return {
			backup: parseBackup(parseJsonPayload(row.payload, "Cloud dinas")),
			savedBy: row.updatedByEmail,
			revision: row.revision
		};
	} catch {
		return null;
	}
}
function pickNewest(candidates) {
	let best = null;
	for (const c of candidates) {
		const stamp = backupStamp(c.backup);
		const score = c.backup.usages?.length ?? 0;
		if (!best || stamp > best.stamp || stamp === best.stamp && score > (best.backup.usages?.length ?? 0)) best = {
			...c,
			stamp
		};
	}
	return best;
}
async function syncOnLaunch(opts) {
	if (!opts?.silent) setInfo({
		phase: "pulling",
		message: "Mengambil data terakhir…"
	});
	try {
		const local = useFleetStore.getState();
		const hereStamp = localStamp();
		const hereEmpty = (local.usages?.length ?? 0) === 0 && !(local.subsidies?.length ?? 0);
		const [drive, cloudWrap, serverUsages] = await Promise.all([
			pullDriveBackup(),
			pullServerBackup(),
			listServerUsages().catch(() => [])
		]);
		const remote = [];
		if (drive) remote.push({
			backup: drive,
			source: "drive"
		});
		if (cloudWrap) remote.push({
			backup: cloudWrap.backup,
			source: "cloud"
		});
		const newest = pickNewest(remote);
		if (newest && (newest.stamp > hereStamp || hereEmpty && (newest.backup.usages?.length ?? 0) > 0)) applyBackup(newest.backup);
		if (serverUsages.length) {
			const cur = useFleetStore.getState().usages;
			const map = new Map(cur.map((u) => [u.id, u]));
			for (const u of serverUsages) {
				const prev = map.get(u.id);
				if (!prev || (u.createdAt || "") >= (prev.createdAt || "")) map.set(u.id, u);
			}
			useFleetStore.setState({ usages: [...map.values()] });
		}
		if (newest && (newest.stamp > hereStamp || hereEmpty && (newest.backup.usages?.length ?? 0) > 0)) {
			const after = useFleetStore.getState();
			setInfo({
				phase: "ok",
				message: "Data terakhir dimuat",
				source: newest.source,
				lastPulledAt: (/* @__PURE__ */ new Date()).toISOString(),
				lastInputAt: lastInputIso(after.usages),
				inputCount: after.usages.length,
				savedBy: cloudWrap?.savedBy ?? null,
				revision: cloudWrap?.revision ?? null
			});
			if (newest.source !== "drive" && isDriveConnected() && adminCanPush) pushBackup(snapshotJson()).catch(() => null);
			if (newest.source !== "cloud" && adminCanPush) pushFleetCloud({ data: {
				payload: snapshotJson(),
				exportedAt: newest.stamp || (/* @__PURE__ */ new Date()).toISOString(),
				basedOnRevision: cloudWrap?.revision
			} }).catch(() => null);
			return info;
		}
		const after = useFleetStore.getState();
		setInfo({
			phase: "ok",
			message: remote.length ? "Data perangkat ini yang terbaru" : "Siap dipakai",
			source: "local",
			lastPulledAt: (/* @__PURE__ */ new Date()).toISOString(),
			lastInputAt: lastInputIso(after.usages),
			inputCount: after.usages.length,
			savedBy: cloudWrap?.savedBy ?? null,
			revision: cloudWrap?.revision ?? null
		});
		if (hereStamp) pushAllRemotes();
		return info;
	} catch (e) {
		setInfo({
			phase: "error",
			message: rpcError(e),
			source: "local"
		});
		return info;
	}
}
function DriveAutoSync() {
	const hydrated = useFleetStore((s) => s.hydrated);
	const usages = useFleetStore((s) => s.usages);
	const sync = useCloudSyncInfo();
	const isAdmin = useIsAdmin();
	(0, import_react.useEffect)(() => {
		setSheetsAdminPush(isAdmin);
	}, [isAdmin]);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		if (startupDone) return;
		startupDone = true;
		ensurePinnedSheets();
		syncOnLaunch().then((res) => {
			if (res.inputCount > 0) toast.success("Data terakhir dimuat", { description: `${res.inputCount} catatan penginputan${res.lastInputAt ? ` · terakhir ${new Date(res.lastInputAt).toLocaleString("id-ID")}` : ""}` });
		}).catch((e) => {
			toast.error(rpcError(e));
		});
	}, [hydrated]);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		const unsub = useFleetStore.subscribe((next, prev) => {
			if (next.vehicles === prev.vehicles && next.usages === prev.usages && next.subsidies === prev.subsidies && next.groupAnggaran === prev.groupAnggaran && next.unitAnggaran === prev.unitAnggaran && next.totalAnggaran === prev.totalAnggaran) return;
			setInfo({
				inputCount: next.usages.length,
				lastInputAt: lastInputIso(next.usages)
			});
			scheduleDriveSync();
		});
		const onVis = () => {
			if (document.visibilityState === "visible") syncOnLaunch({ silent: true }).catch(() => null);
			else scheduleDriveSync(200);
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			unsub();
			document.removeEventListener("visibilitychange", onVis);
		};
	}, [hydrated]);
	if (!hydrated || sync.phase !== "pulling") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 mx-auto w-[min(92vw,28rem)] md:bottom-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-bg-elevated px-3 py-2.5 shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-accent shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-fg",
					children: "Menyinkronkan data terakhir"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-fg-muted truncate",
					children: [
						"Google Drive & cloud dinas · ",
						usages.length,
						" catatan di perangkat ini"
					]
				})]
			})]
		})
	});
}
function useDriveState() {
	const [state, setState] = (0, import_react.useState)(() => readDriveState());
	(0, import_react.useEffect)(() => subscribeDrive(() => setState(readDriveState())), []);
	return state;
}
function DriveStatusChip() {
	const state = useDriveState();
	const sync = useCloudSyncInfo();
	const connected = isDriveConnected(state);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: "/rekap#drive",
		className: "hidden lg:inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-2.5 py-1 text-[11px] text-fg-muted hover:text-fg",
		title: sync.message || "Status sinkron",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", sync.phase === "pulling" ? "bg-accent animate-pulse" : sync.phase === "error" || state.lastError ? "bg-danger" : connected ? "bg-success" : "bg-fg-subtle") }), sync.phase === "pulling" ? "Sinkron…" : connected ? "Drive" : "Belum Drive"]
	});
}
function DriveStatusBanner() {
	const state = useDriveState();
	const sync = useCloudSyncInfo();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-success/30 bg-success/10 px-3 py-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-fg",
			children: [
				"Terhubung otomatis ke ",
				PINNED_SHEETS_LABEL,
				sync.savedBy ? ` · terakhir oleh ${sync.savedBy}` : "",
				state.lastSyncAt || sync.lastPulledAt ? ` · ${new Date(state.lastSyncAt || sync.lastPulledAt || "").toLocaleString("id-ID")}` : "",
				sync.revision != null ? ` · rev ${sync.revision}` : ""
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/rekap#drive",
			className: "text-xs font-medium text-accent hover:underline",
			children: "Detail"
		})]
	});
}
function DriveBackupCard() {
	const state = useDriveState();
	const restoreFromBackup = useFleetStore((s) => s.restoreFromBackup);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const isAdmin = useIsAdmin();
	(0, import_react.useEffect)(() => {
		ensurePinnedSheets();
	}, []);
	async function handleSyncNow() {
		if (!isAdmin) {
			toast.error("Hanya admin yang boleh sinkron ke Sheets");
			return;
		}
		setBusy("sync");
		try {
			setSheetsAdminPush(true);
			ensurePinnedSheets();
			await syncOnLaunch();
			await pushAllRemotes();
			toast.success("Sudah tersinkron ke Sheets resmi");
		} catch (e) {
			toast.error(rpcError(e));
		} finally {
			setBusy(null);
		}
	}
	async function handleRestore() {
		if (!isAdmin) {
			toast.error("Hanya admin yang boleh memulihkan data");
			return;
		}
		setBusy("restore");
		try {
			ensurePinnedSheets();
			const backup = parseBackup(parseJsonPayload(await pullBackup(), "Sheets resmi"));
			if (!window.confirm(`Pulihkan dari Sheets resmi?\n\n• ${backup.vehicles.length} kendaraan\n• ${backup.usages.length} riwayat\n\nData di perangkat ini akan diganti.`)) return;
			restoreFromBackup({
				vehicles: backup.vehicles,
				usages: backup.usages,
				totalAnggaran: backup.totalAnggaran,
				groupAnggaran: backup.groupAnggaran,
				unitAnggaran: backup.unitAnggaran,
				subsidies: backup.subsidies,
				lastChangedAt: backup.exportedAt
			});
			toast.success("Data dipulihkan dari Sheets resmi");
		} catch (e) {
			toast.error(rpcError(e));
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "drive",
		className: "border-accent/30 bg-accent-soft/40 dark:bg-accent-soft/20 scroll-mt-20",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
			className: "pb-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent text-accent-fg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base sm:text-lg",
						children: "Google Sheets resmi"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
						className: "mt-1",
						children: "Semua akun otomatis terhubung ke spreadsheet dinas. Hanya admin yang boleh mengirim/ubah data di Sheets."
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2.5",
				children: [state.lastError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, { className: "size-4 text-danger shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-fg",
							children: PINNED_SHEETS_LABEL
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-fg-muted break-all",
							children: PINNED_SHEETS_URL
						}),
						state.lastSyncAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-fg-muted",
							children: ["terakhir ", new Date(state.lastSyncAt).toLocaleString("id-ID")]
						}),
						state.lastError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-danger mt-0.5",
							children: state.lastError
						})
					]
				})]
			}), isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "accent",
					className: "h-11",
					disabled: busy !== null,
					onClick: () => void handleSyncNow(),
					children: [busy === "sync" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-4" }), "Kirim ke Sheets"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					className: "h-11",
					disabled: busy !== null,
					onClick: () => void handleRestore(),
					children: [busy === "restore" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }), "Pulihkan dari Sheets"]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-fg-muted",
				children: "Anda hanya bisa melihat. Perubahan ke Sheets dilakukan oleh admin."
			})]
		})]
	});
}
//#endregion
export { buildBackup as a, readLastBackup as c, useCloudSyncInfo as d, DriveStatusChip as i, rememberLastBackup as l, DriveBackupCard as n, downloadBackupFile as o, DriveStatusBanner as r, readBackupFromFile as s, DriveAutoSync as t, shareOrDownloadBackup as u };
