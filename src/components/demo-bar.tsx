import type { PresetName } from "@/lib/config/types";
import { cn, withBase } from "@/lib/utils";
import { PRESET_META } from "@/presets";

const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-background";

/** Demo site only: switch between the templates, then start with one. */
export function DemoBar({ current }: { current: PresetName }) {
  return (
    <div className="bg-foreground text-sm text-background">
      <div className="wrap flex h-14 items-center justify-between gap-x-3">
        <nav aria-label="Templates" className="min-w-0 overflow-x-auto [scrollbar-width:none]">
          <ul className="flex">
            {(Object.keys(PRESET_META) as PresetName[]).map((name) => (
              <li key={name}>
                <a
                  href={withBase(`/presets/${PRESET_META[name].slug}/`)}
                  aria-current={name === current ? "page" : undefined}
                  className={cn("flex min-h-10 items-center whitespace-nowrap rounded-sm px-2 decoration-2 underline-offset-4 hover:underline", name === current && "font-semibold underline", focus)}
                >
                  {PRESET_META[name].label}
                </a>
              </li>
            ))}
          </ul>
          {/* On phones the row is wider than the screen: start at the current template. */}
          <script dangerouslySetInnerHTML={{ __html: `(function(n){var c=n.querySelector("[aria-current]");if(c)n.scrollLeft=c.getBoundingClientRect().left-n.getBoundingClientRect().left-90})(document.currentScript.parentNode)` }} />
        </nav>
        <a href={withBase(`/builder/?template=${PRESET_META[current].slug}`)} aria-label="Use this template" className={cn("flex min-h-10 flex-none items-center rounded-md bg-background px-4 font-semibold text-foreground hover:bg-background/90", focus)}>
          Use this<span className="hidden sm:inline">&nbsp;template</span>
        </a>
      </div>
    </div>
  );
}
