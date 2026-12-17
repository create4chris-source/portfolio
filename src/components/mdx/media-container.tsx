/* eslint-disable @next/next/no-img-element */
import { withBase } from "@/lib/utils";

interface MediaContainerProps {
  src: string;
  alt?: string;
  type?: "image" | "video";
  className?: string;
}

export function MediaContainer({
  src,
  alt = "",
  type = "image",
  className = "",
}: MediaContainerProps) {
  return (
    <div className={`not-prose my-6 flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg ring-4 ring-muted ${className}`}>
      {type === "image" ? (
        <img
          src={withBase(src)}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-center"
        />
      ) : (
        <video
          src={withBase(src)}
          className="size-full object-cover object-center"
          controls
          playsInline
          preload="metadata"
        />
      )}
    </div>
  );
}

