import { portfolio } from "@/lib/config";
import { THEME_HEX } from "@/lib/themes";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const { profile, site } = portfolio;
  return {
    name: `${profile.name} · ${profile.role}`,
    short_name: profile.name,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: THEME_HEX[site.theme].accent,
    icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
