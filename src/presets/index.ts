import type { PortfolioContent, PresetName, ThemeName } from "@/lib/config/types";
import { designer } from "./designer";
import { developer } from "./developer";
import { videoCreator } from "./video-creator";

/** The three starter presets. Pick one with `preset:` in portfolio.config.ts. */
export const PRESETS: Record<PresetName, PortfolioContent> = {
  developer,
  designer,
  videoCreator,
};

/** Label, address and color theme of each preset on the demo site. */
export const PRESET_META: Record<PresetName, { label: string; slug: string; theme: ThemeName }> = {
  developer: { label: "Developer", slug: "developer", theme: "ocean" },
  designer: { label: "Designer", slug: "designer", theme: "orchid" },
  videoCreator: { label: "Video Creator", slug: "video-creator", theme: "sunset" },
};
