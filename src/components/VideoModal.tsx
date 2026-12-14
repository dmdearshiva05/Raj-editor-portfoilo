"use client";

import { ChevronLeft, ChevronRight, ExternalLink, LoaderCircle, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { categoryLabel, previewUrl, thumbnailUrl, viewUrl, type Project } from "@/lib/portfolio-utils";

export default function VideoModal({
  project,
  portrait,
  onClose,
  onStep,
}: {
  project: Project;
  portrait: boolean;
  onClose: () => void;
  /** Absent when there is only one project to show. */
  onStep?: (direction: 1 | -1) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Read during the first render, before anything inside the dialog can take focus.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  // showModal() gives focus trapping and makes the page behind inert.
  useEffect(() => {
    dialog.current?.showModal();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [opener]);

  const date = project.createdAt
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(project.createdAt))
    : null;
  // Width that keeps the whole player inside 70% of the screen height.
  const frame = portrait
    ? "aspect-[9/16] w-[min(100%,calc(70svh*9/16))]"
    : "aspect-video w-[min(100%,calc(70svh*16/9))]";

  return (
    <motion.dialog
      ref={dialog}
      aria-label={project.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The browser can close a dialog on a repeated Escape; keep React in step.
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep?.(1);
        if (e.key === "ArrowLeft") onStep?.(-1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-scrim p-3 text-ink backdrop:bg-transparent sm:p-6"
    >
      <motion.div
        initial={{ y: 28, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        // Clicks in the empty space around the panel close the viewer.
        onClick={(e) => e.target === e.currentTarget && onClose()}
        className="mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center gap-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="title title-item">{project.title}</h3>
            <p className="text-sm text-muted">
              {categoryLabel(project.category)}
              {date && <time dateTime={project.createdAt!}>, added {date}</time>}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" autoFocus className="btn btn-ghost w-12 shrink-0 px-0!">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div key={project.id} className={`relative mx-auto overflow-hidden rounded-sm bg-surface ${project.kind === "video" ? frame : "w-full"}`}>
          {project.kind === "video" ? (
            <>
              <LoaderCircle aria-hidden className="absolute left-1/2 top-1/2 -ml-4 -mt-4 size-8 animate-spin text-muted" />
              <iframe
                src={previewUrl(project.id)}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full border-0"
              />
            </>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbnailUrl(project.id, 2000)} alt={project.title} referrerPolicy="no-referrer" className="mx-auto max-h-[70svh] w-auto max-w-full" />
          )}
        </div>

        {project.description && <p className="mx-auto max-w-[65ch] text-center text-muted">{project.description}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <a href={viewUrl(project.id)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <ExternalLink aria-hidden className="size-4" />
            Open in Google Drive
          </a>
          {onStep && (
            <div className="flex gap-3">
              <button type="button" onClick={() => onStep(-1)} className="btn btn-ghost">
                <ChevronLeft aria-hidden className="size-4" />
                Previous
              </button>
              <button type="button" onClick={() => onStep(1)} className="btn btn-ghost">
                Next
                <ChevronRight aria-hidden className="size-4" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.dialog>
  );
}
