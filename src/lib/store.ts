import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { useMemo } from "react";
import {
  SEED_TOTAL_ANGGARAN,
  SEED_VEHICLES,
  applyRupPagu,
  DELETE_PLATS,
  RUP_BY_ID,
} from "@/lib/data/vehicles-seed";
import {
  type GroupAnggaran,
  groupAnggaranFromVehicles,
  groupPaguFromUnit,
  inferUnitAnggaran,
  normalizeGroupAnggaran,
  officialRekening,
  sumGroupAnggaran,
} from "@/lib/asset-groups";
import { clampProgress, monthKey, statusFromProgress } from "@/lib/format";
import { paguTotal, syncPaguUnit, applySubsidies, normalizeSubsidy, paguField } from "@/lib/pagu";
import { inferServiceKind, summarizeServiceHistory, usageKomponen } from "@/lib/service";
import { formatPartLine, normalizeSpareLines } from "@/lib/spare-parts";
import {
  applyHargaBbm,
  DEFAULT_BBM_HARGA,
  isDummyUsage,
  normalizeBbmHarga,
  type BbmHargaMap,
} from "@/lib/bbm";
import {
  daysUntil,
  dueStatus,
  ensureVehicleDueDates,
  isPajakSudahBayar,
  isStnkSudahBayar,
  markPajakPaid,
  markPajakUnpaid,
  markStnkPaid,
  markStnkUnpaid,
  pkbJenisServis,
  pkbNotaKey,
  type PkbBayarKind,
} from "@/lib/tax";
import { getAnggaranYear } from "@/lib/anggaran-year";
import {
  chainPersistWrite,
  idbDel,
  idbGet,
  idbSet,
  lsDel,
  lsGet,
  lsSet,
  notifyPersistOk,
  onPersistOk,
  pickNewerPersistedRaw,
  waitForPersistWrite,
} from "@/lib/persist-storage";
import { normalizePlat } from "@/lib/data/tax-control-seed";
import {
  applyOfficialPemegang,
  mergeOfficialBbm,
  officialBbmUsages,
  pemegangForPlat,
} from "@/lib/data/bbm-penerima-seed";
import { mergeOfficialServis, officialServisUsages } from "@/lib/data/servis-rekap-seed";
import { mergeOfficialPkb, officialPkbUsages, applyPkbRealisasiToVehicle } from "@/lib/data/pkb-realisasi-seed";
import type {
  FinanceBatch,
  SubsidyTransfer,
  UsageRecord,
  UsageStatus,
  Vehicle,
  VehicleCategory,
  VehicleWithStats,
} from "@/types";

const STORAGE_KEY = "fleet-monitor-dishub-banten-v10";
const LEGACY_KEYS = [
  "fleet-monitor-dishub-banten-2026",
  "fleet-monitor-dishub-banten-v5",
  "fleet-monitor-dishub-banten-v6",
  "fleet-monitor-dishub-banten-v7",
  "fleet-monitor-dishub-banten-v8",
];

const SEED_GROUP_ANGGARAN: GroupAnggaran = groupAnggaranFromVehicles(SEED_VEHICLES);
const SEED_UNIT_ANGGARAN: GroupAnggaran = inferUnitAnggaran(SEED_VEHICLES);

interface FleetState {
  vehicles: Vehicle[];
  usages: UsageRecord[];
  totalAnggaran: number;
  groupAnggaran: GroupAnggaran;
  unitAnggaran: GroupAnggaran;
  bbmHarga: BbmHargaMap;
  subsidies: SubsidyTransfer[];
  lastChangedAt: string;
  hydrated: boolean;
  persistOk: boolean;
  deletedVehicleIds: string[];
  deletedVehiclePlats: string[];
  deletedUsageIds: string[];
  financeBatches: FinanceBatch[];
  deletedFinanceBatchIds: string[];
  setHydrated: (v: boolean) => void;
  setTotalAnggaran: (n: number) => void;
  setGroupAnggaran: (k: VehicleCategory, n: number) => void;
  setAllGroupAnggaran: (g: GroupAnggaran) => void;
  applyUnitAnggaran: (units: GroupAnggaran) => void;
  setBbmHarga: (harga: BbmHargaMap, applyToUnits?: boolean) => void;
  addVehicle: (v: Omit<Vehicle, "id" | "createdAt">) => string;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  addUsage: (u: Omit<UsageRecord, "id" | "createdAt">) => string;
  updateUsage: (id: string, patch: Partial<UsageRecord>) => void;
  deleteUsage: (id: string) => void;
  setPajakPaid: (id: string, paid: boolean) => void;
  setStnkPaid: (id: string, paid: boolean) => void;
  recordPkbPayment: (
    id: string,
    data: { kind: PkbBayarKind; biaya: number; tanggal: string },
  ) => void;
  undoPkbPayment: (id: string, kind: PkbBayarKind) => void;
  transferSubsidy: (
    data: Omit<SubsidyTransfer, "id" | "createdAt">,
  ) => { ok: true; id: string } | { ok: false; error: string };
  undoSubsidy: (id: string) => void;
  addFinanceBatch: (b: Omit<FinanceBatch, "id" | "createdAt">) => string;
  updateFinanceBatch: (id: string, patch: Partial<FinanceBatch>) => void;
  deleteFinanceBatch: (id: string) => void;
  restoreFromBackup: (data: {
    vehicles: Vehicle[];
    usages: UsageRecord[];
    totalAnggaran: number;
    groupAnggaran?: GroupAnggaran;
    unitAnggaran?: GroupAnggaran;
    subsidies?: SubsidyTransfer[];
    lastChangedAt?: string;
    deletedVehicleIds?: string[];
    deletedVehiclePlats?: string[];
    deletedUsageIds?: string[];
    financeBatches?: FinanceBatch[];
    deletedFinanceBatchIds?: string[];
  }) => void;
  resetData: () => void;
  clearAllUsages: () => void;
}

type PersistedFleet = {
  vehicles: Vehicle[];
  usages: UsageRecord[];
  totalAnggaran: number;
  groupAnggaran: GroupAnggaran;
  unitAnggaran: GroupAnggaran;
  bbmHarga?: BbmHargaMap;
  subsidies?: SubsidyTransfer[];
  lastChangedAt?: string;
  deletedVehicleIds?: string[];
  deletedVehiclePlats?: string[];
  deletedUsageIds?: string[];
  financeBatches?: FinanceBatch[];
  deletedFinanceBatchIds?: string[];
};

/** Snapshot terakhir yang sudah di-rehydrate — jangan ditimpa seed */
let lastGood: PersistedFleet | null = null;
let allowPersistWrite = false;

/** Selalu sisipkan rekap BBM + servis resmi (tidak menimpa input user, hormati hapus). */
export function ensureOfficialUsages(
  usages: UsageRecord[] | undefined,
  deletedUsageIds?: string[] | Set<string>,
  deletedVehicleIds?: string[] | Set<string>,
  vehicles?: { id: string; plat: string }[],
): UsageRecord[] {
  const delU = deletedUsageIds instanceof Set ? deletedUsageIds : new Set(deletedUsageIds ?? []);
  const delV = deletedVehicleIds instanceof Set ? deletedVehicleIds : new Set(deletedVehicleIds ?? []);
  const cleaned = (usages ?? [])
    .filter((u) => !delU.has(u.id) && !delV.has(u.vehicleId) && !isDummyUsage(u))
    .map(normalizeUsage);
  return mergeOfficialPkb(
    mergeOfficialServis(mergeOfficialBbm(cleaned)),
    vehicles,
  ).filter((u) => !delU.has(u.id) && !delV.has(u.vehicleId));
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function uniq(ids: string[]): string[] {
  return [...new Set(ids.filter((id) => typeof id === "string" && id.length > 0))];
}

function nowIso() {
  return new Date().toISOString();
}

function recordStamp(row: { updatedAt?: string; createdAt?: string }): string {
  return row.updatedAt || row.createdAt || "";
}

function pickNewerRecord<T extends { updatedAt?: string; createdAt?: string }>(a: T, b: T): T {
  const tb = recordStamp(b);
  const ta = recordStamp(a);
  if (tb > ta) return b;
  return a;
}

function normalizeUsage(u: UsageRecord): UsageRecord {
  const sparePartLines = normalizeSpareLines(u.sparePartLines, u.spareParts);
  return {
    ...u,
    sparePartLines,
    spareParts: sparePartLines.length
      ? sparePartLines.map(formatPartLine)
      : Array.isArray(u.spareParts)
        ? u.spareParts
        : [],
    bengkel: u.bengkel ?? "",
    kategoriPekerjaan: u.kategoriPekerjaan ?? inferServiceKind(u.jenisServis ?? ""),
    literBbm: typeof u.literBbm === "number" ? u.literBbm : undefined,
    workflow: u.workflow ?? "posted",
    attachments: Array.isArray(u.attachments) ? u.attachments : [],
    createdBy: u.createdBy,
    revisedBy: u.revisedBy,
    revisedAt: u.revisedAt,
  };
}

function normalizeFinanceBatch(b: FinanceBatch): FinanceBatch | null {
  if (!b || typeof b.id !== "string" || !b.id) return null;
  const status =
    b.status === "diajukan" || b.status === "selesai" || b.status === "draft" ? b.status : "draft";
  return {
    id: b.id,
    nomor: String(b.nomor ?? "").trim() || b.id,
    tanggal: String(b.tanggal ?? "").slice(0, 10),
    perihal: String(b.perihal ?? "").trim(),
    keterangan: String(b.keterangan ?? ""),
    usageIds: uniq(Array.isArray(b.usageIds) ? b.usageIds.map(String) : []),
    diajukanOleh: String(b.diajukanOleh ?? ""),
    status,
    createdAt: b.createdAt || nowIso(),
    updatedAt: b.updatedAt,
  };
}

function normalizeVehicle(v: Vehicle): Vehicle {
  const rek = officialRekening(v.kategori);
  const base = ensureVehicleDueDates({
    ...v,
    merk: v.merk ?? "",
    jenis: v.jenis ?? "",
    plat: v.plat ?? "",
    pemegang: v.pemegang?.trim() ? v.pemegang : pemegangForPlat(v.plat) || "",
    kategori: v.kategori,
    kodeRekening: rek.kodeRekening,
    kodeSubKegiatan: rek.kodeSubKegiatan,
    anggaran: typeof v.anggaran === "number" ? v.anggaran : 0,
    paguBbm: typeof v.paguBbm === "number" ? v.paguBbm : 0,
    paguPkb: typeof v.paguPkb === "number" ? v.paguPkb : 0,
    paguPemeliharaan: typeof v.paguPemeliharaan === "number" ? v.paguPemeliharaan : 0,
    bbmHargaPerLiter: typeof v.bbmHargaPerLiter === "number" ? v.bbmHargaPerLiter : 0,
    bbmLiterPerBulan: typeof v.bbmLiterPerBulan === "number" ? v.bbmLiterPerBulan : 0,
    bbmVolumeBulan: typeof v.bbmVolumeBulan === "number" ? v.bbmVolumeBulan : 0,
  });
  const filled =
    !base.paguBbm && !base.paguPkb && !base.paguPemeliharaan ? applyRupPagu(base) : base;
  return syncPaguUnit(filled);
}

function isUserData(state: Partial<PersistedFleet> | null | undefined): boolean {
  if (!state) return false;
  if (Array.isArray(state.vehicles) && state.vehicles.length > 0) return true;
  if (Array.isArray(state.deletedVehicleIds) && state.deletedVehicleIds.length > 0) return true;
  if (Array.isArray(state.deletedVehiclePlats) && state.deletedVehiclePlats.length > 0) return true;
  if (Array.isArray(state.deletedUsageIds) && state.deletedUsageIds.length > 0) return true;
  if (typeof state.lastChangedAt === "string" && state.lastChangedAt.length > 0) return true;
  if (Array.isArray(state.usages) && state.usages.length > 0) return true;
  return false;
}

/** Pertahankan SEMUA unit user/excel. Buang hanya tax-*, plat hapus RUP, dan yang di tombstone. */
function keepVehicle(v: Vehicle, deleted?: Set<string>): boolean {
  if (!v || typeof v.id !== "string" || !v.id) return false;
  if (v.id.startsWith("tax-")) return false;
  const plat = normalizePlat(v.plat ?? "");
  if (DELETE_PLATS.has(plat)) return false;
  if (deleted) {
    if (deleted.has(v.id) || (plat && deleted.has(plat))) return false;
  }
  return true;
}

function deletedVehicleSet(p: Partial<PersistedFleet> | null | undefined): Set<string> {
  const ids = p?.deletedVehicleIds ?? [];
  const plats = p?.deletedVehiclePlats ?? [];
  return new Set([...ids, ...plats.map((x) => normalizePlat(x))]);
}

function withMissingSeed(vehicles: Vehicle[], deleted: Set<string>): Vehicle[] {
  const byPlat = new Map(vehicles.map((veh) => [normalizePlat(veh.plat), veh]));
  const usedIds = new Set(vehicles.map((veh) => veh.id));
  for (const seed of SEED_VEHICLES) {
    const k = normalizePlat(seed.plat);
    if (DELETE_PLATS.has(k)) continue;
    if (deleted.has(seed.id) || deleted.has(k)) continue;
    if (byPlat.has(k)) continue;
    if (usedIds.has(seed.id)) continue;
    byPlat.set(k, seed);
    usedIds.add(seed.id);
  }
  return [...byPlat.values()];
}

/** Satu id = satu unit. Kalau plat diubah, jangan dobel dengan seed yang sama. */
function uniqVehiclesById(list: Vehicle[]): Vehicle[] {
  const map = new Map<string, Vehicle>();
  for (const v of list) {
    const prev = map.get(v.id);
    if (!prev) {
      map.set(v.id, v);
      continue;
    }
    const seed = RUP_BY_ID.get(v.id);
    const prevSeed = seed && normalizePlat(prev.plat) === normalizePlat(seed.plat);
    const nextSeed = seed && normalizePlat(v.plat) === normalizePlat(seed.plat);
    if (prevSeed && !nextSeed) {
      map.set(v.id, v);
      continue;
    }
    if (!prevSeed && nextSeed) continue;
    map.set(v.id, pickNewerRecord(prev, v));
  }
  return [...map.values()];
}

function applyRupToFleet(p: PersistedFleet): PersistedFleet {
  const vehicles = p.vehicles.map(applyRupPagu).map(normalizeVehicle);
  const groupAnggaran = groupAnggaranFromVehicles(vehicles);
  return {
    ...p,
    vehicles,
    groupAnggaran,
    unitAnggaran: inferUnitAnggaran(vehicles),
    totalAnggaran: sumGroupAnggaran(groupAnggaran),
  };
}

function rebuildVehicles(vehicles: Vehicle[], subsidies: SubsidyTransfer[]): Vehicle[] {
  const base = vehicles.map((veh) => normalizeVehicle(applyRupPagu(veh)));
  return applySubsidies(base, subsidies).map(normalizeVehicle);
}

function sanitizePersisted(p: Partial<PersistedFleet>): PersistedFleet {
  const deletedVehicleIds = uniq(p.deletedVehicleIds ?? []);
  const deletedVehiclePlats = uniq((p.deletedVehiclePlats ?? []).map((x) => normalizePlat(x)));
  const qaUsageIds = (p.usages ?? [])
    .filter((u) => u && /^ND-2026-QA/i.test(u.nomorNota ?? ""))
    .map((u) => u.id);
  const deletedUsageIds = uniq([...(p.deletedUsageIds ?? []), ...qaUsageIds]);
  const deleted = deletedVehicleSet({ deletedVehicleIds, deletedVehiclePlats });
  const kept = (p.vehicles ?? []).filter((v) => keepVehicle(v, deleted)).map(normalizeVehicle);
  const hadPersist = isUserData(p);
  const rawVehicles = uniqVehiclesById(
    hadPersist ? withMissingSeed(kept, deleted) : withMissingSeed([], deleted),
  );
  const keep = new Set(rawVehicles.map((veh) => veh.id));
  const usages = (p.usages ?? [])
    .filter((u) => keep.has(u.vehicleId) && !deletedUsageIds.includes(u.id) && !isDummyUsage(u))
    .map(normalizeUsage);
  const subsidies = (p.subsidies ?? [])
    .map(normalizeSubsidy)
    .filter((s): s is SubsidyTransfer => Boolean(s))
    .filter((s) => keep.has(s.fromVehicleId) && keep.has(s.toVehicleId));
  const vehicles =
    rawVehicles.length > 0
      ? applyOfficialPemegang(rawVehicles.map(normalizeVehicle)).map((v) =>
          applyPkbRealisasiToVehicle(v),
        )
      : hadPersist
        ? []
        : applyOfficialPemegang(SEED_VEHICLES.map(normalizeVehicle)).map((v) =>
            applyPkbRealisasiToVehicle(v),
          );
  // Total & kelompok selalu dari pagu unit (BBM + PKB + pemeliharaan).
  const groupAnggaran = groupAnggaranFromVehicles(vehicles);
  const unitAnggaran = normalizeGroupAnggaran(
    p.unitAnggaran,
    inferUnitAnggaran(vehicles),
  );
  const bbmHarga = normalizeBbmHarga(p.bbmHarga);
  const deletedFinanceBatchIds = uniq(p.deletedFinanceBatchIds ?? []);
  const delB = new Set(deletedFinanceBatchIds);
  const financeBatches = (p.financeBatches ?? [])
    .map(normalizeFinanceBatch)
    .filter((b): b is FinanceBatch => b != null && !delB.has(b.id));
  return {
    vehicles,
    usages,
    subsidies,
    groupAnggaran,
    unitAnggaran,
    bbmHarga,
    lastChangedAt: typeof p.lastChangedAt === "string" ? p.lastChangedAt : "",
    deletedVehicleIds,
    deletedVehiclePlats,
    deletedUsageIds,
    financeBatches,
    deletedFinanceBatchIds,
    totalAnggaran: sumGroupAnggaran(groupAnggaran),
  };
}

function createDualStorage(): StateStorage {
  const memory = new Map<string, string>();

  async function read(name: string): Promise<string | null> {
    if (typeof window === "undefined") return memory.get(name) ?? null;
    let fromLs = lsGet(name);
    if (!fromLs) {
      for (const legacy of LEGACY_KEYS) {
        const old = lsGet(legacy);
        if (old) {
          fromLs = old;
          break;
        }
      }
    }
    let fromIdb = await idbGet(name);
    if (!fromIdb) {
      for (const legacy of LEGACY_KEYS) {
        const old = await idbGet(legacy);
        if (old) {
          fromIdb = old;
          break;
        }
      }
    }
    const best = pickNewerPersistedRaw(fromLs, fromIdb) ?? memory.get(name) ?? null;
    if (best && best !== fromLs) {
      lsSet(name, best);
    }
    return best;
  }

  return {
    getItem: async (name) => read(name),
    setItem: async (name, value) => {
      memory.set(name, value);
      if (typeof window === "undefined") return;
      await chainPersistWrite(async () => {
        const lsOk = lsSet(name, value);
        let idbOk = false;
        try {
          await idbSet(name, value);
          idbOk = true;
        } catch {
          /* IDB optional */
        }
        const ok = lsOk || idbOk;
        notifyPersistOk(ok);
        if (!ok) console.warn("[fleet-store] gagal menulis localStorage dan IndexedDB");
        return ok;
      });
    },
    removeItem: async (name) => {
      memory.delete(name);
      if (typeof window === "undefined") return;
      lsDel(name);
      await idbDel(name);
    },
  };
}

export const useFleetStore = create<FleetState>()(
  persist(
    (set) => ({
      vehicles: applyOfficialPemegang(SEED_VEHICLES.map(normalizeVehicle)).map(
        applyPkbRealisasiToVehicle,
      ),
      usages: [...officialBbmUsages(), ...officialServisUsages(), ...officialPkbUsages()],
      totalAnggaran: SEED_TOTAL_ANGGARAN,
      groupAnggaran: SEED_GROUP_ANGGARAN,
      unitAnggaran: SEED_UNIT_ANGGARAN,
      bbmHarga: { ...DEFAULT_BBM_HARGA },
      subsidies: [],
      lastChangedAt: "",
      hydrated: false,
      persistOk: true,
      deletedVehicleIds: [],
      deletedVehiclePlats: [],
      deletedUsageIds: [],
      financeBatches: [],
      deletedFinanceBatchIds: [],
      setHydrated: (v) => set({ hydrated: v }),
      setTotalAnggaran: (n) =>
        set((s) => {
          const next = Math.max(0, n);
          return { totalAnggaran: next, groupAnggaran: s.groupAnggaran };
        }),
      setGroupAnggaran: (k, n) =>
        set((s) => {
          const groupAnggaran = { ...s.groupAnggaran, [k]: Math.max(0, n) };
          return { groupAnggaran, totalAnggaran: sumGroupAnggaran(groupAnggaran) };
        }),
      setAllGroupAnggaran: (g) => {
        const groupAnggaran = normalizeGroupAnggaran(g, SEED_GROUP_ANGGARAN);
        set({ groupAnggaran, totalAnggaran: sumGroupAnggaran(groupAnggaran) });
      },
      applyUnitAnggaran: (units) =>
        set((s) => {
          const unitAnggaran = normalizeGroupAnggaran(units, s.unitAnggaran);
          const vehicles = s.vehicles.map((v) =>
            normalizeVehicle({
              ...v,
              paguPemeliharaan: unitAnggaran[v.kategori] || v.paguPemeliharaan,
            }),
          );
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            vehicles,
            unitAnggaran,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        }),
      setBbmHarga: (harga, applyToUnits = true) =>
        set((s) => {
          const bbmHarga = normalizeBbmHarga(harga);
          if (!applyToUnits) return { bbmHarga };
          const vehicles = s.vehicles.map((v) =>
            normalizeVehicle(applyHargaBbm(v, bbmHarga)),
          );
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            bbmHarga,
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        }),
      addVehicle: (data) => {
        const id = uid("veh");
        const createdAt = nowIso();
        const plat = normalizePlat(data.plat);
        set((s) => {
          const vehicles = [
            ...s.vehicles,
            normalizeVehicle({
              ...data,
              paguPemeliharaan:
                data.paguPemeliharaan > 0
                  ? data.paguPemeliharaan
                  : s.unitAnggaran[data.kategori] || 0,
              id,
              createdAt,
              updatedAt: createdAt,
            } as Vehicle),
          ];
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
            deletedVehicleIds: s.deletedVehicleIds.filter((x) => x !== id),
            deletedVehiclePlats: s.deletedVehiclePlats.filter((x) => x !== plat),
          };
        });
        return id;
      },
      updateVehicle: (id, patch) =>
        set((s) => {
          const vehicles = s.vehicles.map((v) => {
            if (v.id !== id) return v;
            return normalizeVehicle({ ...v, ...patch, updatedAt: nowIso() });
          });
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        }),
      deleteVehicle: (id) =>
        set((s) => {
          const veh = s.vehicles.find((v) => v.id === id);
          const plat = normalizePlat(veh?.plat ?? "");
          const dropUsages = s.usages.filter((u) => u.vehicleId === id);
          const vehicles = s.vehicles.filter((v) => v.id !== id);
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            vehicles,
            usages: s.usages.filter((u) => u.vehicleId !== id),
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
            deletedVehicleIds: uniq([...s.deletedVehicleIds, id]),
            deletedVehiclePlats: plat
              ? uniq([...s.deletedVehiclePlats, plat])
              : s.deletedVehiclePlats,
            deletedUsageIds: uniq([...s.deletedUsageIds, ...dropUsages.map((u) => u.id)]),
          };
        }),
      addUsage: (data) => {
        const id = uid("use");
        const createdAt = nowIso();
        set((s) => ({
          usages: [
            normalizeUsage({
              ...data,
              spareParts: data.spareParts ?? [],
              bengkel: data.bengkel ?? "",
              kategoriPekerjaan:
                data.kategoriPekerjaan ?? inferServiceKind(data.jenisServis),
              literBbm: data.literBbm,
              id,
              createdAt,
              updatedAt: createdAt,
            }),
            ...s.usages,
          ],
          deletedUsageIds: s.deletedUsageIds.filter((x) => x !== id),
        }));
        return id;
      },
      updateUsage: (id, patch) =>
        set((s) => ({
          usages: s.usages.map((u) =>
            u.id === id ? normalizeUsage({ ...u, ...patch, updatedAt: nowIso() }) : u,
          ),
        })),
      deleteUsage: (id) =>
        set((s) => ({
          usages: s.usages.filter((u) => u.id !== id),
          deletedUsageIds: uniq([...s.deletedUsageIds, id]),
        })),
      setPajakPaid: (id, paid) =>
        set((s) => ({
          vehicles: s.vehicles.map((v) => {
            if (v.id !== id) return v;
            const patch = paid ? markPajakPaid(v) : markPajakUnpaid(v);
            return normalizeVehicle({ ...v, ...patch });
          }),
        })),
      setStnkPaid: (id, paid) =>
        set((s) => ({
          vehicles: s.vehicles.map((v) => {
            if (v.id !== id) return v;
            const patch = paid ? markStnkPaid(v) : markStnkUnpaid(v);
            return normalizeVehicle({ ...v, ...patch });
          }),
        })),
      recordPkbPayment: (id, data) =>
        set((s) => {
          const year = Number(data.tanggal.slice(0, 4)) || getAnggaranYear();
          const nota = pkbNotaKey(data.kind, id, year);
          const existing = s.usages.find((u) => u.nomorNota === nota);
          const row = normalizeUsage({
            id: existing?.id ?? uid("use"),
            vehicleId: id,
            tanggal: data.tanggal,
            kategoriPekerjaan: "pajak",
            jenisServis: pkbJenisServis(data.kind),
            nomorNota: nota,
            biaya: data.biaya,
            spareParts: [],
            bengkel: "Samsat / Bapenda",
            keterangan:
              data.kind === "pkb"
                ? `Pembayaran PKB TA ${year}`
                : `Biaya ganti STNK 5 tahunan TA ${year}`,
            createdAt: existing?.createdAt ?? new Date().toISOString(),
          });
          const usages = existing
            ? s.usages.map((u) => (u.id === existing.id ? row : u))
            : [row, ...s.usages];
          const vehicles = s.vehicles.map((v) => {
            if (v.id !== id) return v;
            const patch = data.kind === "pkb" ? markPajakPaid(v) : markStnkPaid(v);
            return normalizeVehicle({ ...v, ...patch });
          });
          return { usages, vehicles };
        }),
      undoPkbPayment: (id, kind) =>
        set((s) => {
          const year = getAnggaranYear();
          const nota = pkbNotaKey(kind, id, year);
          return {
            usages: s.usages.filter((u) => u.nomorNota !== nota),
            vehicles: s.vehicles.map((v) => {
              if (v.id !== id) return v;
              const patch = kind === "pkb" ? markPajakUnpaid(v) : markStnkUnpaid(v);
              return normalizeVehicle({ ...v, ...patch });
            }),
          };
        }),
      transferSubsidy: (data) => {
        const nominal = Math.round(Number(data.nominal) || 0);
        if (nominal <= 0) return { ok: false, error: "Nominal harus lebih dari 0" };
        if (!data.fromVehicleId || !data.toVehicleId) {
          return { ok: false, error: "Pilih unit sumber dan tujuan" };
        }
        if (data.fromVehicleId === data.toVehicleId) {
          return { ok: false, error: "Unit sumber dan tujuan harus berbeda" };
        }
        const state = useFleetStore.getState();
        const from = state.vehicles.find((v) => v.id === data.fromVehicleId);
        const to = state.vehicles.find((v) => v.id === data.toVehicleId);
        if (!from || !to) return { ok: false, error: "Kendaraan tidak ditemukan" };
        const fromStats = getVehicleStats(from, state.usages);
        const field = paguField(data.komponen);
        const sisa =
          data.komponen === "bbm"
            ? fromStats.sisaBbm
            : data.komponen === "pkb"
              ? fromStats.sisaPkb
              : fromStats.sisaPemeliharaan;
        if (sisa < nominal) {
          return { ok: false, error: "Sisa pagu unit sumber tidak mencukupi" };
        }
        if ((from[field] || 0) < nominal) {
          return { ok: false, error: "Pagu komponen sumber tidak mencukupi" };
        }
        const id = uid("sub");
        const row: SubsidyTransfer = {
          id,
          fromVehicleId: data.fromVehicleId,
          toVehicleId: data.toVehicleId,
          komponen: data.komponen,
          nominal,
          tanggal: data.tanggal || new Date().toISOString().slice(0, 10),
          alasan: (data.alasan ?? "").trim(),
          createdAt: new Date().toISOString(),
        };
        set((s) => {
          const vehicles = s.vehicles.map((v) => {
            if (v.id === data.fromVehicleId) {
              return syncPaguUnit({ ...v, [field]: Math.max(0, (v[field] || 0) - nominal) });
            }
            if (v.id === data.toVehicleId) {
              return syncPaguUnit({ ...v, [field]: (v[field] || 0) + nominal });
            }
            return v;
          });
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            subsidies: [...(s.subsidies ?? []), row],
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        });
        return { ok: true, id };
      },
      undoSubsidy: (id) =>
        set((s) => {
          const row = (s.subsidies ?? []).find((x) => x.id === id);
          if (!row) return s;
          const field = paguField(row.komponen);
          const vehicles = s.vehicles.map((v) => {
            if (v.id === row.fromVehicleId) {
              return syncPaguUnit({ ...v, [field]: (v[field] || 0) + row.nominal });
            }
            if (v.id === row.toVehicleId) {
              return syncPaguUnit({
                ...v,
                [field]: Math.max(0, (v[field] || 0) - row.nominal),
              });
            }
            return v;
          });
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            subsidies: (s.subsidies ?? []).filter((x) => x.id !== id),
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        }),
      addFinanceBatch: (data) => {
        const id = uid("inv");
        const createdAt = nowIso();
        const row = normalizeFinanceBatch({
          ...data,
          id,
          createdAt,
          updatedAt: createdAt,
        } as FinanceBatch);
        if (!row) return id;
        set((s) => ({
          financeBatches: [row, ...(s.financeBatches ?? [])],
          deletedFinanceBatchIds: (s.deletedFinanceBatchIds ?? []).filter((x) => x !== id),
        }));
        return id;
      },
      updateFinanceBatch: (id, patch) =>
        set((s) => ({
          financeBatches: (s.financeBatches ?? []).map((b) => {
            if (b.id !== id) return b;
            return (
              normalizeFinanceBatch({
                ...b,
                ...patch,
                id: b.id,
                createdAt: b.createdAt,
                updatedAt: nowIso(),
              } as FinanceBatch) ?? b
            );
          }),
        })),
      deleteFinanceBatch: (id) =>
        set((s) => ({
          financeBatches: (s.financeBatches ?? []).filter((b) => b.id !== id),
          deletedFinanceBatchIds: uniq([...(s.deletedFinanceBatchIds ?? []), id]),
        })),
      restoreFromBackup: (data) => {
        const cleaned = sanitizePersisted({
          vehicles: data.vehicles,
          usages: data.usages,
          totalAnggaran: data.totalAnggaran,
          groupAnggaran: data.groupAnggaran,
          unitAnggaran: data.unitAnggaran,
          subsidies: data.subsidies,
          lastChangedAt: data.lastChangedAt,
          deletedVehicleIds: data.deletedVehicleIds,
          deletedVehiclePlats: data.deletedVehiclePlats,
          deletedUsageIds: data.deletedUsageIds,
          financeBatches: data.financeBatches,
          deletedFinanceBatchIds: data.deletedFinanceBatchIds,
        });
        set({
          ...cleaned,
          usages: ensureOfficialUsages(
            cleaned.usages,
            cleaned.deletedUsageIds,
            cleaned.deletedVehicleIds,
            cleaned.vehicles,
          ),
          persistOk: true,
          lastChangedAt: data.lastChangedAt || cleaned.lastChangedAt || nowIso(),
        });
      },
      resetData: () =>
        set({
          vehicles: applyOfficialPemegang(SEED_VEHICLES.map(normalizeVehicle)).map(
            applyPkbRealisasiToVehicle,
          ),
          usages: [...officialBbmUsages(), ...officialServisUsages(), ...officialPkbUsages()],
          totalAnggaran: SEED_TOTAL_ANGGARAN,
          groupAnggaran: SEED_GROUP_ANGGARAN,
          unitAnggaran: SEED_UNIT_ANGGARAN,
          bbmHarga: { ...DEFAULT_BBM_HARGA },
          subsidies: [],
          deletedVehicleIds: [],
          deletedVehiclePlats: [],
          deletedUsageIds: [],
          financeBatches: [],
          deletedFinanceBatchIds: [],
          lastChangedAt: nowIso(),
        }),
      clearAllUsages: () =>
        set((s) => ({
          usages: [],
          subsidies: [],
          deletedUsageIds: uniq([...s.deletedUsageIds, ...s.usages.map((u) => u.id)]),
          lastChangedAt: nowIso(),
        })),
    }),
    {
      name: STORAGE_KEY,
      version: 25,
      skipHydration: true,
      storage: createJSONStorage(() => createDualStorage()),
      partialize: (s): PersistedFleet => {
        const next: PersistedFleet = {
          vehicles: s.vehicles,
          usages: s.usages,
          totalAnggaran: s.totalAnggaran,
          groupAnggaran: s.groupAnggaran,
          unitAnggaran: s.unitAnggaran,
          bbmHarga: s.bbmHarga,
          subsidies: s.subsidies,
          lastChangedAt: s.lastChangedAt,
          deletedVehicleIds: s.deletedVehicleIds,
          deletedVehiclePlats: s.deletedVehiclePlats,
          deletedUsageIds: s.deletedUsageIds,
          financeBatches: s.financeBatches ?? [],
          deletedFinanceBatchIds: s.deletedFinanceBatchIds ?? [],
        };
        if (!allowPersistWrite || !s.hydrated) {
          return lastGood ?? next;
        }
        lastGood = next;
        return next;
      },
      migrate: (persisted, fromVersion) => {
        const p = (persisted ?? {}) as Partial<PersistedFleet>;
        if (!isUserData(p)) {
          return {
            vehicles: applyOfficialPemegang(SEED_VEHICLES.map(normalizeVehicle)).map(
              applyPkbRealisasiToVehicle,
            ),
            usages: [...officialBbmUsages(), ...officialServisUsages(), ...officialPkbUsages()],
            totalAnggaran: SEED_TOTAL_ANGGARAN,
            groupAnggaran: SEED_GROUP_ANGGARAN,
            unitAnggaran: SEED_UNIT_ANGGARAN,
            bbmHarga: { ...DEFAULT_BBM_HARGA },
            subsidies: [],
            deletedVehicleIds: [],
            deletedVehiclePlats: [],
            deletedUsageIds: [],
            financeBatches: [],
            deletedFinanceBatchIds: [],
            lastChangedAt: "",
          };
        }
        const cleaned = sanitizePersisted(p);
        if (fromVersion < 10) {
          return {
            ...applyRupToFleet(cleaned),
            vehicles: applyOfficialPemegang(applyRupToFleet(cleaned).vehicles),
            usages: [...officialBbmUsages(), ...officialServisUsages(), ...officialPkbUsages()],
            subsidies: [],
            deletedVehicleIds: cleaned.deletedVehicleIds,
            deletedVehiclePlats: cleaned.deletedVehiclePlats,
            deletedUsageIds: cleaned.deletedUsageIds,
            lastChangedAt: "",
          };
        }
        if (fromVersion < 23) {
          const base = cleaned.usages.filter((u) => !isDummyUsage(u));
          return {
            ...cleaned,
            vehicles: applyOfficialPemegang(cleaned.vehicles).map((v) =>
              applyPkbRealisasiToVehicle(v),
            ),
            subsidies: cleaned.subsidies ?? [],
            usages: ensureOfficialUsages(
              base,
              cleaned.deletedUsageIds,
              cleaned.deletedVehicleIds,
              cleaned.vehicles,
            ),
            deletedVehicleIds: cleaned.deletedVehicleIds,
            deletedVehiclePlats: cleaned.deletedVehiclePlats,
            deletedUsageIds: cleaned.deletedUsageIds,
            lastChangedAt: cleaned.lastChangedAt || "",
          };
        }
        if (fromVersion < 24) {
          const vehicles = applyOfficialPemegang(cleaned.vehicles).map((v) =>
            applyPkbRealisasiToVehicle(v),
          );
          const groupAnggaran = groupAnggaranFromVehicles(vehicles);
          return {
            ...cleaned,
            vehicles,
            groupAnggaran,
            totalAnggaran: sumGroupAnggaran(groupAnggaran),
          };
        }
        return {
          ...cleaned,
          vehicles: applyOfficialPemegang(cleaned.vehicles),
        };
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PersistedFleet>;
        if (!isUserData(p)) {
          return { ...current, hydrated: false };
        }
        const cleaned = sanitizePersisted(p);
        lastGood = cleaned;
        return {
          ...current,
          ...cleaned,
          hydrated: false,
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.warn("[fleet-store] rehydrate error", error);
        allowPersistWrite = true;
        Promise.resolve().then(() => {
          const current = useFleetStore.getState();
          const cleaned = sanitizePersisted({
            vehicles: current.vehicles,
            usages: current.usages,
            totalAnggaran: current.totalAnggaran,
            groupAnggaran: current.groupAnggaran,
            unitAnggaran: current.unitAnggaran,
            subsidies: current.subsidies,
            bbmHarga: current.bbmHarga,
            lastChangedAt: current.lastChangedAt,
            deletedVehicleIds: current.deletedVehicleIds,
            deletedVehiclePlats: current.deletedVehiclePlats,
            deletedUsageIds: current.deletedUsageIds,
            financeBatches: current.financeBatches,
            deletedFinanceBatchIds: current.deletedFinanceBatchIds,
          });
          useFleetStore.setState({
            ...cleaned,
            usages: ensureOfficialUsages(
              cleaned.usages,
              cleaned.deletedUsageIds,
              cleaned.deletedVehicleIds,
              cleaned.vehicles,
            ),
            persistOk: current.persistOk,
            hydrated: true,
          });
        });
      },
    },
  ),
);

let skipLastTouch = false;
useFleetStore.subscribe((next, prev) => {
  if (skipLastTouch || !next.hydrated) return;
  if (next.lastChangedAt !== prev.lastChangedAt) return;
  if (
    next.vehicles === prev.vehicles &&
    next.usages === prev.usages &&
    next.subsidies === prev.subsidies &&
    next.groupAnggaran === prev.groupAnggaran &&
    next.unitAnggaran === prev.unitAnggaran &&
    next.totalAnggaran === prev.totalAnggaran &&
    next.bbmHarga === prev.bbmHarga &&
    next.deletedVehicleIds === prev.deletedVehicleIds &&
    next.deletedVehiclePlats === prev.deletedVehiclePlats &&
    next.deletedUsageIds === prev.deletedUsageIds &&
    next.financeBatches === prev.financeBatches &&
    next.deletedFinanceBatchIds === prev.deletedFinanceBatchIds
  ) {
    return;
  }
  skipLastTouch = true;
  useFleetStore.setState({ lastChangedAt: nowIso() });
  skipLastTouch = false;
});

if (typeof window !== "undefined") {
  onPersistOk((ok) => {
    if (useFleetStore.getState().persistOk === ok) return;
    skipLastTouch = true;
    useFleetStore.setState({ persistOk: ok });
    skipLastTouch = false;
  });
}

export function getPersistedFleet(): PersistedFleet {
  const s = useFleetStore.getState();
  return {
    vehicles: s.vehicles,
    usages: s.usages,
    totalAnggaran: s.totalAnggaran,
    groupAnggaran: s.groupAnggaran,
    unitAnggaran: s.unitAnggaran,
    bbmHarga: s.bbmHarga,
    subsidies: s.subsidies,
    lastChangedAt: s.lastChangedAt,
    deletedVehicleIds: s.deletedVehicleIds ?? [],
    deletedVehiclePlats: s.deletedVehiclePlats ?? [],
    deletedUsageIds: s.deletedUsageIds ?? [],
    financeBatches: s.financeBatches ?? [],
    deletedFinanceBatchIds: s.deletedFinanceBatchIds ?? [],
  };
}

export function localHasUniqueInput(local: PersistedFleet, remote: PersistedFleet): boolean {
  const remoteVeh = new Set(remote.vehicles.map((v) => v.id));
  const remoteUse = new Set(remote.usages.map((u) => u.id));
  const remoteDelV = new Set([
    ...(remote.deletedVehicleIds ?? []),
    ...(remote.deletedVehiclePlats ?? []).map((x) => normalizePlat(x)),
  ]);
  const remoteDelU = new Set(remote.deletedUsageIds ?? []);
  if (local.vehicles.some((v) => !remoteVeh.has(v.id) && !remoteDelV.has(v.id))) return true;
  if (local.usages.some((u) => !remoteUse.has(u.id) && !remoteDelU.has(u.id))) return true;
  if ((local.deletedVehicleIds ?? []).some((id) => !(remote.deletedVehicleIds ?? []).includes(id))) {
    return true;
  }
  if ((local.deletedUsageIds ?? []).some((id) => !(remote.deletedUsageIds ?? []).includes(id))) {
    return true;
  }
  const remoteBat = new Set((remote.financeBatches ?? []).map((b) => b.id));
  const remoteDelB = new Set(remote.deletedFinanceBatchIds ?? []);
  if (
    (local.financeBatches ?? []).some((b) => !remoteBat.has(b.id) && !remoteDelB.has(b.id))
  ) {
    return true;
  }
  return false;
}

/** Gabung dua snapshot: union, last-write-wins per id, tombstone dihormati. */
export function mergeFleetSnapshots(local: PersistedFleet, remote: PersistedFleet): PersistedFleet {
  const localNewer = (local.lastChangedAt || "") >= (remote.lastChangedAt || "");
  const primary = localNewer ? local : remote;
  const secondary = localNewer ? remote : local;

  const deletedVehicleIds = uniq([
    ...(local.deletedVehicleIds ?? []),
    ...(remote.deletedVehicleIds ?? []),
  ]);
  const deletedVehiclePlats = uniq(
    [...(local.deletedVehiclePlats ?? []), ...(remote.deletedVehiclePlats ?? [])].map((x) =>
      normalizePlat(x),
    ),
  );
  const deletedUsageIds = uniq([...(local.deletedUsageIds ?? []), ...(remote.deletedUsageIds ?? [])]);
  const deleted = deletedVehicleSet({ deletedVehicleIds, deletedVehiclePlats });

  const vehMap = new Map<string, Vehicle>();
  for (const v of primary.vehicles) {
    if (!keepVehicle(v, deleted)) continue;
    vehMap.set(v.id, v);
  }
  for (const v of secondary.vehicles) {
    if (!keepVehicle(v, deleted)) continue;
    const prev = vehMap.get(v.id);
    if (!prev) vehMap.set(v.id, v);
    else vehMap.set(v.id, pickNewerRecord(prev, v));
  }

  const vehicles = [...vehMap.values()];
  const keep = new Set(vehicles.map((v) => v.id));
  const delU = new Set(deletedUsageIds);

  const useMap = new Map<string, UsageRecord>();
  for (const u of [...primary.usages, ...secondary.usages]) {
    if (delU.has(u.id) || !keep.has(u.vehicleId) || isDummyUsage(u)) continue;
    const prev = useMap.get(u.id);
    if (!prev) useMap.set(u.id, u);
    else useMap.set(u.id, pickNewerRecord(prev, u));
  }

  const subMap = new Map<string, SubsidyTransfer>();
  for (const row of [...(primary.subsidies ?? []), ...(secondary.subsidies ?? [])]) {
    if (!keep.has(row.fromVehicleId) || !keep.has(row.toVehicleId)) continue;
    const prev = subMap.get(row.id);
    if (!prev) subMap.set(row.id, row);
    else subMap.set(row.id, pickNewerRecord(prev, row));
  }

  const deletedFinanceBatchIds = uniq([
    ...(local.deletedFinanceBatchIds ?? []),
    ...(remote.deletedFinanceBatchIds ?? []),
  ]);
  const delB = new Set(deletedFinanceBatchIds);
  const batchMap = new Map<string, FinanceBatch>();
  for (const row of [...(primary.financeBatches ?? []), ...(secondary.financeBatches ?? [])]) {
    if (delB.has(row.id)) continue;
    const prev = batchMap.get(row.id);
    if (!prev) batchMap.set(row.id, row);
    else batchMap.set(row.id, pickNewerRecord(prev, row));
  }

  return sanitizePersisted({
    vehicles,
    usages: [...useMap.values()],
    subsidies: [...subMap.values()],
    deletedVehicleIds,
    deletedVehiclePlats,
    deletedUsageIds,
    financeBatches: [...batchMap.values()],
    deletedFinanceBatchIds,
    totalAnggaran: primary.totalAnggaran,
    groupAnggaran: primary.groupAnggaran,
    unitAnggaran: primary.unitAnggaran,
    bbmHarga: primary.bbmHarga ?? local.bbmHarga,
    lastChangedAt:
      (local.lastChangedAt || "") >= (remote.lastChangedAt || "")
        ? local.lastChangedAt
        : remote.lastChangedAt,
  });
}

export function applyRemoteFleet(
  data: {
    vehicles: Vehicle[];
    usages: UsageRecord[];
    totalAnggaran: number;
    groupAnggaran?: GroupAnggaran;
    unitAnggaran?: GroupAnggaran;
    subsidies?: SubsidyTransfer[];
    lastChangedAt?: string;
    deletedVehicleIds?: string[];
    deletedVehiclePlats?: string[];
    deletedUsageIds?: string[];
    financeBatches?: FinanceBatch[];
    deletedFinanceBatchIds?: string[];
  },
  mode: "merge" | "replace" = "merge",
) {
  if (mode === "replace") {
    skipLastTouch = true;
    useFleetStore.getState().restoreFromBackup(data);
    skipLastTouch = false;
    return { uniqueLocal: false };
  }
  const local = getPersistedFleet();
  const remote = sanitizePersisted(data);
  const uniqueLocal = localHasUniqueInput(local, remote);
  const merged = mergeFleetSnapshots(local, remote);
  skipLastTouch = true;
  useFleetStore.setState({
    ...merged,
    usages: ensureOfficialUsages(
      merged.usages,
      merged.deletedUsageIds,
      merged.deletedVehicleIds,
      merged.vehicles,
    ),
    persistOk: true,
    lastChangedAt: uniqueLocal ? nowIso() : merged.lastChangedAt || local.lastChangedAt,
  });
  skipLastTouch = false;
  return { uniqueLocal };
}

export { waitForPersistWrite };

export function quietSetState(partial: Partial<FleetState>) {
  skipLastTouch = true;
  useFleetStore.setState(partial);
  skipLastTouch = false;
}

export function useFleetHydrated(): boolean {
  return useFleetStore((s) => s.hydrated);
}

export function getVehicleStats(
  vehicle: Vehicle,
  usages: UsageRecord[],
): VehicleWithStats {
  const veh = ensureVehicleDueDates(vehicle);
  const vehicleUsages = usages.filter(
    (u) => u.vehicleId === veh.id && (!u.workflow || u.workflow === "posted"),
  );
  const terpakai = vehicleUsages.reduce((sum, u) => sum + u.biaya, 0);
  let terpakaiBbm = 0;
  let terpakaiPkb = 0;
  let terpakaiPemeliharaan = 0;
  for (const u of vehicleUsages) {
    const k = usageKomponen(u);
    if (k === "bbm") terpakaiBbm += u.biaya;
    else if (k === "pkb") terpakaiPkb += u.biaya;
    else terpakaiPemeliharaan += u.biaya;
  }
  const paguBbm = veh.paguBbm || 0;
  const paguPkb = veh.paguPkb || 0;
  const paguPem = veh.paguPemeliharaan || 0;
  const pagu = paguTotal(veh);
  const sisa = Math.max(0, pagu - terpakai);
  const kelebihan = Math.max(0, terpakai - pagu);
  const kelebihanBbm = Math.max(0, terpakaiBbm - paguBbm);
  const kelebihanPkb = Math.max(0, terpakaiPkb - paguPkb);
  const kelebihanPemeliharaan = Math.max(0, terpakaiPemeliharaan - paguPem);
  const progress = clampProgress(terpakai, pagu);
  // Over budget = pagu TOTAL unit terlampaui. Komponen jebol tetap terlihat di subsidi.
  const status = kelebihan > 0 ? "over" : statusFromProgress(terpakai, pagu);
  const pajakSudahBayar = isPajakSudahBayar(veh);
  const stnkPaid = isStnkSudahBayar(veh);
  const svc = summarizeServiceHistory(vehicleUsages);
  const odo = vehicleUsages.reduce((m, u) => Math.max(m, u.kilometer || 0), 0);
  return {
    ...veh,
    anggaran: pagu,
    terpakai,
    sisa,
    progress,
    status,
    usageCount: vehicleUsages.length,
    terpakaiBbm,
    terpakaiPkb,
    terpakaiPemeliharaan,
    sisaBbm: Math.max(0, paguBbm - terpakaiBbm),
    sisaPkb: Math.max(0, paguPkb - terpakaiPkb),
    sisaPemeliharaan: Math.max(0, paguPem - terpakaiPemeliharaan),
    progressBbm: clampProgress(terpakaiBbm, paguBbm),
    progressPkb: clampProgress(terpakaiPkb, paguPkb),
    progressPemeliharaan: clampProgress(terpakaiPemeliharaan, paguPem),
    kelebihan,
    kelebihanBbm,
    kelebihanPkb,
    kelebihanPemeliharaan,
    pajakStatus: pajakSudahBayar ? "aman" : dueStatus(veh.pajakJatuhTempo),
    stnkStatus: stnkPaid && daysUntil(veh.stnkJatuhTempo) > 0 ? "aman" : dueStatus(veh.stnkJatuhTempo),
    pajakDays: daysUntil(veh.pajakJatuhTempo),
    stnkDays: daysUntil(veh.stnkJatuhTempo),
    pajakSudahBayar,
    stnkSudahBayar: stnkPaid,
    lastServiceDate: svc.lastDate,
    lastServiceJenis: svc.lastJenis,
    lastOdometer: odo || null,
  };
}

export function useVehiclesWithStats(): VehicleWithStats[] {
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  return useMemo(() => {
    const byVeh = new Map<string, UsageRecord[]>();
    for (const u of usages) {
      const list = byVeh.get(u.vehicleId);
      if (list) list.push(u);
      else byVeh.set(u.vehicleId, [u]);
    }
    return vehicles.map((v) => getVehicleStats(v, byVeh.get(v.id) ?? []));
  }, [vehicles, usages]);
}

export interface DashboardStats {
  totalKendaraan: number;
  totalAnggaran: number;
  totalTerpakai: number;
  totalSisa: number;
  progress: number;
  aktif: number;
  belum: number;
  habis: number;
  sebagian: number;
  over: number;
  totalKelebihan: number;
  pajakTerlambat: number;
  pajakSegera: number;
  stnkTerlambat: number;
  stnkSegera: number;
  totalPaguBbm: number;
  totalTerpakaiBbm: number;
  totalSisaBbm: number;
  progressBbm: number;
  totalPaguPkb: number;
  totalTerpakaiPkb: number;
  totalPaguPemeliharaan: number;
  totalTerpakaiPemeliharaan: number;
  byCategory: {
    kategori: VehicleCategory;
    count: number;
    anggaran: number;
    terpakai: number;
    sisa: number;
    progress: number;
  }[];
  byMonth: { key: string; label: string; total: number }[];
}

export function computeDashboard(
  vehicles: Vehicle[],
  usages: UsageRecord[],
  _totalAnggaranOverride?: number,
  _groupAnggaran?: GroupAnggaran,
): DashboardStats {
  const stats = vehicles.map((v) => getVehicleStats(v, usages));
  const totalPaguBbm = stats.reduce((s, v) => s + (v.paguBbm || 0), 0);
  const totalPaguPkb = stats.reduce((s, v) => s + (v.paguPkb || 0), 0);
  const totalPaguPemeliharaan = stats.reduce((s, v) => s + (v.paguPemeliharaan || 0), 0);
  const totalAnggaran = totalPaguBbm + totalPaguPkb + totalPaguPemeliharaan;
  const totalTerpakai = stats.reduce((s, v) => s + v.terpakai, 0);
  const totalSisa = Math.max(0, totalAnggaran - totalTerpakai);
  const progress = totalAnggaran > 0 ? Math.round((totalTerpakai / totalAnggaran) * 100) : 0;

  const categories: VehicleCategory[] = [
    "r2_dinas",
    "r4_eselon",
    "r4_operasional",
    "motoris",
    "r6_operasional",
  ];
  const byCategory = categories.map((kategori) => {
    const list = stats.filter((v) => v.kategori === kategori);
    const terpakai = list.reduce((s, v) => s + v.terpakai, 0);
    const anggaran = list.reduce((s, v) => s + v.anggaran, 0);
    return {
      kategori,
      count: list.length,
      anggaran,
      terpakai,
      sisa: Math.max(0, anggaran - terpakai),
      progress: anggaran > 0 ? Math.round((terpakai / anggaran) * 100) : 0,
    };
  });

  const monthMap = new Map<string, number>();
  for (const u of usages) {
    if (u.workflow && u.workflow !== "posted") continue;
    const k = monthKey(u.tanggal);
    monthMap.set(k, (monthMap.get(k) ?? 0) + u.biaya);
  }
  const byMonth = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, total]) => {
      const [, m] = key.split("-");
      const labels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      return { key, label: labels[Number(m) - 1] ?? key, total };
    });

  return {
    totalKendaraan: stats.length,
    totalAnggaran,
    totalTerpakai,
    totalSisa,
    progress,
    aktif: stats.filter((v) => v.status !== "belum").length,
    belum: stats.filter((v) => v.status === "belum").length,
    habis: stats.filter((v) => v.status === "habis").length,
    sebagian: stats.filter((v) => v.status === "sebagian").length,
    over: stats.filter((v) => v.status === "over").length,
    totalKelebihan: stats.reduce((s, v) => s + v.kelebihan, 0),
    pajakTerlambat: stats.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat")
      .length,
    pajakSegera: stats.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "segera").length,
    stnkTerlambat: stats.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat").length,
    stnkSegera: stats.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "segera").length,
    totalPaguBbm,
    totalTerpakaiBbm: stats.reduce((s, v) => s + v.terpakaiBbm, 0),
    totalSisaBbm: Math.max(0, totalPaguBbm - stats.reduce((s, v) => s + v.terpakaiBbm, 0)),
    progressBbm: totalPaguBbm > 0
      ? Math.round((stats.reduce((s, v) => s + v.terpakaiBbm, 0) / totalPaguBbm) * 100)
      : 0,
    totalPaguPkb,
    totalTerpakaiPkb: stats.reduce((s, v) => s + v.terpakaiPkb, 0),
    totalPaguPemeliharaan,
    totalTerpakaiPemeliharaan: stats.reduce((s, v) => s + v.terpakaiPemeliharaan, 0),
    byCategory,
    byMonth,
  };
}

export function filterVehicles(
  list: VehicleWithStats[],
  opts: { q?: string; status?: UsageStatus | "semua"; kategori?: VehicleCategory | "semua" },
): VehicleWithStats[] {
  const q = (opts.q ?? "").trim().toLowerCase();
  return list.filter((v) => {
    if (opts.status && opts.status !== "semua" && v.status !== opts.status) return false;
    if (opts.kategori && opts.kategori !== "semua" && v.kategori !== opts.kategori) return false;
    if (!q) return true;
    const hay = `${v.plat} ${v.merk} ${v.jenis} ${v.pemegang} ${v.tahun}`.toLowerCase();
    return hay.includes(q);
  });
}

if (typeof window !== "undefined") {
  void useFleetStore.persist.rehydrate();
}
