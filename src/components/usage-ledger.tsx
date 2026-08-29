import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RevisiLink } from "@/components/revisi-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAccess } from "@/lib/auth/access-context";
import { formatDateShort, formatNumber, formatRp } from "@/lib/format";
import { isRevisedUsage } from "@/lib/revise";
import { getServiceKind, SERVICE_KIND_LABELS, usageKomponen } from "@/lib/service";
import { useFleetStore, waitForPersistWrite } from "@/lib/store";
import { logAudit } from "@/lib/server/audit.fns";

export type LedgerScope = "bbm" | "pemeliharaan" | "all";

const PAGE = 40;

export function UsageLedger({
  scope = "all",
  title,
  description,
  allowDelete = true,
}: {
  scope?: LedgerScope;
  title?: string;
  description?: string;
  allowDelete?: boolean;
}) {
  const usages = useFleetStore((s) => s.usages);
  const vehicles = useFleetStore((s) => s.vehicles);
  const deleteUsage = useFleetStore((s) => s.deleteUsage);
  const { canEdit, canDelete } = useAccess();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<LedgerScope>(scope);
  const [limit, setLimit] = useState(PAGE);

  const vehMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const active = scope === "all" ? tab : scope;
    return usages
      .filter((u) => {
        const k = usageKomponen(u);
        if (active === "bbm" && k !== "bbm") return false;
        if (active === "pemeliharaan" && k !== "pemeliharaan") return false;
        if (active === "all" && k === "pkb") return false;
        if (!term) return true;
        const v = vehMap.get(u.vehicleId);
        const blob = `${v?.plat ?? ""} ${v?.merk ?? ""} ${v?.pemegang ?? ""} ${u.jenisServis} ${u.nomorNota ?? ""} ${u.bengkel ?? ""} ${u.keterangan ?? ""}`.toLowerCase();
        return blob.includes(term);
      })
      .sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) ||
          (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt),
      );
  }, [usages, vehMap, q, scope, tab]);

  const shown = rows.slice(0, limit);
  const heading =
    title ??
    (scope === "bbm"
      ? "Semua nota BBM"
      : scope === "pemeliharaan"
        ? "Semua nota pemeliharaan"
        : "Revisi catatan BBM & pemeliharaan");
  const sub =
    description ??
    "Cari plat atau nomor nota, lalu klik Revisi. Form terbuka di halaman penuh (bukan jendela kecil).";

  return (
    <Card>
      <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <CardTitle className="text-base">{heading}</CardTitle>
          <CardDescription>
            {rows.length} nota
            {q.trim() ? " cocok" : ""} · {sub}
          </CardDescription>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(PAGE);
            }}
            placeholder="Cari plat / nota / jenis / bengkel"
            className="pl-8"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {scope === "all" && (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "BBM + pemeliharaan"],
                ["bbm", "BBM saja"],
                ["pemeliharaan", "Pemeliharaan saja"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setLimit(PAGE);
                }}
                className={
                  tab === id
                    ? "rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-white"
                    : "rounded-full bg-bg-subtle px-3 py-1.5 text-xs font-medium text-fg-muted hover:bg-border"
                }
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-fg-muted">Tidak ada nota pada filter ini.</p>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map((u) => {
              const v = vehMap.get(u.vehicleId);
              const kind = getServiceKind(u);
              const revised = isRevisedUsage(u);
              return (
                <li
                  key={u.id}
                  className="flex flex-wrap items-start justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {v ? (
                        <Link
                          to="/kendaraan/$id"
                          params={{ id: v.id }}
                          className="text-accent hover:underline"
                        >
                          {v.plat}
                        </Link>
                      ) : (
                        "—"
                      )}{" "}
                      · {u.jenisServis}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {formatDateShort(u.tanggal)}
                      {u.literBbm ? ` · ${formatNumber(u.literBbm)} ltr` : ""}
                      {u.bengkel ? ` · ${u.bengkel}` : ""}
                      {u.nomorNota ? ` · ${u.nomorNota}` : ""}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge variant={kind === "bbm" ? "accent" : "default"}>
                        {SERVICE_KIND_LABELS[kind]}
                      </Badge>
                      {revised ? <Badge variant="info">Direvisi</Badge> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <p className="text-sm font-semibold tabular">{formatRp(u.biaya)}</p>
                    <div className="flex flex-wrap justify-end gap-1">
                      {canEdit && <RevisiLink usageId={u.id} />}
                      {allowDelete && canDelete && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-danger hover:text-danger"
                          onClick={() => {
                            if (
                              !confirm(
                                `Hapus nota ${v?.plat ?? ""} · ${u.jenisServis} (${formatRp(u.biaya)})?`,
                              )
                            ) {
                              return;
                            }
                            deleteUsage(u.id);
                            void logAudit({
                              data: {
                                action: "DELETE_USAGE",
                                entityType: "usage",
                                entityId: u.id,
                                after: { plat: v?.plat, jenis: u.jenisServis, biaya: u.biaya },
                              },
                            }).catch(() => null);
                            void waitForPersistWrite().then((ok) => {
                              if (ok) toast.success("Nota dihapus dan tersimpan");
                              else toast.error("Penghapusan tampil, tetapi gagal disimpan");
                            });
                          }}
                        >
                          <Trash2 className="size-3.5" />
                          Hapus
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {rows.length > shown.length && (
          <Button variant="outline" className="w-full" onClick={() => setLimit((n) => n + PAGE)}>
            Tampilkan lagi ({rows.length - shown.length} tersisa)
          </Button>
        )}
        {!canEdit && (
          <p className="text-xs text-fg-muted">Akun Anda hanya boleh melihat data.</p>
        )}
      </CardContent>
    </Card>
  );
}
