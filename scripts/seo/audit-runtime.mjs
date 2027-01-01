import { chromium } from "playwright";
import config from "../../seo.config.mjs";
import { writeJson } from "./utils.mjs";
import { startStaticPreviewServer, stopStaticPreviewServer } from "./preview-server.mjs";

const explicitBaseUrl = process.env.BASE_URL?.replace(/\/+$/u, "");
const useLocalPreview = !explicitBaseUrl;
const baseUrl =
  explicitBaseUrl ?? `http://127.0.0.1:${config.previewPort}`;

let server = null;

async function waitForServer(url, timeoutMs = 45000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
      });
      if (response.status < 500) return;
    } catch {
      // Retry until timeout.
    }

    await new Promise((resolve) => setTimeout(resolve, 750));
  }

  throw new Error(`Preview server did not become ready: ${url}`);
}


if (useLocalPreview) {
  server = await startStaticPreviewServer({ port: config.previewPort });
  try {
    await waitForServer(`${baseUrl}/`);
  } catch (error) {
    await stopStaticPreviewServer(server);
    throw error;
  }
}

const launchOptions =
  process.platform === "win32"
    ? {
        headless: true,
        channel: "msedge",
      }
    : {
        headless: true,
        args: ["--no-sandbox", "--disable-dev-shm-usage"],
      };

const browser = await chromium.launch(launchOptions);
const results = [];
let fatalCount = 0;

try {
  for (const route of config.routes) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      locale: "fa-IR",
    });

    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];
    const badResponses = [];

    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    page.on("pageerror", (error) => pageErrors.push(error.message));

    page.on("requestfailed", (request) => {
      failedRequests.push({
        url: request.url(),
        failure: request.failure()?.errorText ?? "unknown",
      });
    });

    page.on("response", (response) => {
      if (response.status() >= 400) {
        badResponses.push({
          url: response.url(),
          status: response.status(),
        });
      }
    });

    const url = `${baseUrl}${route.path}`;
    let navigationError = null;

    await page.route("**/*", (route) => {
      const hostname = new URL(route.request().url()).hostname;
      if (
        hostname === "www.googletagmanager.com" ||
        hostname.endsWith(".clarity.ms") ||
        hostname === "fonts.googleapis.com" ||
        hostname === "fonts.gstatic.com"
      ) return route.abort();
      return route.continue();
    });

    try {
      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: config.runtime.navigationTimeoutMs,
      });
      await page.waitForFunction(
        () => [...document.querySelectorAll("h1")].some((item) => item.getClientRects().length > 0),
        null,
        { timeout: 15000 },
      ).catch(() => {});
      await page.evaluate(async () => {
        const images = [...document.images];
        images.forEach((image) => { image.loading = "eager"; });
        await Promise.race([
          Promise.all(images.map((image) => image.decode().catch(() => undefined))),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      });
      await page.waitForTimeout(150);
    } catch (error) {
      navigationError =
        error instanceof Error ? error.message : String(error);
    }

    const snapshot = await page.evaluate(() => {
      const root = document.querySelector("#root");
      const images = [...document.images];
      const canonical = document.querySelector('link[rel="canonical"]');
      const description = document.querySelector('meta[name="description"]');
      const robots = document.querySelector('meta[name="robots"]');
      const h1s = [...document.querySelectorAll("h1")].filter((item) => {
        const style = getComputedStyle(item);
        return item.getClientRects().length > 0 && style.display !== "none" && style.visibility !== "hidden";
      });

      return {
        title: document.title.trim(),
        description: description?.getAttribute("content")?.trim() ?? "",
        canonical: canonical?.getAttribute("href")?.trim() ?? "",
        robots: robots?.getAttribute("content")?.trim() ?? "",
        htmlLang: document.documentElement.lang,
        htmlDir: document.documentElement.dir,
        rootTextLength: document.body.innerText?.trim().length ?? 0,
        bodyTextLength: document.body.innerText?.trim().length ?? 0,
        h1Count: h1s.length,
        h1Texts: h1s
          .map((item) => item.textContent?.trim() ?? "")
          .filter(Boolean),
        imageCount: images.length,
        brokenImages: images
          .filter((image) => image.complete && image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src),
        imagesMissingAlt: images
          .filter((image) => !image.hasAttribute("alt"))
          .map((image) => image.currentSrc || image.src),
        imagesMissingDimensions: images
          .filter(
            (image) =>
              !image.getAttribute("width") ||
              !image.getAttribute("height"),
          )
          .map((image) => image.currentSrc || image.src),
        internalLinkCount: [...document.querySelectorAll("a[href]")].filter(
          (anchor) => {
            try {
              return new URL(anchor.href).origin === window.location.origin;
            } catch {
              return false;
            }
          },
        ).length,
      };
    });

    const isCriticalRequest = (url) => {
      try {
        const parsed = new URL(url);
        return parsed.origin === new URL(baseUrl).origin || parsed.hostname.endsWith(".supabase.co");
      } catch {
        return false;
      }
    };
    const criticalFailedRequests = failedRequests.filter(
      (request) => isCriticalRequest(request.url) && !/ERR_ABORTED/u.test(request.failure || ""),
    );
    const criticalBadResponses = badResponses.filter((response) => isCriticalRequest(response.url));
    const seoProblems = [];
    if (route.indexable !== false) {
      if (!snapshot.title) seoProblems.push("Missing document title");
      if (!snapshot.description) seoProblems.push("Missing meta description");
      if (!snapshot.canonical) seoProblems.push("Missing canonical URL");
      if (snapshot.h1Count !== 1) seoProblems.push(`Expected one H1, found ${snapshot.h1Count}`);
      if (!snapshot.htmlLang) seoProblems.push("Missing html lang attribute");
    }
    if (snapshot.imagesMissingAlt.length > 0) seoProblems.push(`${snapshot.imagesMissingAlt.length} image(s) missing alt text`);
    const fatal =
      Boolean(navigationError) ||
      snapshot.rootTextLength < config.runtime.minimumRootTextLength ||
      pageErrors.length > 0 ||
      snapshot.brokenImages.length > 0 ||
      criticalFailedRequests.length > 0 ||
      criticalBadResponses.length > 0 ||
      seoProblems.length > 0;

    if (fatal) fatalCount += 1;

    results.push({
      route,
      url,
      fatal,
      navigationError,
      consoleErrors,
      pageErrors,
      failedRequests,
      badResponses,
      criticalFailedRequests,
      criticalBadResponses,
      seoProblems,
      ...snapshot,
    });

    await page.close();
  }
} finally {
  await browser.close();
  await stopStaticPreviewServer(server);
}

await writeJson("runtime-audit.json", {
  generatedAt: new Date().toISOString(),
  baseUrl,
  fatalCount,
  results,
});

console.log(
  `Runtime audit: ${results.length} routes, ${fatalCount} fatal route(s).`,
);

if (fatalCount > 0) {
  process.exitCode = 1;
}
