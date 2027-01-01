import fs from "node:fs/promises";
import { chromium } from "playwright";
import { startStaticPreviewServer, stopStaticPreviewServer } from "./preview-server.mjs";

const baseUrl = process.env.BASE_URL?.replace(/\/+$/u, "") || "http://127.0.0.1:4174";
const useLocalPreview = !process.env.BASE_URL;
let server;
const results = [];
const pageErrors = [];

function record(name, details = {}) {
  results.push({ name, status: "passed", ...details });
  console.log(`PASS: ${name}`);
}
async function check(name, callback) {
  try {
    await callback();
    record(name);
  } catch (error) {
    results.push({ name, status: "failed", error: error instanceof Error ? error.message : String(error) });
    console.error(`FAIL: ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
async function waitForServer(url) {
  const started = Date.now();
  while (Date.now() - started < 45000) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (response.status < 500) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Preview server did not start.");
}
async function open(page, route) {
  const response = await page.goto(baseUrl + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  assert(response && response.status() < 400, `Navigation failed for ${route}: ${response?.status()}`);
  await page.waitForFunction(
    () => [...document.querySelectorAll("h1")].some((item) => item.getClientRects().length > 0),
    null,
    { timeout: 15000 },
  ).catch(() => {});
  await page.waitForTimeout(350);
}

if (useLocalPreview) {
  server = await startStaticPreviewServer({ port: 4174 });
  await waitForServer(baseUrl);
}

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "fa-IR" });
page.on("pageerror", (error) => pageErrors.push(error.message));
await page.route(/https:\/\/(www\.)?(googletagmanager\.com|clarity\.ms|fonts\.googleapis\.com|fonts\.gstatic\.com)/u, (route) => route.abort());

try {
  await check("Homepage mobile navigation opens and closes", async () => {
    await open(page, "/");
    const trigger = page.getByRole("button", { name: "باز کردن منو" });
    assert(await trigger.isVisible(), "Mobile menu button is not visible.");
    await trigger.click();
    const nav = page.locator('nav[aria-label="منوی اصلی"]');
    assert(await nav.isVisible(), "Mobile navigation did not open.");
    await nav.locator('a[href="#products"]').click();
    assert(!(await nav.isVisible()), "Mobile navigation did not close after selecting a section.");
  });

  await check("Homepage hero slide controls are usable touch targets", async () => {
    await open(page, "/");
    const dots = page.locator('[aria-label="اسلایدهای بنر اصلی"] button[aria-label^="نمایش"]');
    assert(await dots.count() >= 2, "Hero slide controls are missing.");
    await dots.nth(1).click();
    assert(await dots.nth(1).getAttribute("aria-pressed") === "true", "Selected hero slide did not update.");
    const sizes = await dots.evaluateAll((items) => items.map((item) => {
      const rect = item.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }));
    assert(sizes.every((item) => item.width >= 44 && item.height >= 44), `One or more hero controls are smaller than 44×44 CSS pixels: ${JSON.stringify(sizes)}`);
  });

  await check("Catalog category filter and product search work", async () => {
    await open(page, "/shop");
    // Wait for the Supabase-backed catalog before interacting; the SPA shell can render first.
    await page.waitForFunction(() => {
      const cards = Array.from(document.querySelectorAll('main a[href^="/shop/"]'));
      return cards.some((link) => link.getClientRects().length > 0);
    }, null, { timeout: 20000 }).catch((error) => { throw new Error(`Initial catalog cards did not load: ${error.message}`); });
    await page.getByPlaceholder("جستجوی محصول...").waitFor({ state: "visible", timeout: 15000 });
    await page.getByRole("button", { name: /پسته فندقی/ }).waitFor({ state: "visible", timeout: 15000 });
    await page.getByRole("button", { name: /پسته فندقی/ }).click();
    await page.waitForFunction(() => {
      const main = document.querySelector('main[data-active-category]');
      return main?.getAttribute("data-active-category") === "fandoghi" &&
        main?.getAttribute("data-visible-products") === "1";
    }, null, { timeout: 10000 }).catch(async (error) => {
      const state = await page.evaluate(() => [...document.querySelectorAll('main[data-active-category]')].map((main) => ({
        category: main.getAttribute("data-active-category"),
        count: main.getAttribute("data-visible-products"),
        links: [...main.querySelectorAll('a[href^="/shop/"]')].map((link) => new URL(link.href).pathname),
      })));
      throw new Error(`Fandoghi category filter state was not applied: ${JSON.stringify(state)}; ${error.message}`);
    });
    const visibleProductPaths = await page.locator('main a[href^="/shop/"]:visible').evaluateAll((links) => links.map((link) => new URL(link.href).pathname.replace(/\/+$/u, "")).filter((path) => path !== "/shop"));
    assert(visibleProductPaths.length === 1 && visibleProductPaths[0] === "/shop/fandoghi", `Fandoghi filter did not isolate its product: ${visibleProductPaths.join(", ")}`);
    await page.getByRole("button", { name: "همه محصولات" }).click();
    await page.waitForFunction(() => {
      const cards = Array.from(document.querySelectorAll('main a[href^="/shop/"]'));
      return cards.filter((link) => link.getClientRects().length > 0).length >= 6;
    }, null, { timeout: 10000 }).catch((error) => { throw new Error(`All-products filter did not restore the catalog: ${error.message}`); });
    const search = page.getByPlaceholder("جستجوی محصول...");
    await search.fill("پسته اکبری");
    await page.waitForFunction(() => {
      const link = Array.from(document.querySelectorAll('a[href^="/shop/"]')).find((item) => new URL(item.href).pathname.replace(/\/+$/u, "") === "/shop/akbari");
      return Boolean(link && link.getClientRects().length > 0);
    }, null, { timeout: 10000 }).catch((error) => { throw new Error(`Akbari product search did not return a visible result: ${error.message}`); });
    assert(await page.locator('a[href^="/shop/akbari"]:visible').count() === 1, "Product search did not return Akbari.");
    await search.fill("");
  });

  await check("Product page gallery, inquiry link and language switch work", async () => {
    await open(page, "/shop/akbari");
    assert(await page.locator("main h1").first().isVisible(), "Product heading is missing.");
    const secondImage = page.getByRole("button", { name: "View product image 2" });
    await secondImage.waitFor({ state: "visible", timeout: 15000 });
    const hero = page.locator("main section img").first();
    const before = await hero.getAttribute("src");
    await secondImage.click();
    await page.waitForFunction((previous) => {
      const current = document.querySelector("main section img");
      return current?.getAttribute("src") !== previous;
    }, before);
    assert(await page.locator('a[href^="https://wa.me/"]').count() > 0, "WhatsApp inquiry link is missing.");
    await page.locator('a[href^="/en/shop/akbari/"]').click();
    assert(page.url().endsWith("/en/shop/akbari/"), "English product route did not open.");
    await page.waitForFunction(() => document.documentElement.lang === "en", null, { timeout: 10000 });
    assert(await page.locator("html").getAttribute("lang") === "en", "Document language did not change to English.");
  });

  await check("Admin route requires authentication", async () => {
    await open(page, "/admin");
    assert(await page.locator('input[type="email"]').isVisible(), "Admin login email field is missing.");
    assert(await page.locator('input[type="password"]').isVisible(), "Admin login password field is missing.");
    assert(!(await page.getByText("مدیریت کاتالوگ").isVisible().catch(() => false)), "Admin content is visible without authentication.");
  });

  await check("Mobile and desktop layouts have no horizontal overflow", async () => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
      await page.setViewportSize(viewport);
      for (const route of ["/", "/shop", "/shop/akbari", "/en/shop/akbari"]) {
        await open(page, route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        assert(!overflow, `Horizontal overflow at ${viewport.width}px on ${route}.`);
      }
    }
  });

  if (pageErrors.length) {
    results.push({ name: "Browser uncaught exceptions", status: "failed", error: pageErrors.join(" | ") });
  } else {
    record("Browser uncaught exceptions", { count: 0 });
  }
} finally {
  await browser.close();
  await stopStaticPreviewServer(server);
  await fs.mkdir("reports", { recursive: true });
  await fs.writeFile("reports/interaction-audit.json", JSON.stringify({ baseUrl, results, pageErrors }, null, 2));
}
if (results.some((item) => item.status === "failed")) process.exitCode = 1;
