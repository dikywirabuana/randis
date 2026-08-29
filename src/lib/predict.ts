import type { UsageRecord, Vehicle, VehicleWithStats } from "@/types";
import { getServiceKind } from "@/lib/service";

export type ServicePrediction = {
  dueKm: number | null;
  remainKm: number | null;
  dueDate: string | null;
  remainDays: number | null;
  overdue: boolean;
  label: string;
  intervalKm: number;
};

function intervalKmFor(v: Pick<Vehicle, "kategori">): number {
  return v.kategori.startsWith("r2") || v.kategori === "motoris" ? 3000 : 5000;
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function predictNextService(
  vehicle: Vehicle | VehicleWithStats,
  usages: UsageRecord[],
): ServicePrediction {
  const intervalKm = intervalKmFor(vehicle);
  const intervalDays = 90;
  const mine = usages
    .filter(
      (u) =>
        u.vehicleId === vehicle.id &&
        (!u.workflow || u.workflow === "posted") &&
        getServiceKind(u) !== "bbm" &&
        getServiceKind(u) !== "pajak",
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const last = mine[0];
  const odoNow =
    (("lastOdometer" in vehicle ? vehicle.lastOdometer : null) ??
      mine.reduce((m, u) => Math.max(m, u.kilometer || 0), 0)) ||
    null;
  const lastKm = last?.kilometer && last.kilometer > 0 ? last.kilometer : odoNow;
  const dueKm = lastKm != null ? lastKm + intervalKm : odoNow != null ? odoNow + intervalKm : null;
  const remainKm = dueKm != null && odoNow != null ? dueKm - odoNow : dueKm != null ? intervalKm : null;
  const dueDate = last?.tanggal ? addDays(last.tanggal, intervalDays) : null;
  let remainDays: number | null = null;
  if (dueDate) {
    const a = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00`);
    const b = new Date(`${dueDate}T00:00:00`);
    remainDays = Math.round((b.getTime() - a.getTime()) / 86400000);
  }
  const overdue = (remainKm != null && remainKm <= 0) || (remainDays != null && remainDays < 0);

  let label = "Belum ada riwayat servis — isi KM saat input";
  if (overdue && remainKm != null && remainKm <= 0) {
    label = `Servis berkala sudah lewat ${Math.abs(remainKm).toLocaleString("id-ID")} km`;
  } else if (overdue && remainDays != null) {
    label = `Servis berkala sudah lewat ${Math.abs(remainDays)} hari`;
  } else if (remainKm != null) {
    label = `Servis berikutnya ±${remainKm.toLocaleString("id-ID")} km`;
    if (remainDays != null) label += ` atau ${remainDays} hari`;
  } else if (remainDays != null) {
    label = `Servis berikutnya ±${remainDays} hari`;
  }

  return { dueKm, remainKm, dueDate, remainDays, overdue, label, intervalKm };
}
