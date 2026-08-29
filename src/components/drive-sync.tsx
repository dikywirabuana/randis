import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CloudOff,
  CloudUpload,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildBackup, parseBackup, parseJsonPayload, type FleetBackup } from "@/lib/backup";
import {
  ensurePinnedSheets,
  isDriveConnected,
  pushBackup,
  pullBackup,
  readDriveState,
  subscribeDrive,
  writeDriveState,
  type DrivePersisted,
} from "@/lib/google-drive";
import { useIsAdmin } from "@/lib/auth/access-context";
import { PINNED_SHEETS_LABEL, PINNED_SHEETS_URL } from "@/lib/sheets-config";
import { pullFleetCloud, pushFleetCloud } from "@/lib/server/fleet-cloud.fns";
import { listServerUsages } from "@/lib/server/usages.fns";
import { applyRemoteFleet, ensureOfficialUsages, quietSetState, useFleetStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function rpcError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes("<!DOCTYPE") || msg.includes("Unexpected token") || msg.includes("not valid JSON")) {
    return "Server mengembalikan halaman, bukan data. Muat ulang aplikasi, atau periksa URL Web app (/exec).";
  }
  return msg;
}

export type CloudSyncPhase = "idle" | "pulling" | "ok" | "error";

export type CloudSyncInfo = {
  phase: CloudSyncPhase;
  message: string;
  source: "drive" | "cloud" | "local" | null;
  lastPulledAt: string | null;
  lastInputAt: string | null;
  inputCount: number;
  savedBy: string | null;
  revision: number | null;
};

const EMPTY_INFO: CloudSyncInfo = {
  phase: "idle",
  message: "",
  source: null,
  lastPulledAt: null,
  lastInputAt: null,
  inputCount: 0,
  savedBy: null,
  revision: null,
};

let info: CloudSyncInfo = EMPTY_INFO;
const infoListeners = new Set<() => void>();

function setInfo(partial: Partial<CloudSyncInfo>) {
  info = { ...info, ...partial };
  infoListeners.forEach((fn) => fn());
}

export function getCloudSyncInfo() {
  return info;
}

export function subscribeCloudSync(fn: () => void) {
  infoListeners.add(fn);
  return () => {
    infoListeners.delete(fn);
  };
}

export function useCloudSyncInfo() {
  const [s, set] = useState(info);
  useEffect(() => subscribeCloudSync(() => set({ ...info })), []);
  return s;
}

function snapshotJson(): string {
  const s = useFleetStore.getState();
  return JSON.stringify(
    buildBackup({
      vehicles: s.vehicles,
      usages: s.usages,
      totalAnggaran: s.totalAnggaran,
      groupAnggaran: s.groupAnggaran,
      unitAnggaran: s.unitAnggaran,
      subsidies: s.subsidies,
      lastChangedAt: s.lastChangedAt,
      deletedVehicleIds: s.deletedVehicleIds,
      deletedVehiclePlats: s.deletedVehiclePlats,
      deletedUsageIds: s.deletedUsageIds,
      financeBatches: s.financeBatches,
      deletedFinanceBatchIds: s.deletedFinanceBatchIds,
    }),
  );
}

function backupStamp(b: FleetBackup): string {
  return b.exportedAt || "";
}

function localStamp(): string {
  return useFleetStore.getState().lastChangedAt || "";
}

function applyBackup(b: FleetBackup, mode: "merge" | "replace" = "merge") {
  return applyRemoteFleet(
    {
      vehicles: b.vehicles,
      usages: b.usages,
      totalAnggaran: b.totalAnggaran,
      groupAnggaran: b.groupAnggaran,
      unitAnggaran: b.unitAnggaran,
      subsidies: b.subsidies,
      lastChangedAt: b.exportedAt,
      deletedVehicleIds: b.deletedVehicleIds,
      deletedVehiclePlats: b.deletedVehiclePlats,
      deletedUsageIds: b.deletedUsageIds,
      financeBatches: b.financeBatches,
      deletedFinanceBatchIds: b.deletedFinanceBatchIds,
    },
    mode,
  );
}

function lastInputIso(usages: { createdAt?: string; tanggal?: string }[]): string | null {
  let max = "";
  for (const u of usages) {
    const t = u.createdAt || u.tanggal || "";
    if (t > max) max = t;
  }
  return max || null;
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncing = false;
let startupDone = false;
let adminCanPush = false;

export function setSheetsAdminPush(on: boolean) {
  adminCanPush = on;
}

export function scheduleDriveSync(delay = 5000) {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    void pushAllRemotes();
  }, delay);
}

async function pushAllRemotes() {
  if (syncing) return false;
  syncing = true;
  try {
    const json = snapshotJson();
    const stamp = localStamp() || new Date().toISOString();
    const jobs: Promise<unknown>[] = [];
    if (adminCanPush) {
      jobs.push(
        pushFleetCloud({
          data: {
            payload: json,
            exportedAt: stamp,
            basedOnRevision: info.revision ?? undefined,
          },
        })
          .then((r) => {
            if (r && "revision" in r) setInfo({ revision: r.revision });
          })
          .catch(() => null),
      );
    }
    if (isDriveConnected() && readDriveState().autoSync && adminCanPush) {
      jobs.push(pushBackup(json));
    }
    if (jobs.length === 0) {
      setInfo({ phase: "ok", message: "Mode lihat — tidak menulis cloud" });
      return true;
    }
    await Promise.all(jobs);
    setInfo({
      phase: "ok",
      message: "Data terbaru tersimpan",
      lastPulledAt: new Date().toISOString(),
    });
    return true;
  } catch (e) {
    setInfo({
      phase: "error",
      message: rpcError(e),
    });
    return false;
  } finally {
    syncing = false;
  }
}

export async function runDriveSync(): Promise<boolean> {
  return pushAllRemotes();
}

async function pullDriveBackup(): Promise<FleetBackup | null> {
  if (!isDriveConnected()) return null;
  try {
    return parseBackup(parseJsonPayload(await pullBackup(), "Cadangan Drive"));
  } catch {
    return null;
  }
}

async function pullServerBackup(): Promise<{
  backup: FleetBackup;
  savedBy: string | null;
  revision: number;
} | null> {
  try {
    const row = await pullFleetCloud();
    if (!row?.payload) return null;
    return {
      backup: parseBackup(parseJsonPayload(row.payload, "Cloud dinas")),
      savedBy: row.updatedByEmail,
      revision: row.revision,
    };
  } catch {
    return null;
  }
}

function pickNewest(candidates: { backup: FleetBackup; source: CloudSyncInfo["source"] }[]) {
  let best: { backup: FleetBackup; source: CloudSyncInfo["source"]; stamp: string } | null = null;
  for (const c of candidates) {
    const stamp = backupStamp(c.backup);
    const score = c.backup.usages?.length ?? 0;
    if (
      !best ||
      stamp > best.stamp ||
      (stamp === best.stamp && score > (best.backup.usages?.length ?? 0))
    ) {
      best = { ...c, stamp };
    }
  }
  return best;
}

export async function syncOnLaunch(opts?: { silent?: boolean }): Promise<CloudSyncInfo> {
  if (!opts?.silent) {
    setInfo({ phase: "pulling", message: "Mengambil data terakhir…" });
  }
  try {
    const local = useFleetStore.getState();
    const hereStamp = localStamp();
    const hereEmpty = (local.usages?.length ?? 0) === 0 && !(local.subsidies?.length ?? 0);

    const [drive, cloudWrap, serverUsages] = await Promise.all([
      pullDriveBackup(),
      pullServerBackup(),
      listServerUsages().catch(() => [] as import("@/types").UsageRecord[]),
    ]);
    const remote: { backup: FleetBackup; source: CloudSyncInfo["source"] }[] = [];
    if (drive) remote.push({ backup: drive, source: "drive" });
    if (cloudWrap) remote.push({ backup: cloudWrap.backup, source: "cloud" });

    const newest = pickNewest(remote);
    let uniqueLocal = false;
    if (newest) {
      const result = applyBackup(newest.backup, "merge");
      uniqueLocal = result.uniqueLocal;
    }
    const deletedUsageIds = useFleetStore.getState().deletedUsageIds ?? [];
    const deletedVehicleIds = useFleetStore.getState().deletedVehicleIds ?? [];
    if (serverUsages.length) {
      const cur = useFleetStore.getState().usages;
      const map = new Map(cur.map((u) => [u.id, u]));
      const delU = new Set(deletedUsageIds);
      const delV = new Set(deletedVehicleIds);
      for (const u of serverUsages) {
        if (delU.has(u.id) || delV.has(u.vehicleId)) continue;
        const prev = map.get(u.id);
        if (!prev) map.set(u.id, u);
        else {
          const ta = prev.updatedAt || prev.createdAt || "";
          const tb = u.updatedAt || u.createdAt || "";
          map.set(u.id, tb > ta ? u : prev);
        }
      }
      quietSetState({
        usages: ensureOfficialUsages(
          [...map.values()],
          deletedUsageIds,
          deletedVehicleIds,
          useFleetStore.getState().vehicles,
        ),
      });
    } else {
      const cur = useFleetStore.getState();
      quietSetState({
        usages: ensureOfficialUsages(
          cur.usages,
          cur.deletedUsageIds,
          cur.deletedVehicleIds,
          cur.vehicles,
        ),
      });
    }
    const afterStamp = localStamp();
    const shouldPush =
      adminCanPush &&
      (uniqueLocal || (hereStamp && newest && hereStamp >= backupStamp(newest.backup)) || (!newest && !!hereStamp));

    if (newest && (backupStamp(newest.backup) > hereStamp || uniqueLocal || hereEmpty)) {
      const after = useFleetStore.getState();
      setInfo({
        phase: "ok",
        message: uniqueLocal
          ? "Input perangkat ini digabung dengan cloud"
          : afterStamp >= backupStamp(newest.backup)
            ? "Data perangkat ini yang terbaru"
            : "Data terakhir dimuat",
        source: uniqueLocal || afterStamp >= backupStamp(newest.backup) ? "local" : newest.source,
        lastPulledAt: new Date().toISOString(),
        lastInputAt: lastInputIso(after.usages),
        inputCount: after.usages.length,
        savedBy: cloudWrap?.savedBy ?? null,
        revision: cloudWrap?.revision ?? null,
      });
      if (shouldPush) void pushAllRemotes();
      return info;
    }

    const after = useFleetStore.getState();
    setInfo({
      phase: "ok",
      message: remote.length ? "Data perangkat ini yang terbaru" : "Siap dipakai",
      source: "local",
      lastPulledAt: new Date().toISOString(),
      lastInputAt: lastInputIso(after.usages),
      inputCount: after.usages.length,
      savedBy: cloudWrap?.savedBy ?? null,
      revision: cloudWrap?.revision ?? null,
    });
    if (hereStamp) void pushAllRemotes();
    return info;
  } catch (e) {
    setInfo({ phase: "error", message: rpcError(e), source: "local" });
    return info;
  }
}

export function DriveAutoSync() {
  const hydrated = useFleetStore((s) => s.hydrated);
  const usages = useFleetStore((s) => s.usages);
  const sync = useCloudSyncInfo();
  const isAdmin = useIsAdmin();

  useEffect(() => {
    setSheetsAdminPush(isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    if (!hydrated) return;
    if (startupDone) return;
    startupDone = true;
    ensurePinnedSheets();
    void syncOnLaunch()
      .then((res) => {
        if (res.inputCount > 0) {
          toast.success(res.message || "Data terakhir dimuat", {
            description: `${res.inputCount} catatan penginputan${
              res.lastInputAt
                ? ` · terakhir ${new Date(res.lastInputAt).toLocaleString("id-ID")}`
                : ""
            }`,
          });
        }
      })
      .catch((e) => {
        toast.error(rpcError(e));
      });
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const unsub = useFleetStore.subscribe((next, prev) => {
      if (
        next.vehicles === prev.vehicles &&
        next.usages === prev.usages &&
        next.subsidies === prev.subsidies &&
        next.groupAnggaran === prev.groupAnggaran &&
        next.unitAnggaran === prev.unitAnggaran &&
        next.totalAnggaran === prev.totalAnggaran &&
        next.deletedVehicleIds === prev.deletedVehicleIds &&
        next.deletedUsageIds === prev.deletedUsageIds &&
        next.financeBatches === prev.financeBatches
      ) {
        return;
      }
      setInfo({
        inputCount: next.usages.length,
        lastInputAt: lastInputIso(next.usages),
      });
      scheduleDriveSync();
    });
    const onVis = () => {
      if (document.visibilityState === "visible") {
        void syncOnLaunch({ silent: true }).catch(() => null);
      } else {
        scheduleDriveSync(200);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      unsub();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [hydrated]);

  if (!hydrated || sync.phase !== "pulling") return null;

  return (
    <div className="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 mx-auto w-[min(92vw,28rem)] md:bottom-6">
      <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-bg-elevated px-3 py-2.5 shadow-lg">
        <Loader2 className="size-4 animate-spin text-accent shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg">Menyinkronkan data terakhir</p>
          <p className="text-xs text-fg-muted truncate">
            Google Drive & cloud dinas · {usages.length} catatan di perangkat ini
          </p>
        </div>
      </div>
    </div>
  );
}

function useDriveState() {
  const [state, setState] = useState<DrivePersisted>(() => readDriveState());
  useEffect(() => subscribeDrive(() => setState(readDriveState())), []);
  return state;
}

export function DriveStatusChip() {
  const state = useDriveState();
  const sync = useCloudSyncInfo();
  const persistOk = useFleetStore((s) => s.persistOk);
  const connected = isDriveConnected(state);
  return (
    <a
      href="/rekap#drive"
      className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-2.5 py-1 text-[11px] text-fg-muted hover:text-fg"
      title={sync.message || "Status sinkron"}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          !persistOk
            ? "bg-danger"
            : sync.phase === "pulling"
              ? "bg-accent animate-pulse"
              : sync.phase === "error" || state.lastError
                ? "bg-danger"
                : connected
                  ? "bg-success"
                  : "bg-fg-subtle",
        )}
      />
      {!persistOk
        ? "Gagal menyimpan"
        : sync.phase === "pulling"
          ? "Sinkron…"
          : connected
            ? "Tersimpan"
            : "Tersimpan lokal"}
    </a>
  );
}

export function DriveStatusBanner() {
  const state = useDriveState();
  const sync = useCloudSyncInfo();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-success/30 bg-success/10 px-3 py-2 text-sm">
      <span className="text-fg">
        Terhubung otomatis ke {PINNED_SHEETS_LABEL}
        {sync.savedBy ? ` · terakhir oleh ${sync.savedBy}` : ""}
        {state.lastSyncAt || sync.lastPulledAt
          ? ` · ${new Date(state.lastSyncAt || sync.lastPulledAt || "").toLocaleString("id-ID")}`
          : ""}
        {sync.revision != null ? ` · rev ${sync.revision}` : ""}
      </span>
      <a href="/rekap#drive" className="text-xs font-medium text-accent hover:underline">
        Detail
      </a>
    </div>
  );
}

export function DriveBackupCard() {
  const state = useDriveState();
  const restoreFromBackup = useFleetStore((s) => s.restoreFromBackup);
  const [busy, setBusy] = useState<string | null>(null);
  const isAdmin = useIsAdmin();

  useEffect(() => {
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
      const ok = window.confirm(
        `Pulihkan dari Sheets resmi?\n\n` +
          `• ${backup.vehicles.length} kendaraan\n` +
          `• ${backup.usages.length} riwayat\n\n` +
          `Data di perangkat ini akan diganti.`,
      );
      if (!ok) return;
      restoreFromBackup({
        vehicles: backup.vehicles,
        usages: backup.usages,
        totalAnggaran: backup.totalAnggaran,
        groupAnggaran: backup.groupAnggaran,
        unitAnggaran: backup.unitAnggaran,
        subsidies: backup.subsidies,
        lastChangedAt: backup.exportedAt,
        deletedVehicleIds: backup.deletedVehicleIds,
        deletedVehiclePlats: backup.deletedVehiclePlats,
        deletedUsageIds: backup.deletedUsageIds,
        financeBatches: backup.financeBatches,
        deletedFinanceBatchIds: backup.deletedFinanceBatchIds,
      });
      toast.success("Data dipulihkan dari Sheets resmi");
    } catch (e) {
      toast.error(rpcError(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card id="drive" className="border-accent/30 bg-accent-soft/40 dark:bg-accent-soft/20 scroll-mt-20">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent text-accent-fg">
            <CloudUpload className="size-5" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-base sm:text-lg">Google Sheets resmi</CardTitle>
            <CardDescription className="mt-1">
              Semua akun otomatis terhubung ke spreadsheet dinas. Hanya admin yang boleh
              mengirim/ubah data di Sheets.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2.5">
          {state.lastError ? (
            <CloudOff className="size-4 text-danger shrink-0" />
          ) : (
            <CheckCircle2 className="size-4 text-success shrink-0" />
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium text-fg">{PINNED_SHEETS_LABEL}</p>
            <p className="text-xs text-fg-muted break-all">{PINNED_SHEETS_URL}</p>
            {state.lastSyncAt && (
              <p className="text-xs text-fg-muted">
                terakhir {new Date(state.lastSyncAt).toLocaleString("id-ID")}
              </p>
            )}
            {state.lastError && <p className="text-xs text-danger mt-0.5">{state.lastError}</p>}
          </div>
        </div>

        {isAdmin ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              variant="accent"
              className="h-11"
              disabled={busy !== null}
              onClick={() => void handleSyncNow()}
            >
              {busy === "sync" ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
              Kirim ke Sheets
            </Button>
            <Button
              variant="outline"
              className="h-11"
              disabled={busy !== null}
              onClick={() => void handleRestore()}
            >
              {busy === "restore" ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              Pulihkan dari Sheets
            </Button>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">
            Anda hanya bisa melihat. Perubahan ke Sheets dilakukan oleh admin.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

