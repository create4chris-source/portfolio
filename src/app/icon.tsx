import { getInitials, portfolio } from "@/lib/config";
import { THEME_HEX } from "@/lib/themes";
import { ImageResponse } from "next/og";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

// Favicon made from your initials and theme color. Replace with src/app/icon.png if you prefer.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: THEME_HEX[portfolio.site.theme].field, color: THEME_HEX[portfolio.site.theme].ink, fontSize: 30, fontWeight: 700, borderRadius: 16 }}>
        {getInitials(portfolio.profile)}
      </div>
    ),
    size,
  );
}
