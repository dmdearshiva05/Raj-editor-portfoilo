"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Fades and lifts its children in on scroll. The server renders them visible; only
 * blocks still below the fold are hidden after hydration, so nothing depends on JS.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(false);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });

  useIsoLayoutEffect(() => {
    if (ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) setWaiting(true);
  }, []);

  useEffect(() => {
    if (inView) setWaiting(false);
  }, [inView]);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={waiting ? { opacity: 0, y: 32 } : { opacity: 1, y: 0 }}
      transition={waiting ? { duration: 0 } : { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
