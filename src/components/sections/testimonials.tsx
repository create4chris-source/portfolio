/* eslint-disable @next/next/no-img-element */
import type { ResolvedPortfolio, TestimonialItem } from "@/lib/config";
import { cn, withBase } from "@/lib/utils";

/** One quote in large type, the rest beside each other below it. */
export function TestimonialsSection({ p }: { p: ResolvedPortfolio }) {
  const { testimonials } = p;
  const [first, ...rest] = testimonials.items;
  return (
    <section id="testimonials" data-band aria-labelledby="testimonials-heading" className="mt-20 bg-accent py-16 text-accent-foreground sm:mt-28 sm:py-24">
      <div className="wrap">
        <h2 id="testimonials-heading" className="text-lg font-semibold">
          {testimonials.title ?? "What people say"}
        </h2>
        {testimonials.subtitle && <p className="mt-1 max-w-prose">{testimonials.subtitle}</p>}
        <Quote t={first!} large />
        {rest.length > 0 && (
          <ul className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {rest.map((t, i) => (
              <li key={`${t.name}-${i}`}>
                <Quote t={t} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Quote({ t, large }: { t: TestimonialItem; large?: boolean }) {
  return (
    <figure className={cn(large && "mt-6")}>
      <blockquote className={cn(large ? cn("display max-w-[24ch] leading-[1.12]", t.quote.length > 160 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl") : "max-w-prose text-pretty text-lg leading-relaxed")}>
        “{t.quote}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        {t.avatar && <img src={withBase(t.avatar)} alt="" width={48} height={48} loading="lazy" className="size-12 rounded-md object-cover" />}
        <span>
          <span className="font-semibold">{t.name}</span>
          {t.role && <span>, {t.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
