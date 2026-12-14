import { NextResponse, type NextRequest } from "next/server";
import { profile } from "@/data/profile";
import { contactText, validateContact } from "@/lib/contact";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60_000;
const LIMIT = 5;
const recent = new Map<string, number[]>();

// Per server instance. Enough to stop casual spam without a database.
function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 1000) recent.clear();
  return hits.length > LIMIT;
}

const reply = (status: number, body: object) => NextResponse.json(body, { status });

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return reply(400, { code: "invalid" });
  // Hidden field: people never fill it in.
  if (body.leave_blank) return reply(400, { code: "invalid" });

  const { ok, errors, value } = validateContact(body);
  if (!ok) return reply(422, { code: "invalid", errors });

  const key = process.env.RESEND_API_KEY;
  if (!key) return reply(503, { code: "not_configured" });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return reply(429, { code: "rate_limited" });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || profile.email],
        reply_to: value.email,
        subject: `Portfolio enquiry: ${value.projectType} from ${value.name}`,
        text: contactText(value),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] email service returned", res.status);
      return reply(502, { code: "send_failed" });
    }
  } catch (error) {
    console.error("[contact]", error instanceof Error ? error.message : error);
    return reply(502, { code: "send_failed" });
  }

  return reply(200, { ok: true });
}
