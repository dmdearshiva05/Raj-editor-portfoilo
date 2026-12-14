"use client";

import { Clapperboard, Image as ImageIcon, Play } from "lucide-react";
import { useCallback, useState } from "react";
import { categoryLabel, formatDuration, thumbnailUrl, type Project } from "@/lib/portfolio-utils";

const NEW_FOR_MS = 14 * 24 * 60 * 60 * 1000;

export default function VideoCard({
  project,
  onOpen,
  featured = false,
  wide = false,
  now,
}: {
  project: Project;
  onOpen: (portrait: boolean) => void;
  featured?: boolean;
  /** A lone featured project puts its title beside the picture on large screens. */
  wide?: boolean;
  /** 0 until mounted, so server and browser render the same markup. */
  now: number;
}) {
  const [failed, setFailed] = useState(false);
  const [portrait, setPortrait] = useState(Boolean(project.height && project.width && project.height > project.width));
  const source = thumbnailUrl(project.id, featured ? 1600 : 900);
  const duration = formatDuration(project.durationMs);
  const isNew = now > 0 && project.createdAt && now - Date.parse(project.createdAt) < NEW_FOR_MS;
  const Icon = project.kind === "image" ? ImageIcon : Clapperboard;

  // Also covers images that finished loading before React attached its handlers.
  const inspect = useCallback((img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    if (!img.naturalWidth) setFailed(true);
    else if (img.naturalHeight > img.naturalWidth) setPortrait(true);
  }, []);

  return (
    <button
      type="button"
      onClick={() => onOpen(portrait)}
      aria-label={`${project.kind === "image" ? "View" : "Play"} ${project.title}, ${categoryLabel(project.category)}`}
      className={`group block w-full cursor-pointer text-left ${wide ? "lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-end lg:gap-10" : ""}`}
    >
      <span className={`relative block overflow-hidden rounded-sm bg-raised ${featured ? "aspect-video" : "aspect-[4/3]"}`}>
        {failed ? (
          // No preview yet: an empty viewfinder instead of a broken image.
          <span className="absolute inset-0 bg-[linear-gradient(135deg,var(--raised),var(--surface))]">
            <span aria-hidden className="corners inset-6 text-edge!">
              <i />
              <i />
              <i />
              <i />
            </span>
            <Icon aria-hidden className="absolute left-10 top-10 size-8 text-edge" strokeWidth={1.25} />
          </span>
        ) : (
          <>
            {portrait && (
              // A vertical video sits whole on a soft copy of itself.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={source} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-2xl" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={inspect}
              src={source}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              onLoad={(e) => inspect(e.currentTarget)}
              className={`absolute inset-0 size-full ${portrait ? "object-contain" : "object-cover"}`}
            />
          </>
        )}

        <span
          aria-hidden
          className="absolute inset-0 bg-shade opacity-20 transition-opacity duration-300 group-hover:opacity-70 group-focus-visible:opacity-70"
        />
        <span
          aria-hidden
          className="corners inset-4 scale-110 opacity-0 transition duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          <i />
          <i />
          <i />
          <i />
        </span>

        {project.kind === "video" && (
          <span
            aria-hidden
            className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-ink transition-transform duration-300 ease-out group-hover:scale-110 ${featured ? "size-20" : "size-14"}`}
          >
            <Play className={`ml-0.5 fill-current ${featured ? "size-8" : "size-5"}`} />
          </span>
        )}

        {isNew && (
          <span className="absolute left-3 top-3 rounded-sm bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">New</span>
        )}
        {duration && (
          <span className="absolute bottom-3 right-3 rounded-sm bg-scrim px-2 py-0.5 text-xs font-semibold tabular-nums">
            {duration}
          </span>
        )}
        {project.notPublic && (
          <span className="absolute inset-x-0 bottom-0 bg-scrim px-3 py-2 text-xs font-semibold text-accent">
            Only you can see this. Share the file in Drive so visitors can play it.
          </span>
        )}
      </span>

      <span className={`mt-4 block min-w-0 ${wide ? "lg:mt-0 lg:border-t lg:border-line lg:pt-5" : ""}`}>
        <span
          className={`title title-item block transition-colors group-hover:text-accent ${featured ? "text-[clamp(2rem,3.6vw,3.25rem)]!" : ""}`}
        >
          {project.title}
        </span>
        <span className="mt-1 block text-sm text-muted">{categoryLabel(project.category)}</span>
      </span>
    </button>
  );
}
