import { Camera, Car, Clapperboard, Gem, Smartphone, Video } from "lucide-react";
import Reveal from "./Reveal";

// Sizes follow the job being sought: editing and camera work first.
const SERVICES = [
  {
    icon: Clapperboard,
    name: "Video Editing",
    text: "Cinematic editing, professional cuts, transitions, storytelling and final video production.",
    span: "lg:col-span-4",
  },
  {
    icon: Video,
    name: "Cinematography",
    text: "Camera operation, lighting, framing and cinematic video shooting.",
    span: "lg:col-span-2",
  },
  {
    icon: Gem,
    name: "Wedding & Event Films",
    text: "Wedding videos, event highlights and memorable visual storytelling.",
    span: "lg:col-span-2",
  },
  {
    icon: Car,
    name: "Automobile & Product Videos",
    text: "Automobile shoots, product visuals and promotional content.",
    span: "lg:col-span-2",
  },
  {
    icon: Smartphone,
    name: "Social Media Content",
    text: "Instagram reels, short-form videos and engaging digital content.",
    span: "lg:col-span-2",
  },
  {
    icon: Camera,
    name: "Photography",
    text: "Portrait photography, event photography and product photography.",
    span: "sm:col-span-2 lg:col-span-6",
  },
];

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="shell">
        <Reveal>
          <h2 className="title title-section">What I do.</h2>
        </Reveal>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map(({ icon: Icon, name, text, span }, i) => (
            <li key={name} className={span}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <article className="group relative flex h-full min-h-60 flex-col justify-between gap-8 overflow-hidden rounded-sm border border-line p-6 transition-colors duration-300 hover:border-edge sm:p-8">
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <Icon
                    aria-hidden
                    className="size-10 text-accent transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110"
                    strokeWidth={1.4}
                  />
                  <div>
                    <h3 className="title title-item">{name}</h3>
                    <p className="mt-2 max-w-[46ch] text-muted">{text}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
