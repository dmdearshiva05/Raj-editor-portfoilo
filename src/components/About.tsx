import Image from "next/image";
import { profile } from "@/data/profile";
import Reveal from "./Reveal";

export default function About() {
  return (
    <section id="about" className="section bg-surface">
      <div className="shell">
        <Reveal>
          <h2 className="title title-section max-w-[19ch]">The person behind the frame.</h2>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          <Reveal className="relative self-start lg:sticky lg:top-28">
            <Image
              src="/images/rajvardhan-at-desk.jpg"
              alt="Rajvardhan seated at a desk beside a monitor and keyboard"
              width={945}
              height={1080}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full brightness-[0.92] contrast-[1.04]"
            />
            <span aria-hidden className="corners -inset-3">
              <i />
              <i />
              <i />
              <i />
            </span>
          </Reveal>

          <div>
            <Reveal>
              {profile.about.map((paragraph) => (
                <p key={paragraph} className="mb-5 max-w-[62ch] text-lg first:text-xl first:text-ink text-muted">
                  {paragraph}
                </p>
              ))}
              <p className="mt-8 max-w-[58ch] border-t border-line pt-6 font-semibold">{profile.objective}</p>
            </Reveal>

            <Reveal className="mt-10">
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {profile.highlights.map((item) => (
                  <li key={item} className="title title-item border-b border-line py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <dl className="mt-12 grid grid-cols-3 gap-4">
              {profile.stats.map((stat, i) => (
                <Reveal key={stat.value} delay={i * 0.1} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-sm text-muted">{stat.label}</dt>
                  <dd className="title text-[clamp(3.5rem,8vw,6rem)] text-accent">{stat.value}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
