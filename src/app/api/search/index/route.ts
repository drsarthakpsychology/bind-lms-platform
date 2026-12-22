import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { readFlags } from "@/lib/flags";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { searchIndexEntries } from "@/lib/search/index-entries";
import { VIEW_MODE_COOKIE } from "@/app/(dashboard)/view-mode-constants";

export const runtime = "nodejs";

/**
 * GET /api/search/index : the full list behind the website's search box
 * (Study modules, medicines, Quick Reference and, on the admin side, every
 * student). Fetched once, the first time search opens, instead of being sent
 * with every signed-in page. The same rules as the shell that used to build
 * it (src/app/(dashboard)/layout.tsx): feature switches, the sections
 * switched off for this student, a lecture-only account's reach, and student
 * rows only on the admin side. The `v` query only keys the browser cache; the
 * server decides everything from the session.
 */
export async function GET() {
  const access = await requireStudentApi();
  if (!access.ok) return access.response;
  const profile = access.profile;
  if (!rateLimitFast(`web:search-index:${profile.id}`, 30)) return NextResponse.json({ error: "slow down" }, { status: 429 });

  const [flags, blocks, cookieStore] = await Promise.all([
    readFlags(),
    profile.role === "student" ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] }),
    cookies(),
  ]);
  const blocked = blockedList(blocks);
  const viewingAsStudent = cookieStore.get(VIEW_MODE_COOKIE)?.value === "student";
  const isAdmin = (profile.role === "admin" || profile.role === "view_admin") && !viewingAsStudent;
  const scope = profile.role === "admin" && viewingAsStudent ? "full" : profile.scope;

  const entries = await searchIndexEntries({ isAdmin, flags, blocked, scope });
  return NextResponse.json({ entries }, { headers: { "cache-control": "private, no-store", vary: "Cookie" } });
}
