import { LogoMark, Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";

export function EducationSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { education } = p;
  return (
    <Section id="education" title={education.title ?? "Education"} subtitle={education.subtitle} index={index}>
      <ul className="space-y-5">
        {education.items.map((e, i) => (
          <li key={`${e.school}-${i}`} className="flex gap-4">
            <LogoMark src={e.logo} alt={e.school} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <h3 className="font-semibold leading-snug">
                  {e.href ? (
                    <a {...linkProps(e.href)} className="underline-offset-4 hover:underline">
                      {e.school}
                    </a>
                  ) : (
                    e.school
                  )}
                </h3>
                {(e.start || e.end) && (
                  <p className="flex-none text-xs tabular-nums text-muted-foreground sm:pt-1">
                    {[e.start, e.end].filter(Boolean).join(" – ")}
                  </p>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{e.degree}</p>
              {e.description && <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
