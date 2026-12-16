import type { ThemeName } from "@/lib/config/types";

/** Display names and swatch colors for the theme picker. */
export const THEMES: { name: ThemeName; label: string; swatch: string }[] = [
  { name: "mono", label: "Mono", swatch: "oklch(0.3 0 0)" },
  { name: "ocean", label: "Ocean", swatch: "oklch(0.55 0.17 255)" },
  { name: "forest", label: "Forest", swatch: "oklch(0.55 0.13 155)" },
  { name: "sunset", label: "Sunset", swatch: "oklch(0.65 0.17 45)" },
  { name: "orchid", label: "Orchid", swatch: "oklch(0.55 0.2 320)" },
];

/** Accent colors used by the generated social preview image (hex for next/og). */
export const THEME_HEX: Record<ThemeName, { accent: string; soft: string }> = {
  mono: { accent: "#262626", soft: "#f4f4f5" },
  ocean: { accent: "#2563eb", soft: "#eff6ff" },
  forest: { accent: "#15803d", soft: "#f0fdf4" },
  sunset: { accent: "#ea580c", soft: "#fff7ed" },
  orchid: { accent: "#c026d3", soft: "#fdf4ff" },
};

export const THEME_STORAGE_KEY = "portfolio-color-theme";
