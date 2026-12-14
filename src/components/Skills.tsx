import { Camera } from "lucide-react";
import { profile } from "@/data/profile";
import Reveal from "./Reveal";

export default function Skills() {
  return (
    <section id="skills" className="section bg-surface">
      <div className="shell">
        <Reveal>
          <h2 className="title title-section max-w-[16ch]">Tools that bring ideas to life.</h2>
        </Reveal>

        <ul className="mt-14 grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {profile.software.map((tool, i) => (
            <li key={tool.name} className="bg-surface">
              <Reveal delay={(i % 4) * 0.07} className="h-full">
                <div className="group flex h-full min-h-52 flex-col justify-between gap-6 p-5 transition-colors duration-300 hover:bg-raised sm:p-6">
                  <span aria-hidden className="title text-[clamp(3.5rem,6vw,5.5rem)] normal-case! text-edge transition-colors duration-300 group-hover:text-accent">
                    {tool.mark}
                  </span>
                  <div>
                    <h3 className="title title-item text-xl! sm:text-2xl!">{tool.name}</h3>
                    <p className="mt-1 text-sm text-muted">{tool.use}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
          <li className="bg-accent text-accent-ink">
            <Reveal delay={0.21} className="h-full">
              <div className="flex h-full min-h-52 flex-col justify-between gap-6 p-5 sm:p-6">
                <Camera aria-hidden className="size-12" strokeWidth={1.5} />
                <div>
                  <h3 className="title title-item text-xl! sm:text-2xl!">Camera experience</h3>
                  <p className="title mt-2 text-4xl sm:text-5xl">
                    {profile.cameras.map((brand) => (
                      <span key={brand} className="block">
                        {brand}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </Reveal>
          </li>
        </ul>

        <Reveal className="mt-20">
          <h3 className="title title-item text-muted">Core skills</h3>
          <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
            {profile.skills.map((skill) => (
              <li key={skill} className="title border-b border-line py-4 text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.1]!">
                {skill}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
