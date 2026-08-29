import { Plus, Trash2 } from "lucide-react";
import { SPARE_PART_OPTIONS } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatRp } from "@/lib/format";
import {
  emptySpareLine,
  lineJumlah,
  spareLinesTotal,
  type SparePartLine,
} from "@/lib/spare-parts";

export function SparePartsPicker({
  value,
  onChange,
}: {
  value: SparePartLine[];
  onChange: (next: SparePartLine[]) => void;
}) {
  function update(i: number, patch: Partial<SparePartLine>) {
    onChange(
      value.map((row, idx) => {
        if (idx !== i) return row;
        const next = { ...row, ...patch };
        next.jumlah = lineJumlah(next);
        return next;
      }),
    );
  }

  const total = spareLinesTotal(value);

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-subtle/70 text-left text-[11px] uppercase tracking-wide text-fg-muted">
              <th className="min-w-[16rem] px-3 py-2.5 font-medium">Spare part</th>
              <th className="w-20 px-2 py-2.5 font-medium">Vol</th>
              <th className="w-24 px-2 py-2.5 font-medium">Satuan</th>
              <th className="w-32 px-2 py-2.5 text-right font-medium">Harga satuan</th>
              <th className="w-32 px-2 py-2.5 text-right font-medium">Jumlah</th>
              <th className="w-12 px-2 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {value.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-xs text-fg-muted">
                  Belum ada rincian. Tambah baris atau pilih suku cadang umum.
                </td>
              </tr>
            )}
            {value.map((row, i) => (
              <tr key={i} className="border-b border-border/70">
                <td className="px-2 py-1.5">
                  <Input
                    className="h-10"
                    list="spare-part-options"
                    placeholder="Nama suku cadang / jasa"
                    value={row.name}
                    onChange={(e) => update(i, { name: e.target.value })}
                  />
                </td>
                <td className="px-1.5 py-1.5">
                  <Input
                    className="h-10"
                    inputMode="decimal"
                    value={row.qty || ""}
                    onChange={(e) =>
                      update(i, { qty: Number(e.target.value.replace(",", ".")) || 0 })
                    }
                  />
                </td>
                <td className="px-1.5 py-1.5">
                  <Input
                    className="h-10"
                    placeholder="pcs"
                    value={row.satuan}
                    onChange={(e) => update(i, { satuan: e.target.value })}
                  />
                </td>
                <td className="px-1.5 py-1.5">
                  <Input
                    className="h-10 text-right"
                    inputMode="numeric"
                    placeholder="0"
                    value={row.hargaSatuan ? String(row.hargaSatuan) : ""}
                    onChange={(e) =>
                      update(i, { hargaSatuan: Number(e.target.value.replace(/\D/g, "")) || 0 })
                    }
                  />
                </td>
                <td className="px-3 py-1.5 text-right text-sm font-medium tabular">
                  {row.jumlah ? formatRp(row.jumlah) : "—"}
                </td>
                <td className="px-1 py-1.5">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <datalist id="spare-part-options">
        {SPARE_PART_OPTIONS.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...value, emptySpareLine()])}
        >
          <Plus className="size-3.5" />
          Tambah baris
        </Button>
        <p className="text-sm">
          Total suku cadang{" "}
          <span className="font-semibold tabular">{total ? formatRp(total) : "—"}</span>
        </p>
      </div>
    </div>
  );
}

export function SparePartTable({
  lines,
  notaTotal,
  compact,
}: {
  lines: SparePartLine[];
  notaTotal?: number;
  compact?: boolean;
}) {
  if (!lines.length) {
    return <p className="text-xs text-fg-muted">Tidak ada rincian suku cadang.</p>;
  }
  const total = spareLinesTotal(lines);
  const showHarga = true;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border text-left text-[10px] uppercase tracking-wide text-fg-muted">
            <th className="py-1 font-medium">Uraian</th>
            <th className="py-1 text-right font-medium">Vol</th>
            <th className="py-1 font-medium">Sat</th>
            {showHarga && <th className="py-1 text-right font-medium">Harga</th>}
            {showHarga && <th className="py-1 text-right font-medium">Jumlah</th>}
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={`${l.name}-${i}`} className="border-b border-border/50 align-top">
              <td className={compact ? "max-w-[14rem] truncate py-1" : "py-1"}>{l.name}</td>
              <td className="py-1 text-right tabular">{l.qty}</td>
              <td className="py-1 text-fg-muted">{l.satuan}</td>
              {showHarga && (
                <td className="py-1 text-right tabular">
                  {l.hargaSatuan ? formatRp(l.hargaSatuan) : "—"}
                </td>
              )}
              {showHarga && (
                <td className="py-1 text-right tabular font-medium">
                  {l.jumlah ? formatRp(l.jumlah) : "—"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="pt-1.5 font-semibold" colSpan={showHarga ? 4 : 3}>
              Jumlah
            </td>
            {showHarga && (
              <td className="pt-1.5 text-right font-semibold tabular">
                {formatRp(total || notaTotal || 0)}
              </td>
            )}
          </tr>
          {notaTotal != null && total > 0 && total !== notaTotal && (
            <tr>
              <td className="text-fg-muted" colSpan={showHarga ? 4 : 3}>
                Memotong pagu
              </td>
              {showHarga && (
                <td className="text-right tabular text-fg-muted">{formatRp(notaTotal)}</td>
              )}
            </tr>
          )}
        </tfoot>
      </table>
    </div>
  );
}
