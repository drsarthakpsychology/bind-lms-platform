import type { AdminSession } from "@/clinic/contract";
import { sessionCalls, sessionKey, type SessionPage } from "@/next/api/teaching";
import { later } from "@/next/kit";
import { queryClient } from "@/api/queries";
import { patch } from "./shared";
import { plural, whatOf } from "./words";

/** The session shown differently at once, on its own page and in every list that holds it. */
function show(s: AdminSession, change: Partial<AdminSession>): () => void {
  const backs = [patch<SessionPage>(sessionKey(s.id), (d) => ({ ...d, session: { ...d.session, ...change } }))];
  for (const [key] of queryClient.getQueriesData({ queryKey: ["next", "session", "list"] })) backs.push(patch<AdminSession[]>(key, (l) => l.map((x) => (x.id === s.id ? { ...x, ...change } : x))));
  return () => backs.reverse().forEach((b) => b());
}

/** Nobody is told before the 10 seconds are over. */
export function cancelSession(s: AdminSession, note: string | null): void {
  let back = () => {};
  later({
    word: `${whatOf(s).what} cancelled`,
    note: `${plural(s.counts.expected, "student")} get a notice`,
    show: () => {
      back = show(s, { status: "cancelled", note: note ?? s.note });
    },
    back: () => back(),
    // Without a reason the note that stands there is left alone.
    run: () => (note ? sessionCalls.cancelSession(s.id, note) : sessionCalls.setSessionStatus(s.id, "cancelled")),
    changes: "session.change",
  });
}
export function putBackOn(s: AdminSession, then?: () => unknown): void {
  let back = () => {};
  later({
    word: `${whatOf(s).what} is on again`,
    note: `${plural(s.counts.expected, "student")} get a notice`,
    show: () => {
      back = show(s, { status: "scheduled", note: null });
    },
    back: () => back(),
    // The reason for the cancel goes with it: it must not stand on a session that is on.
    run: () => sessionCalls.editWith(s.id, { status: "scheduled", note: null }, true),
    changes: "session.change",
    then,
  });
}
