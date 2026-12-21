/* eslint-disable @next/next/no-img-element */
import { VideoEmbed } from "@/components/media/video-embed";
import { Rail } from "@/components/motion/scroll-helpers";
import { StretchName } from "@/components/motion/stretch-name";
import { HeroActions, HeroFacts } from "@/components/sections/hero";
import { ProjectDetails, ProjectTitle } from "@/components/sections/projects";
import { fillName, type ResolvedPortfolio } from "@/lib/config";
import { withBase } from "@/lib/utils";

/** Kinetic: the name fills the screen, and its letters stretch. */
export function KineticHero({ p }: { p: ResolvedPortfolio }) {
  const { profile, hero } = p;
  return (
    <section id="hero" data-band aria-labelledby="hero-heading" className="field overflow-hidden">
      <div className="wrap flex min-h-[calc(100svh-4rem-var(--above,0px))] flex-col justify-between gap-12 pt-8 sm:pt-10">
        <StretchName name={profile.name} />
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-12">
          <div className="col-span-2 space-y-5 lg:col-span-6 lg:pb-14">
            <p className="max-w-[24ch] text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{fillName(hero.greeting, profile.name)}</p>
            {hero.intro && <p className="max-w-[46ch] text-pretty text-lg leading-relaxed">{fillName(hero.intro, profile.name)}</p>}
            <div className="pt-3">
              <HeroActions p={p} />
            </div>
          </div>
          <HeroFacts p={p} className="space-y-4 pb-10 lg:col-span-3 lg:pb-14" />
          {profile.avatar && (
            <img src={withBase(profile.avatar)} alt={`Portrait of ${profile.name}`} width={480} height={600} className="aspect-[4/5] w-full max-w-64 self-end justify-self-end rounded-t-lg object-cover object-top lg:col-span-3" />
          )}
        </div>
      </div>
      {hero.video && (
        <div id="hero-video" className="wrap pb-16">
          <div className="overflow-hidden rounded-lg">
            <VideoEmbed video={hero.video} />
          </div>
        </div>
      )}
    </section>
  );
}

/** Kinetic: projects travel sideways while the page scrolls down. */
export function KineticProjects({ p }: { p: ResolvedPortfolio }) {
  const { projects } = p;
  const title = projects.title ?? "Work";
  return (
    <section id="projects" aria-labelledby="projects-heading" className="rail-wrap mt-10 sm:mt-16">
      <Rail count={projects.items.length} label={title}>
        <div className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pb-6 pt-8 sm:pb-8">
          <h2 id="projects-heading" className="display text-4xl sm:text-6xl">
            {title}
          </h2>
          {projects.subtitle && <p className="text-muted-foreground">{projects.subtitle}</p>}
        </div>
        <ul className="rail-track">
          {projects.items.map((project, i) => (
            <li key={`${project.title}-${i}`} className="rail-card">
              <article>
                {(project.video || project.image) && (
                  <div className="overflow-hidden rounded-lg bg-muted">
                    {project.video ? (
                      <VideoEmbed video={project.video} variant="cover" className="aspect-4/5 sm:aspect-video" />
                    ) : (
                      <img src={withBase(project.image)} alt={`Preview of ${project.title}`} loading="lazy" decoding="async" width={1600} height={900} className="rail-picture aspect-4/5 w-full sm:aspect-video object-cover" />
                    )}
                  </div>
                )}
                <div className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-1">
                    <ProjectTitle project={project} className="text-2xl sm:text-4xl" />
                    {project.dates && <p className="flex-none text-muted-foreground">{project.dates}</p>}
                  </div>
                  <ProjectDetails project={project} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Rail>
    </section>
  );
}

/** Kinetic: skills in huge type, alternate rows sliding in opposite directions. */
export function KineticSkills({ p }: { p: ResolvedPortfolio }) {
  const groups = p.skills.groups.filter((g) => g.skills.length > 0);
  return (
    <section id="skills" aria-labelledby="skills-heading" className="overflow-hidden pt-20 sm:pt-28">
      <h2 id="skills-heading" className="display wrap text-3xl">
        {p.skills.title ?? "Skills"}
      </h2>
      <div className="mt-8 space-y-8 sm:space-y-10">
        {groups.map((g, i) => (
          <div key={`${g.name ?? ""}-${i}`}>
            {g.name && <h3 className="wrap mb-1 text-muted-foreground">{g.name}</h3>}
            <div className="ticker" data-reverse={i % 2 === 1 || undefined}>
              {/* The copies only fill the row while it moves. */}
              {[0, 1, 2].map((copy) => (
                <ul key={copy} aria-hidden={copy > 0 || undefined} className="ticker-list">
                  {g.skills.map((s, j) => (
                    <li key={`${s}-${j}`} className="display whitespace-nowrap text-[clamp(2.5rem,7.5vw,5.5rem)] leading-[1.15]">
                      {s}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
