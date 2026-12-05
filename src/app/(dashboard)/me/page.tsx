import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { createClient } from "@/lib/supabase/server";
import { LEGAL } from "@/lib/legal-constants";
import { ME_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { MeView } from "./me-view";

export const metadata: Metadata = { title: "Me" };

/**
 * Me (new design): who you are, your work, help and your account, as plain
 * rows. Replaces the phone account sheet and the More drawer.
 */
export default async function MePage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  const { profile, access, preview } = nav;
  const supabase = await createClient();
  const { data: me } = await supabase.from("profiles").select("name").eq("id", profile.id).maybeSingle();
  const name = (me?.name as string | null | undefined)?.trim() || null;
  const groups = visibleGroups(ME_GROUPS, access);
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
      student={profile.role === "student"}
      preview={preview}
    />
  );
}
