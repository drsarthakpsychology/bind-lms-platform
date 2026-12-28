import { CALL } from "@/components/front/words";
import { saveCallRequest } from "@/lib/enquiry";
import { readCall } from "@/lib/front/call-request";
import { frontView, readFacts } from "@/lib/front/facts";
import { rateLimitResult } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** The notices to the team are sent after the answer (src/lib/enquiry-notice.ts): time enough for one slow email. */
export const maxDuration = 60;

const HOUR = 3_600_000;

/**
 * POST /api/front/call: "Ask for a call" on the homepage and on /waitlist. A name, a number
 * and in person or online; no email. It lands in the admin's enquiries, with a
 * notice on his phone and an email to the team. The homepage's script reads the JSON; without a script
 * the browser itself posts the form and gets a small page with the same words.
 */
export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const answer = async (status: number, body: { ok: boolean; error?: string; field?: string; away?: true }) =>
    wantsJson
      ? Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
      : new Response(page(body.ok ? CALL.thanks : (body.error ?? CALL.failed), body.ok || body.field ? "" : await ways()), { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

  // Only our own page may post here.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && origin !== "null" && URL.canParse(origin) && new URL(origin).host !== host) return answer(403, { ok: false });
  if (Number(request.headers.get("content-length") ?? 0) > 4096) return answer(413, { ok: false });

  let raw: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 4096) return answer(413, { ok: false });
    raw = Object.fromEntries(new URLSearchParams(text));
  } catch {
    return answer(400, { ok: false });
  }
  const r = readCall(raw);
  if ("fault" in r) return answer(400, { ok: false, ...r.fault });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  // A whole college can share one address, so the hour is generous; one number may ask three times a day.
  const byPlace = await rateLimitResult(`call:${ip}`, 60, HOUR);
  let free = byPlace === "allowed" ? await rateLimitResult(`call-number:${r.input.phone.replace(/\D/g, "")}`, 3, 24 * HOUR) : byPlace;
  // Filled hidden box: kept and marked, but robots together get only a few an hour. Whoever is refused is told so.
  if (free === "allowed" && r.input.suspicious) free = await rateLimitResult("call-suspicious", 20, HOUR);
  // The database does not answer: say so at once, and the way that still works.
  const away = () => answer(503, { ok: false, away: true, error: CALL.away });
  if (free === "unavailable") return away();
  if (free === "limited") return answer(429, { ok: false, away: true, error: CALL.tooMany });
  return (await saveCallRequest(r.input)) === "saved" ? answer(200, { ok: true }) : away();
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:#fff;display:inline-block;padding:12px 24px 12px 0">${esc(text)}</a>`;
/** The two ways that work without the form. */
async function ways() {
  const v = frontView(await readFacts(), Date.now());
  return `<p style="margin:0">${link(v.whatsapp, "Write on WhatsApp")} ${link(v.phone.href, `Call ${v.phone.text}`)}</p>`;
}

const page = (text: string, more: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VIBHA</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;background:#2a37e8;color:#fff;font:600 22px/1.35 system-ui,sans-serif"><p style="margin:0;max-width:26em">${esc(text)}</p>${more}<p style="margin:0">${link("/", "Back to VIBHA")}</p></body></html>`;
