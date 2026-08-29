import { getAnggaranYear } from "@/lib/anggaran-year";
import { formatDate, formatDateShort, formatNumber, formatRp } from "@/lib/format";
import { getServiceKind, SERVICE_KIND_LABELS } from "@/lib/service";
import { dueCountdownText } from "@/lib/tax";
import { APP_NAME, APP_ORG, APP_COPYRIGHT, CATEGORY_LABELS, STATUS_LABELS } from "@/types";
import type { UsageRecord, VehicleWithStats } from "@/types";

function esc(s: string) {
  const map: Record<string, string> = {
    "&": String.fromCharCode(38) + "amp;",
    "<": String.fromCharCode(38) + "lt;",
    ">": String.fromCharCode(38) + "gt;",
    '"': String.fromCharCode(38) + "quot;",
    "'": String.fromCharCode(38) + "#39;",
  };
  return String(s ?? "").replace(/[&<>"']/g, (ch) => map[ch] ?? ch);
}

function bar(pct: number, color = "#0d6e4f") {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const c = p >= 100 ? "#b42318" : p >= 85 ? "#b45309" : color;
  return `<div class="bar"><span style="width:${p}%;background:${c}"></span></div>`;
}

function dueChip(label: string, status: string, date: string, paid: boolean) {
  const tone = paid
    ? "ok"
    : status === "terlambat"
      ? "bad"
      : status === "segera"
        ? "warn"
        : "ok";
  const text = paid ? "Lunas" : dueCountdownText(date);
  return `<div class="chip ${tone}">
    <strong>${esc(label)}</strong>
    <span>${formatDateShort(date)}</span>
    <em>${esc(text)}</em>
  </div>`;
}

function usageRows(usages: UsageRecord[], limit = 12) {
  const rows = [...usages]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, limit)
    .map(
      (u) => `<tr>
        <td>${formatDateShort(u.tanggal)}</td>
        <td>${esc(SERVICE_KIND_LABELS[getServiceKind(u)])}</td>
        <td>${esc(u.jenisServis)}</td>
        <td>${esc((u.spareParts ?? []).slice(0, 2).join(", ") || "—")}</td>
        <td class="r">${u.literBbm ? `${formatNumber(u.literBbm)} ltr` : "—"}</td>
        <td class="r">${formatRp(u.biaya)}</td>
      </tr>`,
    )
    .join("");
  return rows || `<tr><td colspan="6" class="muted">Belum ada riwayat TA ${getAnggaranYear()}.</td></tr>`;
}

function unitCardHtml(v: VehicleWithStats, usages: UsageRecord[]) {
  const hist = usages.filter((u) => u.vehicleId === v.id);
  const bbm = hist.filter((u) => getServiceKind(u) === "bbm");
  const liter = bbm.reduce((s, u) => s + (u.literBbm || 0), 0);
  return `
  <article class="card">
    <header class="card-head">
      <div class="logos">
        <img src="/logos/logo-banten.png" alt="" />
        <img src="/logos/logo-kemenhub.png" alt="" />
      </div>
      <div class="head-txt">
        <p class="org">${esc(APP_ORG)}</p>
        <h1>Kartu Kendaraan Dinas</h1>
        <p class="sub">${esc(APP_NAME)} · TA ${getAnggaranYear()}</p>
      </div>
      <div class="plat-box">
        <span>NO. POLISI</span>
        <strong>${esc(v.plat)}</strong>
      </div>
    </header>

    <section class="ident">
      <div><label>Merk / Jenis</label><b>${esc(v.merk)} ${esc(v.jenis)}</b></div>
      <div><label>Tahun</label><b>${v.tahun}</b></div>
      <div><label>Pemegang</label><b>${esc(v.pemegang || "—")}</b></div>
      <div><label>Kelompok</label><b>${esc(CATEGORY_LABELS[v.kategori])}</b></div>
    </section>

    <section class="pagu">
      <div class="pagu-item">
        <label>BBM</label>
        <b>${formatRp(v.terpakaiBbm)}</b>
        <small>dari ${formatRp(v.paguBbm)} · ${v.progressBbm}%</small>
        ${bar(v.progressBbm, "#0f766e")}
        <small>${formatNumber(liter)} liter tercatat</small>
      </div>
      <div class="pagu-item">
        <label>PKB / Pajak</label>
        <b>${formatRp(v.terpakaiPkb)}</b>
        <small>dari ${formatRp(v.paguPkb)} · ${v.progressPkb}%</small>
        ${bar(v.progressPkb, "#1d4ed8")}
      </div>
      <div class="pagu-item">
        <label>Pemeliharaan</label>
        <b>${formatRp(v.terpakaiPemeliharaan)}</b>
        <small>dari ${formatRp(v.paguPemeliharaan)} · ${v.progressPemeliharaan}%</small>
        ${bar(v.progressPemeliharaan, "#a16207")}
      </div>
      <div class="pagu-item total">
        <label>Total pagu unit</label>
        <b>${formatRp(v.terpakai)}</b>
        <small>dari ${formatRp(v.anggaran)} · sisa ${formatRp(v.sisa)}</small>
        ${bar(v.progress)}
        <small>Status ${esc(STATUS_LABELS[v.status])}${v.kelebihan > 0 ? ` · over ${formatRp(v.kelebihan)}` : ""}</small>
      </div>
    </section>

    <section class="due">
      ${dueChip("Pajak tahunan", v.pajakStatus, v.pajakJatuhTempo, v.pajakSudahBayar)}
      ${dueChip("STNK 5 tahunan", v.stnkStatus, v.stnkJatuhTempo, v.stnkSudahBayar)}
    </section>

    <h2>Riwayat penggunaan</h2>
    <table>
      <thead>
        <tr>
          <th>Tanggal</th><th>Jenis</th><th>Uraian</th><th>Suku cadang</th><th class="r">BBM</th><th class="r">Biaya</th>
        </tr>
      </thead>
      <tbody>${usageRows(hist)}</tbody>
    </table>
    <p class="note">${hist.length} catatan · dicetak ${formatDate(new Date().toISOString())} · ${esc(APP_COPYRIGHT)}</p>
  </article>`;
}

function globalHtml(vehicles: VehicleWithStats[], usages: UsageRecord[]) {
  const year = getAnggaranYear();
  const pagu = vehicles.reduce((s, v) => s + v.anggaran, 0);
  const pakai = vehicles.reduce((s, v) => s + v.terpakai, 0);
  const bbm = vehicles.reduce((s, v) => s + v.terpakaiBbm, 0);
  const pkb = vehicles.reduce((s, v) => s + v.terpakaiPkb, 0);
  const pelihara = vehicles.reduce((s, v) => s + v.terpakaiPemeliharaan, 0);
  const liter = usages.filter((u) => getServiceKind(u) === "bbm").reduce((s, u) => s + (u.literBbm || 0), 0);
  const pajakLate = vehicles.filter((v) => !v.pajakSudahBayar && v.pajakStatus === "terlambat").length;
  const stnkLate = vehicles.filter((v) => !v.stnkSudahBayar && v.stnkStatus === "terlambat").length;

  const rows = vehicles
    .map(
      (v, i) => `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(v.plat)}</b></td>
        <td>${esc(v.merk)} ${esc(v.jenis)}</td>
        <td>${esc(v.pemegang || "—")}</td>
        <td class="r">${formatRp(v.terpakaiBbm)}</td>
        <td class="r">${formatRp(v.terpakaiPkb)}</td>
        <td class="r">${formatRp(v.terpakaiPemeliharaan)}</td>
        <td class="r">${formatRp(v.sisa)}</td>
        <td>${v.pajakSudahBayar ? "Lunas" : formatDateShort(v.pajakJatuhTempo)}</td>
        <td>${v.stnkSudahBayar ? "Lunas" : formatDateShort(v.stnkJatuhTempo)}</td>
      </tr>`,
    )
    .join("");

  return `
  <article class="cover">
    <div class="logos big">
      <img src="/logos/logo-banten.png" alt="" />
      <img src="/logos/logo-kemenhub.png" alt="" />
    </div>
    <p class="org">${esc(APP_ORG)}</p>
    <h1>Kartu Data Armada</h1>
    <p class="sub">${esc(APP_NAME)}<br/>Tahun Anggaran ${year}</p>
    <div class="stats">
      <div><label>Unit</label><b>${vehicles.length}</b></div>
      <div><label>Pagu</label><b>${formatRp(pagu)}</b></div>
      <div><label>Terpakai</label><b>${formatRp(pakai)}</b></div>
      <div><label>Sisa</label><b>${formatRp(Math.max(0, pagu - pakai))}</b></div>
    </div>
    <div class="stats slim">
      <div><label>BBM</label><b>${formatRp(bbm)}</b><small>${formatNumber(liter)} liter</small></div>
      <div><label>PKB</label><b>${formatRp(pkb)}</b><small>${pajakLate} pajak terlambat</small></div>
      <div><label>Pemeliharaan</label><b>${formatRp(pelihara)}</b></div>
      <div><label>STNK</label><b>${stnkLate}</b><small>terlambat</small></div>
    </div>
    <p class="note">Dicetak ${formatDate(new Date().toISOString())} · ${esc(APP_COPYRIGHT)}</p>
  </article>

  <h2 class="break">Rekap per unit — BBM · Pajak · STNK · Pemeliharaan</h2>
  <table class="armada">
    <thead>
      <tr>
        <th>No</th><th>Plat</th><th>Kendaraan</th><th>Pemegang</th>
        <th class="r">BBM</th><th class="r">PKB</th><th class="r">Pelihara</th><th class="r">Sisa</th>
        <th>Pajak</th><th>STNK</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

const CSS = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 18px;
    font-family: "Segoe UI", "Plus Jakarta Sans", system-ui, sans-serif;
    color: #102017; background: #eef3ef;
  }
  .card, .cover {
    background: #fff;
    border: 1px solid #c5d4c8;
    border-radius: 16px;
    padding: 22px 24px 18px;
    box-shadow: 0 10px 30px rgba(16,32,23,.06);
    page-break-after: always;
  }
  .card-head { display: flex; gap: 16px; align-items: center; border-bottom: 2px solid #0d6e4f; padding-bottom: 14px; }
  .logos { display: flex; gap: 10px; align-items: center; }
  .logos img { height: 46px; }
  .logos.big img { height: 64px; }
  .org { margin: 0; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: #0d6e4f; font-weight: 700; }
  h1 { margin: 2px 0 0; font-size: 22px; letter-spacing: -.02em; }
  .sub { margin: 2px 0 0; color: #5b6b60; font-size: 12px; }
  .plat-box {
    margin-left: auto; min-width: 168px; text-align: center;
    border: 2px solid #111; border-radius: 10px; padding: 8px 12px; background: #f7f4e8;
  }
  .plat-box span { display: block; font-size: 9px; letter-spacing: .16em; color: #5b6b60; }
  .plat-box strong { font-size: 22px; letter-spacing: .06em; }
  .ident { display: grid; grid-template-columns: 2fr 80px 1.4fr 1.4fr; gap: 10px; margin: 16px 0; }
  .ident label, .pagu-item label, .chip strong, .stats label { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: .08em; color: #6b7a70; }
  .ident b { font-size: 13px; }
  .pagu { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .pagu-item { border: 1px solid #d7e2da; border-radius: 12px; padding: 10px 12px; background: #f7faf8; }
  .pagu-item.total { background: #0d6e4f; color: #fff; border-color: #0d6e4f; }
  .pagu-item.total label, .pagu-item.total small { color: #d5efe4; }
  .pagu-item b { font-size: 15px; }
  .pagu-item small { display: block; font-size: 10px; margin-top: 2px; }
  .bar { height: 6px; background: #dce6df; border-radius: 99px; margin: 8px 0 4px; overflow: hidden; }
  .bar span { display: block; height: 100%; }
  .due { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0; }
  .chip { border-radius: 12px; padding: 10px 12px; border: 1px solid #d7e2da; }
  .chip.ok { background: #ecf8f1; }
  .chip.warn { background: #fff7e8; }
  .chip.bad { background: #fdecec; }
  .chip em { display: block; font-style: normal; font-size: 12px; margin-top: 2px; }
  h2 { font-size: 13px; margin: 16px 0 8px; text-transform: uppercase; letter-spacing: .08em; color: #0d6e4f; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border-bottom: 1px solid #e2e8e4; padding: 6px 6px; text-align: left; vertical-align: top; }
  th { font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: #5b6b60; }
  .r { text-align: right; font-variant-numeric: tabular-nums; }
  .note { color: #6b7a70; font-size: 11px; margin-top: 10px; }
  .cover { text-align: center; padding: 48px 32px; }
  .cover h1 { font-size: 32px; margin-top: 16px; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 28px 0 0; text-align: left; }
  .stats div { border: 1px solid #d7e2da; border-radius: 12px; padding: 12px; background: #f7faf8; }
  .stats b { font-size: 16px; }
  .stats.slim { margin-top: 10px; }
  .stats.slim small { display: block; color: #6b7a70; font-size: 10px; }
  table.armada { font-size: 10px; }
  .break { page-break-before: always; }
  @media print {
    body { background: #fff; padding: 0; }
    .card, .cover { box-shadow: none; border-radius: 0; border: 0; }
  }
`;

export function printKartuUnit(v: VehicleWithStats, usages: UsageRecord[]) {
  openPrint(`Kartu ${v.plat}`, unitCardHtml(v, usages));
}

export function printKartuGlobal(vehicles: VehicleWithStats[], usages: UsageRecord[]) {
  openPrint("Kartu Data Armada Dishub Banten", globalHtml(vehicles, usages));
}

export function printSemuaKartuUnit(vehicles: VehicleWithStats[], usages: UsageRecord[]) {
  const body = vehicles.map((v) => unitCardHtml(v, usages)).join("\n");
  openPrint("Kartu Unit Armada Dishub Banten", body);
}

function openPrint(title: string, body: string) {
  const w = window.open("", "_blank", "noopener,noreferrer,width=980,height=760");
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"/><title>${esc(title)}</title><style>${CSS}</style></head><body>${body}<script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
}
