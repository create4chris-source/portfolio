/* eslint-disable @next/next/no-img-element */
import { Md } from "@/components/markdown";
import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { withBase } from "@/lib/utils";

export function AboutSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { about } = p;
  return (
    <Section id="about" title={about.title ?? "About"} index={index}>
      <div className="space-y-6">
        {about.photo && (
          <img
            src={withBase(about.photo.src)}
            alt={about.photo.alt}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-2xl border object-cover"
          />
        )}
        <Md className="prose max-w-none text-pretty leading-relaxed text-muted-foreground dark:prose-invert">
          {about.body}
        </Md>
        {about.highlights && about.highlights.length > 0 && (
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            {about.highlights.map((h, i) => (
              <div key={`${h.label}-${i}`} className="flex flex-col-reverse justify-end gap-1 rounded-xl border bg-card p-3 sm:p-4">
                <dt className="text-xs text-muted-foreground">{h.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-primary">{h.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Section>
  );
}
