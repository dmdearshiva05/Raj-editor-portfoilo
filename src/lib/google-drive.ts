import "server-only";
import { auth, drive as createDrive } from "@googleapis/drive";
import { extractDriveId, newestFirst, parseFileName, type Project } from "./portfolio-utils.ts";

// Metadata only: the site never needs to read or change file contents.
const SCOPE = "https://www.googleapis.com/auth/drive.metadata.readonly";
const FIELDS =
  "nextPageToken, files(id, name, mimeType, createdTime, description, videoMediaMetadata, imageMediaMetadata(width, height))";
const MAX_PAGES = 5; // 500 files

type DriveFile = {
  id?: string | null;
  name?: string | null;
  mimeType?: string | null;
  createdTime?: string | null;
  description?: string | null;
  videoMediaMetadata?: { durationMillis?: string | null; width?: number | null; height?: number | null } | null;
  imageMediaMetadata?: { width?: number | null; height?: number | null } | null;
};

/** The two calls used, so tests can pass a fake. */
export type DriveLike = {
  files: {
    get(params: object, options?: object): Promise<{ data: { mimeType?: string | null } }>;
    list(
      params: { q?: string } & Record<string, unknown>,
      options?: object,
    ): Promise<{ data: { files?: DriveFile[]; nextPageToken?: string | null } }>;
  };
};

export class FolderAccessError extends Error {}

export function driveConfig(env: Record<string, string | undefined>) {
  const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const key = env.GOOGLE_PRIVATE_KEY?.trim().replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  const folderId = extractDriveId(env.GOOGLE_DRIVE_FOLDER_ID ?? "");
  // The id is placed inside a Drive query, so only id characters are allowed.
  return email && key && /^[\w-]+$/.test(folderId) ? { email, key, folderId } : null;
}

export function createDriveClient({ email, key }: { email: string; key: string }): DriveLike {
  const client = new auth.JWT({ email, key, scopes: [SCOPE] });
  return createDrive({ version: "v3", auth: client }) as unknown as DriveLike;
}

function toProject(file: DriveFile): Project | null {
  if (!file.id || !file.name) return null;
  const kind = file.mimeType?.startsWith("image/") ? "image" : "video";
  const parsed = parseFileName(file.name, kind);
  const description = file.description ?? "";
  const tagged = /#featured\b/i.test(description);
  const media = kind === "image" ? file.imageMediaMetadata : file.videoMediaMetadata;
  const duration = Number(file.videoMediaMetadata?.durationMillis);

  return {
    id: file.id,
    title: parsed.title,
    category: parsed.category,
    kind,
    createdAt: file.createdTime ?? null,
    durationMs: Number.isFinite(duration) && duration > 0 ? duration : null,
    description: description.replace(/#featured\b/gi, "").trim(),
    featured: parsed.featured || tagged,
    width: media?.width ?? null,
    height: media?.height ?? null,
  };
}

export async function listFolder(drive: DriveLike, folderId: string): Promise<Project[]> {
  const options = { timeout: 10_000 };

  // Listing a folder that is not shared returns an empty list, so check the folder first.
  try {
    const { data } = await drive.files.get(
      { fileId: folderId, fields: "id, mimeType", supportsAllDrives: true },
      options,
    );
    if (data.mimeType !== "application/vnd.google-apps.folder") {
      throw new FolderAccessError("GOOGLE_DRIVE_FOLDER_ID does not point to a folder.");
    }
  } catch (error) {
    const status = Number((error as { code?: unknown; status?: unknown }).status ?? (error as { code?: unknown }).code);
    if (status === 404 || status === 403) {
      throw new FolderAccessError("The folder is not shared with the service account, or the id is wrong.");
    }
    throw error;
  }

  const files: DriveFile[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data } = await drive.files.list(
      {
        q: `'${folderId}' in parents and trashed = false and (mimeType contains 'video/' or mimeType contains 'image/')`,
        fields: FIELDS,
        orderBy: "createdTime desc",
        pageSize: 100,
        pageToken,
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      },
      options,
    );
    files.push(...(data.files ?? []));
    pageToken = data.nextPageToken ?? undefined;
    if (!pageToken) break;
  }

  return files
    .map(toProject)
    .filter((p): p is Project => p !== null)
    .sort(newestFirst);
}
