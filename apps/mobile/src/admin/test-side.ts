import { router } from "expo-router";

import type { TestModeResetResult, TestModeState } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { api, session, useSession } from "@/auth";
import { toast } from "@/lib/toast";

/**
 * Test mode: the admin uses the student side as their own hidden test
 * student (lessons, practise, clinic, doubts...). Nothing they do there, and
 * nothing they send while test mode is on, reaches real students: the server
 * keeps it to the test student. The phone keeps the admin's own sign-in to
 * come back with one tap.
 */

export type TestModeSide = "admin" | "student" | null;

/** Which side of test mode this phone is on right now. */
export function useTestMode(): TestModeSide {
  const as = useSession((s) => s.me?.testMode?.as ?? null);
  return as === "admin" || as === "student" ? as : null;
}

export const testModeCalls = {
  set: (on: boolean) => api.put<TestModeState>("/test-mode", { on }),
  reset: () => api.post<TestModeResetResult>("/test-mode/reset"),
};

let busy = false;

/** Switch test mode on or off from the admin side. */
export async function setTestMode(on: boolean): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    await testModeCalls.set(on);
    await session.refreshMe();
    toast.show(on ? "Test mode is on" : "Test mode is off");
  } catch (e) {
    toast.show(messageOf(e));
  } finally {
    busy = false;
  }
}

/** Use the student side as the test student. */
export async function openAsTestStudent(): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    await session.openTestStudent();
    router.replace("/home");
  } catch (e) {
    toast.show(messageOf(e));
  } finally {
    busy = false;
  }
}

/** Back to the admin side (test mode stays on). */
export async function backToAdmin(): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    if (await session.backToAdmin()) router.replace("/admin/home");
  } finally {
    busy = false;
  }
}
