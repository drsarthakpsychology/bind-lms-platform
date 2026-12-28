import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { createClient } from "@/lib/supabase/server";
import { LEGAL } from "@/lib/legal-constants";
import { ME_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { blocksMeGroups } from "@/components/navigation/blocks-config";
import { myBatchEnded } from "@/lib/cohorts/ended-server";
import { offerScan } from "@/lib/clinic/scannable";
import { myParentRow } from "@/lib/parent-yes/store";
import { loadMyWords } from "@/lib/site-facts/actions";
import { loadToday } from "../_clinic/bridge";
import { MeView } from "./me-view";

export const metadata: Metadata = { title: "Me" };

/** Scan is hidden only when today is known to be OPD only (OPD is marked by the admin). */
async function hideScan(student: boolean): Promise<boolean> {
  if (!student) return false;
  const res = await loadToday().catch(() => null);
  return !offerScan(res?.ok ? res.data : null);
}

/**
 * Me (new design): who you are, your work, help and your account, as plain
 * rows. Replaces the phone account sheet and the More drawer.
 */
export default async function MePage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  const { profile, access, preview, blocks } = nav;
  const supabase = await createClient();
  const [{ data: me }, noScan, words, parent] = await Promise.all([supabase.from("profiles").select("name").eq("id", profile.id).maybeSingle(), hideScan(profile.role === "student" && !blocks), preview ? null : loadMyWords().catch(() => null), preview ? null : myParentRow(profile)]);
  const w = words?.ok ? words.data : null;
  const name = (me?.name as string | null | undefined)?.trim() || null;
  // Blocks: the clinic has its own place, so Me holds the rest (an ended batch keeps its clinic history here).
  const groups = blocks ? blocksMeGroups({ ...access, clinic: !(await myBatchEnded()) }) : visibleGroups(ME_GROUPS, access)
    .map((g) => (noScan ? { ...g, rows: g.rows.filter((r) => r.href !== "/attendance/scan") } : g))
    .filter((g) => g.rows.length);
  const whatsapp = `https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`;
  const roleWord = preview ? "Admin, seeing the student side" : profile.role === "alumni" ? "Alumni" : profile.role === "student" ? "Student" : "Admin";

  return (
    <MeView
      name={name}
      email={profile.email ?? null}
      roleWord={roleWord}
      rollNumber={profile.roll_number ?? null}
      groups={groups}
      whatsappHref={whatsapp}
      blocks={blocks}
      student={profile.role === "student"}
      preview={preview}
      parent={parent}
      words={!w || !(w.ask || w.open) ? null : w.mine?.pending ? "Read the shorter text and say yes or no" : w.mine ? "Read it, change it, take it back" : "Three questions, when you like"}
    />
  );
}
