import { KopSurat } from "@/components/kop-surat";
import { BudgetBar } from "@/components/budget-bar";
import { DueBadge } from "@/components/due-badge";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { formatDateShort, formatNumber, formatRp } from "@/lib/format";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { dueCountdownText } from "@/lib/tax";
import { getServiceKind, SERVICE_KIND_LABELS } from "@/lib/service";
import { normalizeSpareLines } from "@/lib/spare-parts";
import { SparePartTable } from "@/components/spare-parts-picker";
import {
  bbmMonthlyRows,
  bbmTotals,
  pemeliharaanTotal,
  pemeliharaanUsagesOf,
} from "@/lib/usage-split";
import { APP_COPYRIGHT, CATEGORY_LABELS } from "@/types";
import type { UsageRecord, VehicleWithStats } from "@/types";
import { cn } from "@/lib/utils";

export function VehicleKartu({
  vehicle,
  usages,
  className,
}: {
  vehicle: VehicleWithStats;
  usages: UsageRecord[];
  className?: string;
}) {
  const year = getAnggaranYear();
  const months = bbmMonthlyRows(usages, vehicle.id);
  const bbm = bbmTotals(months);
  const peliharaList = pemeliharaanUsagesOf(usages, vehicle.id);
  const pelihara = pemeliharaanTotal(usages, vehicle.id);

  return (
    <article
      className={cn(
        "kartu-sheet overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg-elevated text-fg shadow-sm print:break-after-page print:shadow-none",
        className,
      )}
    >
      <KopSurat plat={vehicle.plat} />

      <div className="grid gap-3 px-5 py-4 sm:grid-cols-4">
        <Ident label="Merk / jenis" value={`${vehicle.merk} ${vehicle.jenis}`} />
        <Ident label="Tahun" value={String(vehicle.tahun)} />
        <Ident label="Pemegang" value={vehicle.pemegang || "—"} />
        <Ident label="Kelompok" value={CATEGORY_LABELS[vehicle.kategori]} />
      </div>

      <div className="grid gap-3 px-5 pb-4 sm:grid-cols-4">
        <PaguBox
          label="BBM"
          terpakai={vehicle.terpakaiBbm}
          pagu={vehicle.paguBbm}
          progress={vehicle.progressBbm}
          hint={`${formatNumber(bbm.liter)} liter · ${bbm.nota} nota`}
        />
        <PaguBox
          label="PKB / Pajak"
          terpakai={vehicle.terpakaiPkb}
          pagu={vehicle.paguPkb}
          progress={vehicle.progressPkb}
        />
        <PaguBox
          label="Pemeliharaan"
          terpakai={vehicle.terpakaiPemeliharaan}
          pagu={vehicle.paguPemeliharaan}
          progress={vehicle.progressPemeliharaan}
          hint={`${pelihara.nota} nota`}
        />
        <PaguBox
          label="Total unit"
          terpakai={vehicle.terpakai}
          pagu={vehicle.anggaran}
          progress={vehicle.progress}
          hint={`Sisa ${formatRp(vehicle.sisa)}`}
          tone="total"
        />
      </div>

      <div className="grid gap-3 px-5 pb-4 sm:grid-cols-2">
        <DueBox
          title="Pajak tahunan"
          date={vehicle.pajakJatuhTempo}
          paid={vehicle.pajakSudahBayar}
          status={vehicle.pajakStatus}
        />
        <DueBox
          title="STNK 5 tahunan"
          date={vehicle.stnkJatuhTempo}
          paid={vehicle.stnkSudahBayar}
          status={vehicle.stnkStatus}
        />
      </div>

      <div className="grid gap-0 border-t border-border lg:grid-cols-2">
        <section className="border-b border-border p-5 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                Riwayat BBM
              </h2>
              <p className="text-[11px] text-fg-muted">Januari–Agustus {year} · liter × harga/liter</p>
            </div>
            <p className="text-sm font-semibold tabular">{formatRp(bbm.biaya)}</p>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-wide text-fg-muted">
                <th className="py-1.5 font-medium">Bulan</th>
                <th className="py-1.5 font-medium">Jenis</th>
                <th className="py-1.5 text-right font-medium">Liter</th>
                <th className="py-1.5 text-right font-medium">Rp/ltr</th>
                <th className="py-1.5 text-right font-medium">Biaya</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.key} className="border-b border-border/60">
                  <td className="py-1.5 font-medium">{m.label}</td>
                  <td className="py-1.5 text-fg-muted">{m.nota ? m.jenis || "BBM" : "—"}</td>
                  <td className="py-1.5 text-right tabular">
                    {m.liter ? formatNumber(m.liter) : "—"}
                  </td>
                  <td className="py-1.5 text-right tabular text-fg-muted">
                    {m.hargaPerLiter ? formatNumber(m.hargaPerLiter) : "—"}
                  </td>
                  <td className="py-1.5 text-right tabular font-medium">
                    {m.biaya ? formatRp(m.biaya) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border">
                <td className="py-2 font-semibold" colSpan={2}>
                  Total
                </td>
                <td className="py-2 text-right tabular font-semibold">{formatNumber(bbm.liter)}</td>
                <td />
                <td className="py-2 text-right tabular font-semibold">{formatRp(bbm.biaya)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section className="p-5">
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                Riwayat pemeliharaan
              </h2>
              <p className="text-[11px] text-fg-muted">Servis, perbaikan, suku cadang · TA {year}</p>
            </div>
            <p className="text-sm font-semibold tabular">{formatRp(pelihara.biaya)}</p>
          </div>
          {peliharaList.length === 0 ? (
            <p className="py-8 text-center text-sm text-fg-muted">Belum ada nota pemeliharaan.</p>
          ) : (
            <div className="max-h-[28rem] space-y-4 overflow-y-auto print:max-h-none print:overflow-visible">
              {peliharaList.map((u) => (
                <div key={u.id} className="rounded-[var(--radius-sm)] border border-border p-2.5">
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{u.jenisServis}</p>
                      <p className="text-[11px] text-fg-muted">
                        {formatDateShort(u.tanggal)}
                        {u.bengkel ? ` · ${u.bengkel}` : ""}
                        {` · ${SERVICE_KIND_LABELS[getServiceKind(u)]}`}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular">{formatRp(u.biaya)}</p>
                  </div>
                  <SparePartTable
                    lines={normalizeSpareLines(u.sparePartLines, u.spareParts)}
                    notaTotal={u.biaya}
                    compact
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-bg-subtle px-5 py-2.5 text-[11px] text-fg-muted">
        <span className="inline-flex items-center gap-2">
          Status <StatusBadge status={vehicle.status} />
        </span>
        <span>
          Dicetak {formatDateShort(new Date().toISOString())} · {APP_COPYRIGHT}
        </span>
      </footer>
    </article>
  );
}

function Ident({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold leading-snug text-fg">{value}</p>
    </div>
  );
}

function PaguBox({
  label,
  terpakai,
  pagu,
  progress,
  hint,
  tone,
}: {
  label: string;
  terpakai: number;
  pagu: number;
  progress: number;
  hint?: string;
  tone?: "total";
}) {
  const total = tone === "total";
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border p-3",
        total
          ? "border-[#0d6e4f] bg-[#0d6e4f] text-white"
          : "border-border bg-bg-subtle text-fg",
      )}
    >
      <p
        className={cn(
          "text-[10px] font-semibold uppercase tracking-wide",
          total ? "text-white/85" : "text-fg-muted",
        )}
      >
        {label}
      </p>
      <p className={cn("mt-1 text-base font-semibold tabular", total ? "text-white" : "text-fg")}>
        {formatRp(terpakai)}
      </p>
      <p className={cn("text-[11px]", total ? "text-white/85" : "text-fg-muted")}>
        dari {formatRp(pagu)} · {progress}%
      </p>
      <div className="mt-2">
        <BudgetBar progress={progress} size="sm" showLabel={false} />
      </div>
      {hint && (
        <p className={cn("mt-1 text-[10px]", total ? "text-white/80" : "text-fg-muted")}>{hint}</p>
      )}
    </div>
  );
}

function DueBox({
  title,
  date,
  paid,
  status,
}: {
  title: string;
  date: string;
  paid: boolean;
  status: VehicleWithStats["pajakStatus"];
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-bg-subtle px-3 py-2.5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">{title}</p>
        <p className="text-sm font-semibold text-fg">{formatDateShort(date)}</p>
        <p className="text-[11px] text-fg-muted">{paid ? "Lunas" : dueCountdownText(date)}</p>
      </div>
      {paid ? <Badge variant="success">Lunas</Badge> : <DueBadge status={status} compact />}
    </div>
  );
}
