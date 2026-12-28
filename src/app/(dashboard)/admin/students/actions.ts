"use server";

import { forgetWords } from "@/lib/site-facts/forget-words";
import { appUrl as liveAppUrl } from "@/lib/app-url";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { generateCredential, deriveName, issueSetupLink } from "@/lib/auth/roster";
import { canResetTestPassword, newTestPassword } from "@/lib/auth/test-account";
import { isHiddenAccount } from "@/lib/people/hidden";
import { removalOf } from "@/lib/people/removal-rules";
import { loadRemovedIdsFrom, type RemovalDb } from "@/lib/people/removal";

export type CreateStudentState = {
  error: string | null;
  success: boolean;
  /** One-time "set your password" link, shown once so it can be shared. */
  setupUrl?: string;
};

/**
 * Add a student by email. The 8-char password is AUTO-GENERATED (the same
 * generator the roster import uses) and the account is added to
 * `credential_invites` (status pending) so the student appears in the roster /
 * send-email screen immediately: bulk or manually.
 */
export async function createStudent(
  _prevState: CreateStudentState,
  formData: FormData,
): Promise<CreateStudentState> {
  if (!(await requireSuperAdmin())) {
    return { error: "Not authorized.", success: false };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const expiresAtRaw = String(formData.get("expiresAt") ?? "");

  if (!email) {
    return { error: "Email is required.", success: false };
  }

  const password = generateCredential();

  let expiresAt: string | null = null;
  if (expiresAtRaw) {
    const parsed = new Date(`${expiresAtRaw}T23:59:59.999Z`);
    if (Number.isNaN(parsed.getTime())) {
      return { error: "That expiry date doesn't look right.", success: false };
    }
    expiresAt = parsed.toISOString();
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return {
      error:
        "SUPABASE_SERVICE_ROLE_KEY isn't set in this deployment yet: add it in Vercel's project settings, then redeploy.",
      success: false,
    };
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    return {
      error: createError?.message ?? "Could not create the account.",
      success: false,
    };
  }

  if (expiresAt) {
    const { error: updateError } = await admin
      .from("profiles")
      .update({ expires_at: expiresAt })
      .eq("id", created.user.id);

    if (updateError) {
      return {
        error:
          "Account created, but setting the expiry date failed: set it manually for now.",
        success: false,
      };
    }
  }

  // Land in the roster so the send-email screen picks it up (bulk or manual).
  await admin.from("credential_invites").upsert(
    {
      email,
      name: deriveName(email),
      status: "pending",
      error_reason: null,
      sent_at: null,
    },
    { onConflict: "email" },
  );

  const appUrl = liveAppUrl();
  const setupUrl = (await issueSetupLink(admin, email, appUrl)) ?? undefined;

  revalidatePath("/admin/students");
  revalidatePath("/admin/emails");
  return { error: null, success: true, setupUrl };
}

/**
 * Wipe a TEST account completely (auth user + profile + their rows). One-click
 * cleanup for test accounts only: for a real person it would also erase their
 * certificates, so real people go through Remove from VIBHA
 * (src/lib/people/removal.ts) instead. Super Admin only.
 */
export async function deleteStudent(userId: string): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    const admin = createAdminClient();
    const { data: target } = await admin.from("profiles").select("email, is_test").eq("id", userId).maybeSingle();
    if (!target || !isHiddenAccount(target)) return { error: "Only test accounts can be wiped here. Use Remove from VIBHA for a real person." };
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) return { error: "Could not delete the account." };

    // Deleting the auth user cascades to profiles and their data (FK cascade).
    revalidatePath("/admin/students");
    return { error: null };
  } catch {
    return { error: "Could not delete the account." };
  }
}

/**
 * Give a test account a new random password. Super Admin only. The password is
 * answered once, for the admin's screen, and is not kept or logged.
 */
export async function resetStudentPassword(userId: string): Promise<{ error: string | null; password?: string }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const admin = createAdminClient();
  // Only ever on a marked test account. A real person gets a new setup link instead.
  const { data: target } = await admin.from("profiles").select("is_test, role").eq("id", userId).maybeSingle();
  if (!canResetTestPassword(target)) return { error: "Only test accounts can be reset here. Send a new login link instead." };
  const password = newTestPassword();
  const { error } = await admin.auth.admin.updateUserById(userId, { password });
  if (error) return { error: "Could not reset the password." };

  return { error: null, password };
}

/**
 * Block or unblock an account. `blocked` is the unconditional every-request
 * override (checked in the session guard, not just at login). It takes effect
 * on the account's very next request. `reason` is the internal-only note
 * ("fee not paid", "requested pause", …), never shown to the student.
 */
export async function setAccountStatus(
  userId: string,
  status: "active" | "blocked",
  reason?: string,
): Promise<{ error: string | null }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const admin = createAdminClient();
  // A removed or deleted person is not a plain lock: unlocking here would skip
  // turning their sign-in back on, and locking would wipe the removal mark.
  const { data: cur } = await admin.from("profiles").select("status, block_reason").eq("id", userId).maybeSingle();
  const gone = removalOf(cur);
  if (gone === "deleted") return { error: "This account was deleted. It cannot be locked or unlocked." };
  if (gone === "removed") return { error: "This person was ended. Use Reopen in End a student or batch." };
  const { error } = await admin
    .from("profiles")
    .update({
      status,
      block_reason: status === "blocked" ? (reason?.trim() || null) : null,
    })
    .eq("id", userId);

  if (error) return { error: "Could not update the account status." };
  forgetWords();

  revalidatePath("/admin/students");
  revalidatePath("/admin/emails");
  return { error: null };
}

/**
 * Lock or unlock EVERY student account at once (a "lock everything" switch for
 * a pause in the programme). Same unconditional every-request override as the
 * per-student toggle; only `role = student` profiles are touched.
 */
export async function setAllStudentsStatus(
  status: "active" | "blocked",
): Promise<{ error: string | null; updated: number }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized.", updated: 0 };

  const admin = createAdminClient();
  // Removed and deleted people stay as they are (a whole-programme unlock must not bring them back).
  const gone = [...(await loadRemovedIdsFrom(admin as unknown as RemovalDb))];
  let q = admin
    .from("profiles")
    .update({
      status,
      block_reason: status === "blocked" ? "Admin lock: whole programme" : null,
    })
    .eq("role", "student");
  if (gone.length) q = q.not("id", "in", `(${gone.join(",")})`);
  const { data, error } = await q.select("id");

  if (error) return { error: "Could not update accounts.", updated: 0 };
  forgetWords();

  revalidatePath("/admin/students");
  revalidatePath("/admin/emails");
  return { error: null, updated: data?.length ?? 0 };
}
