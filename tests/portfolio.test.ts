import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFileName, formatDuration, extractDriveId } from "../src/lib/portfolio-utils.ts";
import { listFolder, driveConfig, FolderAccessError } from "../src/lib/google-drive.ts";
import { createPortfolioService } from "../src/lib/portfolio-service.ts";
import { validateContact } from "../src/lib/contact.ts";

test("file names become titles and categories", () => {
  const cases: [string, string, string][] = [
    ["Wedding__Wedding_Cinematic_Film.mp4", "wedding", "Wedding Cinematic Film"],
    ["Automobile__Car_Cinematic_Edit.mp4", "automobile", "Car Cinematic Edit"],
    ["Reels__Instagram_Reel_Edit.mp4", "reels", "Instagram Reel Edit"],
    ["Event__Event_Highlights.mp4", "event", "Event Highlights"],
    ["Cinematic__Travel_Cinematic.mp4", "cinematic", "Travel Cinematic"],
    ["my holiday video.mov", "other", "my holiday video"],
    ["Unknown__Thing.mp4", "other", "Unknown Thing"],
    ["Wedding__.mp4", "wedding", "Wedding"],
    ["Event__Recap v1.2.mp4", "event", "Recap v1.2"],
  ];
  for (const [name, category, title] of cases) {
    const parsed = parseFileName(name, "video");
    assert.deepEqual([parsed.category, parsed.title, parsed.featured], [category, title, false], name);
  }
});

test("Featured__ prefix marks a project, images default to photography", () => {
  assert.deepEqual(parseFileName("Featured__Wedding__Haldi.mp4", "video"), {
    title: "Haldi",
    category: "wedding",
    featured: true,
  });
  assert.equal(parseFileName("IMG_2041.jpg", "image").category, "photography");
});

test("durations and folder ids", () => {
  assert.equal(formatDuration(65_000), "1:05");
  assert.equal(formatDuration(3_723_000), "1:02:03");
  assert.equal(formatDuration(null), null);
  assert.equal(extractDriveId("https://drive.google.com/drive/folders/abc_DEF-123?usp=sharing"), "abc_DEF-123");
  assert.equal(extractDriveId("  abc_DEF-123  "), "abc_DEF-123");
});

test("drive config needs all three variables and unescapes the key", () => {
  assert.equal(driveConfig({ GOOGLE_DRIVE_FOLDER_ID: "x" }), null);
  const config = driveConfig({
    GOOGLE_SERVICE_ACCOUNT_EMAIL: "a@b.iam.gserviceaccount.com",
    GOOGLE_PRIVATE_KEY: '"line1\\nline2"',
    GOOGLE_DRIVE_FOLDER_ID: "folder123",
  });
  assert.equal(config?.key, "line1\nline2");
});

const folder = { data: { id: "F", mimeType: "application/vnd.google-apps.folder" } };

test("folder listing paginates, maps fields and sorts newest first", async () => {
  const queries: string[] = [];
  const pages = [
    {
      files: [
        {
          id: "old",
          name: "Event__Old.mp4",
          mimeType: "video/mp4",
          createdTime: "2025-01-01T00:00:00Z",
          description: "Nice one #featured",
          videoMediaMetadata: { durationMillis: "65000", width: 1080, height: 1920 },
        },
      ],
      nextPageToken: "2",
    },
    { files: [{ id: "new", name: "photo.jpg", mimeType: "image/jpeg", createdTime: "2026-01-01T00:00:00Z" }] },
  ];
  const drive = {
    files: {
      get: async () => folder,
      list: async (params: { q?: string }) => {
        queries.push(params.q ?? "");
        return { data: pages[queries.length - 1] };
      },
    },
  };

  const projects = await listFolder(drive, "F");

  assert.equal(queries.length, 2);
  assert.match(queries[0], /'F' in parents and trashed = false/);
  assert.deepEqual(projects.map((p) => p.id), ["new", "old"]);
  assert.equal(projects[0].kind, "image");
  assert.equal(projects[1].durationMs, 65000);
  assert.equal(projects[1].featured, true);
  assert.equal(projects[1].description, "Nice one");
});

test("an unshared folder is an error, not an empty portfolio", async () => {
  const drive = {
    files: {
      get: async () => {
        throw Object.assign(new Error("not found"), { code: 404 });
      },
      list: async () => ({ data: { files: [] } }),
    },
  };
  await assert.rejects(listFolder(drive, "F"), FolderAccessError);
});

const project = (id: string) => ({
  id,
  title: id,
  category: "other" as const,
  kind: "video" as const,
  createdAt: null,
  durationMs: null,
  description: "",
  featured: false,
  width: null,
  height: null,
});

test("service caches, rate limits refresh, shares loads and serves stale data on failure", async () => {
  let time = 0;
  let loads = 0;
  let fail = false;
  const get = createPortfolioService({
    now: () => time,
    ttl: 60_000,
    minForce: 15_000,
    loadDrive: async () => {
      loads++;
      if (fail) throw new Error("boom");
      return [project("a")];
    },
    loadPinned: async () => [],
  });

  await Promise.all([get(), get()]);
  assert.equal(loads, 1, "concurrent calls share one load");
  time = 10_000;
  await get({ force: true });
  assert.equal(loads, 1, "forced refresh is rate limited");
  time = 20_000;
  await get({ force: true });
  assert.equal(loads, 2);

  fail = true;
  time = 100_000;
  const stale = await get();
  assert.equal(stale.drive, "error");
  assert.deepEqual(stale.projects.map((p) => p.id), ["a"]);
});

test("pinned projects merge with drive files without duplicates", async () => {
  const get = createPortfolioService({
    loadDrive: async () => [project("a")],
    loadPinned: async () => [
      { ...project("a"), featured: true },
      { ...project("b"), featured: true },
    ],
  });
  const { projects, drive } = await get();
  assert.equal(drive, "connected");
  assert.deepEqual(projects.map((p) => [p.id, p.featured]).sort(), [["a", true], ["b", true]]);
});

test("without drive credentials only pinned projects are served", async () => {
  const get = createPortfolioService({ loadDrive: null, loadPinned: async () => [project("p")] });
  const result = await get();
  assert.equal(result.drive, "not_configured");
  assert.equal(result.projects.length, 1);
});

test("contact form validation", () => {
  const bad = validateContact({ name: "", email: "nope", projectType: "x", message: "hi" });
  assert.equal(bad.ok, false);
  assert.deepEqual(Object.keys(bad.errors).sort(), ["email", "message", "name", "projectType"]);

  const good = validateContact({
    name: " Asha\r\n ",
    email: "asha@example.com",
    projectType: "Wedding or event",
    message: "We need a wedding film in March.",
  });
  assert.equal(good.ok, true);
  assert.equal(good.value.name, "Asha");
});
