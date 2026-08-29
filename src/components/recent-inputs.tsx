import { Link } from "@tanstack/react-router";
import { RevisiLink } from "@/components/revisi-link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCanEdit } from "@/lib/auth/access-context";
import { formatDateShort, formatRp } from "@/lib/format";
import { getServiceKind, SERVICE_KIND_LABELS } from "@/lib/service";
import { useFleetStore } from "@/lib/store";

export function RecentInputsCard({ limit = 20 }: { limit?: number }) {
  const usages = useFleetStore((s) => s.usages);
  const vehicles = useFleetStore((s) => s.vehicles);
  const canEdit = useCanEdit();
  const map = new Map(vehicles.map((v) => [v.id, v]));
  const recent = [...usages]
    .sort((a, b) =>
      (b.updatedAt || b.createdAt || b.tanggal).localeCompare(a.updatedAt || a.createdAt || a.tanggal),
    )
    .slice(0, limit);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <CardTitle className="text-base">Penginputan terakhir</CardTitle>
            <CardDescription>
              {usages.length} catatan di perangkat · {recent.length} terbaru
            </CardDescription>
          </div>
          <Link to="/input" className="text-xs font-medium text-accent hover:underline">
            Input baru →
          </Link>
        </div>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        {recent.length === 0 && (
          <p className="py-6 text-center text-sm text-fg-muted">Belum ada penginputan.</p>
        )}
        {recent.map((u) => {
          const v = map.get(u.vehicleId);
          return (
            <div
              key={u.id}
              className="-mx-1 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-xs)] px-1 py-2.5"
            >
              <Link
                to="/kendaraan/$id"
                params={{ id: u.vehicleId }}
                className="min-w-0 flex-1 hover:underline"
              >
                <p className="truncate text-sm font-medium">
                  {v?.plat ?? "Unit"} · {u.jenisServis}
                </p>
                <p className="text-xs text-fg-muted">
                  {formatDateShort(u.tanggal)}
                  {u.nomorNota ? ` · ${u.nomorNota}` : ""}
                  {` · ${SERVICE_KIND_LABELS[getServiceKind(u)]}`}
                  {u.revisedAt ? " · direvisi" : ""}
                </p>
              </Link>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tabular">{formatRp(u.biaya)}</span>
                {canEdit && getServiceKind(u) !== "pajak" && <RevisiLink usageId={u.id} />}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
