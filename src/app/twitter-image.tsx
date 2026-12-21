import { fillName, portfolio } from "@/lib/config";
import { loadImage, OgCard, ogOptions } from "@/lib/og";
import { ImageResponse } from "next/og";

// Built once at build time (also lets the site export as static files).
export const dynamic = "force-static";

// Social preview image, generated at build time from portfolio.config.ts.
export const alt = `${portfolio.profile.name} · ${portfolio.profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const p = portfolio;
  const intro = fillName(p.hero.intro, p.profile.name);
  return new ImageResponse(
    <OgCard
      p={p}
      avatar={await loadImage(p.profile.avatar)}
      heading={fillName(p.hero.greeting, p.profile.name)}
      sub={intro.length > 140 ? `${intro.slice(0, 137)}…` : intro}
    />,
    await ogOptions(),
  );
}
