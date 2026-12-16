import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";
import { linkProps } from "@/lib/utils";
import { Award } from "lucide-react";

export function CertificationsSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { certifications } = p;
  return (
    <Section id="certifications" title={certifications.title ?? "Certifications"} subtitle={certifications.subtitle} index={index}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {certifications.items.map((c, i) => (
          <li key={`${c.name}-${i}`} className="flex gap-3 rounded-xl border bg-card p-4">
            <span className="flex size-10 flex-none items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Award className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <h3 className="font-semibold leading-snug">{c.name}</h3>
              <p className="text-sm text-muted-foreground">
                {c.issuer}
                {c.date && <> · {c.date}</>}
              </p>
              {c.credentialId && <p className="text-xs text-muted-foreground">ID: {c.credentialId}</p>}
              {c.href && (
                <a {...linkProps(c.href)} className="inline-block py-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  Verify<span className="sr-only"> {c.name}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
