import { PageShell } from "@/components/page-shell";
import { Portfolio } from "@/components/portfolio";
import { portfolio, rawConfig, resolvePortfolio } from "@/lib/config";
import type { PresetName } from "@/lib/config/types";
import { THEME_STORAGE_KEY } from "@/lib/themes";
import { PRESET_META } from "@/presets";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/*
 * Demo pages for the three presets: /presets/developer, /presets/designer,
 * /presets/video-creator. They only exist when the preset switcher is on
 * (site.showPresetSwitcher or NEXT_PUBLIC_DEMO_MODE=true).
 */

export const dynamicParams = false;

function findPreset(slug: string): PresetName | undefined {
  return (Object.keys(PRESET_META) as PresetName[]).find((k) => PRESET_META[k].slug === slug);
}

export function generateStaticParams() {
  if (!portfolio.site.showPresetSwitcher) return [{ preset: "_" }];
  return Object.values(PRESET_META).map((m) => ({ preset: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ preset: string }> }): Promise<Metadata> {
  const name = findPreset((await params).preset);
  if (!name) return {};
  const p = resolvePortfolio(rawConfig, { preset: name, presetOnly: true });
  return pageMetadata({
    path: `/presets/${PRESET_META[name].slug}`,
    title: `${PRESET_META[name].label} preset`,
    description: `Demo of the ${PRESET_META[name].label} preset: ${p.profile.name}, ${p.profile.role}.`,
  });
}

export default async function PresetPage({ params }: { params: Promise<{ preset: string }> }) {
  const name = findPreset((await params).preset);
  if (!name || !portfolio.site.showPresetSwitcher) notFound();
  const p = resolvePortfolio(rawConfig, { preset: name, presetOnly: true });
  // Each demo opens in its own color, unless the visitor already picked one.
  const themeScript = `try{if(!localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}))document.documentElement.dataset.theme=${JSON.stringify(PRESET_META[name].theme)}}catch(e){}`;
  return (
    <PageShell p={p} homeHref={`/presets/${PRESET_META[name].slug}`}>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <Portfolio p={p} />
    </PageShell>
  );
}
