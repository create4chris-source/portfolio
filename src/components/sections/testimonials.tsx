/* eslint-disable @next/next/no-img-element */
import { withBase } from "@/lib/utils";
import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { getInitials } from "@/lib/config";
import { Quote } from "lucide-react";

export function TestimonialsSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { testimonials } = p;
  return (
    <Section id="testimonials" title={testimonials.title ?? "Testimonials"} subtitle={testimonials.subtitle} index={index}>
      <ul className="grid gap-4 sm:grid-cols-2">
        {testimonials.items.map((t, i) => (
          <li key={`${t.name}-${i}`}>
            <figure className="flex h-full flex-col gap-4 rounded-xl border bg-card p-5">
              <Quote className="size-6 text-primary" aria-hidden="true" />
              <blockquote className="flex-1 text-pretty leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3">
                {t.avatar ? (
                  <img src={withBase(t.avatar)} alt="" width={40} height={40} loading="lazy" className="size-10 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                    {getInitials({ name: t.name })}
                  </span>
                )}
                <span className="text-sm">
                  <span className="block font-semibold">{t.name}</span>
                  {t.role && <span className="block text-muted-foreground">{t.role}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
