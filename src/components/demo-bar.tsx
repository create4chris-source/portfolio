import type { PresetName } from "@/lib/config/types";
import { cn, withBase } from "@/lib/utils";
import { PRESET_META } from "@/presets";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background";

/** Demo site only: switch between the three templates, then start with one. */
export function DemoBar({ current }: { current: PresetName }) {
  return (
    <div className="bg-foreground text-sm text-background">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <nav aria-label="Templates">
          <ul className="-ml-2 flex">
            {(Object.keys(PRESET_META) as PresetName[]).map((name) => (
              <li key={name}>
                <a
                  href={withBase(`/presets/${PRESET_META[name].slug}/`)}
                  aria-current={name === current ? "page" : undefined}
                  className={cn("flex min-h-10 items-center rounded-sm px-2 decoration-2 underline-offset-4 hover:underline", name === current && "font-semibold underline", focus)}
                >
                  {PRESET_META[name].label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={withBase(`/builder/?template=${PRESET_META[current].slug}`)} className={cn("flex min-h-10 items-center rounded-md bg-background px-4 font-semibold text-foreground hover:bg-background/90", focus)}>
          Use this template
        </a>
      </div>
    </div>
  );
}
