import userConfig from "@config";
import { PRESETS } from "@/presets";
import { findSampleSections } from "./samples";
import {
  SECTION_IDS,
  type ContentKey,
  type PortfolioConfig,
  type PortfolioContent,
  type PresetName,
  type ResolvedPortfolio,
  type SectionId,
} from "./types";

export * from "./types";

const CONTENT_KEYS: ContentKey[] = [
  "profile",
  "hero",
  "about",
  "services",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "testimonials",
  "contact",
  "socials",
];

/**
 * Work out the public URL: env var, then config, then Vercel, then localhost.
 * Forgiving about how it was typed: "yourname.com" becomes "https://yourname.com".
 */
export function resolveSiteUrl(configured: string): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  let url = fromEnv || configured?.trim() || (vercel ? `https://${vercel}` : "http://localhost:3000");
  if (!/^https?:\/\//i.test(url)) url = `https://${url.replace(/^\/+/, "")}`;
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "");
  } catch {
    // An address the browser can't understand would crash the build. Fall back and say why.
    console.warn(`portfolio.config.ts: site.url "${configured}" is not a valid web address. Using the default instead.`);
    return vercel ? `https://${vercel}` : "http://localhost:3000";
  }
}

function isDemoMode(config: PortfolioConfig) {
  return config.site.showPresetSwitcher || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

/**
 * Merge the chosen preset with your config. Each top-level content key you
 * set (profile, projects, ...) replaces the preset's version completely.
 */
export function resolvePortfolio(
  config: PortfolioConfig,
  options: { preset?: PresetName; presetOnly?: boolean } = {},
): ResolvedPortfolio {
  const presetName = options.preset ?? config.preset;
  const preset = PRESETS[presetName] ?? PRESETS.developer;
  const demoMode = isDemoMode(config);

  const content = {} as PortfolioContent;
  for (const key of CONTENT_KEYS) {
    const own = options.presetOnly ? undefined : config[key];
    if (own !== undefined) {
      (content as unknown as Record<string, unknown>)[key] = own;
    } else {
      (content as unknown as Record<string, unknown>)[key] = preset[key];
    }
  }

  const order = config.sectionOrder?.length
    ? [
        ...config.sectionOrder.filter((id) => SECTION_IDS.includes(id)),
        ...SECTION_IDS.filter((id) => !config.sectionOrder!.includes(id)),
      ]
    : [...SECTION_IDS];

  return {
    ...content,
    preset: presetName,
    site: {
      ...config.site,
      url: resolveSiteUrl(config.site.url),
      showThemePicker: config.site.showThemePicker || demoMode,
      showPresetSwitcher: demoMode,
      demoMode,
    },
    sections: { ...config.sections },
    sectionOrder: order,
    sampleSections: demoMode ? [] : findSampleSections(content, config.sections),
  };
}

/** True when a section is switched on AND has something to show. */
export function isSectionVisible(p: ResolvedPortfolio, id: SectionId): boolean {
  if (!p.sections[id]) return false;
  switch (id) {
    case "hero":
      return Boolean(p.profile.name);
    case "about":
      return Boolean(p.about?.body?.trim());
    case "skills":
      return Boolean(p.skills?.groups?.some((g) => g.skills.length > 0));
    case "contact":
      return Boolean(
        p.contact?.email || p.contact?.phone || p.contact?.formEndpoint || p.socials?.length,
      );
    default:
      return Boolean(p[id]?.items?.length);
  }
}

export function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function getInitials(p: { name: string; initials?: string }) {
  if (p.initials) return p.initials;
  return p.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Replace {name} and {firstName} placeholders. */
export function fillName(text: string, name: string) {
  return text.replaceAll("{firstName}", getFirstName(name)).replaceAll("{name}", name);
}

/** The site built from portfolio.config.ts. */
export const portfolio: ResolvedPortfolio = resolvePortfolio(userConfig);
export const rawConfig = userConfig;
