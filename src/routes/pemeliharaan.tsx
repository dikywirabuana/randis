import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Receipt, Wrench } from "lucide-react";
import { BudgetBar } from "@/components/budget-bar";
import { ReadOnlyBanner } from "@/components/admin-only";
import { StatCard } from "@/components/stat-card";
import { UsageLedger } from "@/components/usage-ledger";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { formatRp } from "@/lib/format";
import { OFFICIAL_SVC_PREFIX } from "@/lib/data/servis-rekap-seed";
import { computeDashboard, useFleetStore, useVehiclesWithStats } from "@/lib/store";
import { pemeliharaanUsagesOf } from "@/lib/usage-split";
import { useCanEdit } from "@/lib/auth/access-context";

export const Route = createFileRoute("/pemeliharaan")({ component: PemeliharaanPage });

function PemeliharaanPage() {
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const totalAnggaran = useFleetStore((s) => s.totalAnggaran);
  const groupAnggaran = useFleetStore((s) => s.groupAnggaran);
  const withStats = useVehiclesWithStats();
  const canEdit = useCanEdit();
  const stats = computeDashboard(vehicles, usages, totalAnggaran, groupAnggaran);
  const list = useMemo(() => pemeliharaanUsagesOf(usages), [usages]);
  const officialN = list.filter((u) => String(u.id).startsWith(OFFICIAL_SVC_PREFIX)).length;
  const overPem = withStats.filter((v) => v.kelebihanPemeliharaan > 0).length;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ReadOnlyBanner />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Komponen RUP · Pemeliharaan
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Monitoring Pemeliharaan</h2>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">
            Servis, perbaikan, dan ganti part TA {getAnggaranYear()}. Salah input biaya atau spare
            part? Klik <span className="font-medium text-fg">Revisi</span> — form terbuka di
            halaman penuh, pagu menyesuaikan, dan data tetap tersimpan.
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button asChild variant="outline">
              <Link to="/keuangan">
                <Receipt className="size-4" />
                Pengajuan keuangan
              </Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/input">
                <Plus className="size-4" />
                Input pemeliharaan
              </Link>
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pagu pemeliharaan"
          value={formatRp(stats.totalPaguPemeliharaan)}
          hint={`${list.length} nota · ${officialN} dari rekap resmi`}
          icon={Wrench}
          tone="accent"
        />
        <StatCard
          label="Sudah dipakai"
          value={formatRp(stats.totalTerpakaiPemeliharaan)}
          hint={`${list.length} nota posted`}
          icon={Wrench}
        />
        <StatCard
          label="Sisa pagu"
          value={formatRp(Math.max(0, stats.totalPaguPemeliharaan - stats.totalTerpakaiPemeliharaan))}
          hint={`${
            stats.totalPaguPemeliharaan > 0
              ? Math.round((stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan) * 100)
              : 0
          }% terpakai`}
          icon={Wrench}
          tone="success"
        />
        <StatCard
          label="Unit over komponen"
          value={`${overPem} unit`}
          hint="Melebihi pagu pemeliharaan unit"
          icon={Wrench}
          tone={overPem ? "warning" : "default"}
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Progress pagu pemeliharaan armada</CardTitle>
          <CardDescription>
            {formatRp(stats.totalTerpakaiPemeliharaan)} dari {formatRp(stats.totalPaguPemeliharaan)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BudgetBar
            progress={
              stats.totalPaguPemeliharaan > 0
                ? Math.min(
                    100,
                    Math.round(
                      (stats.totalTerpakaiPemeliharaan / stats.totalPaguPemeliharaan) * 100,
                    ),
                  )
                : 0
            }
          />
        </CardContent>
      </Card>

      <Card className="border-accent/25 bg-accent-soft/30">
        <CardContent className="flex flex-wrap items-center gap-2 py-3 text-sm">
          <Wrench className="size-4 text-accent" />
          <p>
            <span className="font-medium">Koreksi kesalahan:</span> klik Revisi pada nota, form
            terbuka di halaman penuh (bukan jendela kecil). Ubah spare part / biaya, lalu simpan.
          </p>
        </CardContent>
      </Card>

      <UsageLedger
        scope="pemeliharaan"
        title="Nota pemeliharaan"
        description="Termasuk rekap servis resmi. Revisi tidak tertimpa saat halaman dimuat ulang."
      />
    </div>
  );
}
