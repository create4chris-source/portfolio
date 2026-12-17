import { ServiceIconSvg } from "@/components/icons";
import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";

export function ServicesSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { services } = p;
  return (
    <Section id="services" title={services.title ?? "Services"} subtitle={services.subtitle} index={index}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {services.items.map((s, i) => (
          <li key={`${s.title}-${i}`} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ServiceIconSvg icon={s.icon} className="size-5" />
            </span>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
            {s.price && <p className="mt-auto text-sm font-medium text-primary">{s.price}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
