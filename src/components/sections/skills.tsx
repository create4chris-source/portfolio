import { Section } from "@/components/section";
import type { ResolvedPortfolio } from "@/lib/config";

export function SkillsSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const groups = p.skills.groups.filter((g) => g.skills.length > 0);
  return (
    <Section id="skills" title={p.skills.title ?? "Skills"} index={index}>
      <div className="space-y-5">
        {groups.map((g, i) => (
          <div key={`${g.name ?? ""}-${i}`} className="space-y-2">
            {g.name && <h3 className="text-sm font-medium text-muted-foreground">{g.name}</h3>}
            <ul className="flex flex-wrap gap-2">
              {g.skills.map((s, j) => (
                <li key={`${s}-${j}`} className="rounded-full border bg-card px-3 py-1.5 text-sm font-medium">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
