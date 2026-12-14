"use client";

import { Check, Copy, Download, Mail, MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { hasResume, links, profile } from "@/data/profile";
import { contactText, PROJECT_TYPES, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact";
import Reveal from "./Reveal";

const EMPTY: ContactValues = { name: "", email: "", projectType: "", message: "" };

type Status =
  | { kind: "idle" | "sending" | "sent" }
  | { kind: "handoff"; reason: "not_configured" | "send_failed" | "rate_limited" };

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard blocked: the text is visible and can be selected by hand.
        }
      }}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-sm text-muted transition-colors hover:text-accent"
    >
      {copied ? <Check aria-hidden className="size-4 text-accent" /> : <Copy aria-hidden className="size-4" />}
    </button>
  );
}

export default function Contact() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const subject = `Portfolio enquiry: ${values.projectType} from ${values.name}`;
  const mailto = `${links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(contactText(values))}`;
  const whatsapp = `${links.whatsapp}?text=${encodeURIComponent(contactText(values))}`;

  const set = (key: keyof ContactValues) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setStatus({ kind: "idle" });
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const checked = validateContact(values);
    setErrors(checked.errors);
    if (!checked.ok) {
      const first = Object.keys(checked.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked.value, leave_blank: new FormData(form).get("leave_blank") }),
      });
      if (res.ok) {
        setStatus({ kind: "sent" });
        setValues(EMPTY);
        return;
      }
      const { code } = await res.json();
      if (code === "not_configured") {
        setStatus({ kind: "handoff", reason: "not_configured" });
        window.location.href = mailto;
      } else {
        setStatus({ kind: "handoff", reason: code === "rate_limited" ? "rate_limited" : "send_failed" });
      }
    } catch {
      setStatus({ kind: "handoff", reason: "send_failed" });
    }
  }

  const field = (key: keyof ContactValues) => ({
    id: `contact-${key}`,
    name: key,
    value: values[key],
    className: "field",
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
    onChange: (e: { target: { value: string } }) => set(key)(e.target.value),
  });

  const error = (key: keyof ContactValues) =>
    errors[key] && (
      <p id={`contact-${key}-error`} className="mt-1 text-sm text-danger">
        {errors[key]}
      </p>
    );

  return (
    <section id="contact" className="section">
      <div className="shell">
        <Reveal>
          <h2 className="title text-[clamp(3.75rem,11vw,10rem)] leading-[1.02]!">Have a project in mind?</h2>
          <p className="mt-4 text-xl text-muted">Let’s create something memorable together ✨</p>
        </Reveal>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          <Reveal>
            <p className="border-y border-accent py-5 text-xl font-bold">{profile.recruitment}</p>

            <address className="mt-8 not-italic">
              <p className="title title-item">{profile.name}</p>
              <p className="text-muted">{profile.location}</p>
              <p className="mt-4 flex items-center justify-between gap-2 border-b border-line">
                <a href={links.phone} className="min-w-0 py-3 text-lg font-semibold hover:text-accent">
                  {profile.phoneDisplay}
                </a>
                <CopyButton value={profile.phoneDisplay} label="phone number" />
              </p>
              <p className="flex items-center justify-between gap-2 border-b border-line">
                <a href={links.email} className="min-w-0 break-all py-3 text-lg font-semibold hover:text-accent">
                  {profile.email}
                </a>
                <CopyButton value={profile.email} label="email address" />
              </p>
            </address>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={links.email} className="btn btn-primary uppercase">
                <Mail aria-hidden className="size-4" />
                Email me
              </a>
              <a href={links.phone} className="btn btn-ghost uppercase">
                <Phone aria-hidden className="size-4" />
                Call me
              </a>
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost uppercase">
                <MessageCircle aria-hidden className="size-4" />
                WhatsApp me
              </a>
              {hasResume && (
                <a href={links.resume} download className="btn btn-ghost uppercase">
                  <Download aria-hidden className="size-4" />
                  Download resume
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form noValidate onSubmit={submit} aria-label="Send a message" className="rounded-sm bg-surface p-5 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold">
                    Name
                  </label>
                  <input {...field("name")} autoComplete="name" />
                  {error("name")}
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold">
                    Email
                  </label>
                  <input {...field("email")} type="email" autoComplete="email" />
                  {error("email")}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-projectType" className="mb-2 block text-sm font-semibold">
                  Project type
                </label>
                <select {...field("projectType")}>
                  <option value="">Choose one</option>
                  {PROJECT_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
                {error("projectType")}
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold">
                  Message
                </label>
                <textarea {...field("message")} rows={5} />
                {error("message")}
              </div>

              <input type="text" name="leave_blank" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />

              <button type="submit" disabled={status.kind === "sending"} className="btn btn-primary mt-6 w-full uppercase">
                {status.kind === "sending" ? "Sending" : "Send message"}
              </button>

              <div role="status" className="empty:hidden">
                {status.kind === "sent" && (
                  <p className="mt-4 font-semibold text-accent">Your message was sent. Thank you.</p>
                )}
                {status.kind === "handoff" && (
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="font-semibold">
                      {status.reason === "not_configured"
                        ? "Your message is ready. Press send in your email app to deliver it."
                        : status.reason === "rate_limited"
                          ? "Too many messages in a short time. Send this one directly instead."
                          : "The message could not be sent from here. Send it directly instead."}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <a href={mailto} className="btn btn-ghost">
                        Open email app
                      </a>
                      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                        Send on WhatsApp
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
