/* eslint-disable @next/next/no-img-element */
import { Md } from "@/components/markdown";
import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { withBase } from "@/lib/utils";

export function AboutSection({ p }: { p: ResolvedPortfolio }) {
  const { about } = p;
  return (
    <Section id="about" title={about.title ?? "About"}>
      <Md className="prose prose-lg max-w-[62ch] text-pretty leading-relaxed text-foreground dark:prose-invert">{about.body}</Md>
      {about.highlights && about.highlights.length > 0 && (
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-lg">
          {about.highlights.map((h, i) => (
            <div key={`${h.label}-${i}`} className="flex flex-row-reverse items-baseline justify-end gap-2">
              <dt className="text-muted-foreground">{h.label}</dt>
              <dd className="font-bold">{h.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {about.photo && (
        <img src={withBase(about.photo.src)} alt={about.photo.alt} loading="lazy" decoding="async" className="mt-10 aspect-[3/2] w-full rounded-lg object-cover" />
      )}
    </Section>
  );
}
