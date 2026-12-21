/* eslint-disable @next/next/no-img-element */
import { VideoEmbed } from "@/components/media/video-embed";
import { LiquidSlideshow, type Slide } from "@/components/motion/liquid-slideshow";
import { CardStack } from "@/components/motion/scroll-helpers";
import { HeroActions, HeroFacts, HeroSection } from "@/components/sections/hero";
import { ProjectDetails, ProjectTitle } from "@/components/sections/projects";
import { fillName, type ProjectItem, type ResolvedPortfolio } from "@/lib/config";
import { cn, withBase } from "@/lib/utils";

const pictureOf = (project: ProjectItem) => project.image ?? project.video?.poster;

/** Studio: the work fills the first screen, then the introduction lights up as you scroll. */
export function StudioHero({ p }: { p: ResolvedPortfolio }) {
  const slides = p.projects.items
    .flatMap((x): Slide[] => (pictureOf(x) ? [{ src: pictureOf(x)!, title: x.title, href: x.href }] : []))
    .slice(0, 5);
  // Nothing to show full screen yet: use the normal opening.
  if (!slides.length) return <HeroSection p={p} />;
  const { hero, profile } = p;
  const words = fillName(hero.intro, profile.name).split(/\s+/).filter(Boolean);
  const headline = fillName(hero.greeting, profile.name);
  return (
    <section id="hero" data-band aria-labelledby="hero-heading">
      <div className="relative h-[calc(100svh-4rem-var(--above,0px))] min-h-[28rem] overflow-hidden bg-black text-white">
        <LiquidSlideshow slides={slides} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/50 to-transparent pb-8 pt-40 sm:pb-12">
          <div className="wrap">
            <h1 id="hero-heading" className={cn("display hero-headline max-w-[14ch]", headline.length > 52 ? "text-[clamp(2rem,5vw,3.75rem)]" : "text-[clamp(2.75rem,8.4vw,6rem)]")}>
              {headline}
            </h1>
          </div>
        </div>
      </div>
      <div className="field">
        <div className="wrap grid gap-x-10 gap-y-12 py-20 sm:py-32 lg:grid-cols-[1fr_16rem]">
          <div>
            {words.length > 0 && (
              <p className="light-up display max-w-[24ch] text-[clamp(1.875rem,4.6vw,3.5rem)] leading-[1.12]" style={{ "--words": words.length } as React.CSSProperties}>
                {words.map((word, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties}>
                    {word}{" "}
                  </span>
                ))}
              </p>
            )}
            <div className="mt-10">
              <HeroActions p={p} />
            </div>
          </div>
          <div className="flex items-end gap-6 lg:flex-col lg:items-start">
            {profile.avatar && <img src={withBase(profile.avatar)} alt={`Portrait of ${profile.name}`} width={480} height={600} loading="lazy" className="aspect-[4/5] w-32 flex-none rounded-lg object-cover object-top sm:w-44 lg:w-full" />}
            <HeroFacts p={p} className="space-y-3" />
          </div>
        </div>
        {hero.video && (
          <div id="hero-video" className="wrap pb-20">
            <div className="overflow-hidden rounded-lg">
              <VideoEmbed video={hero.video} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Studio: one project per screen, each sliding over the last. */
export function StudioProjects({ p }: { p: ResolvedPortfolio }) {
  const { projects } = p;
  return (
    <section id="projects" aria-labelledby="projects-heading" className="wrap pt-20 sm:pt-28">
      <h2 id="projects-heading" className="display text-4xl sm:text-6xl">
        {projects.title ?? "Work"}
      </h2>
      {projects.subtitle && <p className="mt-3 max-w-prose text-muted-foreground">{projects.subtitle}</p>}
      <div className="mt-10">
        <CardStack count={projects.items.length}>
          {projects.items.map((project, i) => {
            const hasPicture = Boolean(project.video || project.image);
            return (
              <li key={`${project.title}-${i}`} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
                <article className={cn("stack-card grid overflow-hidden rounded-xl bg-accent text-accent-foreground", hasPicture && "sm:min-h-[calc(100svh-8rem)] sm:grid-rows-[minmax(16rem,1fr)_auto]")}>
                  {hasPicture && (
                    <div className="stack-picture relative aspect-4/5 max-h-[58svh] w-full overflow-hidden bg-muted sm:aspect-auto sm:max-h-none">
                      {project.video && !project.image ? (
                        <VideoEmbed video={project.video} variant="cover" className="aspect-auto! absolute inset-0 h-full" />
                      ) : (
                        <img src={withBase(project.image)} alt={`Preview of ${project.title}`} loading="lazy" decoding="async" width={1600} height={900} className="absolute inset-0 size-full object-cover" />
                      )}
                    </div>
                  )}
                  <div className="grid gap-x-10 gap-y-3 p-5 sm:grid-cols-2 sm:p-8">
                    <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-1">
                      <ProjectTitle project={project} className="text-3xl sm:text-5xl" />
                      {project.dates && <p className="flex-none">{project.dates}</p>}
                    </div>
                    <ProjectDetails project={project} className="text-accent-foreground" />
                  </div>
                </article>
              </li>
            );
          })}
        </CardStack>
      </div>
    </section>
  );
}
