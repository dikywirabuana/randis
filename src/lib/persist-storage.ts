/**
 * Penyimpanan ganda: localStorage + IndexedDB.
 * Jangan tulis data default sebelum rehydrate selesai.
 * Sumber kebenaran di perangkat = snapshot dengan lastChangedAt terbaru.
 */

const IDB_NAME = "pk-dishub-banten";
const IDB_STORE = "kv";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("indexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("idb open failed"));
  });
}

export async function idbGet(key: string): Promise<string | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => {
        const v = req.result;
        resolve(typeof v === "string" ? v : v == null ? null : String(v));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function idbSet(key: string, value: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function idbDel(key: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* ignore */
  }
}

export function lsGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function lsSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function lsDel(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Baca lastChangedAt dari payload Zustand persist `{ state, version }` atau objek mentah. */
export function persistStampFromRaw(raw: string | null | undefined): string {
  if (!raw) return "";
  try {
    const j = JSON.parse(raw) as {
      state?: { lastChangedAt?: string };
      lastChangedAt?: string;
    };
    return String(j?.state?.lastChangedAt ?? j?.lastChangedAt ?? "");
  } catch {
    return "";
  }
}

/** Pilih snapshot yang lastChangedAt-nya lebih baru. Stamp sama → prefer `a` (biasanya localStorage). */
export function pickNewerPersistedRaw(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return persistStampFromRaw(b) > persistStampFromRaw(a) ? b : a;
}

let persistWriteChain: Promise<boolean> = Promise.resolve(true);
let persistOkListener: ((ok: boolean) => void) | null = null;

export function onPersistOk(fn: (ok: boolean) => void) {
  persistOkListener = fn;
}

/** Tunggu penulisan yang sedang/baru diantrikan (setelah setState Zustand). */
export async function waitForPersistWrite(): Promise<boolean> {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  return persistWriteChain;
}

export function chainPersistWrite(task: () => Promise<boolean>): Promise<boolean> {
  persistWriteChain = persistWriteChain.then(task, task);
  return persistWriteChain;
}

export function notifyPersistOk(ok: boolean) {
  persistOkListener?.(ok);
}
