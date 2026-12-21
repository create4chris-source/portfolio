"use client";

import { useEffect, useRef } from "react";

const REST = 0.55; // how wide and heavy the letters are when nothing happens
const INTRO = 3600;

const style = (v: number) => ({ fontStretch: `${(75 + 50 * v).toFixed(1)}%`, fontWeight: Math.round(250 + 620 * v) });

/**
 * A name in giant letters that get wider and heavier near the pointer, and
 * thinner everywhere else. On phones the same wave follows the scrolling.
 * The typeface does this by itself: it's one font file with adjustable width.
 */
export function StretchName({ name }: { name: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const lines = name.trim().split(/\s+/).slice(0, 4);
  const longest = Math.max(...lines.map((l) => [...l].length));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const rows = [...el.children].map((line) => [...line.children] as HTMLElement[]);
    const letters = rows.flat();
    const values = letters.map(() => REST);
    let centers: { x: number; y: number }[] = [];
    let radius = 1;

    const set = (i: number, v: number) => {
      const s = style(v);
      letters[i]!.style.fontStretch = s.fontStretch;
      letters[i]!.style.fontWeight = String(s.fontWeight);
    };
    const fit = () => {
      letters.forEach((_, i) => set(i, REST));
      el.style.fontSize = "100px";
      const widest = Math.max(...[...el.children].map((line) => (line as HTMLElement).getBoundingClientRect().width));
      const size = Math.min((el.clientWidth / widest) * 97, (innerHeight * 0.56) / lines.length / 0.84);
      el.style.fontSize = `${size}px`;
      radius = size * 1.1;
      const box = el.getBoundingClientRect();
      centers = letters.map((l) => {
        const b = l.getBoundingClientRect();
        return { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2 };
      });
    };
    fit();
    void document.fonts.ready.then(fit);
    let width = innerWidth;
    const onResize = () => {
      if (innerWidth === width) return; // phones fire this when the address bar hides
      width = innerWidth;
      fit();
    };
    addEventListener("resize", onResize);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => removeEventListener("resize", onResize);

    let point: { x: number; y: number | null } | null = null;
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      frame = 0;
      const intro = (now - begin) / INTRO;
      const w = el.clientWidth;
      const focus = point ?? (intro < 1 ? { x: -radius + (w + radius * 2) * ((intro * 2) % 1), y: null } : null);
      let moving = intro < 1;
      let index = 0;
      for (const row of rows) {
        const pull = row.map((_, k) => {
          const c = centers[index + k]!;
          return focus ? Math.exp(-(((c.x - focus.x) ** 2 + (focus.y === null ? 0 : (c.y - focus.y) ** 2 * 0.6)) / (radius * radius))) : 0;
        });
        // Whatever one letter gains the others give up, so a line keeps its length.
        const mean = pull.reduce((s, x) => s + x, 0) / pull.length;
        for (let k = 0; k < row.length; k++) {
          const target = Math.max(0, Math.min(1, REST + (pull[k]! - mean) * 0.95));
          const i = index + k;
          values[i] = values[i]! + (target - values[i]!) * 0.14;
          if (Math.abs(target - values[i]!) > 0.004) moving = true;
          set(i, values[i]!);
        }
        index += row.length;
      }
      if (moving) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      if (e.clientY > box.bottom + radius) point = null;
      else point = { x: e.clientX - box.left, y: e.clientY - box.top };
      wake();
    };
    const onLeave = () => {
      point = null;
      wake();
    };
    const onScroll = () => {
      const box = el.getBoundingClientRect();
      if (box.bottom < 0) return;
      const progress = Math.max(0, Math.min(1, scrollY / (box.bottom + scrollY)));
      point = progress > 0.01 ? { x: el.clientWidth * progress * 1.3, y: null } : null;
      wake();
    };
    wake();
    const area = el.closest("section") ?? el;
    area.addEventListener("pointermove", onMove as EventListener);
    area.addEventListener("pointerleave", onLeave);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", onResize);
      removeEventListener("scroll", onScroll);
      area.removeEventListener("pointermove", onMove as EventListener);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [name, lines.length]);

  return (
    <h1 id="hero-heading">
      <span className="sr-only">{name}</span>
      <span
        ref={root}
        aria-hidden="true"
        className="block select-none leading-[0.84] tracking-[-0.045em]"
        // A close guess until the script measures the real letters.
        style={{ fontSize: `min(calc((100vw - 2.5rem) / ${(longest * 0.66).toFixed(2)}), calc(56svh / ${lines.length} / 0.84))` }}
      >
        {lines.map((line, i) => (
          <span key={i} className="block w-max whitespace-nowrap">
            {[...line].map((letter, k) => (
              <span key={k} className="inline-block" style={style(REST)}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}
