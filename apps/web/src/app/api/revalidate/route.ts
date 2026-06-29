import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

/**
 * On-demand revalidation endpoint.
 *
 * The CollegeOS API (apps/api) calls this server-to-server after every admin
 * write so CMS edits appear on the public site immediately, instead of waiting
 * for the time-based ISR window (`CONTENT_REVALIDATE_SECONDS`).
 *
 * Auth: a shared secret in the `x-revalidate-secret` header, kept server-side
 * on both ends (never exposed to the browser). When `REVALIDATE_SECRET` is not
 * configured the route is disabled and the site falls back to time-based ISR.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { revalidated: false, reason: "REVALIDATE_SECRET not configured" },
      { status: 501 }
    );
  }

  if (req.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ revalidated: false, reason: "Unauthorized" }, { status: 401 });
  }

  // Optional `{ path }` lets a caller target one route; default revalidates the
  // whole public site (everything under the root layout) which is correct since
  // shared content (branding, nav, stats) appears across many pages.
  let path = "/";
  try {
    const body = (await req.json()) as { path?: unknown };
    if (typeof body?.path === "string" && body.path.startsWith("/")) {
      path = body.path;
    }
  } catch {
    // No/invalid body — fall back to a full-site revalidation.
  }

  revalidatePath(path, "layout");

  return NextResponse.json({ revalidated: true, path, now: Date.now() });
}
