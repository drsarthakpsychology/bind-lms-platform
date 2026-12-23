import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { readFlags } from "@/lib/flags";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { VIEW_MODE_COOKIE } from "@/app/(dashboard)/view-mode-constants";
import { blocksFor } from "./look";
import { uiV2For } from "./v2";

/**
 * What the signed-in account may open, for the v2 hub screens (Learn,
 * Practise, Me): the same inputs the layout gives the menu. Null when there is
 * no session (the layout has already redirected).
 */
export const loadNavAccess = cache(async () => {
  const session = await getSession();
  if (session.status !== "ok") return null;
  const { profile } = session;
  // The flags, the view-as-student cookie and the student's blocks do not
  // depend on each other: read them together.
  const [flags, jar, blocks] = await Promise.all([
    readFlags(),
    cookies(),
    profile.role === "student" ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] }),
  ]);
  const preview = profile.role === "admin" && jar.get(VIEW_MODE_COOKIE)?.value === "student";
  return {
    profile,
    preview,
    v2: uiV2For(flags, profile.role),
    blocks: blocksFor(flags, profile.role),
    access: {
      scope: (preview || profile.role === "admin" ? "full" : profile.scope) as "full" | "lectures_only",
      showStudy: flags.learn === "unlocked",
      blocked: blockedList(blocks),
      flags: flags as Record<string, string>,
    },
  };
});
