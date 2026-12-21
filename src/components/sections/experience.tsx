import { Logo, rows, Section, textLink } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";

export function ExperienceSection({ p }: { p: ResolvedPortfolio }) {
  const { experience } = p;
  return (
    <Section id="experience" title={experience.title ?? "Experience"} subtitle={experience.subtitle}>
      <ol className={rows}>
        {experience.items.map((job, i) => {
          const dates = job.start ? `${job.start} – ${job.end ?? "Present"}` : job.end;
          return (
            <li key={`${job.company}-${job.role}-${i}`} className="grid gap-x-8 gap-y-3 py-7 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
              <p className="text-muted-foreground sm:pt-0.5">{dates}</p>
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold leading-snug">{job.role}</h3>
                    <p className="mt-0.5">
                      {job.href ? (
                        <a {...linkProps(job.href)} className={textLink}>
                          {job.company}
                        </a>
                      ) : (
                        <span className="font-medium">{job.company}</span>
                      )}
                      {job.location && <span className="text-muted-foreground">, {job.location}</span>}
                    </p>
                  </div>
                  <Logo src={job.logo} />
                </div>
                {job.description && <p className="mt-3 max-w-prose text-pretty leading-relaxed text-muted-foreground">{job.description}</p>}
                {job.highlights && job.highlights.length > 0 && (
                  <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 leading-relaxed marker:text-primary">
                    {job.highlights.map((h, j) => (
                      <li key={j}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
