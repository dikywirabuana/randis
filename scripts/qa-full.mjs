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
];

function isNoise(s) {
  return NOISE.some((re) => re.test(s));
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
const requestFails = [];

page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push({ t: Date.now(), text: m.text() });
});
page.on("pageerror", (e) => pageErrors.push({ t: Date.now(), text: String(e?.message || e) }));
page.on("requestfailed", (req) => {
  requestFails.push({ t: Date.now(), url: req.url(), err: req.failure()?.errorText });
});

function sliceErrs(since) {
  const c = consoleErrors.filter((e) => e.t >= since).map((e) => e.text);
  const p = pageErrors.filter((e) => e.t >= since).map((e) => e.text);
  const r = requestFails.filter((e) => e.t >= since);
  return {
    console: c,
    page: p,
    requestFailed: r.slice(0, 8).map((x) => `${x.err} ${x.url}`),
    consoleFiltered: c.filter((s) => !isNoise(s)),
    pageFiltered: p.filter((s) => !isNoise(s)),
  };
}

async function shot(name, fullPage = true) {
  const path = `/workspace/screenshots/qa-full-${name}.png`;
  await page.screenshot({ path, fullPage });
  return path;
}

async function collectText() {
  return page.evaluate(() => {
    const headings = [...document.querySelectorAll("h1,h2,h3")].map((el) =>
      el.innerText.replace(/\s+/g, " ").trim(),
    );
    const labels = [...document.querySelectorAll("[class*='stat'], .text-xs, .text-sm")]
      .slice(0, 0)
      .map((el) => el.innerText);
    const body = (document.body?.innerText || "").replace(/\t/g, " ").trim();
    const brokenImgs = [...document.querySelectorAll("img")].filter((img) => {
      if (!img.complete) return false;
      return img.naturalWidth === 0;
    }).map((img) => img.src || img.alt || "(no src)");
    const dialogs = [...document.querySelectorAll('[role="dialog"]')].map((el) =>
      el.innerText.slice(0, 120),
    );
    const overflowX =
      document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
    return {
      title: document.title,
      headings,
      bodySnippet: body.slice(0, 1800),
      bodyLen: body.length,
      brokenImgs,
      dialogs,
      overflowX,
      url: location.href,
    };
  });
}

function pickKeys(body, patterns) {
  const found = {};
  for (const [k, re] of Object.entries(patterns)) {
    const m = body.match(re);
    found[k] = m ? m[0].replace(/\s+/g, " ").trim().slice(0, 180) : null;
  }
  return found;
}

const report = [];

async function visit(route, name, extra = {}) {
  const since = Date.now();
  let status = 0;
  try {
    const resp = await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
    status = resp?.status() ?? 0;
  } catch (e) {
    status = 0;
    report.push({
      route,
      name,
      status: 0,
      navError: String(e),
      screenshot: null,
    });
    return null;
  }
  await page.waitForTimeout(extra.wait ?? 1200);
  if (extra.after) {
    try {
      await extra.after();
    } catch (e) {
      extra.afterError = String(e);
    }
  }
  const info = await collectText();
  const shotPath = await shot(name, extra.fullPage !== false);
  const errs = sliceErrs(since);
  const item = {
    route,
    name,
    status,
    finalUrl: info.url,
    title: info.title,
    headings: info.headings,
    keyText: extra.keys ? pickKeys(info.bodySnippet + "\n" + info.headings.join("\n"), extra.keys) : undefined,
    bodyLen: info.bodyLen,
    bodySnippet: info.bodySnippet.slice(0, 700),
    brokenImgs: info.brokenImgs,
    dialogs: info.dialogs,
    overflowX: info.overflowX,
    errors: errs,
    screenshot: shotPath,
    afterError: extra.afterError || null,
    notes: extra.notes || [],
  };
  if (extra.inspect) {
    try {
      item.inspect = await extra.inspect();
    } catch (e) {
      item.inspectError = String(e);
    }
  }
  report.push(item);
  return item;
}

// ---------- LOGIN ----------
{
  const since = Date.now();
  const resp = await page.goto(BASE + "/login", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(800);
  await shot("login", true);
  const loginVisible = await page.locator("#login-email").isVisible().catch(() => false);
  if (!loginVisible) {
    const already = await page.locator("body").innerText();
    report.push({
      route: "/login",
      name: "login",
      status: resp?.status() ?? 0,
      notes: ["email field not visible — maybe already logged in"],
      bodySnippet: already.slice(0, 400),
      errors: sliceErrs(since),
    });
  } else {
    await page.fill("#login-email", EMAIL);
    await page.fill("#login-password", PASSWORD);
    await page.click('button[type="submit"]');
    try {
      await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 25000 });
    } catch {
      /* may stay or redirect via location.href */
    }
    await page.waitForTimeout(1500);
    if (page.url().includes("/login")) {
      // force wait a bit more
      await page.waitForTimeout(3000);
    }
    const after = await collectText();
    await shot("login-after", true);
    report.push({
      route: "/login",
      name: "login",
      status: resp?.status() ?? 0,
      finalUrl: after.url,
      headings: after.headings,
      bodySnippet: after.bodySnippet.slice(0, 500),
      errors: sliceErrs(since),
      notes: [
        after.url.includes("/login") ? "STILL ON LOGIN after submit" : "redirected after login",
      ],
      screenshot: "/workspace/screenshots/qa-full-login-after.png",
    });
  }
}

// If still on login, fail remaining with note
const loggedIn = !page.url().includes("/login");

if (!loggedIn) {
  console.log("LOGIN FAILED — aborting remaining visits");
}

const routes = [
  {
    route: "/",
    name: "dashboard",
    keys: {
      totalKendaraan: /Total Kendaraan[\s\S]{0,40}\d+\s*Unit/i,
      overBudget: /over pagu|over budget|kelebihan|unit over/i,
      pagu: /Total Anggaran[\s\S]{0,80}Rp[\s\S]{0,40}/i,
      terpakai: /Sudah Digunakan[\s\S]{0,80}Rp[\s\S]{0,40}/i,
      sisa: /Sisa Anggaran[\s\S]{0,80}Rp[\s\S]{0,40}/i,
    },
    inspect: async () => {
      const body = await page.locator("body").innerText();
      const unitMatch = body.match(/Total Kendaraan[\s\n]+(\d+)\s*Unit/i);
      const overMatch = body.match(/(\d+)\s*unit over pagu/i);
      const pagu = body.match(/Total Anggaran[\s\n]+([^\n]+)/i);
      const terpakai = body.match(/Sudah Digunakan[\s\n]+([^\n]+)/i);
      const sisa = body.match(/Sisa Anggaran[\s\n]+([^\n]+)/i);
      const uniquePlats = await page.evaluate(() => {
        const t = document.body.innerText;
        const plats = t.match(/A\s?-?\s?\d{1,4}\s?[A-Z]{1,3}/gi) || [];
        return { count: new Set(plats.map((p) => p.replace(/\s+/g, " ").toUpperCase())).size, sample: [...new Set(plats)].slice(0, 8) };
      });
      return {
        totalKendaraan: unitMatch?.[1] ?? null,
        overBudgetUnits: overMatch?.[1] ?? null,
        pagu: pagu?.[1]?.trim() ?? null,
        terpakai: terpakai?.[1]?.trim() ?? null,
        sisa: sisa?.[1]?.trim() ?? null,
        uniquePlats,
        overLine: (body.match(/[^\n]*over pagu[^\n]*/i) || [null])[0],
      };
    },
  },
  {
    route: "/kendaraan",
    name: "kendaraan",
    keys: { heading: /Daftar Kendaraan|Kendaraan Dinas/i },
    inspect: async () => {
      const body = await page.locator("body").innerText();
      const rows = await page.locator("table tbody tr").count();
      const plats = await page.locator("table tbody tr td a").allInnerTexts();
      const heading = (body.match(/[^\n]*(kendaraan|unit)[^\n]*/gi) || []).slice(0, 8);
      const countHint = body.match(/(\d+)\s*(unit|kendaraan)/i);
      return {
        tableRows: rows,
        platCount: plats.length,
        platsSample: plats.slice(0, 10),
        countHint: countHint?.[0] ?? null,
        headingLines: heading,
      };
    },
  },
  {
    route: "/pemeliharaan",
    name: "pemeliharaan",
    keys: { heading: /Monitoring Pemeliharaan/i, revisi: /Revisi/ },
    inspect: async () => {
      const revisiBtns = page.getByRole("link", { name: /^Revisi$/i }).or(page.getByRole("button", { name: /Revisi/i }));
      const n = await revisiBtns.count();
      const hrefs = [];
      for (let i = 0; i < Math.min(n, 5); i++) {
        hrefs.push(await revisiBtns.nth(i).getAttribute("href"));
      }
      const dialogs = await page.locator('[role="dialog"]').count();
      const isLink = n > 0 ? (await revisiBtns.first().evaluate((el) => el.tagName + " " + (el.getAttribute("href") || ""))) : null;
      const body = await page.locator("body").innerText();
      return {
        revisiCount: n,
        revisiHrefs: hrefs,
        firstTag: isLink,
        dialogCount: dialogs,
        mentionsHalamanPenuh: /halaman penuh/i.test(body),
        mentionsBukanJendela: /bukan jendela/i.test(body) || /bukan dialog/i.test(body),
      };
    },
  },
  {
    route: "/bbm",
    name: "bbm",
    keys: { heading: /BBM|Bahan Bakar/i },
  },
  {
    route: "/keuangan",
    name: "keuangan",
    keys: {
      heading: /Pengajuan Keuangan/i,
      picker: /Buat pengajuan baru|Pilih nota|Buat surat/i,
      batches: /Surat yang sudah dibuat|Pengajuan tersimpan/i,
    },
    inspect: async () => {
      const body = await page.locator("body").innerText();
      const buka = await page.getByRole("link", { name: /Buka surat/i }).count();
      const buat = await page.getByRole("button", { name: /Buat surat/i }).count();
      const checkboxes = await page.locator("table tbody tr").count();
      const picker = /Buat pengajuan baru/i.test(body);
      const batchesCard = /Surat yang sudah dibuat/i.test(body);
      const saved = body.match(/Pengajuan tersimpan[\s\n]+(\d+)/i);
      return {
        bukaSuratLinks: buka,
        buatSuratButtons: buat,
        notaRows: checkboxes,
        hasPicker: picker,
        hasExistingBatches: batchesCard,
        pengajuanTersimpan: saved?.[1] ?? null,
      };
    },
  },
  {
    route: "/notifikasi",
    name: "notifikasi",
    wait: 2000,
    keys: {
      superAdmin: /Super Admin/,
      disetujui: /Disetujui/,
      legend: /Admin Armada|Operator|Verifikator|Pimpinan|Auditor|Viewer/,
    },
    inspect: async () => {
      const body = await page.locator("body").innerText();
      return {
        hasSuperAdmin: /Super Admin/.test(body),
        hasDisetujui: /Disetujui/.test(body),
        roleLegendHits: [
          "Super Admin",
          "Admin Armada",
          "Operator",
          "Verifikator",
          "Pimpinan",
          "Auditor",
          "Viewer",
        ].filter((r) => body.includes(r)),
      };
    },
  },
  { route: "/input", name: "input", keys: { heading: /Input|Pemeliharaan|BBM/i } },
  { route: "/pajak-stnk", name: "pajak-stnk", keys: { heading: /Pajak|STNK/i } },
  { route: "/verifikasi", name: "verifikasi", keys: { heading: /Verifikasi/i } },
  { route: "/rekap", name: "rekap", keys: { heading: /Rekap/i } },
  { route: "/manajemen", name: "manajemen", keys: { heading: /Manajemen|Master|Kendaraan/i } },
];

let dashVehicleCount = null;

if (loggedIn) {
  for (const r of routes) {
    const item = await visit(r.route, r.name, r);
    if (r.name === "dashboard" && item?.inspect?.totalKendaraan) {
      dashVehicleCount = Number(item.inspect.totalKendaraan);
    }
  }

  // ---------- KEUANGAN FLOW ----------
  const since = Date.now();
  await page.goto(BASE + "/keuangan", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1500);
  const flow = { steps: [] };

  const existing = page.getByRole("link", { name: /Buka surat/i });
  const existingN = await existing.count();
  flow.existingBatches = existingN;

  if (existingN > 0) {
    await existing.first().click();
    await page.waitForTimeout(1500);
    const surat = await collectText();
    await shot("keuangan-surat", true);
    const plats = await page.evaluate(() => {
      const t = document.body.innerText;
      const plats = t.match(/A\s?-?\s?\d{1,4}\s?[A-Z]{1,3}/gi) || [];
      return [...new Set(plats.map((p) => p.replace(/\s+/g, " ").toUpperCase()))];
    });
    flow.surat = {
      url: surat.url,
      headings: surat.headings,
      plats,
      hasPlats: plats.length > 0,
      snippet: surat.bodySnippet.slice(0, 500),
    };
    const nextBtn = page.getByRole("link", { name: /Halaman berikutnya|bukti/i });
    if (await nextBtn.count()) {
      await nextBtn.first().click();
    } else {
      const m = page.url().match(/\/keuangan\/([^/]+)/);
      if (m) await page.goto(`${BASE}/keuangan/${m[1]}/bukti`, { waitUntil: "networkidle" });
    }
    await page.waitForTimeout(1500);
    const bukti = await collectText();
    await shot("keuangan-bukti", true);
    const spare = await page.evaluate(() => {
      const ths = [...document.querySelectorAll("th")].map((el) => el.innerText.trim());
      const hasSpare = /spare part/i.test(document.body.innerText);
      const tables = document.querySelectorAll("table").length;
      return { ths, hasSpare, tables, textHasSpare: hasSpare };
    });
    flow.bukti = {
      url: bukti.url,
      headings: bukti.headings,
      spare,
      snippet: bukti.bodySnippet.slice(0, 500),
    };
  } else {
    // create by selecting 2 pemeliharaan notas
    const pemBtn = page.getByRole("button", { name: /^Pemeliharaan$/i });
    if (await pemBtn.count()) await pemBtn.first().click();
    await page.waitForTimeout(400);
    const rows = page.locator("table tbody tr");
    const rowN = await rows.count();
    flow.notaRows = rowN;
    if (rowN >= 2) {
      await rows.nth(0).click();
      await rows.nth(1).click();
      await page.waitForTimeout(300);
      await shot("keuangan-selected", false);
      const buat = page.getByRole("button", { name: /Buat surat pengajuan/i });
      await buat.click();
      await page.waitForTimeout(1800);
      const surat = await collectText();
      await shot("keuangan-surat", true);
      const plats = await page.evaluate(() => {
        const t = document.body.innerText;
        const plats = t.match(/A\s?-?\s?\d{1,4}\s?[A-Z]{1,3}/gi) || [];
        return [...new Set(plats.map((p) => p.replace(/\s+/g, " ").toUpperCase()))];
      });
      flow.surat = {
        created: true,
        url: surat.url,
        headings: surat.headings,
        plats,
        hasPlats: plats.length > 0,
        snippet: surat.bodySnippet.slice(0, 500),
      };
      const nextBtn = page.getByRole("link", { name: /Halaman berikutnya|bukti/i });
      if (await nextBtn.count()) {
        await nextBtn.first().click();
      } else if (/\/keuangan\/[^/]+/.test(page.url())) {
        const m = page.url().match(/\/keuangan\/([^/]+)/);
        if (m) await page.goto(`${BASE}/keuangan/${m[1]}/bukti`, { waitUntil: "networkidle" });
      }
      await page.waitForTimeout(1500);
      const bukti = await collectText();
      await shot("keuangan-bukti", true);
      const spare = await page.evaluate(() => {
        const ths = [...document.querySelectorAll("th")].map((el) => el.innerText.trim());
        const hasSpare = /spare part/i.test(document.body.innerText);
        const tables = document.querySelectorAll("table").length;
        return { ths, hasSpare, tables };
      });
      flow.bukti = {
        url: bukti.url,
        headings: bukti.headings,
        spare,
        snippet: bukti.bodySnippet.slice(0, 500),
      };
    } else {
      flow.error = "Not enough pemeliharaan notas to create a batch";
      await shot("keuangan-empty", true);
    }
  }
  flow.errors = sliceErrs(since);
  report.push({ route: "/keuangan#flow", name: "keuangan-flow", ...flow });

  // ---------- RELOAD DASHBOARD ----------
  {
    const since2 = Date.now();
    await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1500);
    const body = await page.locator("body").innerText();
    const unitMatch = body.match(/Total Kendaraan[\s\n]+(\d+)\s*Unit/i);
    const afterCount = unitMatch ? Number(unitMatch[1]) : null;
    await shot("dashboard-reload", true);
    report.push({
      route: "/#reload",
      name: "dashboard-reload",
      before: dashVehicleCount,
      after: afterCount,
      dropped: dashVehicleCount != null && afterCount != null && afterCount < dashVehicleCount,
      errors: sliceErrs(since2),
      screenshot: "/workspace/screenshots/qa-full-dashboard-reload.png",
    });
  }

  // ---------- MOBILE VIEWPORT ----------
  {
    await page.setViewportSize({ width: 390, height: 844 });
    const since3 = Date.now();
    await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1500);
    const overflow = await page.evaluate(() => {
      const html = document.documentElement;
      const body = document.body;
      const scrollW = Math.max(html.scrollWidth, body.scrollWidth);
      const clientW = html.clientWidth;
      const overflowing = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width > clientW + 4 && r.height > 8) {
          overflowing.push({
            tag: el.tagName,
            cls: (el.className || "").toString().slice(0, 80),
            w: Math.round(r.width),
          });
          if (overflowing.length >= 8) break;
        }
      }
      return {
        scrollWidth: scrollW,
        clientWidth: clientW,
        overflow: scrollW > clientW + 2,
        delta: scrollW - clientW,
        overflowing,
      };
    });
    await page.screenshot({
      path: "/workspace/screenshots/qa-full-dashboard-mobile.png",
      fullPage: true,
    });
    report.push({
      route: "/#mobile-390x844",
      name: "dashboard-mobile",
      viewport: { width: 390, height: 844 },
      overflow,
      errors: sliceErrs(since3),
      screenshot: "/workspace/screenshots/qa-full-dashboard-mobile.png",
    });
  }
}

writeFileSync("/workspace/screenshots/qa-full-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
