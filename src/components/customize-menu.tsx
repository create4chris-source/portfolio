"use client";

import type { ThemeName } from "@/lib/config/types";
import { THEME_STORAGE_KEY, THEMES } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { Check, Palette } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  className?: string;
  defaultTheme: ThemeName;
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

/** Popover with the color theme swatches. */
export function CustomizeMenu({ className, defaultTheme }: Props) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(72);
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
        onClick={(e) => {
          setTop(e.currentTarget.getBoundingClientRect().bottom + 16);
          setOpen((o) => !o);
        }}
      >
        <Palette className="size-[18px]" aria-hidden="true" />
      </button>
      {open && createPortal(
        // Rendered into <body> so it uses the plain page colors, not the header's.
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label="Customize"
          style={{ top }}
          className="fixed right-4 z-50 max-h-[calc(100dvh-5.5rem)] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border bg-popover p-4 text-popover-foreground shadow-xl"
        >
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Color theme</legend>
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
                    "flex size-10 items-center justify-center rounded-md border ring-offset-2 ring-offset-popover focus-visible:outline-2 focus-visible:outline-ring",
                    theme === t.name && "ring-2 ring-foreground",
                  )}
                  style={{ backgroundColor: t.swatch, color: t.onSwatch }}
                >
                  {theme === t.name && <Check className="size-4" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </fieldset>
        </div>,
        document.body,
      )}
    </div>
  );
}
