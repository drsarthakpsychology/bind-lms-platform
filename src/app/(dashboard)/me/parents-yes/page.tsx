import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ParentLetterPage } from "@/components/parent-yes/letter-page";
import { isAdminLike, requireSession } from "@/lib/auth/guards";
import { myParentRow } from "@/lib/parent-yes/store";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "A signed yes from your parent" };
export const dynamic = "force-dynamic";

/** The letter for a parent: for a student whose signed yes is still needed, and blank for an admin who wants to print one. */
export default async function ParentsYesPage() {
  const me = await requireSession();
  if (!me) return null;
  if (isAdminLike(me)) return <ParentLetterPage name={null} />;
  if ((await myParentRow(me)) !== "ask") redirect("/me");
  const { data } = await (await createClient()).from("profiles").select("name").eq("id", me.id).maybeSingle();
  return <ParentLetterPage name={(data?.name as string | null | undefined)?.trim() || null} />;
}
