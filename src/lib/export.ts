import { getAnggaranYear } from "@/lib/anggaran-year";
import { formatDate, formatRp } from "@/lib/format";
import { getServiceKind, SERVICE_KIND_LABELS } from "@/lib/service";
import { formatPartLine, normalizeSpareLines } from "@/lib/spare-parts";
import type { UsageRecord, VehicleWithStats } from "@/types";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/types";

/** Dynamic import — xlsx (~100KB gzip) only loaded when user exports */
async function loadXlsx() {
  return import("xlsx");
}

export async function exportVehiclesExcel(
  vehicles: VehicleWithStats[],
  filename?: string,
) {
  const XLSX = await loadXlsx();
  const year = getAnggaranYear();
  const name = filename ?? `rekap-kendaraan-dishub-banten-${year}.xlsx`;
  const rows = vehicles.map((v, i) => ({
    No: i + 1,
    "Plat Nomor": v.plat,
    Merk: v.merk,
    Jenis: v.jenis,
    Tahun: v.tahun,
    Pemegang: v.pemegang || "-",
    Kategori: CATEGORY_LABELS[v.kategori],
    "Kode Rekening": v.kodeRekening,
    "Sub Kegiatan": v.kodeSubKegiatan,
    "Pagu BBM": v.paguBbm,
    "Pagu PKB": v.paguPkb,
    "Pagu Pemeliharaan": v.paguPemeliharaan,
    "Pagu Total": v.anggaran,
    "Terpakai BBM": v.terpakaiBbm,
    "Terpakai PKB": v.terpakaiPkb,
    "Terpakai Pemeliharaan": v.terpakaiPemeliharaan,
    Terpakai: v.terpakai,
    "Sisa BBM": v.sisaBbm,
    "Sisa PKB": v.sisaPkb,
    "Sisa Pemeliharaan": v.sisaPemeliharaan,
    Sisa: v.sisa,
    Kelebihan: v.kelebihan,
    "Progress (%)": v.progress,
    Status: STATUS_LABELS[v.status],
    "Jml Riwayat": v.usageCount,
    "Servis Terakhir": v.lastServiceJenis || "-",
    "Tgl Terakhir": v.lastServiceDate || "-",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Kendaraan");
  XLSX.writeFile(wb, name);
}

export async function exportUsagesExcel(
  vehicles: VehicleWithStats[],
  usages: UsageRecord[],
  filename?: string,
) {
  const XLSX = await loadXlsx();
  const year = getAnggaranYear();
  const name = filename ?? `riwayat-servis-perbaikan-dishub-banten-${year}.xlsx`;
  const map = new Map(vehicles.map((v) => [v.id, v]));
  const rows = usages.map((u, i) => {
    const v = map.get(u.vehicleId);
    const kind = getServiceKind(u);
    return {
      No: i + 1,
      Tanggal: u.tanggal,
      "Plat Nomor": v?.plat ?? "-",
      Merk: v ? `${v.merk} ${v.jenis}` : "-",
      Kategori: SERVICE_KIND_LABELS[kind],
      "Jenis Pekerjaan": u.jenisServis,
      Bengkel: u.bengkel || "-",
      Kilometer: u.kilometer ?? "-",
      "Spare Part":
        normalizeSpareLines(u.sparePartLines, u.spareParts)
          .map((l) =>
            l.hargaSatuan
              ? `${l.name} ${l.qty} ${l.satuan} @ ${l.hargaSatuan} = ${l.jumlah}`
              : formatPartLine(l),
          )
          .join(" | ") || "-",
      "No. Nota": u.nomorNota,
      Biaya: u.biaya,
      Liter: u.literBbm ?? "-",
      Keterangan: u.keterangan || "-",
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Riwayat");
  XLSX.writeFile(wb, name);
}

export async function exportFleetWorkbook(
  vehicles: VehicleWithStats[],
  usages: UsageRecord[],
) {
  const XLSX = await loadXlsx();
  const year = getAnggaranYear();
  const wb = XLSX.utils.book_new();
  const map = new Map(vehicles.map((v) => [v.id, v]));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([
      { Metrik: "Jumlah kendaraan", Nilai: vehicles.length },
      { Metrik: "Total pagu", Nilai: vehicles.reduce((s, v) => s + v.anggaran, 0) },
      { Metrik: "Total terpakai", Nilai: vehicles.reduce((s, v) => s + v.terpakai, 0) },
      { Metrik: "Over budget", Nilai: vehicles.filter((v) => v.status === "over").length },
    ]),
    "01_RINGKASAN",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      vehicles.map((v, i) => ({
        No: i + 1,
        Plat: v.plat,
        Merk: v.merk,
        Pagu: v.anggaran,
        Terpakai: v.terpakai,
        Sisa: v.sisa,
        Status: STATUS_LABELS[v.status],
        KM: v.lastOdometer ?? "",
      })),
    ),
    "02_DAFTAR_KENDARAAN",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      usages.map((u, i) => ({
        No: i + 1,
        Tanggal: u.tanggal,
        Plat: map.get(u.vehicleId)?.plat ?? "",
        Jenis: u.jenisServis,
        Nota: u.nomorNota,
        Biaya: u.biaya,
        Workflow: u.workflow || "posted",
      })),
    ),
    "03_PEMAKAIAN",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      usages
        .filter((u) => getServiceKind(u) === "bbm")
        .map((u) => ({
          Tanggal: u.tanggal,
          Plat: map.get(u.vehicleId)?.plat ?? "",
          Liter: u.literBbm ?? "",
          Biaya: u.biaya,
        })),
    ),
    "04_BBM",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      vehicles.map((v) => ({
        Plat: v.plat,
        Pajak: v.pajakJatuhTempo,
        STNK: v.stnkJatuhTempo,
        StatusPajak: v.pajakStatus,
        StatusSTNK: v.stnkStatus,
      })),
    ),
    "05_PAJAK_STNK",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      vehicles.filter((v) => v.status === "over").map((v) => ({
        Plat: v.plat,
        Kelebihan: v.kelebihan,
      })),
    ),
    "07_OVER_BUDGET",
  );
  XLSX.writeFile(wb, `laporan-lengkap-dishub-banten-${year}.xlsx`);
}

export function printReport(title: string, bodyHtml: string) {
  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=700");
  if (!w) return;
  w.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #0f1419; padding: 24px; }
    h1 { font-size: 16px; margin: 0 0 4px; }
    .sub { color: #5c6570; font-size: 12px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #c8ced6; padding: 6px 8px; text-align: left; }
    th { background: #eef0f3; font-weight: 600; }
    .right { text-align: right; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
    .stat { border: 1px solid #c8ced6; border-radius: 8px; padding: 12px; }
    .stat .label { font-size: 11px; color: #5c6570; }
    .stat .value { font-size: 16px; font-weight: 600; margin-top: 4px; }
    .logos { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
    .logos img { height: 48px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="logos">
    <img src="/logos/logo-banten.png" alt="Banten" />
    <img src="/logos/logo-kemenhub.png" alt="Kemenhub" />
  </div>
  <h1>${title}</h1>
  <div class="sub">Dinas Perhubungan Provinsi Banten · Dicetak ${formatDate(new Date().toISOString())}</div>
  ${bodyHtml}
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`);
  w.document.close();
}

export function buildRekapPrintHtml(
  stats: {
    totalKendaraan: number;
    totalAnggaran: number;
    totalTerpakai: number;
    totalSisa: number;
    progress: number;
    aktif: number;
    belum: number;
  },
  vehicles: VehicleWithStats[],
) {
  const rows = vehicles
    .map(
      (v, i) =>
        `<tr>
          <td>${i + 1}</td>
          <td>${v.plat}</td>
          <td>${v.merk} ${v.jenis}</td>
          <td>${v.tahun}</td>
          <td class="right">${formatRp(v.anggaran)}</td>
          <td class="right">${formatRp(v.terpakai)}</td>
          <td class="right">${formatRp(v.sisa)}</td>
          <td>${v.usageCount}</td>
          <td>${STATUS_LABELS[v.status]}</td>
        </tr>`,
    )
    .join("");

  return `
    <div class="stats">
      <div class="stat"><div class="label">Total Kendaraan</div><div class="value">${stats.totalKendaraan} unit</div></div>
      <div class="stat"><div class="label">Total Anggaran</div><div class="value">${formatRp(stats.totalAnggaran)}</div></div>
      <div class="stat"><div class="label">Terpakai</div><div class="value">${formatRp(stats.totalTerpakai)}</div></div>
      <div class="stat"><div class="label">Sisa / Progress</div><div class="value">${formatRp(stats.totalSisa)} · ${stats.progress}%</div></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>No</th><th>Plat</th><th>Merk/Jenis</th><th>Tahun</th>
          <th>Anggaran</th><th>Terpakai</th><th>Sisa</th><th>Riwayat</th><th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}
