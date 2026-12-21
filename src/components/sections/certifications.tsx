import { rows, Section, textLink } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";

export function CertificationsSection({ p }: { p: ResolvedPortfolio }) {
  const { certifications } = p;
  return (
    <Section id="certifications" title={certifications.title ?? "Certifications"} subtitle={certifications.subtitle}>
      <ul className={rows}>
        {certifications.items.map((c, i) => (
          <li key={`${c.name}-${i}`} className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
            <p className="text-muted-foreground">{c.date}</p>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold leading-snug">{c.name}</h3>
              <p className="mt-0.5">{c.issuer}</p>
              {(c.credentialId || c.href) && (
                <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
                  {c.credentialId && <span>ID {c.credentialId}</span>}
                  {c.href && (
                    <a {...linkProps(c.href)} className={textLink}>
                      Check this certificate<span className="sr-only">: {c.name}</span>
                    </a>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
