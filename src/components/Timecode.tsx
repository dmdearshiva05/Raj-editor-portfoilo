"use client";

import { useEffect, useRef } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** A camera-style counter for the time spent on the page, at 24 frames per second. */
export default function Timecode() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const frames = Math.floor(((performance.now() - start) / 1000) * 24);
      const s = Math.floor(frames / 24);
      if (ref.current) {
        ref.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frames % 24)}`;
      }
    }, 1000 / 24);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span ref={ref} className="tabular-nums">
      00:00:00:00
    </span>
  );
}
