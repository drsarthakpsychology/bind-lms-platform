import { NextResponse } from "next/server";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { takePart } from "@/lib/clinic/papers/relay";
import { PART_BYTES, relayAllowed } from "@/lib/clinic/papers/relay-sign";
import { paperStore } from "@/lib/clinic/papers/storage";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitFast } from "@/lib/rate-limit-fast";

export const runtime = "nodejs";
export const maxDuration = 60;

/** The most a paper can ever be (the cohort's own limit is checked when it is handed in). */
const MOST = 20 * 1024 * 1024;

/**
 * PUT /api/papers/part?paper=&exp=&sig=&part=0&of=2: one piece of a case PDF, when the student's
 * network cannot reach the file storage. No sign-in here: the signed address was given to the
 * signed-in student for this one paper (src/lib/clinic/papers/relay-sign.ts).
 */
export async function PUT(req: Request) {
  const q = new URL(req.url).searchParams;
  const paper = q.get("paper") ?? "";
  const no = (status: number, message: string) => NextResponse.json({ ok: false, error: { message } }, { status, headers: { "Cache-Control": "no-store" } });
  if (!isUuid(paper) || !relayAllowed(paper, Number(q.get("exp")), q.get("sig") ?? "", Date.now())) return no(403, "This upload has expired. Send it again.");
  if (!rateLimitFast(`paper-part:${paper}`, 60)) return no(429, "Too many tries. Wait a minute, then try again.");
  if (Number(req.headers.get("content-length") ?? 0) > PART_BYTES) return no(413, "That piece is too big.");
  try {
    const bytes = new Uint8Array(await req.arrayBuffer());
    const done = await takePart(clinicDb(), paperStore(), paper, Number(q.get("part") ?? NaN), Number(q.get("of") ?? NaN), bytes, MOST);
    return NextResponse.json({ ok: true, data: done }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof ApiFail) return e.response();
    console.error("paper part failed:", e instanceof Error ? e.message : "unknown");
    return no(500, "That did not work because of a problem on our side. Try again in a minute.");
  }
}
