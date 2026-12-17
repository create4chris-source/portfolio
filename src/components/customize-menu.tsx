"use client";

import type { PresetName, ThemeName } from "@/lib/config/types";
import { THEME_STORAGE_KEY, THEMES } from "@/lib/themes";
import { cn, withBase } from "@/lib/utils";
import { Check, Palette, SquarePen } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  className?: string;
  defaultTheme: ThemeName;
  showThemes: boolean;
  /** Preset links for the demo site. */
  presets?: { name: PresetName; label: string; href: string }[];
  currentPreset?: PresetName;
}

/** Apply a color theme to <html> and remember it for the next visit. */
function applyTheme(name: ThemeName) {
  document.documentElement.setAttribute("data-theme", name);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, name);
  } catch {
    /* private mode: ignore */
  }
}

/** Popover with theme swatches and (on the demo) preset links. */
export function CustomizeMenu({ className, defaultTheme, showThemes, presets, currentPreset }: Props) {
  const [open, setOpen] = useState(false);
  const [theme, setThemeState] = useState<ThemeName>(defaultTheme);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    const current = document.documentElement.dataset.theme as ThemeName | undefined;
    // Sync state with the theme the inline script applied before paint.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (current) setThemeState(current);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Move keyboard focus into the panel so it can be used without a mouse.
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (name: ThemeName) => {
    setThemeState(name);
    applyTheme(name);
  };

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={className}
        aria-label="Customize theme"
        title="Customize"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <Palette className="size-[18px]" aria-hidden="true" />
      </button>
      {open && createPortal(
        // Rendered into <body> so the scrollable dock cannot clip it.
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label="Customize"
          className="fixed bottom-24 left-1/2 z-50 w-[min(18rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl"
        >
          {presets && presets.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Preset</p>
              <ul className="grid gap-1">
                {presets.map((pr) => (
                  <li key={pr.name}>
                    <a
                      href={withBase(pr.href)}
                      aria-current={pr.name === currentPreset ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center justify-between rounded-lg px-3 text-sm hover:bg-accent",
                        pr.name === currentPreset && "bg-accent font-medium text-accent-foreground",
                      )}
                    >
                      {pr.label}
                      {pr.name === currentPreset && <Check className="size-4" aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={withBase("/builder")}
                className="mt-2 flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-primary hover:bg-accent"
              >
                <SquarePen className="size-4" aria-hidden="true" />
                Make your config file
              </a>
            </div>
          )}
          {showThemes && (
            <fieldset>
              <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Color theme</legend>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => choose(t.name)}
                    aria-pressed={theme === t.name}
                    aria-label={`${t.label} theme`}
                    title={t.label}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full ring-offset-2 ring-offset-popover transition-transform hover:scale-105",
                      theme === t.name && "ring-2 ring-foreground",
                    )}
                    style={{ backgroundColor: t.swatch }}
                  >
                    {theme === t.name && <Check className="size-4 text-white" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
