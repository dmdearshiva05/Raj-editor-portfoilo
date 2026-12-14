import "server-only";
import { pinnedProjects } from "@/data/pinned-projects";
import { createDriveClient, driveConfig, listFolder } from "./google-drive";
import { createPortfolioService } from "./portfolio-service";
import { parseFileName, viewUrl, type Project } from "./portfolio-utils";

type PublicFile =
  | { state: "public"; name: string | null }
  | { state: "private" | "missing" | "unknown" };

const decodeEntities = (text: string) =>
  text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Asks Drive, without credentials, what a visitor would get. */
async function inspectPublicFile(id: string): Promise<PublicFile> {
  try {
    // No cache option: "no-store" would force the whole page to render on every visit.
    const res = await fetch(viewUrl(id), { redirect: "manual", signal: AbortSignal.timeout(6000) });
    if (res.status === 200) {
      const html = await res.text();
      const name =
        html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ??
        html.match(/<title>(.+?) - Google Drive<\/title>/)?.[1];
      return { state: "public", name: name ? decodeEntities(name) : null };
    }
    if (res.status === 404) return { state: "missing" };
    const toSignIn = res.headers.get("location")?.includes("accounts.google.com");
    if (res.status === 401 || res.status === 403 || toSignIn) return { state: "private" };
    return { state: "unknown" };
  } catch {
    return { state: "unknown" };
  }
}

async function loadPinned(): Promise<Project[]> {
  const projects = await Promise.all(
    pinnedProjects.map(async (pin): Promise<Project | null> => {
      const file = await inspectPublicFile(pin.driveId);
      if (file.state === "missing") return null;
      // Visitors never see a video they cannot play. In development it shows with a warning.
      if (file.state === "private" && process.env.NODE_ENV === "production") return null;

      const name = file.state === "public" ? file.name : null;
      const kind = name && /\.(jpe?g|png|webp|gif|heic)$/i.test(name) ? "image" : "video";
      const parsed = name ? parseFileName(name, kind) : null;

      return {
        id: pin.driveId,
        title: pin.title || parsed?.title || "Featured video",
        category: pin.category ?? parsed?.category ?? "other",
        kind,
        createdAt: null,
        durationMs: null,
        description: "",
        featured: pin.featured ?? true,
        width: null,
        height: null,
        ...(file.state === "private" && { notPublic: true }),
      };
    }),
  );
  return projects.filter((p): p is Project => p !== null);
}

const config = driveConfig(process.env);

export const getPortfolio = createPortfolioService({
  loadDrive: config ? () => listFolder(createDriveClient(config), config.folderId) : null,
  loadPinned,
  // Server log only. Visitors get a plain "could not refresh" state.
  onError: (error) => console.error("[portfolio]", error instanceof Error ? error.message : error),
});
