import type { PortfolioContent, PresetName } from "@/lib/config/types";
import { designer } from "./designer";
import { developer } from "./developer";
import { videoCreator } from "./video-creator";

/** The three starter presets. Pick one with `preset:` in portfolio.config.ts. */
export const PRESETS: Record<PresetName, PortfolioContent> = {
  developer,
  designer,
  videoCreator,
};

/** Labels and URL slugs used by the demo preset switcher. */
export const PRESET_META: Record<PresetName, { label: string; slug: string }> = {
  developer: { label: "Developer", slug: "developer" },
  designer: { label: "Designer", slug: "designer" },
  videoCreator: { label: "Video Creator", slug: "video-creator" },
};
