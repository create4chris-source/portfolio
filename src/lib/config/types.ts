/**
 * Types for portfolio.config.ts.
 *
 * You normally never need to edit this file. It exists so your editor can
 * autocomplete fields and warn you about typos while you edit the config.
 */

/** The ten homepage sections, in their default order. */
export const SECTION_IDS = [
  "hero",
  "projects",
  "about",
  "services",
  "experience",
  "education",
  "skills",
  "certifications",
  "testimonials",
  "contact",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const THEME_NAMES = ["mono", "ocean", "forest", "sunset", "orchid"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const PRESET_NAMES = ["developer", "designer", "videoCreator", "studio", "kinetic"] as const;
export type PresetName = (typeof PRESET_NAMES)[number];

export type ColorMode = "light" | "dark" | "system";

/** Brand and contact icons you can use for social links. */
export const SOCIAL_ICONS = [
  "github", "linkedin", "x", "bluesky", "threads", "instagram", "facebook", "youtube", "vimeo", "tiktok",
  "twitch", "dribbble", "behance", "figma", "medium", "discord", "whatsapp", "email", "phone", "website",
] as const;
export type SocialIcon = (typeof SOCIAL_ICONS)[number];

/** Generic icons for services. */
export const SERVICE_ICONS = [
  "code", "server", "smartphone", "layers", "rocket", "search", "pen", "palette",
  "layout", "monitor", "camera", "video", "film", "clapperboard", "megaphone", "sparkles",
] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];

/** A link shown as a button or a small badge. */
export interface LinkItem {
  label: string;
  href: string;
}

/**
 * A video. `url` can be:
 *  - a YouTube link (https://www.youtube.com/watch?v=..., https://youtu.be/...)
 *  - a Vimeo link   (https://vimeo.com/123456)
 *  - a video file   (/videos/reel.mp4 placed in /public, or any .mp4/.webm URL)
 * YouTube and Vimeo only load after the visitor taps play (faster pages, more privacy).
 */
export interface VideoMedia {
  url: string;
  title: string;
  /** Cover image shown before play. Optional. */
  poster?: string;
}

export interface SiteSettings {
  /**
   * Your live address, e.g. "https://janedoe.com". Used for SEO, the sitemap
   * and social previews. Leave "" and the site uses the Vercel URL automatically,
   * or the NEXT_PUBLIC_SITE_URL environment variable if you set one.
   */
  url: string;
  /** Page language code, e.g. "en", "fr", "pt-BR". */
  language: string;
  /** Color theme: "mono" | "ocean" | "forest" | "sunset" | "orchid". */
  theme: ThemeName;
  /** Starting light/dark mode. "system" follows the visitor's device. */
  colorMode: ColorMode;
  /** Show the sun/moon button so visitors can switch light/dark mode. */
  showModeToggle: boolean;
  /** Let visitors try the 5 color themes (handy for demos, usually off). */
  showThemePicker: boolean;
  /** Show links to the 3 preset demos (for the template demo site only). */
  showPresetSwitcher: boolean;
  /** Turn the /blog pages on or off. Posts live in the /content folder. */
  blog: boolean;
  /** Extra words for search engines. Optional. */
  keywords?: string[];
  /** Your X/Twitter handle for link previews, e.g. "@janedoe". Optional. */
  twitterHandle?: string;
  /** Google Search Console verification code. Optional. */
  googleSiteVerification?: string;
  /** Google Analytics 4 ID, e.g. "G-XXXXXXX". Leave "" for no analytics. */
  googleAnalyticsId?: string;
}

/** Toggle any section on (true) or off (false). Empty sections hide on their own. */
export type SectionToggles = Record<SectionId, boolean>;

export interface Profile {
  /** Full name, shown in the hero, page title and link previews. */
  name: string;
  /** Your job title, e.g. "Frontend Developer". */
  role: string;
  /** Shown in the browser tab icon. Defaults to the first letters of your name. */
  initials?: string;
  /** City or "Remote". Optional. */
  location?: string;
  /** Photo path in /public (e.g. "/me.jpg") or a full URL. Optional. */
  avatar?: string;
  /** A short status line, e.g. "Available for freelance work". Optional. */
  availability?: string;
  /** A downloadable CV/résumé. Put the PDF in /public and link it here. */
  cv?: { url: string; label?: string };
}

export interface HeroContent {
  /** Big headline. Use {name} or {firstName} to insert your name. */
  greeting: string;
  /** One or two sentences under the headline. */
  intro: string;
  /** Up to two buttons. The first is styled as the main action. */
  buttons?: LinkItem[];
  /** A showreel or intro video shown under the hero. Optional. */
  video?: VideoMedia;
}

export interface AboutContent {
  title?: string;
  /** Paragraphs in Markdown. Links like [this](https://example.com) work. */
  body: string;
  /** A second photo for the About section. Optional. */
  photo?: { src: string; alt: string };
  /** Small stats, e.g. { value: "8+", label: "Years experience" }. Optional. */
  highlights?: { value: string; label: string }[];
}

export interface ServiceItem {
  title: string;
  description: string;
  icon?: ServiceIcon;
  /** Optional price note, e.g. "From $500". */
  price?: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  start: string;
  /** Leave out for "Present". */
  end?: string;
  href?: string;
  /** Logo path in /public or URL. Optional. */
  logo?: string;
  location?: string;
  description?: string;
  /** Bullet points. Optional. */
  highlights?: string[];
}

export interface EducationItem {
  school: string;
  degree: string;
  start?: string;
  end?: string;
  href?: string;
  logo?: string;
  description?: string;
}

export interface SkillGroup {
  /** Group label, e.g. "Frontend". Leave out for a single unlabeled list. */
  name?: string;
  skills: string[];
}

export interface ProjectItem {
  title: string;
  /** Markdown allowed. */
  description: string;
  /** Main link (live site, case study, video page). */
  href?: string;
  dates?: string;
  tags?: string[];
  /** Cover image path in /public or URL. */
  image?: string;
  /** A video instead of an image. See VideoMedia. */
  video?: VideoMedia;
  /** Extra links shown as small buttons, e.g. Source, Case study. */
  links?: LinkItem[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date?: string;
  /** Link to verify the credential. */
  href?: string;
  credentialId?: string;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role?: string;
  avatar?: string;
}

export interface SocialLink {
  icon: SocialIcon;
  url: string;
  /** Text for screen readers and tooltips. Defaults to the icon name. */
  label?: string;
  /** Also show this link at the top of every page (inside the menu on phones). */
  showInNav?: boolean;
}

export interface ContactContent {
  title?: string;
  /** A short invitation. Markdown allowed. */
  message: string;
  email?: string;
  phone?: string;
  /**
   * Optional form service endpoint (for example from Formspree or Getform).
   * When set, a simple contact form appears. No secret keys are needed or stored.
   */
  formEndpoint?: string;
}

/** A list section with an optional custom title and subtitle. */
export interface ListSection<T> {
  title?: string;
  subtitle?: string;
  items: T[];
}

/** Projects can be big pictures ("showcase") or compact rows ("list"). */
export const PROJECT_LAYOUTS = ["showcase", "list"] as const;
export type ProjectLayout = (typeof PROJECT_LAYOUTS)[number];

export interface ProjectsSection extends ListSection<ProjectItem> {
  /** "showcase" (default) for visual work, "list" for work that is mostly text. */
  layout?: ProjectLayout;
}

/** Everything that appears on the page. Presets provide a full set. */
export interface PortfolioContent {
  profile: Profile;
  hero: HeroContent;
  about: AboutContent;
  services: ListSection<ServiceItem>;
  experience: ListSection<ExperienceItem>;
  education: ListSection<EducationItem>;
  skills: { title?: string; groups: SkillGroup[] };
  projects: ProjectsSection;
  certifications: ListSection<CertificationItem>;
  testimonials: ListSection<TestimonialItem>;
  contact: ContactContent;
  socials: SocialLink[];
}

export type ContentKey = keyof PortfolioContent;

/** What you write in portfolio.config.ts. */
export interface PortfolioConfig extends Partial<PortfolioContent> {
  /** Sample content used for any section you have not filled in yourself. */
  preset: PresetName;
  site: SiteSettings;
  sections: SectionToggles;
  /** Change the order of sections on the page. Optional. */
  sectionOrder?: SectionId[];
}

/** The final config the components read. */
export interface ResolvedPortfolio extends PortfolioContent {
  preset: PresetName;
  site: SiteSettings & { url: string; demoMode: boolean };
  sections: SectionToggles;
  sectionOrder: SectionId[];
  /** Sections that still contain sample content (your own copy of it counts too). */
  sampleSections: ContentKey[];
}
