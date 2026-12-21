"use client";

/* eslint-disable @next/next/no-img-element */
import { SelectField } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { COLOR_MODES } from "@/lib/builder/model";
import { PRESET_NAMES, type PresetName } from "@/lib/config/types";
import { THEMES } from "@/lib/themes";
import { withBase } from "@/lib/utils";
import { PRESET_META } from "@/presets";
import { Check } from "lucide-react";

const MODES = { light: "Light", dark: "Dark", system: "Same as the visitor's phone or computer" };

/** Step 1: pick a template and a color. */
export function TemplateStep({ form, onPick }: { form: Form; onPick: (name: PresetName) => void }) {
  const { state, edit } = form;
  return (
    <div className="grid gap-10">
      <fieldset>
        <legend className="sr-only">Template</legend>
        <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
          {PRESET_NAMES.map((name) => {
            const meta = PRESET_META[name];
            return (
              <label key={name} className="group relative cursor-pointer rounded-lg outline-offset-4 has-focus-visible:outline-2 has-focus-visible:outline-ring">
                <input type="radio" name="template" value={name} checked={state.preset === name} onChange={() => onPick(name)} className="sr-only" />
                <span className="relative block overflow-hidden rounded-lg border-2 border-border group-has-checked:border-foreground">
                  <img src={withBase(`/templates/${meta.slug}.webp`)} alt="" width={960} height={720} className="aspect-4/3 w-full object-cover object-top" />
                  <span className="absolute right-2 top-2 hidden size-7 items-center justify-center rounded-full bg-foreground text-background group-has-checked:flex">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-2.5 flex items-center gap-2.5 font-semibold">
                  {meta.label}
                  {meta.animated && <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">Animated</span>}
                </span>
                <span className="block text-sm text-muted-foreground">{meta.about}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-xl font-semibold tracking-tight">Color</legend>
        <div className="grid max-w-sm grid-cols-5 gap-3">
          {THEMES.map((t) => (
            <label key={t.name} className="relative cursor-pointer text-center text-sm">
              <input type="radio" name="theme" value={t.name} checked={state.site.theme === t.name} onChange={() => edit((d) => void (d.site.theme = t.name))} className="peer sr-only" />
              <span
                className="flex h-14 items-center justify-center rounded-lg border ring-offset-2 ring-offset-background peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring"
                style={{ background: t.swatch, color: t.onSwatch }}
              >
                {state.site.theme === t.name && <Check className="size-5" aria-hidden="true" />}
              </span>
              <span className="mt-1.5 block">{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <SelectField label="Light or dark background" value={state.site.colorMode} options={COLOR_MODES.map((m) => ({ value: m, label: MODES[m] }))} onChange={(v) => edit((d) => void (d.site.colorMode = v))} />
    </div>
  );
}
