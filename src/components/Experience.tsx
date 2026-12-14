import { Download } from "lucide-react";
import { hasResume, links, profile } from "@/data/profile";
import Reveal from "./Reveal";

export default function Experience() {
  const { role } = profile;
  return (
    <section id="experience" className="section bg-surface">
      <div className="shell">
        <Reveal>
          <h2 className="title title-section max-w-[19ch]">My professional journey.</h2>
        </Reveal>

        <Reveal className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <p className="title text-[clamp(5rem,14vw,11rem)] text-accent">
            {profile.experienceYears}
            <span className="ml-3 text-[0.4em] text-ink">years</span>
          </p>

          <div>
            <h3 className="title text-[clamp(2rem,4vw,3.25rem)] leading-[1.08]!">{role.title}</h3>
            <p className="mt-2 text-muted">Experience: {role.duration}</p>
            <ol className="mt-8 border-l border-line">
              {role.responsibilities.map((item) => (
                <li key={item} className="relative py-3 pl-8 text-lg">
                  <span aria-hidden className="absolute left-0 top-[1.55rem] h-px w-5 bg-accent" />
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <Reveal className="mt-12 flex flex-wrap items-end justify-between gap-8 border-t border-line pt-8">
          <dl className="flex flex-wrap gap-x-16 gap-y-5">
            <div>
              <dt className="text-sm text-muted">Education</dt>
              <dd className="title title-item">{profile.education}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Languages</dt>
              <dd className="title title-item">{profile.languages.join(", ")}</dd>
            </div>
          </dl>
          {hasResume && (
            <a href={links.resume} download className="btn btn-primary uppercase">
              <Download aria-hidden className="size-4" />
              Download resume
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}
