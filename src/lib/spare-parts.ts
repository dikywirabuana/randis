export type SparePartLine = {
  name: string;
  qty: number;
  satuan: string;
  hargaSatuan: number;
  jumlah: number;
};

const QTY_TAIL = /^(.*)\(([\d.,]+)\s*([A-Za-z./]*)\s*\)\s*$/;

export function parsePartString(raw: string): SparePartLine {
  let s = String(raw ?? "").trim();
  let hargaSatuan = 0;
  const at = s.match(/@\s*Rp?\s*([\d.]+)/i);
  if (at) {
    hargaSatuan = Number(String(at[1]).replace(/\D/g, "")) || 0;
    s = s.replace(/@\s*Rp?\s*[\d.]+/i, "").trim();
  }
  const m = s.match(QTY_TAIL);
  if (m) {
    const qty = Number(String(m[2]).replace(",", ".")) || 1;
    const satuan = (m[3] || "pcs").trim() || "pcs";
    return {
      name: m[1].trim().replace(/[·,]+$/, "").trim() || s,
      qty,
      satuan,
      hargaSatuan,
      jumlah: hargaSatuan > 0 ? Math.round(qty * hargaSatuan) : 0,
    };
  }
  return {
    name: s,
    qty: 1,
    satuan: "pcs",
    hargaSatuan,
    jumlah: hargaSatuan,
  };
}

export function lineJumlah(line: Pick<SparePartLine, "qty" | "hargaSatuan" | "jumlah">): number {
  if (line.jumlah > 0) return line.jumlah;
  if (line.qty > 0 && line.hargaSatuan > 0) return Math.round(line.qty * line.hargaSatuan);
  return 0;
}

export function formatPartLine(line: SparePartLine): string {
  const qty = Number.isInteger(line.qty) ? String(line.qty) : String(line.qty);
  const core = `${line.name} (${qty} ${line.satuan || "pcs"})`.trim();
  const harga = line.hargaSatuan > 0 ? ` @ Rp ${line.hargaSatuan}` : "";
  return `${core}${harga}`;
}

export function normalizeSpareLines(
  lines?: SparePartLine[] | null,
  names?: string[] | null,
): SparePartLine[] {
  if (Array.isArray(lines) && lines.length > 0) {
    return lines
      .map((l) => ({
        name: String(l.name ?? "").trim(),
        qty: Number(l.qty) > 0 ? Number(l.qty) : 1,
        satuan: String(l.satuan || "pcs").trim() || "pcs",
        hargaSatuan: Math.max(0, Number(l.hargaSatuan) || 0),
        jumlah: 0,
      }))
      .map((l) => ({ ...l, jumlah: lineJumlah(l) }))
      .filter((l) => l.name);
  }
  return (names ?? []).map(parsePartString).filter((l) => l.name);
}

export function spareLinesTotal(lines: SparePartLine[]): number {
  return lines.reduce((s, l) => s + lineJumlah(l), 0);
}

export function emptySpareLine(): SparePartLine {
  return { name: "", qty: 1, satuan: "pcs", hargaSatuan: 0, jumlah: 0 };
}
