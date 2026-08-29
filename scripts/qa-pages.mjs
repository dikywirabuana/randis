import { chromium } from "playwright";
import { mkdirSync } from "fs";
mkdirSync("/workspace/screenshots", { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", e => errors.push("page:"+e.message));
page.on("console", m => { if (m.type()==="error") errors.push("console:"+m.text()); });

const routes = ["/", "/login", "/kendaraan", "/analisis", "/pajak-stnk", "/bbm", "/subsidi", "/input", "/notifikasi", "/manajemen", "/rekap"];
const results = [];
for (const r of routes) {
  errors.length = 0;
  const resp = await page.goto("http://127.0.0.1:8080"+r, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  const text = (await page.locator("body").innerText().catch(()=> "")).trim();
  const title = await page.title();
  results.push({
    route: r,
    status: resp?.status() ?? 0,
    title,
    bodyLen: text.length,
    hasMasuk: /Masuk/i.test(text),
    hasApp: /Pemeliharaan|Dashboard|Kendaraan|Subsidi|BBM/i.test(text),
    errors: [...errors],
  });
}

// login interactivity
await page.goto("http://127.0.0.1:8080/login", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const email = page.locator("#login-email");
const pass = page.locator("#login-password");
const submit = page.locator('button[type="submit"]');
const google = page.getByRole("button", { name: /Google|Lanjutkan/i });
let clickOk = false;
try {
  await email.click({ timeout: 3000 });
  await email.fill("diqwae@gmail.com");
  await pass.click();
  await pass.fill("x");
  const subVisible = await submit.isVisible();
  const subEnabled = await submit.isEnabled();
  const gVisible = await google.first().isVisible().catch(()=>false);
  const box = await submit.boundingBox();
  clickOk = subVisible && subEnabled && !!box && box.width>40;
  results.push({ route: "/login#interact", clickOk, subVisible, subEnabled, gVisible, emailVal: await email.inputValue() });
} catch (e) {
  results.push({ route: "/login#interact", error: String(e) });
}
await page.screenshot({ path: "/workspace/screenshots/qa-login.png" });

// mobile login
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto("http://127.0.0.1:8080/login", { waitUntil: "networkidle" });
await mobile.waitForTimeout(500);
const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
await mobile.screenshot({ path: "/workspace/screenshots/qa-login-mobile.png" });
results.push({ route: "/login#mobile", overflow });

console.log(JSON.stringify(results, null, 2));
await browser.close();
