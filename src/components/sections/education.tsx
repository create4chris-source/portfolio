import { Logo, rows, Section, textLink } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";

export function EducationSection({ p }: { p: ResolvedPortfolio }) {
  const { education } = p;
  return (
    <Section id="education" title={education.title ?? "Education"} subtitle={education.subtitle}>
      <ul className={rows}>
        {education.items.map((e, i) => (
          <li key={`${e.school}-${i}`} className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
            <p className="text-muted-foreground">{[e.start, e.end].filter(Boolean).join(" – ")}</p>
            <div className="flex min-w-0 items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold leading-snug">{e.degree || e.school}</h3>
                {e.degree && (
                  <p className="mt-0.5">
                    {e.href ? (
                      <a {...linkProps(e.href)} className={textLink}>
                        {e.school}
                      </a>
                    ) : (
                      e.school
                    )}
                  </p>
                )}
                {e.description && <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">{e.description}</p>}
              </div>
              <Logo src={e.logo} />
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
