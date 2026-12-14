// Shared by the server (Drive listing) and the browser (filters, cards, modal).

export const CATEGORIES = [
  { id: "cinematic", label: "Cinematic Videos" },
  { id: "wedding", label: "Wedding Films" },
  { id: "event", label: "Event Videos" },
  { id: "automobile", label: "Automobile Shoots" },
  { id: "reels", label: "Social Media Reels" },
  { id: "photography", label: "Photography" },
  { id: "other", label: "Other Projects" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type Project = {
  id: string;
  title: string;
  category: CategoryId;
  kind: "video" | "image";
  createdAt: string | null;
  durationMs: number | null;
  description: string;
  featured: boolean;
  width: number | null;
  height: number | null;
  /** Set only in development, on a pinned file that visitors cannot open yet. */
  notPublic?: boolean;
};

export type PortfolioPayload = {
  projects: Project[];
  updatedAt: string;
  drive: "connected" | "not_configured" | "error";
};

// The word before "__" in a file name decides the category.
const PREFIXES: Record<string, CategoryId> = {
  cinematic: "cinematic",
  cinema: "cinematic",
  wedding: "wedding",
  weddings: "wedding",
  event: "event",
  events: "event",
  automobile: "automobile",
  automobiles: "automobile",
  auto: "automobile",
  car: "automobile",
  cars: "automobile",
  bike: "automobile",
  reel: "reels",
  reels: "reels",
  social: "reels",
  shorts: "reels",
  photo: "photography",
  photos: "photography",
  photography: "photography",
  portrait: "photography",
  other: "other",
};

const tidy = (text: string) => text.replace(/_+/g, " ").replace(/\s+/g, " ").trim();

export function categoryLabel(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Other Projects";
}

/** "Featured__Wedding__Sangeet_Night.mp4" gives a featured wedding film titled "Sangeet Night". */
export function parseFileName(name: string, kind: Project["kind"]) {
  const parts = name.replace(/\.[a-z0-9]{2,5}$/i, "").split("__");
  const featured = parts.length > 1 && parts[0].trim().toLowerCase() === "featured";
  if (featured) parts.shift();

  const prefix = parts.length > 1 ? PREFIXES[parts[0].trim().toLowerCase()] : undefined;
  if (prefix) parts.shift();

  const category: CategoryId = prefix ?? (kind === "image" ? "photography" : "other");
  const title = tidy(parts.join(" ")) || categoryLabel(category).split(" ")[0];
  return { title, category, featured };
}

export function formatDuration(ms: number | null) {
  if (!ms || ms < 0) return null;
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Accepts a bare id or a pasted Drive link. */
export function extractDriveId(input: string) {
  const value = input.trim();
  return value.match(/(?:folders|d)\/([\w-]+)/)?.[1] ?? value.match(/[?&]id=([\w-]+)/)?.[1] ?? value;
}

export const previewUrl = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
export const viewUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;
export const thumbnailUrl = (id: string, width = 1280) =>
  `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;

export const newestFirst = (a: Project, b: Project) =>
  (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
