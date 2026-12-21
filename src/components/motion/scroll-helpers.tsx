"use client";

import { useEffect, useRef, type ReactNode } from "react";

const moves = () => CSS.supports("animation-timeline: view()") && !matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cards that stop at the top while the next one slides over them. A card
 * taller than the screen stops later, so its last line can always be read.
 */
export function CardStack({ children, count }: { children: ReactNode; count: number }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const place = () => {
      for (const card of list.children as HTMLCollectionOf<HTMLElement>) {
        card.style.setProperty("--top", `${Math.min(80, innerHeight - card.offsetHeight - 16)}px`);
      }
    };
    const observer = new ResizeObserver(place);
    [...list.children].forEach((c) => observer.observe(c));
    addEventListener("resize", place);
    return () => {
      observer.disconnect();
      removeEventListener("resize", place);
    };
  }, []);
  return (
    <ul ref={ref} className="stack" style={{ "--count": count } as React.CSSProperties}>
      {children}
    </ul>
  );
}

/**
 * A row that moves sideways while the page scrolls down. The movement is CSS
 * (see .rail in globals.css). This only covers two cases CSS can't: keyboard
 * focus on a card that's off screen, and text too long for one screen, where
 * the row becomes a normal swipeable one.
 */
export function Rail({ children, count, label }: { children: ReactNode; count: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = ref.current;
    const view = rail?.querySelector<HTMLElement>(".rail-view");
    const track = rail?.querySelector<HTMLElement>(".rail-track");
    if (!rail || !view || !track || !moves()) return;
    const check = () => {
      rail.removeAttribute("data-flat");
      const content = [...view.children].reduce((h, c) => h + (c as HTMLElement).offsetHeight, 0);
      rail.toggleAttribute("data-flat", content > view.clientHeight);
    };
    check();
    void document.fonts.ready.then(check);
    addEventListener("resize", check);
    const onFocus = (e: FocusEvent) => {
      if (rail.hasAttribute("data-flat")) return;
      const card = (e.target as HTMLElement).closest<HTMLElement>(".rail-card");
      if (!card || !(e.target as HTMLElement).matches(":focus-visible")) return;
      view.scrollLeft = 0; // undo the browser's own attempt
      const start = rail.getBoundingClientRect().top + scrollY - 64;
      scrollTo({ top: start + Math.min(card.offsetLeft - 20, rail.offsetHeight - view.offsetHeight), behavior: "instant" });
    };
    rail.addEventListener("focusin", onFocus);
    return () => {
      removeEventListener("resize", check);
      rail.removeEventListener("focusin", onFocus);
    };
  }, []);
  return (
    <div ref={ref} className="rail" style={{ "--n": count } as React.CSSProperties}>
      <div className="rail-view" role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
