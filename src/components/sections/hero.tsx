/* eslint-disable @next/next/no-img-element */
import { VideoEmbed } from "@/components/media/video-embed";
import { fillName, isSectionVisible, SECTION_IDS, type ResolvedPortfolio } from "@/lib/config";
import { cn, linkProps, withBase } from "@/lib/utils";
import { Download } from "lucide-react";

/** Short headlines get very large type; long ones step down so they still fit a phone. */
function headlineSize(text: string) {
  if (text.length <= 28) return "text-[clamp(2.75rem,8vw,6rem)]";
  if (text.length <= 52) return "text-[clamp(2.5rem,6.6vw,5rem)]";
  return "text-[clamp(2rem,4.8vw,3.5rem)]";
}

const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-field-foreground";

/** The main buttons and the CV download. */
export function HeroActions({ p }: { p: ResolvedPortfolio }) {
  const { profile, hero } = p;
  // A button to a section that isn't on the page would do nothing, so leave it out.
  const buttons = (hero.buttons ?? []).filter((b) => !SECTION_IDS.some((id) => b.href === `#${id}` && !isSectionVisible(p, id))).slice(0, 2);
  if (!buttons.length && !profile.cv) return null;
  return (
      <div className="flex flex-wrap gap-3">
        {buttons.map((b, i) => (
          <a
            key={`${b.href}-${i}`}
            {...linkProps(b.href)}
            className={cn(button, i === 0 ? "bg-field-foreground text-field hover:bg-field-foreground/90" : "border border-field-foreground/60 hover:border-field-foreground hover:bg-field-foreground/10")}
          >
            {b.label}
          </a>
        ))}
        {profile.cv && (
          <a href={withBase(profile.cv.url)} download className={cn(button, "underline decoration-1 underline-offset-4 hover:decoration-2", buttons.length > 0 && "px-2")}>
            <Download className="size-4" aria-hidden="true" />
            {profile.cv.label ?? "Download CV"}
          </a>
        )}
      </div>
  );
}

export function HeroFacts({ p, className }: { p: ResolvedPortfolio; className?: string }) {
  const facts = [
    ["Role", p.profile.role],
    ["Based", p.profile.location],
    ["Status", p.profile.availability],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  return (
    <dl className={className}>
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm">{label}</dt>
          <dd className="font-semibold leading-snug">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HeroSection({ p }: { p: ResolvedPortfolio }) {
  const { profile, hero } = p;
  const greeting = fillName(hero.greeting, profile.name);

  return (
    <section id="hero" data-band aria-labelledby="hero-heading" className="field overflow-hidden">
      <div className="wrap pt-10 sm:pt-16">
        <h1 id="hero-heading" className={cn("display hero-headline max-w-[16ch]", headlineSize(greeting))}>
          {greeting}
        </h1>
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-12 lg:grid-cols-12 lg:gap-x-10">
          <div className="col-span-2 space-y-8 lg:col-span-6 lg:pb-16">
            {hero.intro && <p className="max-w-[46ch] text-pretty text-lg leading-relaxed sm:text-xl">{fillName(hero.intro, profile.name)}</p>}
            <HeroActions p={p} />
          </div>
          <HeroFacts p={p} className={cn("space-y-4 pb-10 lg:pb-16", profile.avatar ? "lg:col-span-3" : "col-span-2 lg:col-span-4 lg:col-start-9")} />
          {profile.avatar && (
            <img
              src={withBase(profile.avatar)}
              alt={`Portrait of ${profile.name}`}
              width={480}
              height={600}
              fetchPriority="high"
              className="hero-portrait aspect-[4/5] w-full max-w-64 self-end justify-self-end rounded-t-lg object-cover object-top lg:col-span-3"
            />
          )}
        </div>
        {hero.video && (
          <div id="hero-video" className={cn("pb-10 sm:pb-16", profile.avatar ? "bg-field" : "")}>
            <div className="overflow-hidden rounded-lg">
              <VideoEmbed video={hero.video} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
