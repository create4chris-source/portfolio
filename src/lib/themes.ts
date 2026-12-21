import type { ThemeName } from "@/lib/config/types";

/** Names and swatches for the theme picker. The swatch is the theme's --field color. */
export const THEMES: { name: ThemeName; label: string; swatch: string; onSwatch: string }[] = [
  { name: "mono", label: "Mono", swatch: "#dedede", onSwatch: "#0f0f0f" },
  { name: "ocean", label: "Ocean", swatch: "#0040bb", onSwatch: "#f6faff" },
  { name: "forest", label: "Forest", swatch: "#00472b", onSwatch: "#e7f5d1" },
  { name: "sunset", label: "Sunset", swatch: "#ffa323", onSwatch: "#361404" },
  { name: "orchid", label: "Orchid", swatch: "#edacde", onSwatch: "#380c36" },
];

/** The same colors by name, for generated images (favicon and link previews). */
export const THEME_HEX = Object.fromEntries(THEMES.map((t) => [t.name, { field: t.swatch, ink: t.onSwatch }])) as Record<
  ThemeName,
  { field: string; ink: string }
>;

export const THEME_STORAGE_KEY = "portfolio-color-theme";
