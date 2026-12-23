"use server";

import { requireSuperAdmin } from "@/lib/auth/guards";
import { setLabMark } from "@/lib/lab/marks-server";
import type { LabMark } from "@/lib/lab/marks";

/** Show or hide one Lab experiment, or say a teacher has checked it. Super Admin only. Null: not saved. */
export async function setLabMarkAction(id: unknown, field: unknown, on: unknown): Promise<LabMark | null> {
  const me = await requireSuperAdmin();
  if (!me || typeof id !== "string" || typeof on !== "boolean" || (field !== "hidden" && field !== "checked")) return null;
  return setLabMark(id, { [field]: on }, { id: me.id, email: me.email ?? null }, "web");
}
