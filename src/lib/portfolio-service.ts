// Caching, rate limiting and merging. No I/O of its own, so it is easy to test.
import { newestFirst, type PortfolioPayload, type Project } from "./portfolio-utils.ts";

type Options = {
  /** null when the Drive credentials are not set. */
  loadDrive: (() => Promise<Project[]>) | null;
  loadPinned: () => Promise<Project[]>;
  onError?: (error: unknown) => void;
  now?: () => number;
  ttl?: number;
  minForce?: number;
};

function merge(drive: Project[], pinned: Project[]) {
  const byId = new Map(drive.map((p) => [p.id, p]));
  for (const pin of pinned) {
    const found = byId.get(pin.id);
    // Drive knows more about a file than the pinned entry does; the pin only keeps it featured.
    byId.set(pin.id, found ? { ...found, featured: found.featured || pin.featured } : pin);
  }
  return [...byId.values()].sort(newestFirst);
}

export function createPortfolioService({
  loadDrive,
  loadPinned,
  onError,
  now = Date.now,
  ttl = 60_000,
  minForce = 15_000,
}: Options) {
  let cache: { at: number; payload: PortfolioPayload } | null = null;
  let lastGoodDrive: Project[] = [];
  let lastGoodAt: string | null = null;
  let pending: Promise<PortfolioPayload> | null = null;

  async function load(): Promise<PortfolioPayload> {
    let drive: PortfolioPayload["drive"] = loadDrive ? "connected" : "not_configured";
    const [driveResult, pinned] = await Promise.all([
      loadDrive
        ? loadDrive().catch((error) => {
            onError?.(error);
            drive = "error";
            return null;
          })
        : Promise.resolve([] as Project[]),
      loadPinned().catch((error) => {
        onError?.(error);
        return [] as Project[];
      }),
    ]);

    const stamp = new Date(now()).toISOString();
    if (driveResult) {
      lastGoodDrive = driveResult;
      lastGoodAt = stamp;
    }
    const payload = {
      projects: merge(driveResult ?? lastGoodDrive, pinned),
      updatedAt: driveResult ? stamp : (lastGoodAt ?? stamp),
      drive,
    };
    cache = { at: now(), payload };
    return payload;
  }

  return function get({ force = false } = {}): Promise<PortfolioPayload> {
    const age = cache ? now() - cache.at : Infinity;
    if (cache && age < (force ? minForce : ttl)) return Promise.resolve(cache.payload);
    pending ??= load().finally(() => {
      pending = null;
    });
    return pending;
  };
}
