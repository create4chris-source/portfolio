import { PRESETS } from "@/presets";
import type { ContentKey, PortfolioContent, SectionToggles } from "./types";

/** JSON with sorted keys, so field order doesn't matter when comparing. */
function stable(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  );
}

const presets = Object.values(PRESETS);
const LISTS = ["services", "experience", "education", "projects", "certifications", "testimonials"] as const;

/** Every sample entry (job, project, quote, ...) from the three presets. */
const sampleItems = Object.fromEntries(
  LISTS.map((key) => [key, new Set(presets.flatMap((p) => (p[key].items as unknown[]).map(stable)))]),
) as Record<(typeof LISTS)[number], Set<string>>;

/**
 * Which sections still contain sample content? This looks at the content
 * itself, so one leftover fake quote is found even when it was copied into
 * portfolio.config.ts by hand or by the config builder. Sections that are
 * switched off are skipped.
 */
export function findSampleSections(content: PortfolioContent, sections?: Partial<SectionToggles>): ContentKey[] {
  const found = new Set<ContentKey>();
  for (const key of LISTS) {
    if ((content[key]?.items as unknown[] | undefined)?.some((item) => sampleItems[key].has(stable(item)))) found.add(key);
  }
  for (const key of ["about", "skills", "hero"] as const) {
    if (presets.some((p) => stable(p[key]) === stable(content[key]))) found.add(key);
  }
  if (presets.some((p) => p.profile.name === content.profile?.name)) found.add("profile");
  if (/@example\.(com|org|net)$/i.test(content.contact?.email ?? "")) found.add("contact");
  if (content.socials?.some((s) => /your-(username|channel)|@example\.com/i.test(s.url))) found.add("socials");
  return (Object.keys(content) as ContentKey[]).filter((key) => found.has(key) && (sections as Record<string, boolean> | undefined)?.[key] !== false);
}
