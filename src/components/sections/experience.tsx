import { LogoMark, Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

export function ExperienceSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { experience } = p;
  return (
    <Section id="experience" title={experience.title ?? "Experience"} subtitle={experience.subtitle} index={index}>
      <ol className="relative ml-5 space-y-8 border-l border-border pl-8">
        {experience.items.map((job, i) => (
          <li key={`${job.company}-${job.role}-${i}`} className="relative">
            <LogoMark src={job.logo} alt={job.company} className="absolute -left-[52px] top-0" />
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <h3 className="font-semibold leading-snug">{job.role}</h3>
                <p className="text-sm text-muted-foreground">
                  {job.href ? (
                    <a {...linkProps(job.href)} className="inline-flex items-center gap-0.5 font-medium text-foreground underline-offset-4 hover:underline">
                      {job.company}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-medium text-foreground">{job.company}</span>
                  )}
                  {job.location && <> · {job.location}</>}
                </p>
              </div>
              {(job.start || job.end) && (
                <p className="flex-none text-xs tabular-nums text-muted-foreground sm:pt-1">
                  {job.start ? `${job.start} – ${job.end ?? "Present"}` : job.end}
                </p>
              )}
            </div>
            {job.description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{job.description}</p>}
            {job.highlights && job.highlights.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-primary">
                {job.highlights.map((h, j) => (
                  <li key={j}>{h}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}
