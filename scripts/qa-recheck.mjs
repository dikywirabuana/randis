import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "fs";

mkdirSync("/workspace/screenshots", { recursive: true });

const BASE = "http://127.0.0.1:8080";
const EMAIL = "diqwae@gmail.com";
const PASSWORD = "dishub2026";

const NOISE = [
  /Download the React DevTools/i,
  /\[vite\]/i,
  /Failed to load resource: the server responded with a status of 4/i,
  /favicon/i,
  /net::ERR_FAILED/i,
  /net::ERR_ABORTED/i,
];

function isNoise(s) {
  return NOISE.some((re) => re.test(String(s)));
}

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "id-ID",
});
const page = await context.newPage();

const consoleErrors = [];
const pageErrors = [];
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push({ t: Date.now(), text: m.text() });
});
page.on("pageerror", (e) => pageErrors.push({ t: Date.now(), text: String(e?.message || e) }));

function sliceErrs(since) {
  const c = consoleErrors.filter((e) => e.t >= since).map((e) => e.text);
  const p = pageErrors.filter((e) => e.t >= since).map((e) => e.text);
  return {
    console: c.filter((s) => !isNoise(s)),
    page: p.filter((s) => !isNoise(s)),
    hydration: [...c, ...p].filter((s) => /hydrat|descendant of <p>/i.test(s)),
  };
}

async function shot(name) {
  const path = `/workspace/screenshots/qa2-${name}.png`;
  await page.screenshot({ path, fullPage: true });
  return path;
}

async function goto(path) {
  const since = Date.now();
  const res = await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(700);
  return { status: res?.status() ?? 0, url: page.url(), errs: sliceErrs(since) };
}

async function login() {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForSelector("#login-email", { timeout: 15000 });
  await page.fill("#login-email", EMAIL);
  await page.fill("#login-password", PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 25000 });
  await page.waitForTimeout(1500);
}

const report = { time: new Date().toISOString(), bugs: [], pages: [] };

await login();

const dash = await goto("/");
await page.waitForTimeout(2500);
const dashText = await page.locator("body").innerText();
const inspectDash = await page.evaluate(() => {
  const body = document.body.innerText;
  const m = (re) => (body.match(re) || [])[1] || null;
  return {
    units: m(/TOTAL KENDARAAN\s+(\d+)/i) || m(/(\d+)\s+Unit/i),
    pagu: m(/TOTAL ANGGARAN\s+(Rp[^\n]+)/i),
    terpakai: m(/SUDAH DIGUNAKAN\s+(Rp[^\n]+)/i),
    sisa: m(/SISA ANGGARAN\s+(Rp[^\n]+)/i),
    over: m(/(\d+)\s+unit over/i),
    superAdmin: /Super Admin/i.test(body),
    copyright: /© dwirabuana 2026/.test(body),
    persist: /Tersimpan/i.test(body),
    qaLeftover: /ND-2026-QA/.test(body),
  };
});
await shot("dashboard");
report.pages.push({ route: "/", inspect: inspectDash, errs: dash.errs });
if (dash.errs.hydration.length) report.bugs.push({ where: "/", issue: "hydration", detail: dash.errs.hydration });
if (dash.errs.console.length || dash.errs.page.length)
  report.bugs.push({ where: "/", issue: "console", detail: [...dash.errs.console, ...dash.errs.page] });
if (!inspectDash.superAdmin) report.bugs.push({ where: "/", issue: "header bukan Super Admin" });
if (!inspectDash.copyright) report.bugs.push({ where: "/", issue: "copyright hilang" });

const routes = [
  ["/kendaraan", "kendaraan"],
  ["/pemeliharaan", "pemeliharaan"],
  ["/bbm", "bbm"],
  ["/keuangan", "keuangan"],
  ["/notifikasi", "notifikasi"],
  ["/input", "input"],
  ["/pajak-stnk", "pajak"],
  ["/verifikasi", "verifikasi"],
  ["/rekap", "rekap"],
  ["/manajemen", "manajemen"],
  ["/analisis", "analisis"],
  ["/pimpinan", "pimpinan"],
  ["/subsidi", "subsidi"],
];

for (const [path, name] of routes) {
  const r = await goto(path);
  const body = await page.locator("body").innerText();
  const info = {
    route: path,
    status: r.status,
    heading: (await page.locator("h2").first().innerText().catch(() => "")).slice(0, 80),
    qaLeftover: /ND-2026-QA/.test(body),
    errs: r.errs,
    dex: name === "bbm" ? /Pertamina Dex/i.test(body) : undefined,
    revisiLinks:
      name === "pemeliharaan"
        ? await page.evaluate(() => {
            const as = [...document.querySelectorAll('a[href*="/input"]')].filter((a) =>
              /revisi/i.test(a.textContent || ""),
            );
            return {
              count: as.length,
              hrefSample: as.slice(0, 3).map((a) => a.getAttribute("href")),
              dialogs: document.querySelectorAll('[role="dialog"]').length,
            };
          })
        : undefined,
    notifikasi:
      name === "notifikasi"
        ? {
            superAdmin: /Super Admin/.test(body),
            disetujui: /Disetujui/.test(body),
            legend: /Verifikator/.test(body) && /Admin Armada/.test(body),
            leftover: /ND-2026-QA/.test(body),
          }
        : undefined,
    keuangan:
      name === "keuangan"
        ? {
            picker: /Buat pengajuan baru/.test(body),
            batches: /Pengajuan tersimpan/.test(body),
            bukaSurat: (body.match(/Buka surat/g) || []).length,
          }
        : undefined,
  };
  await shot(name);
  report.pages.push(info);
  if (r.errs.hydration.length)
    report.bugs.push({ where: path, issue: "hydration", detail: r.errs.hydration });
  if (r.errs.console.length || r.errs.page.length)
    report.bugs.push({ where: path, issue: "console", detail: [...r.errs.console, ...r.errs.page] });
  if (info.qaLeftover && name !== "notifikasi")
    report.bugs.push({ where: path, issue: "sisa ND-2026-QA masih tampil" });
}

const notifPage = report.pages.find((p) => p.route === "/notifikasi");
if (notifPage?.notifikasi?.leftover) {
  report.bugs.push({ where: "/notifikasi", issue: "sisa ND-2026-QA di penginputan terakhir" });
}

const pem = report.pages.find((p) => p.route === "/pemeliharaan");
if (pem?.revisiLinks && (pem.revisiLinks.dialogs > 0 || pem.revisiLinks.count === 0)) {
  report.bugs.push({ where: "/pemeliharaan", issue: "revisi bukan link halaman penuh", detail: pem.revisiLinks });
}

const bbm = report.pages.find((p) => p.route === "/bbm");
if (bbm && bbm.dex === false) report.bugs.push({ where: "/bbm", issue: "Pertamina Dex tidak ada" });

await goto("/keuangan");
const buka = page.locator("a", { hasText: "Buka surat" }).first();
if (await buka.count()) {
  await buka.click();
  await page.waitForTimeout(800);
  const suratBody = await page.locator("body").innerText();
  const surat = {
    url: page.url(),
    heading: /Surat Pengajuan/.test(suratBody),
    plats: (suratBody.match(/\bA\s+\d{3,4}\s+[A-Z]{1,3}\b/g) || []).slice(0, 8),
    nextLink: await page.locator("a", { hasText: "Halaman berikutnya" }).count(),
  };
  await shot("surat");
  report.pages.push({ route: "surat", ...surat });
  if (!surat.heading) report.bugs.push({ where: "surat", issue: "heading surat hilang" });
  if (surat.plats.length === 0) report.bugs.push({ where: "surat", issue: "plat unit tidak tertera" });
  if (surat.nextLink === 0) report.bugs.push({ where: "surat", issue: "link halaman berikutnya hilang" });
  const next = page.locator("a", { hasText: "Halaman berikutnya" }).first();
  if (await next.count()) {
    await next.click();
    await page.waitForTimeout(800);
    const buktiBody = await page.locator("body").innerText();
    const bukti = {
      url: page.url(),
      heading: /Bukti Perbaikan/.test(buktiBody),
      spare: /URAIAN|Spare part|HARGA/i.test(buktiBody),
    };
    await shot("bukti");
    report.pages.push({ route: "bukti", ...bukti });
    if (!bukti.heading) report.bugs.push({ where: "bukti", issue: "heading bukti hilang" });
    if (!bukti.spare) report.bugs.push({ where: "bukti", issue: "tabel spare part hilang" });
  }
}

await goto("/");
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
const overflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
}));
await shot("mobile");
report.pages.push({ route: "mobile", overflow });
if (overflow.overflow) report.bugs.push({ where: "mobile", issue: "horizontal overflow", detail: overflow });

await page.setViewportSize({ width: 1440, height: 900 });
await goto("/");
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const afterReload = await page.evaluate(() => {
  const body = document.body.innerText;
  const m = (re) => (body.match(re) || [])[1] || null;
  return {
    units: m(/TOTAL KENDARAAN\s+(\d+)/i) || m(/(\d+)\s+Unit/i),
    terpakai: m(/SUDAH DIGUNAKAN\s+(Rp[^\n]+)/i),
    leftover: /ND-2026-QA/.test(body),
  };
});
await shot("reload");
report.pages.push({ route: "reload", afterReload });
if (afterReload.units && inspectDash.units && afterReload.units !== inspectDash.units) {
  report.bugs.push({
    where: "reload",
    issue: "jumlah unit berubah",
    detail: { before: inspectDash.units, after: afterReload.units },
  });
}

writeFileSync("/workspace/screenshots/qa2-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ bugs: report.bugs, dash: inspectDash, afterReload, pages: report.pages.length }, null, 2));
await browser.close();
