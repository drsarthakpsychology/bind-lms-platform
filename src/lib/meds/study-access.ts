import "server-only";
import { readFlags } from "@/lib/flags";
import { getSession } from "@/lib/auth/session";
import { loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { blockedBy } from "@/lib/access/features";
import { moduleById } from "@/lib/study";
import { studyModuleFor } from "./study-link";

/**
 * The Study module that teaches this medicine, when Study is open for this
 * person (switch on, a full account, Study not switched off for them).
 * Shared by the website's medicine page and the app's medicine page.
 */
export async function medicineStudyLink(med: Parameters<typeof studyModuleFor>[0]): Promise<{ href: string; title: string; moduleId: string } | null> {
  return studyLinkFor(studyModuleFor(med));
}

/** The same for a module id: the family pages name theirs. */
export async function studyLinkFor(id: string): Promise<{ href: string; title: string; moduleId: string } | null> {
  const [flags, session] = await Promise.all([readFlags(), getSession()]);
  if (flags.learn !== "unlocked" || session.status !== "ok" || session.profile.scope === "lectures_only") return null;
  const m = moduleById(id) ?? moduleById("medicine-profiles");
  if (!m) return null;
  const blocks: BlocksRead = session.profile.role === "student" ? await loadMyBlocks(session.profile.id) : { ready: true, blocked: [] };
  const off = blocks.ready ? blockedBy(`/study/${m.id}`, blocks.blocked) : "/study"; // unreadable blocks: no link
  return off ? null : { href: `/study/${m.id}`, title: m.title, moduleId: m.id };
}
