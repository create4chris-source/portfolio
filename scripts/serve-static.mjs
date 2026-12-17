// Serves the static export in /out under a sub-folder, the way GitHub Pages
// does, so the browser tests can check base-path links before deploying.
// Usage: node scripts/serve-static.mjs [port] [basePath]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const port = Number(process.argv[2] ?? 3200);
const base = process.argv[3] ?? process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const root = resolve("out");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf",
};

async function send(res, file, status = 200) {
  const body = await readFile(file);
  res.writeHead(status, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(body);
}

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  if (base && path === base) {
    res.writeHead(301, { location: `${base}/` });
    return res.end();
  }
  if (!path.startsWith(`${base}/`)) return send(res, join(root, "404.html"), 404);
  const file = normalize(join(root, path.slice(base.length)));
  if (!file.startsWith(root)) return send(res, join(root, "404.html"), 404);
  try {
    const info = await stat(file);
    if (info.isDirectory()) {
      // Like GitHub Pages: /blog -> /blog/ -> blog/index.html
      if (!path.endsWith("/")) {
        res.writeHead(301, { location: `${path}/` });
        return res.end();
      }
      return await send(res, join(file, "index.html"));
    }
    return await send(res, file);
  } catch {
    return send(res, join(root, "404.html"), 404).catch(() => res.end());
  }
}).listen(port, () => console.log(`Serving out/ at http://localhost:${port}${base}/`));
