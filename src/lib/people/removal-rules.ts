/**
 * Removing a person from VIBHA: the rules, in one pure module so every rule
 * is tested (removal-rules.test.ts). The server code that acts on them is
 * ./removal.ts; the website and app screens only ask it.
 *
 * Two ways out:
 *  - "Remove access" (reversible): the account is blocked on every request,
 *    their sign-in is refused, they are hidden from students' lists, and all
 *    their records and certificates stay. Restore brings them back.
 *  - "Delete for good" (permanent, Super Admin only, typed name to confirm):
 *    the sign-in, every personal detail and every record of theirs go, and
 *    they never show again anywhere. An issued certificate stays checkable
 *    only when the admin chooses "Keep certificate".
 *
 * The mark lives in profiles.block_reason (a column every database has), so
 * this works before supabase/migrations_pending/2026_11_22_remove.sql runs.
 * After it runs, profiles.removed_at and deleted_at are written as well.
 */

export const REMOVED_MARK = "[removed]";
export const DELETED_MARK = "[deleted]";

/** The name a deleted account shows wherever an old record still points at it. */
export const DELETED_NAME = "Deleted account";

export type Removal = "removed" | "deleted" | null;

type Marked = { status?: string | null; block_reason?: string | null; removed_at?: string | null; deleted_at?: string | null };

/** Whether this profile was removed from VIBHA, deleted, or neither. A plain lock is neither. */
export function removalOf(p: Marked | null | undefined): Removal {
  if (!p) return null;
  const reason = (p.block_reason ?? "").trim();
  if (p.deleted_at || reason.startsWith(DELETED_MARK)) return "deleted";
  if (p.status !== "blocked") return null;
  if (p.removed_at || reason.startsWith(REMOVED_MARK)) return "removed";
  return null;
}

/** Hidden from every student-facing list (leaderboards, wall, doubts). */
export const isRemovedAccount = (p: Marked | null | undefined): boolean => removalOf(p) !== null;

/** Kept inside the mark for someone who was locked before they ended: Reopen puts the same lock back. */
const LOCK = /^\[removed\]\[locked:([^\]]*)\]/;

/** The block_reason written for a removal: the mark, the lock they already had (its reason), then the admin's own note. */
export function removedReason(note?: string | null, lock?: { reason: string | null } | null): string {
  const n = (note ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  const mark = lock ? `${REMOVED_MARK}[locked:${encodeURIComponent(lock.reason ?? "")}]` : REMOVED_MARK;
  return n ? `${mark} ${n}` : mark;
}

/** The lock someone had before they ended, or null when they were not locked. */
export function lockBefore(reason: string | null | undefined): { reason: string | null } | null {
  const m = LOCK.exec((reason ?? "").trim());
  if (!m) return null;
  try {
    return { reason: decodeURIComponent(m[1]!) || null };
  } catch {
    return { reason: null };
  }
}

/** Said after reopening someone who was locked before. */
export const STILL_LOCKED = "They were paused before they ended, so they are paused again. Press Resume on their page to let them in.";

/** The admin's note without the mark, for showing back to admins. */
export function removalNote(reason: string | null | undefined): string | null {
  const r = (reason ?? "").trim().replace(LOCK, REMOVED_MARK);
  const bare = r.startsWith(REMOVED_MARK) ? r.slice(REMOVED_MARK.length) : r.startsWith(DELETED_MARK) ? r.slice(DELETED_MARK.length) : r;
  return bare.trim() || null;
}

export type Kind = "remove" | "restore" | "delete";

export type Actor = { id: string; role: string };
export type Target = { id: string; role: string; roll_number?: string | null; status?: string | null; block_reason?: string | null; removed_at?: string | null; deleted_at?: string | null; name?: string | null; email?: string | null };

/** Words the admin sees when a rule says no. */
export const REFUSE = {
  notAllowed: "Only a Super Admin can do this.",
  notFound: "That person could not be found.",
  self: "You cannot remove your own account. Ask another Super Admin.",
  lastSuper: "This is the only Super Admin. Make someone else a Super Admin first.",
  superAdmin: "A Super Admin cannot be removed. Change them to a View Admin first, in Admins.",
  alreadyRemoved: "This person is already removed.",
  alreadyDeleted: "This account is already deleted.",
  notRemoved: "This person still has access. There is nothing to reopen.",
  deletedForGood: "This account was deleted. It cannot be reopened. Add them again as a new person.",
  certificateChoice: "They have a certificate. Choose Keep certificate or Remove certificate first.",
  stayingRecords: "Some students keep their account but have attendance or cases in this batch. End the batch and keep the records, or tick the box to erase those too.",
  nameMismatch: "The name you typed does not match. Type it exactly as shown.",
} as const;

/** The name the admin must type to delete: their name, or their email when no name is set. */
export function confirmWord(t: Pick<Target, "name" | "email">): string {
  return (t.name ?? "").trim() || (t.email ?? "").trim();
}

const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();

/** Typed name matches, ignoring capitals and extra spaces. Never matches an empty word. */
export function nameMatches(typed: string | null | undefined, t: Pick<Target, "name" | "email">): boolean {
  const want = norm(confirmWord(t));
  return want.length > 0 && norm(typed ?? "") === want;
}

/**
 * Whether the actor may do this to the target. Answers null when allowed,
 * else the plain words to show. `activeSupers` = Super Admins who still have
 * access (status not blocked), counting the target if they are one.
 */
export function checkRemoval(kind: Kind, actor: Actor | null, target: Target | null, activeSupers: number, typedName?: string | null): string | null {
  if (!actor || actor.role !== "admin") return REFUSE.notAllowed;
  if (!target) return REFUSE.notFound;
  const state = removalOf(target);
  if (kind === "restore") {
    if (state === "deleted") return REFUSE.deletedForGood;
    if (state !== "removed") return REFUSE.notRemoved;
    return null;
  }
  if (target.id === actor.id) return REFUSE.self;
  if (state === "deleted") return REFUSE.alreadyDeleted;
  if (kind === "remove" && state === "removed") return REFUSE.alreadyRemoved;
  // A removed Super Admin no longer counts as active, so only an active one can be "the last".
  if (target.role === "admin" && state === null && activeSupers <= 1) return REFUSE.lastSuper;
  // The database itself refuses to block or delete a Super Admin (protect_super_admin): say so first.
  if (target.role === "admin") return REFUSE.superAdmin;
  if (kind === "delete" && !nameMatches(typedName, target)) return REFUSE.nameMismatch;
  return null;
}

/** The sign-in address a deleted account is moved to, so the real address is free and gone. */
export function tombstoneEmail(id: string): string {
  return `deleted-${id.replace(/[^a-z0-9-]/gi, "").toLowerCase()}@removed.vibhapsychology.com`;
}

/** Long enough to mean "for good" (100 years), in the form Supabase Auth takes. */
export const BAN_FOREVER = "876000h";

/** What each choice does, in the owner's words. Shown on the confirm sheet on the website and in the app. */
export const REMOVE_WORDS = {
  remove: {
    title: "End, keep certificates and records",
    short: "Can be undone with Reopen",
    does: [
      "Signs them out on every phone and browser.",
      "Stops them signing in.",
      "Takes them out of every list, count, search, notice and leaderboard, for you and for students.",
    ],
    keeps: ["Their records, marks and attendance.", "Their certificates, which still check as real."],
    after: "Reopen brings them back exactly as they were. Find it in Remove people.",
  },
  delete: {
    title: "End and delete everything for good",
    short: "Cannot be undone",
    does: [
      "Removes their sign-in, name, email, phone and personal details.",
      "Removes their attendance, OPD days, case papers, leave, team place and team lead role.",
      "Removes their marks, answers, files, recordings, notes and doubts.",
      "Removes their certificates. The check page then finds nothing.",
      "Removes notices and emails kept for them, waiting emails, and their phones.",
      "They stop showing everywhere, for you and for students.",
    ],
    keeps: ["Payment records, without their name. The law asks for these."],
    after: "This cannot be undone.",
  },
  restore: {
    title: "Reopen",
    short: "Undo an end",
    does: ["Lets them sign in again with their old email and password.", "Shows them in students' lists again."],
    keeps: [],
    after: "They will need to sign in again.",
  },
} as const;

/** Who stays but would lose records with the batch, in the words both screens show. */
export const STAYING_WORDS = {
  title: "These students stay, but would lose their records from this batch",
  safe: "To keep them, end the batch and keep the records.",
  ended: "The batch has already ended and its records are kept. You can leave it like this.",
  keep: "End, keep records",
  tick: "Also erase the attendance and cases of the people named above. They cannot be brought back.",
} as const;

/** "12 attendance marks, 3 cases, 2 case papers" */
export function stayingLine(s: { attendance: number; cases: number; logs: number; papers: number }): string {
  const one = (n: number, a: string, b: string) => (n ? [`${n} ${n === 1 ? a : b}`] : []);
  return [...one(s.attendance, "attendance mark", "attendance marks"), ...one(s.cases, "case", "cases"), ...one(s.logs, "case log", "case logs"), ...one(s.papers, "case paper", "case papers")].join(", ");
}

/** One row of a deletion request from the app, as an admin sees it. */
export type DeletionRequestState = "open" | "done" | "declined";

/** The same two choices for a whole batch. */
export const BATCH_WORDS = {
  end: {
    title: REMOVE_WORDS.remove.title,
    short: REMOVE_WORDS.remove.short,
    does: ["Takes the batch and its students out of every list, count, search, notice and leaderboard.", "Stops every automatic reminder, email and notice."],
    keeps: ["Every record, mark and case.", "Certificates, which still check as real.", "The students' own sign in, lectures and resources."],
    after: "Reopen brings the batch back exactly as it was. Find it under Ended batches.",
  },
  delete: {
    title: REMOVE_WORDS.delete.title,
    short: REMOVE_WORDS.delete.short,
    does: ["Deletes every student who is only in this batch: their account, records, files and certificates.", "Deletes the batch itself: sessions, OPD plan, teams and settings.", "Deletes what everyone else did in this batch too: attendance, cases, logs, OPD days, papers and leave."],
    keeps: ["The accounts of students who are also in another batch, and of staff, with everything from their other batches.", "Payment records, without names. The law asks for these."],
    after: "This cannot be undone.",
  },
} as const;
