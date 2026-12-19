/**
 * What a mark by hand does to a student's attendance row. Plain rules, no
 * database, shared by the single mark (admin.ts) and marks for many
 * (tracking-admin.ts).
 *
 * The rule that matters: a hand mark with NO time chosen never replaces a time
 * that is already there. The admin's screen can be a few seconds old, so the
 * student may have scanned in since; their own scan must win. Only a time the
 * admin typed (a deliberate correction) replaces an existing one.
 *
 * `made` says whether this mark CREATED the check-in or check-out. The screen
 * offers Undo only then, because Undo removes it again.
 */

export type HandMarkRow = { in_at: string | null; out_at: string | null } | null;

export type HandMarkPlan =
  /** Leave the time as it is (a note or "on time" may still be saved). */
  | { do: "keep"; made: false }
  /** Not possible: the caller says why. */
  | { do: "refuse"; why: "in_after_out" | "out_before_in" | "no_in"; made: false }
  /** Write the time. */
  | { do: "set"; made: boolean };

/** A hand check-in at `at` (`timeGiven`: the admin chose the time). */
export function planHandIn(existing: HandMarkRow, at: number, timeGiven: boolean): HandMarkPlan {
  if (existing?.in_at && !timeGiven) return { do: "keep", made: false };
  if (existing?.out_at && Date.parse(existing.out_at) < at) return { do: "refuse", why: "in_after_out", made: false };
  return { do: "set", made: !existing?.in_at };
}

/** A hand check-out at `at` (`timeGiven`: the admin chose the time). */
export function planHandOut(existing: HandMarkRow, at: number, timeGiven: boolean): HandMarkPlan {
  if (!existing?.in_at) return { do: "refuse", why: "no_in", made: false };
  if (existing.out_at && !timeGiven) return { do: "keep", made: false };
  if (Date.parse(existing.in_at) > at) return { do: "refuse", why: "out_before_in", made: false };
  return { do: "set", made: !existing.out_at };
}
