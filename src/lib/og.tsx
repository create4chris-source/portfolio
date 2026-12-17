import { readFile } from "node:fs/promises";
import path from "node:path";
import { getInitials, type ResolvedPortfolio } from "@/lib/config";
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

/** The 1200x630 social preview card. */
export function OgCard({ p, avatar, heading, sub }: { p: ResolvedPortfolio; avatar?: string; heading: string; sub: string }) {
  const c = THEME_HEX[p.site.theme];
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: c.soft, padding: 48 }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          borderRadius: 32,
          border: `2px solid ${c.accent}22`,
          padding: 56,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} width={120} height={120} alt="" style={{ borderRadius: 999, objectFit: "cover", border: `6px solid ${c.accent}33` }} />
          ) : (
            <div style={{ width: 120, height: 120, borderRadius: 999, background: c.accent, color: "#fff", fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {getInitials(p.profile)}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: "#111" }}>{p.profile.name}</div>
            <div style={{ fontSize: 26, color: c.accent }}>{p.profile.role}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 56, fontWeight: 700, color: "#111", lineHeight: 1.1, letterSpacing: -1 }}>{heading}</div>
          <div style={{ fontSize: 26, color: "#555", lineHeight: 1.4 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", height: 10, width: 160, borderRadius: 999, background: c.accent }} />
      </div>
    </div>
  );
}
