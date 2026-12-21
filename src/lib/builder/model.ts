/**
 * Data model for the config builder (/builder).
 *
 * The form edits a BuilderState. Optional text fields may hold "" while the
 * person is typing; toConfig() drops those and returns a clean PortfolioConfig
 * that matches the types in src/lib/config/types.ts.
 */
import {
  PRESET_NAMES,
  PROJECT_LAYOUTS,
  SECTION_IDS,
  SERVICE_ICONS,
  SOCIAL_ICONS,
  THEME_NAMES,
  type AboutContent,
  type CertificationItem,
  type ColorMode,
  type ContactContent,
  type EducationItem,
  type ExperienceItem,
  type HeroContent,
  type LinkItem,
  type ListSection,
  type PortfolioConfig,
  type PortfolioContent,
  type PresetName,
  type Profile,
  type ProjectItem,
  type SectionId,
  type SectionToggles,
  type ServiceItem,
  type SiteSettings,
  type SkillGroup,
  type SocialLink,
  type TestimonialItem,
  type VideoMedia,
} from "@/lib/config/types";
import { PRESETS } from "@/presets";

export interface BuilderState {
  preset: PresetName;
  site: SiteSettings;
  sections: SectionToggles;
  sectionOrder?: SectionId[];
  content: PortfolioContent;
}

export const COLOR_MODES: ColorMode[] = ["light", "dark", "system"];

export const DEFAULT_SITE: SiteSettings = {
  url: "",
  language: "en",
  theme: "ocean",
  colorMode: "system",
  showModeToggle: true,
  showThemePicker: false,
  showPresetSwitcher: false,
  blog: false, // the posts in /content are samples, so the blog starts switched off
  keywords: ["portfolio"],
};

const ALL_ON = Object.fromEntries(SECTION_IDS.map((id) => [id, true])) as SectionToggles;

/** A fresh form filled with a preset's sample content. */
export function stateFromPreset(preset: PresetName, site: SiteSettings = DEFAULT_SITE): BuilderState {
  return {
    preset,
    site: structuredClone(site),
    sections: { ...ALL_ON },
    content: coerceContent({}, preset),
  };
}

/* ------------------------------------------------------------------------ */
/* Coercion: turn anything (localStorage, an imported file) into safe state  */
/* ------------------------------------------------------------------------ */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown): Obj => (isObj(v) ? v : {});
const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const optStr = (v: unknown): string | undefined => (v === undefined || v === null ? undefined : str(v));
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === "boolean" ? v : fallback);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const strList = (v: unknown): string[] => list(v).map(str).filter(Boolean);
const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback;

const coerceLink = (v: unknown): LinkItem => ({ label: str(obj(v).label), href: str(obj(v).href) });
const coerceVideo = (v: unknown): VideoMedia | undefined => {
  if (!isObj(v)) return undefined;
  return { url: str(v.url), title: str(v.title), poster: optStr(v.poster) };
};
function coerceList<T>(v: unknown, item: (x: unknown) => T, fallback?: ListSection<T>): ListSection<T> {
  const o = isObj(v) ? v : fallback ?? { items: [] };
  return {
    title: optStr((o as Obj).title),
    subtitle: optStr((o as Obj).subtitle),
    items: list((o as Obj).items).map(item),
  };
}

export function coerceContent(raw: unknown, preset: PresetName): PortfolioContent {
  const r = obj(raw);
  const fb = PRESETS[preset];
  const pick = (key: keyof PortfolioContent) => (key in r && r[key] !== undefined ? r[key] : structuredClone(fb[key]));

  const p = obj(pick("profile"));
  const cv = isObj(p.cv) ? { url: str(p.cv.url), label: optStr(p.cv.label) } : undefined;
  const profile: Profile = {
    name: str(p.name),
    role: str(p.role),
    initials: optStr(p.initials),
    location: optStr(p.location),
    avatar: optStr(p.avatar),
    availability: optStr(p.availability),
    cv,
  };

  const h = obj(pick("hero"));
  const hero: HeroContent = {
    greeting: str(h.greeting),
    intro: str(h.intro),
    buttons: list(h.buttons).map(coerceLink),
    video: coerceVideo(h.video),
  };

  const a = obj(pick("about"));
  const about: AboutContent = {
    title: optStr(a.title),
    body: str(a.body),
    photo: isObj(a.photo) ? { src: str(a.photo.src), alt: str(a.photo.alt) } : undefined,
    highlights: list(a.highlights).map((x) => ({ value: str(obj(x).value), label: str(obj(x).label) })),
  };

  const services = coerceList<ServiceItem>(pick("services"), (x) => {
    const o = obj(x);
    return {
      title: str(o.title),
      description: str(o.description),
      icon: o.icon === undefined ? undefined : oneOf(o.icon, SERVICE_ICONS, "sparkles"),
      price: optStr(o.price),
    };
  });

  const experience = coerceList<ExperienceItem>(pick("experience"), (x) => {
    const o = obj(x);
    return {
      company: str(o.company),
      role: str(o.role),
      start: str(o.start),
      end: optStr(o.end),
      href: optStr(o.href),
      logo: optStr(o.logo),
      location: optStr(o.location),
      description: optStr(o.description),
      highlights: strList(o.highlights),
    };
  });

  const education = coerceList<EducationItem>(pick("education"), (x) => {
    const o = obj(x);
    return {
      school: str(o.school),
      degree: str(o.degree),
      start: optStr(o.start),
      end: optStr(o.end),
      href: optStr(o.href),
      logo: optStr(o.logo),
      description: optStr(o.description),
    };
  });

  const s = obj(pick("skills"));
  const skills = {
    title: optStr(s.title),
    groups: list(s.groups).map((g): SkillGroup => ({ name: optStr(obj(g).name), skills: strList(obj(g).skills) })),
  };

  const projects = coerceList<ProjectItem>(pick("projects"), (x) => {
    const o = obj(x);
    return {
      title: str(o.title),
      description: str(o.description),
      href: optStr(o.href),
      dates: optStr(o.dates),
      tags: strList(o.tags),
      image: optStr(o.image),
      video: coerceVideo(o.video),
      links: list(o.links).map(coerceLink),
    };
  });

  const layout = obj(pick("projects")).layout;
  const certifications = coerceList<CertificationItem>(pick("certifications"), (x) => {
    const o = obj(x);
    return {
      name: str(o.name),
      issuer: str(o.issuer),
      date: optStr(o.date),
      href: optStr(o.href),
      credentialId: optStr(o.credentialId),
    };
  });

  const testimonials = coerceList<TestimonialItem>(pick("testimonials"), (x) => {
    const o = obj(x);
    return { quote: str(o.quote), name: str(o.name), role: optStr(o.role), avatar: optStr(o.avatar) };
  });

  const c = obj(pick("contact"));
  const contact: ContactContent = {
    title: optStr(c.title),
    message: str(c.message),
    email: optStr(c.email),
    phone: optStr(c.phone),
    formEndpoint: optStr(c.formEndpoint),
  };

  const socials = list(pick("socials")).map((x): SocialLink => {
    const o = obj(x);
    return {
      icon: oneOf(o.icon, SOCIAL_ICONS, "website"),
      url: str(o.url),
      label: optStr(o.label),
      showInNav: o.showInNav === true ? true : undefined,
    };
  });

  return compact({
    profile, hero, about, services, experience, education, skills, certifications, testimonials, contact, socials,
    projects: { ...projects, layout: layout === undefined ? undefined : oneOf(layout, PROJECT_LAYOUTS, "showcase") },
  });
}

export function coerceSite(raw: unknown): SiteSettings {
  const s = obj(raw);
  return compact({
    url: str(s.url),
    language: str(s.language) || "en",
    theme: oneOf(s.theme, THEME_NAMES, DEFAULT_SITE.theme),
    colorMode: oneOf(s.colorMode, COLOR_MODES, DEFAULT_SITE.colorMode),
    showModeToggle: bool(s.showModeToggle, true),
    showThemePicker: bool(s.showThemePicker, false),
    showPresetSwitcher: bool(s.showPresetSwitcher, false),
    blog: bool(s.blog, true),
    keywords: s.keywords === undefined ? undefined : strList(s.keywords),
    twitterHandle: optStr(s.twitterHandle),
    googleSiteVerification: optStr(s.googleSiteVerification),
    googleAnalyticsId: optStr(s.googleAnalyticsId),
  });
}

/** Accepts a parsed config file, saved form data or anything else, and never throws. */
export function coerceState(raw: unknown): BuilderState {
  const r = obj(raw);
  const preset = oneOf(r.preset, PRESET_NAMES, "developer");
  const toggles = obj(r.sections);
  const sections = Object.fromEntries(SECTION_IDS.map((id) => [id, bool(toggles[id], true)])) as SectionToggles;
  const order = list(r.sectionOrder).filter((id): id is SectionId => SECTION_IDS.includes(id as SectionId));
  // Saved form data keeps content under "content"; a config file has it at the top level.
  const content = coerceContent(isObj(r.content) ? r.content : r, preset);
  return {
    preset,
    site: coerceSite(r.site),
    sections,
    ...(order.length ? { sectionOrder: [...new Set(order)] } : {}),
    content,
  };
}

/* ------------------------------------------------------------------------ */
/* Cleaning: BuilderState -> PortfolioConfig                                 */
/* ------------------------------------------------------------------------ */

/** Remove keys whose value is undefined (recursively). */
export function compact<T>(value: T): T {
  if (Array.isArray(value)) return value.map(compact) as T;
  if (isObj(value)) {
    const out: Obj = {};
    for (const [k, v] of Object.entries(value)) if (v !== undefined) out[k] = compact(v);
    return out as T;
  }
  return value;
}

/** Trimmed text, or undefined when empty. */
const t = (v: string | undefined) => {
  const x = v?.trim();
  return x ? x : undefined;
};
/** Required text: trimmed, kept even when empty. */
const req = (v: string | undefined) => v?.trim() ?? "";
const nonEmpty = <T>(arr: T[] | undefined) => (arr && arr.length ? arr : undefined);
const texts = (arr: string[] | undefined) => nonEmpty((arr ?? []).map((x) => x.trim()).filter(Boolean));
const links = (arr: LinkItem[] | undefined) =>
  nonEmpty((arr ?? []).filter((l) => t(l.label) && t(l.href)).map((l) => ({ label: req(l.label), href: req(l.href) })));
const video = (v: VideoMedia | undefined): VideoMedia | undefined =>
  t(v?.url) ? { url: req(v!.url), title: t(v!.title) ?? "Video", poster: t(v!.poster) } : undefined;
const section = <T, U>(s: ListSection<T>, map: (x: T) => U | undefined): ListSection<U> => ({
  title: t(s.title),
  subtitle: t(s.subtitle),
  items: s.items.map(map).filter((x): x is U => x !== undefined),
});

export function cleanContent(c: PortfolioContent): PortfolioContent {
  const cvUrl = t(c.profile.cv?.url);
  return compact<PortfolioContent>({
    profile: {
      name: req(c.profile.name),
      role: req(c.profile.role),
      initials: t(c.profile.initials),
      location: t(c.profile.location),
      avatar: t(c.profile.avatar),
      availability: t(c.profile.availability),
      cv: cvUrl ? { url: cvUrl, label: t(c.profile.cv?.label) } : undefined,
    },
    hero: {
      greeting: req(c.hero.greeting),
      intro: req(c.hero.intro),
      buttons: links(c.hero.buttons),
      video: video(c.hero.video),
    },
    about: {
      title: t(c.about.title),
      body: req(c.about.body),
      photo: t(c.about.photo?.src) ? { src: req(c.about.photo!.src), alt: req(c.about.photo!.alt) } : undefined,
      highlights: nonEmpty(
        (c.about.highlights ?? [])
          .filter((x) => t(x.value) || t(x.label))
          .map((x) => ({ value: req(x.value), label: req(x.label) })),
      ),
    },
    services: section(c.services, (x) =>
      t(x.title) || t(x.description)
        ? { title: req(x.title), description: req(x.description), icon: x.icon, price: t(x.price) }
        : undefined,
    ),
    experience: section(c.experience, (x) =>
      t(x.company) || t(x.role)
        ? {
            company: req(x.company),
            role: req(x.role),
            start: req(x.start),
            end: t(x.end),
            href: t(x.href),
            logo: t(x.logo),
            location: t(x.location),
            description: t(x.description),
            highlights: texts(x.highlights),
          }
        : undefined,
    ),
    education: section(c.education, (x) =>
      t(x.school) || t(x.degree)
        ? {
            school: req(x.school),
            degree: req(x.degree),
            start: t(x.start),
            end: t(x.end),
            href: t(x.href),
            logo: t(x.logo),
            description: t(x.description),
          }
        : undefined,
    ),
    skills: {
      title: t(c.skills.title),
      groups: c.skills.groups
        .map((g) => ({ name: t(g.name), skills: texts(g.skills) ?? [] }))
        .filter((g) => g.skills.length > 0),
    },
    projects: { layout: c.projects.layout, ...section(c.projects, (x) =>
      t(x.title)
        ? {
            title: req(x.title),
            description: req(x.description),
            href: t(x.href),
            dates: t(x.dates),
            tags: texts(x.tags),
            image: t(x.image),
            video: video(x.video),
            links: links(x.links),
          }
        : undefined,
    ) },
    certifications: section(c.certifications, (x) =>
      t(x.name)
        ? { name: req(x.name), issuer: req(x.issuer), date: t(x.date), href: t(x.href), credentialId: t(x.credentialId) }
        : undefined,
    ),
    testimonials: section(c.testimonials, (x) =>
      t(x.quote) ? { quote: req(x.quote), name: req(x.name), role: t(x.role), avatar: t(x.avatar) } : undefined,
    ),
    contact: {
      title: t(c.contact.title),
      message: req(c.contact.message),
      email: t(c.contact.email),
      phone: t(c.contact.phone),
      formEndpoint: t(c.contact.formEndpoint),
    },
    socials: c.socials
      .filter((s) => t(s.url))
      .map((s) => ({ icon: s.icon, url: req(s.url), label: t(s.label), showInNav: s.showInNav ? true : undefined })),
  });
}

export function cleanSite(s: SiteSettings): SiteSettings {
  return compact<SiteSettings>({
    url: req(s.url),
    language: t(s.language) ?? "en",
    theme: s.theme,
    colorMode: s.colorMode,
    showModeToggle: s.showModeToggle,
    showThemePicker: s.showThemePicker,
    showPresetSwitcher: s.showPresetSwitcher,
    blog: s.blog,
    keywords: s.keywords === undefined ? undefined : texts(s.keywords) ?? [],
    twitterHandle: t(s.twitterHandle),
    googleSiteVerification: t(s.googleSiteVerification),
    googleAnalyticsId: t(s.googleAnalyticsId),
  });
}

/** The final config object, in the same key order as the template's own file. */
export function toConfig(state: BuilderState): PortfolioConfig {
  const content = cleanContent(state.content);
  return {
    preset: state.preset,
    site: cleanSite(state.site),
    sections: Object.fromEntries(SECTION_IDS.map((id) => [id, state.sections[id] !== false])) as SectionToggles,
    ...(state.sectionOrder?.length ? { sectionOrder: [...state.sectionOrder] } : {}),
    ...content,
  };
}
