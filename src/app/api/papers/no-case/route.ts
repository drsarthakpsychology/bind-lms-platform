import { clinicDb } from "@/lib/clinic/db";
import { noCasePage, pageAllowed } from "@/lib/clinic/no-case-page";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitFast } from "@/lib/rate-limit-fast";

export const runtime = "nodejs";

/**
 * GET /api/papers/no-case?day=&exp=&sig=: the one page of an OPD day without a case, for apps that open a PDF before
 * they decide. No sign-in here: the signed address was given to an admin for this one day (src/lib/clinic/no-case-page.ts).
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const day = q.get("day") ?? "";
  const no = (status: number, text: string) => new Response(text, { status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
  if (!isUuid(day) || !pageAllowed(day, Number(q.get("exp")), q.get("sig") ?? "", Date.now())) return no(403, "This link has expired. Open it again.");
  if (!rateLimitFast(`no-case-page:${day}`, 30)) return no(429, "Too many tries. Wait a minute, then try again.");
  const pdf = await noCasePage(clinicDb(), day);
  if (!pdf) return no(404, "The student took this back.");
  return new Response(Buffer.from(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": "inline; filename=\"no-case.pdf\"", "Cache-Control": "private, no-store" } });
}
