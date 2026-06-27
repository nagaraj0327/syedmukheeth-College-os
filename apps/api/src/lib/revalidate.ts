import { env } from "../env";

/**
 * Tells the public web app (apps/web) to regenerate its cached pages so a CMS
 * edit shows up immediately instead of after the ISR window.
 *
 * Fire-and-forget by design: an admin write must never fail or hang because the
 * web app is slow or unreachable. When `WEB_URL`/`REVALIDATE_SECRET` aren't
 * configured this is a no-op and the site falls back to time-based ISR.
 */
export function triggerRevalidate(path = "/"): void {
  const { webUrl, revalidateSecret } = env.revalidate;
  if (!webUrl || !revalidateSecret) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  fetch(`${webUrl.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-revalidate-secret": revalidateSecret,
    },
    body: JSON.stringify({ path }),
    signal: controller.signal,
  })
    .catch((err) => {
      // Log but never throw — the write already succeeded.
      console.warn("[api] revalidate trigger failed:", (err as Error)?.message ?? err);
    })
    .finally(() => clearTimeout(timeout));
}
