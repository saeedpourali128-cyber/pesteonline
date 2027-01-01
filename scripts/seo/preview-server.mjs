import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export async function startStaticPreviewServer({ port, root = "out" }) {
  const outputRoot = path.resolve(root);
  const server = createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
    } catch {
      response.writeHead(400).end("Bad request");
      return;
    }

    const requestedPath = path.resolve(outputRoot, `.${pathname}`);
    if (requestedPath !== outputRoot && !requestedPath.startsWith(outputRoot + path.sep)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    const candidates = [requestedPath, path.join(requestedPath, "index.html"), `${requestedPath}.html`];
    let selectedPath = null;
    for (const candidate of candidates) {
      try {
        const info = await stat(candidate);
        if (info.isFile()) {
          selectedPath = candidate;
          break;
        }
        if (info.isDirectory()) {
          const indexPath = path.join(candidate, "index.html");
          const indexInfo = await stat(indexPath);
          if (indexInfo.isFile()) {
            selectedPath = indexPath;
            break;
          }
        }
      } catch {
        // Try the next static-file candidate.
      }
    }

    if (!selectedPath) {
      selectedPath = path.join(outputRoot, "index.html");
    }

    try {
      const body = await readFile(selectedPath);
      response.writeHead(200, {
        "Content-Type": MIME_TYPES[path.extname(selectedPath).toLowerCase()] || "application/octet-stream",
        "Content-Length": body.length,
        "Cache-Control": "no-store",
      });
      if (request.method === "HEAD") response.end();
      else response.end(body);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  return server;
}

export async function stopStaticPreviewServer(server) {
  if (!server?.listening) return;
  await new Promise((resolve) => server.close(resolve));
}
