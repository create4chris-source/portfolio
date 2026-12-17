/* eslint-disable @next/next/no-img-element */
import { Md } from "@/components/markdown";
import { VideoEmbed } from "@/components/media/video-embed";
import { Section } from "@/components/section";
import type { ProjectItem, ResolvedPortfolio } from "@/lib/config";
import { linkProps, withBase } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

export function ProjectsSection({ p, index }: { p: ResolvedPortfolio; index: number }) {
  const { projects } = p;
  return (
    <Section id="projects" title={projects.title ?? "Projects"} subtitle={projects.subtitle} index={index}>
      <ul className="grid gap-4 sm:grid-cols-2">
        {projects.items.map((project, i) => (
          <li key={`${project.title}-${i}`}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  const media = project.video ? (
    <VideoEmbed video={project.video} variant="cover" />
  ) : project.image ? (
    <img
      src={withBase(project.image)}
      alt={`Preview of ${project.title}`}
      loading="lazy"
      decoding="async"
      width={600}
      height={338}
      className="aspect-video w-full bg-muted object-cover"
    />
  ) : null;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md">
      {media && <div className="border-b">{media}</div>}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold leading-snug">
              {project.href ? (
                <a {...linkProps(project.href)} className="underline-offset-4 hover:underline">
                  {project.title}
                </a>
              ) : (
                project.title
              )}
            </h3>
            {project.dates && <p className="text-xs text-muted-foreground">{project.dates}</p>}
          </div>
          {project.href && (
            <a
              {...linkProps(project.href)}
              aria-label={`Open ${project.title}`}
              className="-m-2 flex size-10 flex-none items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
        <Md className="prose prose-sm max-w-none text-pretty text-muted-foreground dark:prose-invert">
          {project.description}
        </Md>
        {project.tags && project.tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Tags">
            {project.tags.map((t, j) => (
              <li key={`${t}-${j}`} className="rounded-md border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        )}
        {project.links && project.links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.links.map((l, j) => (
              <a
                key={`${l.href}-${j}`}
                {...linkProps(l.href)}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {l.label}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
