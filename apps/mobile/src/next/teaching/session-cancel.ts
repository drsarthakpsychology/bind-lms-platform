import type { AdminSession } from "@/clinic/contract";
import { sessionCalls } from "@/next/api/teaching";
import { confirmed } from "@/next/kit";
import { plural, whatOf } from "./words";

/** The students get a notice, so the panel has asked and the button waits for the server. */
export function cancelSession(s: AdminSession, note: string | null): Promise<boolean> {
  return confirmed({
    policy: "session.cancel",
    asked: true,
    button: true,
    word: `${whatOf(s).what} cancelled`,
    note: `${plural(s.counts.expected, "student")} get a notice`,
    // Without a reason the note that stands there is left alone.
    run: () => (note ? sessionCalls.cancelSession(s.id, note) : sessionCalls.setSessionStatus(s.id, "cancelled")),
    changes: "session.change",
  });
}
export function putBackOn(s: AdminSession, then?: () => unknown): Promise<boolean> {
  return confirmed({
    policy: "session.putBack",
    ask: { title: "Put this session back on?", body: `${plural(s.counts.expected, "student")} get a notice.`, yes: "Put it back on" },
    word: `${whatOf(s).what} is on again`,
    note: `${plural(s.counts.expected, "student")} get a notice`,
    // The reason for the cancel goes with it: it must not stand on a session that is on.
    run: () => sessionCalls.editWith(s.id, { status: "scheduled", note: null }, true),
    changes: "session.change",
    then,
  });
}
