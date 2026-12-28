import { CALL } from "@/components/front/words";
import { saveCallRequest } from "@/lib/enquiry";
import { readCall } from "@/lib/front/call-request";
import { frontView, readFacts } from "@/lib/front/facts";
import { rateLimitResult } from "@/lib/rate-limit";

export const runtime = "nodejs";

const HOUR = 3_600_000;
const phone = async () => frontView(await readFacts(), Date.now()).phone.text;

/**
 * POST /api/front/call: "Ask for a call" on the homepage and on /waitlist. A name, a number
 * and in person or online; no email. It lands in the admin's enquiries with a
 * notice on his phone. The homepage's script reads the JSON; without a script
 * the browser itself posts the form and gets a small page with the same words.
 */
export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const answer = async (status: number, body: { ok: boolean; error?: string; field?: string; away?: true }) =>
    wantsJson
      ? Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
      : new Response(page(body.ok ? CALL.thanks : body.error && !body.away ? body.error : `${body.error ?? CALL.failed} ${await phone()}.`), { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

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
  // A robot is thanked and nothing is kept.
  if ("robot" in r) return answer(200, { ok: true });
  if ("fault" in r) return answer(400, { ok: false, ...r.fault });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  // A whole college can share one address, so the hour is generous; one number may ask three times a day.
  const byPlace = await rateLimitResult(`call:${ip}`, 12, HOUR);
  const free = byPlace === "allowed" ? await rateLimitResult(`call-number:${r.input.phone.replace(/\D/g, "")}`, 3, 24 * HOUR) : byPlace;
  // The database does not answer: say so at once, and the way that still works.
  const away = () => answer(503, { ok: false, away: true, error: CALL.away });
  if (free === "unavailable") return away();
  if (free === "limited") return answer(429, { ok: false, error: `Too many tries, so this one was not saved. Please call ${await phone()}.` });
  return (await saveCallRequest(r.input)) === "saved" ? answer(200, { ok: true }) : away();
}

const page = (text: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VIBHA</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;background:#2a37e8;color:#fff;font:600 22px/1.35 system-ui,sans-serif"><p style="margin:0;max-width:26em">${text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</p><p style="margin:0"><a href="/" style="color:#fff;display:inline-block;padding:12px 0">Back to VIBHA</a></p></body></html>`;
