import { Download } from "lucide-react";
import Image from "next/image";
import { hasResume, links, profile } from "@/data/profile";
import Timecode from "./Timecode";

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

export default function Hero() {
  return (
    <section id="home" className="relative isolate flex min-h-svh flex-col pt-[var(--nav-h)]">
      {/* Slow studio light behind the frame */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="drift absolute -right-[10%] top-0 h-[80%] w-[70%] bg-[radial-gradient(closest-side,var(--glow-warm),transparent)]" />
        <div className="drift absolute -bottom-[10%] -left-[15%] h-[70%] w-[60%] bg-[radial-gradient(closest-side,var(--glow-cool),transparent)] [animation-delay:-11s]" />
      </div>

      <div className="shell grid flex-1 content-center items-center gap-x-12 pb-10 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] lg:pb-16 lg:pt-6">
        {/* Portrait first on phones, on the right on wide screens */}
        <div className="relative -mx-[clamp(1.25rem,4vw,3.5rem)] sm:mx-auto sm:w-full sm:max-w-md lg:order-2 lg:mr-0 lg:max-w-[min(100%,calc((100svh-10rem)*0.8))]">
          <figure className="relative max-h-[58svh] overflow-hidden sm:max-h-none">
            <div className="relative aspect-[4/5] w-full">
              <Image
                src="/images/rajvardhan-portrait.jpg"
                alt="Rajvardhan at a desk, looking into the camera"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 448px, 100vw"
                className="pull-focus object-cover brightness-[0.94] contrast-[1.04]"
              />
              {/* Focus box around the face */}
              <span aria-hidden className="corners lock-focus left-[20%] top-[9%] h-[39%] w-[36%]">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--ground)_1%,transparent_38%)] lg:bg-[linear-gradient(to_top,var(--shade),transparent_28%)]"
            />
          </figure>
          <p
            aria-hidden
            className="absolute bottom-4 right-4 hidden items-center gap-4 text-xs font-semibold text-ink lg:flex"
          >
            <span>24 fps</span>
            <Timecode />
          </p>
        </div>

        <div className="relative -mt-14 sm:-mt-10 lg:order-1 lg:mt-0">
          <h1 className="title rise whitespace-nowrap text-[clamp(3rem,17.2vw,7.5rem)] leading-[0.92] lg:text-[clamp(5rem,10.4vw,9.25rem)]">
            {profile.name}
            <span className="sr-only">, video editor, cinematographer and photographer in {profile.city}</span>
          </h1>
          <p
            className="title rise mt-3 text-[clamp(1.6rem,7vw,2.5rem)] leading-[1.08]! text-accent [font-weight:700]"
            style={delay(0.12)}
          >
            Video Editor. <br className="hidden sm:block" />
            Cinematographer. <br />
            Visual Storyteller.
          </p>
          <p className="rise mt-5 max-w-[34rem] text-lg text-muted" style={delay(0.24)}>
            “{profile.statement}”
          </p>

          <div className="rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={delay(0.34)}>
            <a href="#portfolio" className="btn btn-primary uppercase">
              View my work
            </a>
            <a href="#contact" className="btn btn-ghost uppercase">
              Let’s work together
            </a>
            {hasResume && (
              <a href={links.resume} download className="btn btn-ghost uppercase">
                <Download aria-hidden className="size-4" />
                Download resume
              </a>
            )}
          </div>

          <ul
            className="rise mt-9 grid divide-y divide-line border-y border-line text-sm sm:grid-cols-[1fr_1fr_1.5fr] sm:divide-x sm:divide-y-0"
            style={delay(0.44)}
          >
            {profile.heroFacts.map((fact) => (
              <li key={fact} className="py-3 font-semibold sm:px-4 sm:first:pl-0">
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted hover:text-ink lg:flex"
      >
        Scroll
        <span aria-hidden className="scroll-line relative block h-8 w-px overflow-hidden bg-line" />
      </a>
    </section>
  );
}
