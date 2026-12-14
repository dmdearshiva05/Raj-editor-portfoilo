import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// The resume button only appears when the PDF really exists. Restart or redeploy after adding it.
const hasResume = fs.existsSync(path.join(process.cwd(), "public", "assets", "resume.pdf"));

const config: NextConfig = {
  env: { NEXT_PUBLIC_HAS_RESUME: hasResume ? "1" : "" },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
