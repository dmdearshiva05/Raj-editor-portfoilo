import { NextResponse, type NextRequest } from "next/server";
import { getPortfolio } from "@/lib/portfolio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const force = request.nextUrl.searchParams.has("refresh");
  const payload = await getPortfolio({ force });
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": force ? "no-store" : "public, max-age=0, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
