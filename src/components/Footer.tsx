import { links, profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface py-12">
      <div className="shell flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="title text-5xl">{profile.name}</p>
          <p className="mt-2 text-muted">{profile.title}</p>
          <p className="text-muted">{profile.location}</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 text-sm font-semibold">
          {[
            { label: "Email", href: links.email },
            { label: "Call", href: links.phone },
            { label: "WhatsApp", href: links.whatsapp, external: true },
            { label: "Back to top", href: "#home" },
          ].map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                {...(item.external && { target: "_blank", rel: "noopener noreferrer" })}
                className="block whitespace-nowrap py-3 hover:text-accent"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="w-full text-sm text-muted">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
    </footer>
  );
}
