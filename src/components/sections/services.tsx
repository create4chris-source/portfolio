import { ServiceIconSvg } from "@/components/icons";
import { rows, Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";

export function ServicesSection({ p }: { p: ResolvedPortfolio }) {
  const { services } = p;
  return (
    <Section id="services" title={services.title ?? "Services"} subtitle={services.subtitle}>
      <ul className={rows}>
        {services.items.map((s, i) => (
          <li key={`${s.title}-${i}`} className="grid gap-x-8 gap-y-1.5 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <h3 className="flex items-start gap-3 text-lg font-semibold leading-snug">
              {s.icon && <ServiceIconSvg icon={s.icon} className="mt-0.5 size-5 flex-none text-primary" />}
              {s.title}
            </h3>
            <div className="space-y-1.5">
              <p className="text-pretty leading-relaxed text-muted-foreground">{s.description}</p>
              {s.price && <p className="font-semibold">{s.price}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
