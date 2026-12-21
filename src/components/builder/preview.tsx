"use client";

import { Navbar } from "@/components/navbar";
import { Portfolio } from "@/components/portfolio";
import { cleanContent, stateFromPreset, toConfig, type BuilderState } from "@/lib/builder/model";
import { loadPhotos, loadState, withPhotos } from "@/lib/builder/storage";
import { resolvePortfolio } from "@/lib/config";
import { useEffect, useState } from "react";

const load = (): BuilderState => {
  const state = loadState() ?? stateFromPreset("developer");
  return { ...state, content: withPhotos(cleanContent(state.content), loadPhotos()) };
};

export function Preview() {
  const [state, setState] = useState<BuilderState | null>(null);

  useEffect(() => {
    const update = () => setState(load());
    update();
    // Fires when the form (another document on this site) saves.
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  const theme = state?.site.theme;
  const mode = state?.site.colorMode;
  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      root.dataset.theme = theme;
      root.classList.toggle("dark", mode === "dark" || (mode === "system" && dark.matches));
      root.style.colorScheme = root.classList.contains("dark") ? "dark" : "light";
    };
    // After the site's own light/dark script has run.
    const id = setTimeout(apply);
    dark.addEventListener("change", apply);
    return () => {
      clearTimeout(id);
      dark.removeEventListener("change", apply);
    };
  }, [theme, mode]);

  if (!state) return null;
  const p = resolvePortfolio(toConfig(state));
  p.site = { ...p.site, blog: false, showThemePicker: false, showPresetSwitcher: false, showModeToggle: false };
  return (
    <>
      <Navbar p={p} homeHref="" />
      <main>
        <Portfolio p={p} />
      </main>
      <div className="field h-16" />
    </>
  );
}
