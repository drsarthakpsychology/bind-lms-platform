/**
 * What happens after a tap, for every action that goes through `later`, `act` or `confirmed`. One list, so that no
 * page decides it alone. A test (__tests__/next-action-policy.test.ts) checks that every call names its line here.
 *
 *  none  small and easily repeated: it is sent at once, no Undo bar. Press it again to change it back.
 *  undo  a wrong tap is likely, and it can really be taken back: the server holds the notices, or the phone still
 *        holds the action itself (kept on the phone, so closing the app does not lose it), or nobody is told at all.
 *  ask   it tells people, or is about money, deleting, access or certificates: one clear question, the button waits,
 *        then the server's answer. A panel that already asked says `asked: true`.
 *  wait  the button or the bar shows that it works, then the real result.
 */
export type Mode = "none" | "undo" | "ask" | "wait";
type Line = { mode: Mode; /** What is seen says enough (a switch that moved): no line of words after it. */ quiet?: true };

export const POLICY = {
  /* Today */
  "today.answer": { mode: "undo" },
  "today.small": { mode: "none" },
  "today.later": { mode: "none" },
  "session.end": { mode: "ask" },

  /* Messages */
  "message.new": { mode: "undo" },
  "message.answer": { mode: "undo" },
  "message.tidy": { mode: "none" },
  "concern.close": { mode: "undo" },
  "message.removeUpdate": { mode: "ask" },
  "call.done": { mode: "none" },
  /** The student is told, so the phone waits first. */
  "call.missed": { mode: "undo" },
  "call.cancel": { mode: "ask" },
  "number.decide": { mode: "ask" },
  "talk.later": { mode: "none" },
  "message.stop": { mode: "wait" },
  "email.takeOff": { mode: "none" },
  "form.open": { mode: "none" },
  /** Only what stands on his own page, before anything is saved. */
  "draft.part": { mode: "undo" },

  /* Students */
  "enquiry.change": { mode: "none" },
  "enquiry.paid": { mode: "ask" },
  "enquiry.delete": { mode: "ask" },
  "college.delete": { mode: "ask" },
  "case.off": { mode: "undo" },
  "student.opd": { mode: "wait" },
  "day.move": { mode: "wait" },
  "day.off": { mode: "ask" },
  "away.remove": { mode: "none" },
  "student.pause": { mode: "undo" },
  "student.allow": { mode: "none" },
  "student.reopen": { mode: "ask" },
  "student.link": { mode: "ask" },
  "student.remind": { mode: "undo" },
  "student.end": { mode: "ask" },
  "student.firstDay": { mode: "ask" },
  "student.moveBatch": { mode: "ask" },
  "batch.hide": { mode: "none" },
  "batch.end": { mode: "ask" },
  "batch.reopen": { mode: "wait" },
  "certificate.step": { mode: "ask" },
  "letter.ready": { mode: "ask" },
  "access.scope": { mode: "ask" },
  "access.switch": { mode: "none", quiet: true },

  /* Teaching */
  "lecture.who": { mode: "none", quiet: true },
  "lecture.state": { mode: "none" },
  "lecture.words": { mode: "wait" },
  "course.takeOut": { mode: "ask" },
  "course.removeFile": { mode: "ask" },
  "session.cancel": { mode: "ask" },
  "session.putBack": { mode: "ask" },
  "session.mark": { mode: "undo" },
  "early.decide": { mode: "undo" },
  "task.save": { mode: "wait" },
  "work.decide": { mode: "undo" },
  "work.acceptMany": { mode: "ask" },

  /* OPD */
  "opd.answer": { mode: "undo" },
  "opd.changeAnswer": { mode: "ask" },
  "opd.away": { mode: "wait" },
  "opd.give": { mode: "undo" },
  "opd.mark": { mode: "undo" },
  "opd.markTake": { mode: "ask" },
  "opd.small": { mode: "none" },
  "opd.takeOff": { mode: "ask" },
  "opd.cancel": { mode: "ask" },
  "opd.putBack": { mode: "ask" },
  "opd.time": { mode: "ask" },
  "opd.save": { mode: "wait" },
  "opd.team": { mode: "ask" },
  "opd.stop": { mode: "ask" },
  "opd.cases": { mode: "ask" },

  /* Settings */
  "settings.off": { mode: "ask" },
  "settings.switch": { mode: "none", quiet: true },

  /* The student's own */
  "request.takeBack": { mode: "ask" },
  "call.cancelOwn": { mode: "ask" },
  "journal.remove": { mode: "undo" },
  "saved.remove": { mode: "undo" },
  "notices.read": { mode: "none", quiet: true },
} as const satisfies Record<string, Line>;

export type Policy = keyof typeof POLICY;
type Of<M extends Mode> = { [K in Policy]: (typeof POLICY)[K]["mode"] extends M ? K : never }[Policy];
/** For `later` and `act`: the screen changes at once. */
export type AtOnce = Of<"none" | "undo">;
/** For `confirmed`: nothing is said before the server has answered. */
export type Confirmed = Of<"ask" | "wait">;
export const policyOf = (p: Policy): Line => POLICY[p];
