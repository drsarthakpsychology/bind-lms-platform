import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { createClient } from "@/lib/supabase/server";
import { LEGAL } from "@/lib/legal-constants";
import { ME_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { blocksMeGroups } from "@/components/navigation/blocks-config";
import { myBatchEnded } from "@/lib/cohorts/ended-server";
import { anyScannable } from "@/lib/clinic/scannable";
import { loadToday } from "../_clinic/bridge";
import { MeView } from "./me-view";

export const metadata: Metadata = { title: "Me" };

/** Scan shows only on a day with a class to scan (OPD is marked by the admin). When today did not load it stays, so a class is never blocked. */
async function hideScan(student: boolean): Promise<boolean> {
  if (!student) return false;
  const res = await loadToday().catch(() => null);
  return res?.ok ? !anyScannable(res.data.sessions, Date.now()) : false;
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
  const [{ data: me }, noScan] = await Promise.all([supabase.from("profiles").select("name").eq("id", profile.id).maybeSingle(), hideScan(profile.role === "student" && !blocks)]);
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
    />
  );
}
