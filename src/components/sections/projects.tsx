/* eslint-disable @next/next/no-img-element */
import { Md } from "@/components/markdown";
import { VideoEmbed } from "@/components/media/video-embed";
import { rows, Section, textLink } from "@/components/section";
import type { ProjectItem, ResolvedPortfolio } from "@/lib/config";
import { cn, linkProps, withBase } from "@/lib/utils";

export function ProjectsSection({ p }: { p: ResolvedPortfolio }) {
  const { projects } = p;
  const list = projects.layout === "list";
  return (
    <Section id="projects" title={projects.title ?? "Work"} subtitle={projects.subtitle} wide>
      {list ? (
        <ul className={rows}>
          {projects.items.map((project, i) => (
            <li key={`${project.title}-${i}`}>
              <ProjectRow project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
          {projects.items.map((project, i) => {
            // The first project leads. If the rest don't pair up, the last one goes wide too.
            const lead = i === 0 || (i === projects.items.length - 1 && projects.items.length % 2 === 0);
            return (
              <li key={`${project.title}-${i}`} className={cn(lead && "sm:col-span-2")}>
                <ProjectShowcase project={project} lead={lead} />
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function Media({ project, className }: { project: ProjectItem; className?: string }) {
  const frame = cn("overflow-hidden rounded-lg bg-muted", className);
  if (project.video) {
    return (
      <div className={frame}>
        <VideoEmbed video={project.video} variant="cover" />
      </div>
    );
  }
  if (!project.image) return null;
  return (
    <div className={frame}>
      <img
        src={withBase(project.image)}
        alt={`Preview of ${project.title}`}
        loading="lazy"
        decoding="async"
        width={1600}
        height={900}
        className="aspect-video w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] motion-reduce:transition-none"
      />
    </div>
  );
}

export function ProjectTitle({ project, className }: { project: ProjectItem; className?: string }) {
  return (
    <h3 className={cn("text-balance font-semibold leading-tight tracking-tight", className)}>
      {project.href ? (
        <a {...linkProps(project.href)} className="decoration-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {project.title}
        </a>
      ) : (
        project.title
      )}
    </h3>
  );
}

export function ProjectDetails({ project, className }: { project: ProjectItem; className?: string }) {
  return (
    <div className="space-y-3">
      <Md className={cn("prose max-w-[60ch] text-pretty leading-relaxed text-muted-foreground dark:prose-invert", className)}>{project.description}</Md>
      {project.tags && project.tags.length > 0 && (
        <ul className="flex flex-wrap text-sm" aria-label="Tags">
          {project.tags.map((t, j) => (
            <li key={`${t}-${j}`} className="after:mr-1.5 after:content-[','] last:after:content-none">
              {t}
            </li>
          ))}
        </ul>
      )}
      {project.links && project.links.length > 0 && (
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          {project.links.map((l, j) => (
            <a key={`${l.href}-${j}`} {...linkProps(l.href)} className={textLink}>
              {l.label}
              <span className="sr-only">: {project.title}</span>
            </a>
          ))}
        </p>
      )}
    </div>
  );
}

function ProjectShowcase({ project, lead }: { project: ProjectItem; lead: boolean }) {
  return (
    <article className="group">
      <Media project={project} />
      <div className={cn("mt-5 grid gap-x-8 gap-y-3", lead && "sm:grid-cols-2")}>
        <div className="flex items-baseline justify-between gap-4 sm:justify-start">
          <ProjectTitle project={project} className={lead ? "text-2xl sm:text-4xl" : "text-2xl"} />
          {project.dates && <p className="flex-none text-muted-foreground">{project.dates}</p>}
        </div>
        <ProjectDetails project={project} />
      </div>
    </article>
  );
}

function ProjectRow({ project }: { project: ProjectItem }) {
  const hasMedia = Boolean(project.video || project.image);
  return (
    <article className={cn("group grid gap-x-10 gap-y-5 py-8 sm:py-10", hasMedia && "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]")}>
      <Media project={project} />
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <ProjectTitle project={project} className="text-2xl sm:text-3xl" />
          {project.dates && <p className="flex-none text-muted-foreground">{project.dates}</p>}
        </div>
        <ProjectDetails project={project} />
      </div>
    </article>
  );
}
