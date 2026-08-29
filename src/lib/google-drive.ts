import { PINNED_SHEETS_LABEL, PINNED_SHEETS_URL } from "@/lib/sheets-config";

/** Koneksi Google Drive (GIS + Drive API) + folder lokal + Apps Script. */

export const DRIVE_FOLDER_NAME = "PK Dishub Banten";
export const DRIVE_LIVE_FILE = "cadangan-otomatis.json";
export const DRIVE_SCOPE =
  "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email";

export const APPS_SCRIPT_SOURCE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty("backup", JSON.stringify(data));
  writeTable_(ss, "Kendaraan", [
    "Plat", "Merk", "Jenis", "Tahun", "Pemegang", "Kategori",
    "Pagu BBM", "Pagu PKB", "Pagu Pemeliharaan", "Pagu Total"
  ], (data.vehicles || []).map(function (v) {
    return [v.plat, v.merk, v.jenis, v.tahun, v.pemegang, v.kategori,
      v.paguBbm, v.paguPkb, v.paguPemeliharaan, v.anggaran];
  }));
  writeTable_(ss, "Pemakaian", [
    "Tanggal", "Kendaraan", "Jenis", "Nota", "Biaya", "Keterangan", "ID"
  ], (data.usages || []).map(function (u) {
    return [u.tanggal, u.vehicleId, u.jenisServis, u.nomorNota, u.biaya, u.keterangan, u.id];
  }));
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  var raw = PropertiesService.getScriptProperties().getProperty("backup") || "{}";
  return ContentService.createTextOutput(raw).setMimeType(ContentService.MimeType.JSON);
}
function writeTable_(ss, name, headers, rows) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
}
`;

const STATE_KEY = "pk-dishub-drive-state";
const TOKEN_KEY = "pk-dishub-drive-token";

export type DriveBackend = "google" | "folder" | "script";

export type DrivePersisted = {
  clientId: string;
  email: string;
  folderId: string;
  fileId: string;
  autoSync: boolean;
  lastSyncAt: string | null;
  lastError: string | null;
  backend: DriveBackend | null;
  folderLabel: string;
  scriptUrl: string;
};

export type DriveToken = {
  accessToken: string;
  expiresAt: number;
};

const EMPTY: DrivePersisted = {
  clientId: "",
  email: "",
  folderId: "",
  fileId: "",
  autoSync: true,
  lastSyncAt: null,
  lastError: null,
  backend: null,
  folderLabel: "",
  scriptUrl: "",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}

export function readDriveState(): DrivePersisted {
  return readJson(STATE_KEY, EMPTY);
}

export function writeDriveState(partial: Partial<DrivePersisted>): DrivePersisted {
  const next = { ...readDriveState(), ...partial };
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  notifyDrive();
  return next;
}

export function isDriveConnected(s = readDriveState()): boolean {
  if (s.backend === "google") return Boolean(s.clientId && s.folderId);
  if (s.backend === "folder") return Boolean(s.folderLabel);
  if (s.backend === "script") return Boolean(s.scriptUrl);
  return false;
}

export function readToken(): DriveToken | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as DriveToken;
    if (!t.accessToken || t.expiresAt < Date.now() + 15_000) return null;
    return t;
  } catch {
    return null;
  }
}

function writeToken(t: DriveToken | null) {
  if (typeof window === "undefined") return;
  try {
    if (t) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t));
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

type TokenClient = {
  requestAccessToken: (opts?: { prompt?: string }) => void;
};

type GisWindow = Window & {
  google?: {
    accounts?: {
      oauth2?: {
        initTokenClient: (cfg: {
          client_id: string;
          scope: string;
          callback: (resp: { access_token?: string; expires_in?: number; error?: string }) => void;
          error_callback?: (err: { type?: string; message?: string }) => void;
        }) => TokenClient;
      };
    };
  };
};

let gisPromise: Promise<void> | null = null;

export function loadGis(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser only"));
  const w = window as GisWindow;
  if (w.google?.accounts?.oauth2) return Promise.resolve();
  if (gisPromise) return gisPromise;
  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-pk-gis="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Gagal memuat Google")));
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
      reject(new Error("Gagal memuat Google Identity"));
    };
    document.head.appendChild(s);
  });
  return gisPromise;
}

function requestToken(clientId: string, prompt: "" | "consent"): Promise<DriveToken> {
  return loadGis().then(
    () =>
      new Promise<DriveToken>((resolve, reject) => {
        const w = window as GisWindow;
        const init = w.google?.accounts?.oauth2?.initTokenClient;
        if (!init) {
          reject(new Error("Google Identity tidak tersedia"));
          return;
        }
        const client = init({
          client_id: clientId.trim(),
          scope: DRIVE_SCOPE,
          callback: (resp) => {
            if (resp.error || !resp.access_token) {
              reject(new Error(resp.error || "Izin Google Drive ditolak"));
              return;
            }
            const token: DriveToken = {
              accessToken: resp.access_token,
              expiresAt: Date.now() + Math.max(60, resp.expires_in ?? 3600) * 1000,
            };
            writeToken(token);
            resolve(token);
          },
          error_callback: (err) => {
            reject(new Error(err.message || err.type || "Login Google dibatalkan"));
          },
        });
        client.requestAccessToken({ prompt });
      }),
  );
}

export async function ensureAccessToken(opts?: { interactive?: boolean }): Promise<string> {
  const cached = readToken();
  if (cached) return cached.accessToken;
  const state = readDriveState();
  if (!state.clientId) throw new Error("Client ID Google belum diisi");
  const token = await requestToken(state.clientId, opts?.interactive ? "consent" : "");
  return token.accessToken;
}

async function driveFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await ensureAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`https://www.googleapis.com${path}`, { ...init, headers });
  if (res.status === 401) {
    writeToken(null);
    const retry = await ensureAccessToken({ interactive: true });
    headers.set("Authorization", `Bearer ${retry}`);
    return fetch(`https://www.googleapis.com${path}`, { ...init, headers });
  }
  return res;
}

async function driveJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await driveFetch(path, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text.slice(0, 180) || `Drive error ${res.status}`);
  }
  if (res.status === 204) return {} as T;
  return (await res.json()) as T;
}

export async function fetchDriveEmail(): Promise<string> {
  const token = await ensureAccessToken();
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return "";
  const data = (await res.json()) as { email?: string };
  return data.email ?? "";
}

async function findOrCreateFolder(): Promise<string> {
  const q = encodeURIComponent(
    `name='${DRIVE_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
  );
  const list = await driveJson<{ files?: { id: string }[] }>(
    `/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=1&spaces=drive`,
  );
  if (list.files?.[0]?.id) return list.files[0].id;
  const created = await driveJson<{ id: string }>("/drive/v3/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  return created.id;
}

async function findOrCreateFile(folderId: string): Promise<string> {
  const q = encodeURIComponent(
    `name='${DRIVE_LIVE_FILE}' and '${folderId}' in parents and trashed=false`,
  );
  const list = await driveJson<{ files?: { id: string }[] }>(
    `/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=1&spaces=drive`,
  );
  if (list.files?.[0]?.id) return list.files[0].id;
  const meta = {
    name: DRIVE_LIVE_FILE,
    parents: [folderId],
    mimeType: "application/json",
  };
  const boundary = "pkdishub" + Date.now().toString(36);
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n{}\r\n` +
    `--${boundary}--`;
  const created = await driveJson<{ id: string }>(
    "/upload/drive/v3/files?uploadType=multipart&fields=id",
    {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body,
    },
  );
  return created.id;
}

export async function connectGoogleDrive(clientId: string): Promise<DrivePersisted> {
  const id = clientId.trim();
  if (!id.endsWith(".apps.googleusercontent.com")) {
    throw new Error("Client ID tidak valid — harus berakhiran .apps.googleusercontent.com");
  }
  writeDriveState({ clientId: id, lastError: null });
  writeToken(null);
  await requestToken(id, "consent");
  const email = await fetchDriveEmail();
  const folderId = await findOrCreateFolder();
  const fileId = await findOrCreateFile(folderId);
  return writeDriveState({
    clientId: id,
    email,
    folderId,
    fileId,
    backend: "google",
    folderLabel: DRIVE_FOLDER_NAME,
    autoSync: true,
    lastError: null,
  });
}

export async function uploadBackupToDrive(json: string): Promise<void> {
  const state = readDriveState();
  if (state.backend !== "google") throw new Error("Google Drive belum terhubung");
  let fileId = state.fileId;
  if (!fileId || !state.folderId) {
    const folderId = await findOrCreateFolder();
    fileId = await findOrCreateFile(folderId);
    writeDriveState({ folderId, fileId });
  }
  const res = await driveFetch(`/upload/drive/v3/files/${fileId}?uploadType=media`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: json,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text.slice(0, 180) || `Gagal unggah (${res.status})`);
  }
}

export async function downloadBackupFromDrive(): Promise<string> {
  const state = readDriveState();
  if (state.backend !== "google" || !state.fileId) {
    throw new Error("Belum ada file cadangan di Drive");
  }
  const res = await driveFetch(`/drive/v3/files/${state.fileId}?alt=media`);
  if (!res.ok) throw new Error("Gagal membaca file dari Drive");
  return res.text();
}

export function disconnectDrive() {
  writeToken(null);
  writeDriveState({
    email: "",
    folderId: "",
    fileId: "",
    backend: null,
    folderLabel: "",
    lastError: null,
    scriptUrl: "",
  });
  void clearFolderHandle();
}

const IDB_NAME = "pk-dishub-drive-folder";
const IDB_STORE = "handles";

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveFolderHandle(handle: FileSystemDirectoryHandle) {
  const db = await idb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(handle, "dir");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadFolderHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await idb();
    const handle = await new Promise<FileSystemDirectoryHandle | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get("dir");
      req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  } catch {
    return null;
  }
}

async function clearFolderHandle() {
  try {
    const db = await idb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete("dir");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    /* ignore */
  }
}

type DirHandle = FileSystemDirectoryHandle & {
  queryPermission?: (d: { mode: "readwrite" | "read" }) => Promise<PermissionState>;
  requestPermission?: (d: { mode: "readwrite" | "read" }) => Promise<PermissionState>;
};

async function ensureFolderPermission(handle: DirHandle): Promise<boolean> {
  try {
    const q = await handle.queryPermission?.({ mode: "readwrite" });
    if (q === "granted") return true;
    const r = await handle.requestPermission?.({ mode: "readwrite" });
    return r === "granted";
  } catch {
    return false;
  }
}

export function canPickLocalFolder(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function connectLocalDriveFolder(): Promise<DrivePersisted> {
  if (!canPickLocalFolder()) {
    throw new Error("Pilih folder hanya tersedia di Chrome / Edge di komputer");
  }
  const picker = (
    window as unknown as {
      showDirectoryPicker: (o?: { id?: string; mode?: string }) => Promise<FileSystemDirectoryHandle>;
    }
  ).showDirectoryPicker;
  const handle = await picker({ id: "pk-dishub-drive", mode: "readwrite" });
  await saveFolderHandle(handle);
  return writeDriveState({
    backend: "folder",
    folderLabel: handle.name || "Folder Drive",
    autoSync: true,
    lastError: null,
    email: "",
    folderId: "",
    fileId: "",
  });
}

export async function writeBackupToLocalFolder(json: string): Promise<void> {
  const handle = await loadFolderHandle();
  if (!handle) throw new Error("Folder Drive belum dipilih");
  if (!(await ensureFolderPermission(handle))) {
    throw new Error("Izin folder Drive dicabut — pilih ulang foldernya");
  }
  const file = await handle.getFileHandle(DRIVE_LIVE_FILE, { create: true });
  const writable = await file.createWritable();
  await writable.write(json);
  await writable.close();
}

export async function readBackupFromLocalFolder(): Promise<string> {
  const handle = await loadFolderHandle();
  if (!handle) throw new Error("Folder Drive belum dipilih");
  if (!(await ensureFolderPermission(handle))) {
    throw new Error("Izin folder Drive dicabut — pilih ulang foldernya");
  }
  const file = await handle.getFileHandle(DRIVE_LIVE_FILE);
  const blob = await file.getFile();
  return blob.text();
}

export function ensurePinnedSheets(): DrivePersisted {
  return writeDriveState({
    backend: "script",
    scriptUrl: PINNED_SHEETS_URL,
    folderLabel: PINNED_SHEETS_LABEL,
    autoSync: true,
    lastError: null,
  });
}

export async function pushBackup(json: string): Promise<DrivePersisted> {
  const state = readDriveState();
  try {
    if (state.backend === "google") await uploadBackupToDrive(json);
    else if (state.backend === "folder") await writeBackupToLocalFolder(json);
    else if (state.backend === "script") {
      const { pushAppsScript } = await import("@/lib/server/apps-script.fns");
      await pushAppsScript({ data: { url: state.scriptUrl, payload: json } });
    } else throw new Error("Google Drive / Sheets belum terhubung");
    return writeDriveState({ lastSyncAt: new Date().toISOString(), lastError: null });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal sinkron";
    writeDriveState({ lastError: msg });
    throw e;
  }
}

export async function pullBackup(): Promise<string> {
  const state = readDriveState();
  if (state.backend === "google") return downloadBackupFromDrive();
  if (state.backend === "folder") return readBackupFromLocalFolder();
  if (state.backend === "script") {
    const { pullAppsScript } = await import("@/lib/server/apps-script.fns");
    const row = await pullAppsScript({ data: { url: state.scriptUrl } });
    return row.payload;
  }
  throw new Error("Google Drive / Sheets belum terhubung");
}

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyDrive() {
  listeners.forEach((fn) => fn());
}

export function subscribeDrive(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function currentOrigin(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}
