import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const getSchema = z.object({
  sessionId: z.string().uuid(),
});

/**
 * GET /api/practice/roleplay/messages?sessionId=…: poll the thread.
 * RLS restricts reads to participants. Returns messages oldest-first.
 */
export async function GET(req: Request) {
  const supabase = await createClient();
  const access = await requireStudentApi({ path: "/practice/role-play", flag: "peer_roleplay" });
  if (!access.ok) return access.response;
  const profile = access.profile;
  const user = profile;

  const url = new URL(req.url);
  const parsed = getSchema.safeParse({ sessionId: url.searchParams.get("sessionId") });
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  // The rate limit and the read run together; an over-limit poll still gets only the 429.
  const [allowed, { data: messages, error }] = await Promise.all([
    rateLimit(`roleplay:list:${user.id}`, 60),
    supabase.from("pair_messages").select("id, sender_id, content, created_at").eq("session_id", parsed.data.sessionId).order("created_at", { ascending: true }).limit(200),
  ]);
  if (!allowed) return NextResponse.json({ error: "slow down" }, { status: 429 });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ messages: messages ?? [] });
}
