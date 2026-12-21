import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ResolvedPortfolio } from "@/lib/config";
import { THEME_HEX } from "@/lib/themes";
import { isExternalUrl } from "@/lib/utils";

/** Load an image as a data URL for next/og (jpg, png or svg). */
export async function loadImage(src?: string): Promise<string | undefined> {
  if (!src) return undefined;
  try {
    if (isExternalUrl(src)) {
      // Never let a slow image server stall the build.
      const res = await fetch(src, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return undefined;
      const type = res.headers.get("content-type") ?? "image/png";
      if (!/png|jpe?g|svg/.test(type)) return undefined;
      return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
    }
    const ext = path.extname(src).toLowerCase();
    const mime: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
    if (!mime[ext]) return undefined;
    const file = await readFile(path.join(process.cwd(), "public", src));
    return `data:${mime[ext]};base64,${file.toString("base64")}`;
  } catch {
    return undefined;
  }
}

const font = (file: string) => readFile(path.join(process.cwd(), "src/assets", file));

/** Size and fonts for every preview image, so they match the site. */
export async function ogOptions() {
  return {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Mona Sans", weight: 400 as const, data: await font("mona-sans-400.ttf") },
      { name: "Mona Sans", weight: 700 as const, data: await font("mona-sans-700.ttf") },
    ],
  };
}

/** The 1200x630 social preview card. */
export function OgCard({ p, avatar, heading, sub }: { p: ResolvedPortfolio; avatar?: string; heading: string; sub: string }) {
  const { field, ink } = THEME_HEX[p.site.theme];
  const size = heading.length <= 28 ? 104 : heading.length <= 60 ? 80 : 60;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: field, color: ink, padding: "64px 72px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.02, letterSpacing: -3 }}>{heading}</div>
        <div style={{ fontSize: 30, lineHeight: 1.4, maxWidth: 900 }}>{sub}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} width={96} height={96} alt="" style={{ borderRadius: 8, objectFit: "cover" }} />
        )}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, fontWeight: 700 }}>{p.profile.name}</div>
          <div style={{ fontSize: 28 }}>{p.profile.role}</div>
        </div>
      </div>
    </div>
  );
}
