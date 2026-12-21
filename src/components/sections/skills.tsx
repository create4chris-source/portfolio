import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";

export function SkillsSection({ p }: { p: ResolvedPortfolio }) {
  const groups = p.skills.groups.filter((g) => g.skills.length > 0);
  return (
    <Section id="skills" title={p.skills.title ?? "Skills"}>
      <div className="space-y-6">
        {groups.map((g, i) => (
          <div key={`${g.name ?? ""}-${i}`} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
            {g.name && <h3 className="text-muted-foreground sm:pt-1">{g.name}</h3>}
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-xl font-medium leading-relaxed sm:col-start-2">
              {g.skills.map((s, j) => (
                <li key={`${s}-${j}`}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
