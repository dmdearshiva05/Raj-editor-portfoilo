import type { CategoryId } from "@/lib/portfolio-utils";

// Single Drive files that always appear, with or without the folder connection.
// Each file must be shared as "Anyone with the link - Viewer", or visitors will not see it.
//
// title and category are optional: leave them out and they are read from the file name.
export const pinnedProjects: {
  driveId: string;
  title?: string;
  category?: CategoryId;
  featured?: boolean;
}[] = [{ driveId: "1u9ZYkHJ2lKmycnPOoZnMB-WVbZkHLofw", featured: true }];
