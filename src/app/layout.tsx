import type { Metadata, Viewport } from "next";
import { Archivo, Manrope } from "next/font/google";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { profile, siteUrl } from "@/data/profile";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const body = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

const { seoTitle: title, seoDescription: description } = profile;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "Rajvardhan",
    "video editor Hyderabad",
    "cinematographer Hyderabad",
    "photographer Hyderabad",
    "wedding films",
    "event videography",
    "automobile shoots",
    "social media reels editor",
    "colour grading",
    "Premiere Pro editor",
    "DaVinci Resolve",
    "freelance video editor",
  ],
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", url: "/", siteName: profile.name, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#0d0a08", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: ["Video Editor", "Cinematographer", "Photographer"],
  url: siteUrl,
  image: `${siteUrl}/images/rajvardhan-portrait.jpg`,
  email: profile.email,
  telephone: profile.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: profile.city,
    addressRegion: profile.region,
    addressCountry: "IN",
  },
  knowsAbout: profile.skills,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#about" className="btn btn-primary sr-only focus:not-sr-only focus:fixed! focus:left-3 focus:top-3 focus:z-[70]">
          Skip to content
        </a>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
