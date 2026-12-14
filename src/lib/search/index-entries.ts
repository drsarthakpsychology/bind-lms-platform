import "server-only";
import { medicinePaletteEntries, modulePaletteEntries, referencePaletteEntries, visibleEntries, type PaletteEntry } from "./palette";
import { MODULES } from "@/lib/study";
import { MEDS } from "@/lib/meds";
import { referenceIndex } from "@/lib/reference/data";
import { blockedBy } from "@/lib/access/features";
import { lectureOnlyAllowed } from "@/lib/auth/scope";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";

/**
 * The heavy part of the search list: every Study module, every medicine, the
 * Quick Reference and, for admins, every student. Built on the server and sent
 * once, when search first opens (/api/search/index), instead of with every
 * signed-in page. The menu places (STATIC_ENTRIES) stay in the page, so search
 * is usable at once. Same rules as the menu: switches, the sections switched
 * off for this student, a lecture-only account's reach, admin rows to admins.
 *
 * The raw journal-article Case library is not searched: it stays off
 * (Practice tools review, Nov 2026), and reading its 37 MB file was costly.
 */
export async function searchIndexEntries({
  isAdmin,
  flags,
  blocked,
  scope,
}: {
  /** Admin side of the site (not an admin previewing the student side). */
  isAdmin: boolean;
  flags: Record<string, string>;
  blocked: string[];
  scope: "full" | "lectures_only";
}): Promise<PaletteEntry[]> {
  const students: PaletteEntry[] = isAdmin ? await studentPaletteEntries() : [];

  let reference: PaletteEntry[] = [];
  if (flags.learn === "unlocked") {
    try {
      reference = referencePaletteEntries(referenceIndex({ full: false }));
    } catch {
      reference = []; // search still works without the Quick Reference
    }
  }
  // Study modules and medicines: what the top bar promises ("lectures, topics, medicines").
  const topics = [...modulePaletteEntries(MODULES), ...medicinePaletteEntries(MEDS)];
  // A lecture-only account is offered only what it can open.
  const allowed = !isAdmin && scope === "lectures_only" ? lectureOnlyAllowed : undefined;
  return visibleEntries([...topics, ...students, ...reference], { flags, isAdmin, allowed, blocked: (href) => Boolean(blockedBy(href, blocked)) });
}

/**
 * One light query (5 columns), NOT loadRoster(), which runs ~10 queries plus
 * the activity rollup. Admins type a name, roll number or email to jump to
 * the student's profile.
 */
async function studentPaletteEntries(): Promise<PaletteEntry[]> {
  try {
    const admin = createAdminClient();
    const { data } = await allRows(() => admin.from("profiles").select("id, email, name, roll_number, mobile_number").eq("role", "student").order("id"));
    return (data ?? []).map((p) => {
      const email = String(p.email ?? "");
      const roll = (p.roll_number as string | null) ?? null;
      const mobile = (p.mobile_number as string | null) ?? null;
      return {
        id: `st-${p.id}`,
        label: String(p.name ?? "").trim() || email.split("@")[0],
        hint: `${roll ?? "No roll no."} · ${email}`,
        href: `/admin/students/${p.id}`,
        group: "Students" as const,
        keywords: [email, roll ?? "", mobile ?? "", "student"].filter(Boolean).map((k) => k.toLowerCase()),
      };
    });
  } catch {
    return []; // search still works without the student list
  }
}
