import type { PortfolioContent, PresetName, ThemeName } from "@/lib/config/types";
import { designer } from "./designer";
import { developer } from "./developer";
import { kinetic } from "./kinetic";
import { studio } from "./studio";
import { videoCreator } from "./video-creator";

/** The five starter presets. Pick one with `preset:` in portfolio.config.ts. */
export const PRESETS: Record<PresetName, PortfolioContent> = {
  developer,
  designer,
  videoCreator,
  studio,
  kinetic,
};

/** Label, address and color theme of each preset on the demo site. */
export const PRESET_META: Record<PresetName, { label: string; slug: string; theme: ThemeName; about: string; animated?: boolean }> = {
  developer: { label: "Developer", slug: "developer", theme: "ocean", about: "Projects in a list, with room to explain each one." },
  designer: { label: "Designer", slug: "designer", theme: "orchid", about: "Big pictures first. Good for design, art and photos." },
  videoCreator: { label: "Video Creator", slug: "video-creator", theme: "sunset", about: "A showreel at the top and videos that play on the page." },
  studio: { label: "Studio", slug: "studio", theme: "mono", about: "Full-screen pictures that melt into each other. Needs good photos.", animated: true },
  kinetic: { label: "Kinetic", slug: "kinetic", theme: "forest", about: "Your name in giant letters that stretch, and work that slides sideways.", animated: true },
};
