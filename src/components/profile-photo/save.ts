"use client";

import { photoSaved } from "@/components/person/photo-index";

export type SaveResult = { ok: true } | { ok: false; error: string; /** A real failure (no internet, our side), not a bad picture. */ later: boolean };
const WAIT_MS = 45_000;

/** Sends the cropped photo. Never throws. */
export async function savePhotoOf(userId: string, photo: Blob): Promise<SaveResult> {
  try {
    const r = await fetch(`/api/photo/${userId}`, { method: "PUT", body: photo, headers: { "Content-Type": "image/jpeg" }, credentials: "same-origin", signal: AbortSignal.timeout(WAIT_MS) });
    const j = (await r.json().catch(() => ({}))) as { version?: string; error?: string; later?: boolean };
    if (r.ok && j.version) {
      photoSaved(userId, j.version);
      return { ok: true };
    }
    return { ok: false, error: j.error ?? "The photo did not save. Try again.", later: j.later ?? r.status >= 500 };
  } catch {
    return { ok: false, error: "The photo did not go through. Your internet may be weak. Try again.", later: true };
  }
}

export async function photoAct(userId: string, act: "later" | "again"): Promise<string | null> {
  try {
    const r = await fetch(`/api/photo/${userId}?do=${act}`, { method: "POST", credentials: "same-origin" });
    if (r.ok) return null;
    return ((await r.json().catch(() => ({}))) as { error?: string }).error ?? "That did not go through. Try again.";
  } catch {
    return "That did not go through. Check your internet and try again.";
  }
}
