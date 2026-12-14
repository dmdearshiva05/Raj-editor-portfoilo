// Every personal detail on the site lives in this file. Edit here, not in the components.

export const profile = {
  name: "Rajvardhan",
  honorific: "Mr",
  title: "Video Editor | Cinematographer | Photographer",
  city: "Hyderabad",
  region: "Telangana",
  country: "India",
  location: "Hyderabad, Telangana, India",
  phoneDisplay: "+91 8885736608",
  phone: "+918885736608",
  whatsapp: "918885736608",
  email: "merajvardhan1999@gmail.com",
  experienceYears: 5,
  seoTitle: "Rajvardhan | Professional Video Editor, Cinematographer & Photographer in Hyderabad",
  seoDescription:
    "Explore the portfolio of Rajvardhan, a professional video editor, cinematographer and photographer with 5 years of experience in cinematic films, wedding videos, automobile shoots and social media content.",
  heroFacts: [
    "Based in Hyderabad, India.",
    "5 Years of Creative Experience.",
    "Available for Full-Time Opportunities & Freelance Projects.",
  ],
  stats: [
    { value: "05+", label: "Years of experience" },
    { value: "07", label: "Editing software tools" },
    { value: "02", label: "Camera brands: Sony and Canon" },
  ],
  statement: "Creating cinematic visuals, meaningful stories and content that makes an impact.",
  about: [
    "I'm Rajvardhan, a photographer, cinematographer and video editor in Hyderabad. For five years I have made visual content for freelance and studio projects: wedding and event photography, automobile shoots, cinematic videos and social media reels.",
    "I pay attention to how a frame is lit, how the camera moves and how the colour sits, because that is what makes a moment feel the way it did.",
  ],
  objective:
    "My aim is to work as a professional photographer, cinematographer and video editor, creating high-quality visual content and cinematic stories.",
  highlights: [
    "Photography",
    "Cinematography",
    "Video editing",
    "Weddings and events",
    "Automobile shoots",
    "Social media reels",
    "Lighting",
    "Colour grading",
  ],
  skills: [
    "Photography & Portrait Photography",
    "Cinematography & Videography",
    "Wedding & Event Photography",
    "Product & Automobile Photography",
    "Reels Shooting & Editing",
    "Camera Handling & Lighting",
    "Colour Grading",
  ],
  software: [
    { mark: "Pr", name: "Adobe Premiere Pro", use: "Cutting, assembly and final delivery" },
    { mark: "Ae", name: "Adobe After Effects", use: "Motion graphics and visual effects" },
    { mark: "Dv", name: "DaVinci Resolve", use: "Colour correction and grading" },
    { mark: "Lr", name: "Adobe Lightroom", use: "Photo colour and batch editing" },
    { mark: "Ps", name: "Adobe Photoshop", use: "Retouching and compositing" },
    { mark: "Cc", name: "CapCut", use: "Fast short-form edits for reels" },
    { mark: "Fc", name: "Final Cut Pro", use: "Video editing on the Mac" },
  ],
  cameras: ["Sony", "Canon"],
  role: {
    title: "Company Photographer & Video Editor",
    duration: "5 Years",
    responsibilities: [
      "Created photo and video content for freelance and studio assignments.",
      "Worked on wedding photography, event coverage and automobile shoots.",
      "Produced cinematic videos and social media reels.",
    ],
  },
  education: "B.Com Computer",
  languages: ["Telugu", "English (Basic)"],
  recruitment: "Open to Video Editing Roles, Creative Studio Opportunities and Freelance Collaborations.",
} as const;

export const links = {
  email: `mailto:${profile.email}`,
  phone: `tel:${profile.phone}`,
  whatsapp: `https://wa.me/${profile.whatsapp}`,
  resume: "/assets/resume.pdf",
};

/** Set at build time by next.config.ts when public/assets/resume.pdf exists. */
export const hasResume = process.env.NEXT_PUBLIC_HAS_RESUME === "1";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
