// Runs after `next build` with STATIC_EXPORT=true (GitHub Pages).
// 1. Generated images (icon, opengraph-image, ...) are written without a file
//    extension, and static hosts then send the wrong content type. This copies
//    them to *.png.
// 2. Rewrites links to those images so they use the .png name and include the
//    base path (Next.js leaves the base path off icon links in static exports).
import { readdir, readFile, writeFile, copyFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const OUT = "out";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IMAGE_NAMES = ["icon", "apple-icon", "opengraph-image", "twitter-image"];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let images = 0;
let pages = 0;
for await (const file of walk(OUT)) {
  const name = file.split(sep).pop();
  if (IMAGE_NAMES.includes(name)) {
    await copyFile(file, `${file}.png`);
    images++;
  }
}

// Matches "/icon?abc123", "/blog/x/opengraph-image?abc", with or without the
// base path or a full origin in front.
const pattern = new RegExp(
  `((?:https?://[^"'\\s)]*?)?)(${base.replace(/\//g, "\\/")})?((?:/[\\w.-]+)*?/(?:${IMAGE_NAMES.join("|")}))(?:\\?[\\w-]+)?(?=["'\\s),\\\\])`,
  "g",
);

for await (const file of walk(OUT)) {
  if (!/\.(html|txt|webmanifest|json)$/.test(file)) continue;
  const before = await readFile(file, "utf8");
  const after = before.replace(pattern, (_m, origin, _base, path) => `${origin}${base}${path}.png`);
  if (after !== before) {
    await writeFile(file, after);
    pages++;
  }
}

const size = (await stat(join(OUT, "index.html"))).size;
console.log(`fix-static-export: ${images} images copied to .png, ${pages} files updated (index.html ${size} bytes, base "${base}")`);
void relative;
