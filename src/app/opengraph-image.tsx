import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name}, video editor, cinematographer and photographer in ${profile.city}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const photo = await readFile(path.join(process.cwd(), "public", "images", "rajvardhan-portrait.jpg"));

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0d0a08", color: "#f3efe9" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: 64 }}>
          <div style={{ fontSize: 80, fontWeight: 700 }}>{profile.name.toUpperCase()}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 20, fontSize: 40, color: "#eaa75b" }}>
            <span>Video Editor.</span>
            <span>Cinematographer.</span>
            <span>Photographer.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#b6aea4" }}>{profile.location}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} alt="" width={504} height={630} />
      </div>
    ),
    size,
  );
}
