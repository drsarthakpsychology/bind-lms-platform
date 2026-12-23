"use server";

import { getSession } from "@/lib/auth/session";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { rateLimitWrite } from "@/lib/rate-limit";
import { cleanItemId, isKind, readTry, type WrittenTry } from "./written";
import { writtenCards, writtenItem, type WrittenCard } from "./written-items";
import { loadTries, markReview, saveTry, sendToTeacher, uploadPhoto } from "./written-server";

async function me(): Promise<string | null> {
  const s = await getSession();
  return s.status === "ok" ? s.profile.id : null;
}

/** The newest copy of every try, when the page comes back into view (work done on another device meanwhile). */
export async function loadMyTries(kind: string, item: string): Promise<WrittenTry[]> {
  const id = await me();
  const it = cleanItemId(item);
  return id && it && isKind(kind) ? loadTries(id, kind, it) : [];
}

/** Used only while the save outbox is not running. */
export async function saveMyTry(input: unknown): Promise<{ ok: boolean }> {
  const id = await me();
  const t = readTry(input);
  return { ok: !!id && !!t && (await saveTry(id, t)).status === "ok" };
}

/** Questions for drafts that so far live on this device only. */
export async function cardsForDrafts(list: { kind: string; item: string }[]): Promise<WrittenCard[]> {
  if (!(await me()) || !Array.isArray(list)) return [];
  return writtenCards(list.slice(0, 200).flatMap((x) => (isKind(x?.kind) && cleanItemId(x.item) ? [{ kind: x.kind, item: x.item }] : [])));
}

export async function sendMyTry(input: unknown): Promise<{ error: string | null }> {
  const id = await me();
  const t = readTry(input);
  const q = t && writtenItem(t.kind, t.item);
  if (!id) return { error: "Sign in again, then send." };
  if (!t || !q || q.shape === "line" || q.shape === "points") return { error: "This answer cannot be sent." };
  if (!(await rateLimitWrite(`written:send:${id}`, 20, 86_400_000))) return { error: "You have sent many answers today. Send more tomorrow." };
  const r = await sendToTeacher(id, t, { question: q.question, points: q.points, marks: q.pointMarks });
  return { error: r.ok ? null : r.error };
}

export async function addMyPhoto(base64: string): Promise<{ path: string } | { error: string }> {
  const id = await me();
  if (!id) return { error: "Sign in again, then add the photo." };
  if (typeof base64 !== "string" || base64.length > 4_200_000) return { error: "This photo is too big." };
  if (!(await rateLimitWrite(`written:photo:${id}`, 60, 86_400_000))) return { error: "You have added many photos today. Add more tomorrow." };
  return uploadPhoto(id, base64);
}

/** The teacher's marks. */
export async function saveMarks(id: string, ticks: number[], comment: string, sentAt?: string): Promise<{ error: string | null }> {
  const admin = await requireSuperAdmin();
  if (!admin) return { error: "Only a full admin can mark answers." };
  return markReview(String(id), admin.id, Array.isArray(ticks) ? ticks : [], String(comment ?? ""), typeof sentAt === "string" ? sentAt : undefined);
}
