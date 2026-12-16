/* eslint-disable @next/next/no-img-element */
import { SocialLinks } from "@/components/social-links";
import { VideoEmbed } from "@/components/media/video-embed";
import { fillName, getFirstName, getInitials, type ResolvedPortfolio } from "@/lib/config";
import { cn, linkProps, withBase } from "@/lib/utils";
import { Download, MapPin } from "lucide-react";

export function HeroSection({ p }: { p: ResolvedPortfolio }) {
  const { profile, hero } = p;
  const greeting = fillName(hero.greeting, profile.name);
  const greetingHasName = greeting.includes(getFirstName(profile.name));
  const buttons = hero.buttons?.slice(0, 2) ?? [];

  return (
    <section id="hero" aria-labelledby="hero-heading" className="animate-fade-up space-y-6">
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-3">
          {profile.availability && (
            <p className="inline-flex items-center gap-2 rounded-full border bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {profile.availability}
            </p>
          )}
          <p className="text-sm font-medium text-primary">
            {greetingHasName ? profile.role : `${profile.name} · ${profile.role}`}
          </p>
          <h1 id="hero-heading" className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {greeting}
          </h1>
          <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {fillName(hero.intro, profile.name)}
          </p>
          {profile.location && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4" aria-hidden="true" />
              {profile.location}
            </p>
          )}
        </div>
        <Avatar name={profile.name} src={profile.avatar} initials={getInitials(profile)} />
      </div>

      {(buttons.length > 0 || profile.cv) && (
        <div className="flex flex-wrap gap-3">
          {buttons.map((b, i) => (
            <a
              key={b.href + b.label}
              {...linkProps(b.href)}
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                i === 0
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border bg-background hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {b.label}
            </a>
          ))}
          {profile.cv && (
            <a
              href={withBase(profile.cv.url)}
              download
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border bg-background px-5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Download className="size-4" aria-hidden="true" />
              {profile.cv.label ?? "Download CV"}
            </a>
          )}
        </div>
      )}

      <SocialLinks socials={p.socials} />

      {hero.video && (
        <div id="hero-video" className="scroll-mt-6 overflow-hidden rounded-2xl border shadow-sm">
          <VideoEmbed video={hero.video} />
        </div>
      )}
    </section>
  );
}

function Avatar({ name, src, initials }: { name: string; src?: string; initials: string }) {
  const cls = "size-24 flex-none rounded-full border-2 border-background shadow-lg ring-4 ring-primary/20 sm:size-32";
  if (src) {
    return (
      <img src={withBase(src)} alt={`Photo of ${name}`} width={128} height={128} fetchPriority="high" className={cn(cls, "object-cover")} />
    );
  }
  return (
    <div aria-hidden="true" className={cn(cls, "flex items-center justify-center bg-primary text-3xl font-semibold text-primary-foreground")}>
      {initials}
    </div>
  );
}
