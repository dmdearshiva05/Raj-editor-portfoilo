"use client";

import { Clapperboard, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { links } from "@/data/profile";
import { CATEGORIES, type CategoryId, type PortfolioPayload } from "@/lib/portfolio-utils";
import Reveal from "./Reveal";
import VideoCard from "./VideoCard";
import VideoModal from "./VideoModal";

const REFRESH_MS = 5 * 60 * 1000;
type Filter = "all" | CategoryId;

function ago(iso: string, now: number) {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} days ago`;
}

export default function Portfolio({ initial }: { initial: PortfolioPayload }) {
  const [data, setData] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<{ id: string; portrait: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [now, setNow] = useState(0);
  const lastCheck = useRef(0);

  const refresh = useCallback(async (force = false) => {
    lastCheck.current = Date.now();
    setBusy(true);
    try {
      const res = await fetch(`/api/portfolio-videos${force ? "?refresh=1" : ""}`, {
        cache: force ? "no-store" : "default",
      });
      if (!res.ok) throw new Error(String(res.status));
      setData((await res.json()) as PortfolioPayload);
      setOffline(false);
    } catch {
      setOffline(true); // keep showing what we already have
    } finally {
      setBusy(false);
      setNow(Date.now());
    }
  }, []);

  // New uploads appear without a redeploy: on load, every five minutes, and on returning to the tab.
  useEffect(() => {
    setNow(Date.now());
    refresh();
    const poll = window.setInterval(() => !document.hidden && refresh(), REFRESH_MS);
    const clock = window.setInterval(() => setNow(Date.now()), 30_000);
    const onVisible = () => {
      if (!document.hidden && Date.now() - lastCheck.current > REFRESH_MS) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(poll);
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const { projects } = data;
  const flagged = projects.filter((p) => p.featured);
  // With nothing marked as featured, the newest upload takes the spot.
  const featured = filter === "all" ? (flagged.length ? flagged : projects.slice(0, 1)).slice(0, 2) : [];
  const rest =
    filter === "all"
      ? projects.filter((p) => !featured.includes(p))
      : projects.filter((p) => p.category === filter);
  const visible = [...featured, ...rest];
  const openIndex = open ? visible.findIndex((p) => p.id === open.id) : -1;
  const current = open ? projects.find((p) => p.id === open.id) : undefined;

  const step = (direction: 1 | -1) => {
    const next = visible[(openIndex + direction + visible.length) % visible.length];
    setOpen({ id: next.id, portrait: Boolean(next.height && next.width && next.height > next.width) });
  };

  const count = (id: Filter) => (id === "all" ? projects.length : projects.filter((p) => p.category === id).length);
  const problem = offline || data.drive === "error";

  return (
    <section id="portfolio" className="section">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="title title-section">Selected work.</h2>
            <p className="mt-4 max-w-[52ch] text-lg text-muted">
              A collection of visual stories, creative edits and cinematic moments.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <p role="status" className="text-sm text-muted">
              {problem ? "Could not refresh just now" : now ? `Last updated ${ago(data.updatedAt, now)}` : "Checking for new work"}
            </p>
            <button type="button" onClick={() => refresh(true)} disabled={busy} className="btn btn-ghost">
              <RefreshCw aria-hidden className={`size-4 ${busy ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </Reveal>

        <div role="group" aria-label="Filter projects by category" className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] lg:mx-0 lg:flex-wrap lg:px-0">
          {([{ id: "all", label: "All Work" }, ...CATEGORIES] as const).map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filter === c.id}
              onClick={() => setFilter(c.id)}
              className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-muted transition-colors hover:border-edge hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink"
            >
              {c.label}
              {count(c.id) > 0 && <span className="text-xs tabular-nums opacity-75">{count(c.id)}</span>}
            </button>
          ))}
        </div>

        {projects.some((p) => p.notPublic) && (
          <p className="mt-6 rounded-sm border border-accent px-4 py-3 text-sm">
            <strong className="text-accent">Note for you, not shown on the live site:</strong> a video below is private on
            Google Drive, so visitors cannot see it. In Drive choose Share, then General access, then “Anyone with the
            link” as Viewer.
          </p>
        )}

        {featured.length > 0 && (
          <div className="mt-10">
            <h3 className="title title-item text-muted">Featured work</h3>
            <div className={`mt-5 grid gap-x-6 gap-y-10 ${featured.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {featured.map((p) => (
                <Reveal key={p.id}>
                  <VideoCard project={p} featured wide={featured.length === 1} now={now} onOpen={(portrait) => setOpen({ id: p.id, portrait })} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {rest.length > 0 && (
          <motion.ul layout className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {rest.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.05 }}
                >
                  <VideoCard project={p} now={now} onOpen={(portrait) => setOpen({ id: p.id, portrait })} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}

        {visible.length === 0 && (
          <div className="relative mt-10 grid place-items-center px-6 py-20 text-center">
            <span aria-hidden className="corners inset-0">
              <i />
              <i />
              <i />
              <i />
            </span>
            <Clapperboard aria-hidden className="size-12 text-accent" strokeWidth={1.25} />
            {projects.length === 0 ? (
              <>
                <p className="title title-item mt-5">New work is on the way</p>
                <p className="mt-3 max-w-[48ch] text-muted">
                  {data.drive === "not_configured"
                    ? "Connect the Google Drive portfolio folder and the videos appear here automatically."
                    : data.drive === "error"
                      ? "The portfolio could not be loaded right now. Please try Refresh in a moment."
                      : "Videos added to the portfolio folder appear here automatically."}
                </p>
                <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6">
                  Ask for work samples
                </a>
              </>
            ) : (
              <>
                <p className="title title-item mt-5">Nothing in this category yet</p>
                <button type="button" onClick={() => setFilter("all")} className="btn btn-ghost mt-6">
                  Show all work
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && current && (
          <VideoModal
            project={current}
            portrait={open.portrait}
            onClose={() => setOpen(null)}
            onStep={visible.length > 1 ? step : undefined}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
