"use client";

/* eslint-disable @next/next/no-img-element */
import type { VideoMedia } from "@/lib/config/types";
import { cn, withBase } from "@/lib/utils";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Parsed =
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; id: string }
  | { kind: "file"; src: string };

/** Turn a YouTube / Vimeo / file URL into something we can render. */
export function parseVideoUrl(url: string): Parsed {
  const yt = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i,
  );
  if (yt) return { kind: "youtube", id: yt[1]! };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return { kind: "vimeo", id: vimeo[1]! };
  return { kind: "file", src: url };
}

interface Props {
  video: VideoMedia;
  className?: string;
  /** "cover" = silent looping preview for files (used in cards). */
  variant?: "player" | "cover";
}

/**
 * Lightweight video embed. YouTube/Vimeo players are only loaded after the
 * visitor taps play, which keeps the page fast and avoids third-party cookies.
 */
export function VideoEmbed({ video, className, variant = "player" }: Props) {
  const parsed = parseVideoUrl(video.url);
  const [active, setActive] = useState(false);
  const frame = cn("relative aspect-video w-full overflow-hidden bg-muted", className);

  if (parsed.kind === "file") {
    return (
      <div className={frame}>
        {variant === "cover" ? (
          <CoverVideo src={withBase(parsed.src)} poster={withBase(video.poster)} title={video.title} />
        ) : (
          <video
            src={withBase(parsed.src)}
            poster={withBase(video.poster)}
            className="size-full object-cover"
            controls
            playsInline
            preload="metadata"
            aria-label={video.title}
          />
        )}
      </div>
    );
  }

  const embedSrc =
    parsed.kind === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${parsed.id}?autoplay=1&rel=0`
      : `https://player.vimeo.com/video/${parsed.id}?autoplay=1&dnt=1`;

  if (active) {
    return (
      <div className={frame}>
        <iframe
          src={embedSrc}
          title={video.title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className={cn(frame, "group block cursor-pointer text-left")}
      aria-label={`Play video: ${video.title}`}
    >
      {video.poster ? (
        <img
          src={withBase(video.poster)}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="size-full bg-linear-to-br from-primary/30 via-muted to-primary/10" />
      )}
      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
      <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-white/30 transition-transform group-hover:scale-110 group-focus-visible:scale-110">
        <Play className="ml-0.5 size-6 fill-current" aria-hidden="true" />
      </span>
      <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-black/70 to-transparent px-4 pb-3 pt-8 text-sm font-medium text-white">
        {video.title}
      </span>
    </button>
  );
}

/**
 * Silent looping preview. It only starts playing when the visitor hasn't
 * asked their device to reduce motion; otherwise it shows a still frame with
 * controls so they can play it themselves.
 */
function CoverVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(query.matches);
      el.muted = true;
      if (query.matches) el.pause();
      else void el.play().catch(() => {});
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      className="size-full object-cover"
      muted
      loop
      playsInline
      controls={reduced}
      preload="metadata"
      aria-label={title}
    />
  );
}
