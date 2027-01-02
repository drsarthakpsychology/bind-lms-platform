"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import type { CollegeAddBody, CollegeChange, CollegePasted } from "@/lib/app-api/contract-crm";
import * as store from "@/lib/crm/colleges-store";
import { createAdminClient } from "@/lib/supabase/server";

type Said = { error: string | null; openId?: string };
const NO: Said = { error: "Not authorized." };
/** The pages that show colleges read again, also after a save that went only in part. */
const fresh = <T extends Said>(r: T): T => {
  revalidatePath("/admin/people/colleges", "layout");
  revalidatePath("/admin");
  return r;
};
const said = (r: store.Done<object>): Said => ({ error: r.error, openId: "openId" in r ? (r.openId as string | undefined) : undefined });

export async function addCollege(b: CollegeAddBody): Promise<Said & { id?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return NO;
  const r = await store.addCollege(createAdminClient(), me.id, b);
  return fresh(r.error === null ? { error: null, id: r.id } : said(r));
}

export async function changeCollege(id: string, b: CollegeChange): Promise<Said> {
  const me = await requireSuperAdmin();
  return me ? fresh(said(await store.changeCollege(createAdminClient(), me.id, id, b))) : NO;
}

export async function deleteCollege(id: string): Promise<Said> {
  return (await requireSuperAdmin()) ? fresh(said(await store.deleteCollege(createAdminClient(), id))) : NO;
}

export async function pasteColleges(text: string, save: boolean): Promise<Said & Partial<CollegePasted>> {
  const me = await requireSuperAdmin();
  if (!me) return NO;
  const r = await store.pasteColleges(createAdminClient(), me.id, { text, save });
  if (r.error !== null) return said(r);
  const out = { error: null, rows: r.rows, fresh: r.fresh, saved: r.saved, cut: r.cut };
  return save ? fresh(out) : out;
}
