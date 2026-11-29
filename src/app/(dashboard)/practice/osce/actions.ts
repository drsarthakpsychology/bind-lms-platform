"use server";

import { requireStudentApi } from "@/lib/auth/api-guard";
import { SEED_OSCE_STATIONS } from "@/lib/practice/osce";
import { osceDebriefOf, osceStartOf, type OsceDebrief, type OsceStart } from "@/lib/practice/osce-split";

async function find(id: unknown) {
  const access = await requireStudentApi({ path: "/practice/osce", flag: "osce" });
  if (!access.ok) return null;
  if (typeof id !== "string" || id.length > 50) return null;
  return SEED_OSCE_STATIONS.find((s) => s.id === id) ?? null;
}

/**
 * One OSCE station for the student who opens it: the task, the checklist
 * and the rating, without the role player's brief, the hidden cues or the
 * model walk-through. The station list on the page carries only titles and
 * tasks, so the whole bank never reaches the browser.
 */
export async function loadOsceStation(id: string): Promise<OsceStart | null> {
  const s = await find(id);
  return s ? osceStartOf(s) : null;
}

/** The after-station part (role brief, hidden cues, walk-through), fetched when the student moves to self-assessment. */
export async function loadOsceDebrief(id: string): Promise<OsceDebrief | null> {
  const s = await find(id);
  return s ? osceDebriefOf(s) : null;
}
