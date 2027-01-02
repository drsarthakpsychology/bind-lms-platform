import type { QueryKey } from "@tanstack/react-query";

import { queryClient } from "@/api/queries";

/**
 * Everything is connected: one action changes every place it belongs to (docs/plans-next/connections.md, table C).
 * This is the one list. A screen never names a query to fetch again; it says what happened: `changed("papers.accept")`.
 *
 * PLACES are the things on screens, with the start of the query keys that hold them (a key also covers every
 * longer key under it). ACTIONS say which places each action touches. What a screen shows is fetched again now,
 * the rest when it is next opened.
 */
export const PLACES = {
  /* Kavya's side */
  today: [["admin", "home3"], ["admin", "clinic", "overview"], ["admin", "clinic", "overview-of"], ["next", "today"]],
  queue: [["next", "queue"], ["admin", "clinic", "requests"], ["admin", "clinic", "opd-visits"], ["admin", "calls"], ["admin", "signoffs"]],
  opdDay: [["next", "opd-day"], ["admin", "clinic", "opd"], ["admin", "clinic", "session"], ["admin", "clinic", "month"], ["admin", "clinic", "travel"], ["admin", "clinic", "opd-week"]],
  papers: [["admin", "clinic", "opd-visits"], ["admin", "clinic", "opd-papers"], ["admin", "clinic", "opd-cases"], ["next", "paper"]],
  schedule: [["admin", "clinic", "round"], ["admin", "clinic", "round-preview"], ["admin", "clinic", "place"], ["admin", "clinic", "opd-board"], ["admin", "clinic", "team-schedule"]],
  seats: [["next", "seats"], ["admin", "clinic", "place"], ["admin", "clinic", "month"]],
  teams: [["admin", "clinic", "teams"], ["admin", "clinic", "team-updates"], ["admin", "clinic", "team-schedule"]],
  opdRules: [["admin", "clinic", "opd"], ["admin", "clinic", "opd-emails"], ["next", "before-opd"]],
  sessions: [["admin", "clinic", "session-list"], ["admin", "clinic", "session"], ["admin", "clinic", "timetable"], ["admin", "clinic", "month"], ["admin", "clinic", "online-assign"], ["next", "session"]],
  students: [["admin", "students3"], ["admin", "people3"], ["admin", "need-help"], ["admin", "clinic", "trackers"]],
  student: [["admin", "profile3"], ["admin", "student-details"], ["admin", "student-access"], ["admin", "student-creds"], ["admin", "student-doubts"], ["admin", "student-msgs"], ["admin", "learner"], ["admin", "clinic", "opd-history"], ["next", "student"]],
  week: [["admin", "activity3"], ["admin", "this-week"]],
  batches: [["admin", "cohorts4"], ["admin", "cohort4"], ["admin", "batches-i-see"], ["admin", "batches3"]],
  certificates: [["admin", "certificates3"], ["admin", "course-requests"], ["admin", "course-letter"], ["admin", "eligible"], ["admin", "cert-attendance"], ["admin", "badges"]],
  certificateSetup: [["admin", "studio3"], ["admin", "studio-settings2"], ["admin", "cert-types"]],
  enquiries: [["admin", "enquiries3"], ["admin", "person4"], ["next", "crm", "week"]],
  colleges: [["next", "crm"]],
  lectures: [["admin", "lessons12"], ["admin", "course-people"], ["admin", "course-materials"], ["admin", "cohort-lectures"], ["admin", "person-lectures"], ["admin", "lesson-task"], ["courses"], ["course"], ["lecture"]],
  work: [["admin", "submissions3"], ["admin", "task-review12"], ["admin", "course-tasks12"], ["admin", "signoffs"], ["next", "work"]],
  messages: [["admin", "inbox3"], ["admin", "doubts3"], ["admin", "doubt3"], ["admin", "wall-reports"], ["admin", "calls"], ["next", "conversations"]],
  sent: [["next", "sent"], ["admin", "waiting-emails"]],
  emails: [["admin", "failed-emails"], ["admin", "waiting-emails"]],
  forms: [["admin", "forms3"], ["admin", "form3"], ["admin", "form-edit"]],
  settings: [["admin", "switches"], ["admin", "sections"], ["admin", "admins"], ["admin", "push-prefs"], ["admin", "my-devices12"], ["admin", "system"], ["next", "settings"], ["config"]],
  removal: [["admin", "removal"]],
  /* The student's side */
  myToday: [["home"], ["clinic", "today"], ["next", "my-today"]],
  myOpd: [["clinic", "opd"], ["clinic", "opd-visits"], ["clinic", "travel"], ["clinic", "round"], ["next", "my-opd-day"]],
  myCases: [["clinic", "opd-cases"], ["clinic", "opd-visits"], ["next", "reflections"]],
  myDays: [["clinic", "prefs-check"], ["clinic", "week"], ["clinic", "round"], ["clinic", "opd"]],
  myAttendance: [["clinic", "attendance"], ["clinic", "leave"], ["clinic", "online"]],
  myTeam: [["clinic", "team"], ["clinic", "team-page"]],
  myLearning: [["progress"], ["learn"], ["module"], ["study"], ["section"], ["study-map"], ["notes"], ["note"], ["marks"], ["assignments"], ["play"], ["practise"]],
  myDoubts: [["doubts"], ["doubt"]],
  myRequests: [["course-end"], ["calls"]],
  myCertificates: [["achievements"], ["journey"], ["course-end", "record"]],
  notices: [["notifications"], ["notification"]],
  me: [["me"], ["settings"], ["prefs"], ["next", "my-words"]],
} as const satisfies Record<string, readonly QueryKey[]>;
export type Place = keyof typeof PLACES;

const QUEUE: Place[] = ["today", "queue"];
export const ACTIONS = {
  /* OPD day, student */
  "opd.pack": ["myToday", "myOpd"],
  "opd.late": ["myToday", "myOpd", "today", "opdDay"],
  "opd.reached": ["myToday", "myOpd", "today", "opdDay"],
  "opd.left": ["myToday", "myOpd", "today", "opdDay"],
  "opd.whenLeft": ["myToday", "myOpd", "today", "opdDay"],
  "papers.send": ["myToday", "myOpd", "myCases", ...QUEUE, "papers", "opdDay", "student"],
  "reflection.write": ["myToday", "myCases", "papers", "student"],
  "opd.absent": ["myToday", "myOpd", "myDays", "today", "opdDay"],
  /* Sessions, student */
  "session.in": ["myToday", "myAttendance", "today", "sessions"],
  "session.leave": ["myToday", "myAttendance", ...QUEUE, "sessions"],
  "session.answer": ["myToday", "myLearning", "sessions"],
  /* Practise: points, what is due again, the board */
  "practise.round": ["myToday", "myLearning"],
  /* Asks, student */
  "leave.ask": ["myToday", "myOpd", "myAttendance", ...QUEUE],
  "online.ask": ["myToday", "myAttendance", ...QUEUE],
  "day.ask": ["myToday", "myDays", ...QUEUE],
  "opd.choose": ["myToday", "myDays", "schedule", "today"],
  "call.book": ["myToday", "myRequests", ...QUEUE, "messages"],
  "letter.ask": ["myRequests", ...QUEUE, "certificates"],
  "account.askDelete": ["me", ...QUEUE, "removal"],
  "task.send": ["myToday", "myLearning", "lectures", ...QUEUE, "work"],
  "study.read": ["myToday", "myLearning"],
  "study.test": ["myToday", "myLearning"],
  "travel.save": ["myToday", "myOpd", "today", "opdDay"],
  "partner.answer": ["myToday", "myOpd", "myDays", "today", "queue", "opdDay"],
  "ask.takeBack": ["myToday", "myOpd", "myDays", "myAttendance", "today", "queue"],
  "team.write": ["myTeam", "teams", "messages"],
  "doubt.ask": ["myDoubts", ...QUEUE, "messages"],
  "phone.share": ["myTeam", "myOpd", "teams"],
  /* Kavya's answers */
  "papers.accept": [...QUEUE, "papers", "opdDay", "schedule", "seats", "student", "students", "certificates", "myToday", "myOpd", "myCases", "myDays", "myAttendance", "notices"],
  "papers.sendBack": [...QUEUE, "papers", "opdDay", "student", "myToday", "myOpd", "myCases", "notices"],
  "papers.zeroCases": [...QUEUE, "papers", "opdDay", "student", "students", "myToday", "myOpd", "myAttendance"],
  "leave.approve": [...QUEUE, "opdDay", "seats", "schedule", "sessions", "student", "students", "myToday", "myOpd", "myDays", "myAttendance", "notices"],
  "leave.decline": [...QUEUE, "opdDay", "sessions", "student", "myToday", "myOpd", "myAttendance", "notices"],
  "online.approve": [...QUEUE, "sessions", "student", "myToday", "myAttendance", "notices"],
  "online.decline": [...QUEUE, "sessions", "student", "myToday", "myAttendance", "notices"],
  "opd.move": [...QUEUE, "opdDay", "seats", "schedule", "student", "students", "myToday", "myOpd", "myDays", "notices"],
  "opd.giveSeat": [...QUEUE, "opdDay", "seats", "schedule", "student", "students", "myToday", "myOpd", "myDays", "notices"],
  "opd.markAbsent": [...QUEUE, "opdDay", "student", "students", "myToday", "myOpd", "myAttendance", "notices"],
  "opd.cancel": [...QUEUE, "opdDay", "seats", "schedule", "students", "student", "myToday", "myOpd", "myDays", "notices"],
  "opd.openDay": ["today", "opdDay", "seats", "schedule", "myDays"],
  "opd.note": ["opdDay", "opdRules", "myToday", "myOpd"],
  "opd.rules": ["opdRules", "opdDay", "schedule", "myOpd"],
  "schedule.ask": ["schedule", "today", "opdDay", "myToday", "myDays", "notices"],
  "schedule.change": ["schedule", "seats"],
  "schedule.publish": ["schedule", "seats", ...QUEUE, "opdDay", "students", "student", "teams", "myToday", "myOpd", "myDays", "notices"],
  "team.change": ["teams", "schedule", "opdDay", "student", "myTeam", "myOpd"],
  "early.fine": [...QUEUE, "sessions", "student", "myToday", "myAttendance"],
  "early.refuse": [...QUEUE, "sessions", "student", "students", "myToday", "myAttendance", "notices"],
  "call.done": [...QUEUE, "messages", "student", "myToday", "myRequests"],
  "letter.answer": [...QUEUE, "certificates", "student", "myRequests", "myCertificates", "notices"],
  "work.answer": [...QUEUE, "work", "student", "lectures", "myToday", "myLearning", "notices"],
  "queue.later": QUEUE,
  /* Sessions, Kavya */
  "session.start": ["today", "sessions", "myToday", "notices"],
  "session.end": ["today", "sessions", "student", "myToday", "myAttendance"],
  "session.mark": ["today", "sessions", "student", "students", "certificates", "myToday", "myAttendance"],
  "session.change": ["today", "sessions", "opdDay", "myToday", "myDays", "notices"],
  /* Students */
  "student.add": ["students", "batches", "today", "enquiries"],
  "student.edit": ["students", "student", "teams", "opdDay", "me"],
  "student.access": ["student", "students", "lectures", "me"],
  "student.pause": ["students", "student", "today", "opdDay", "me"],
  "student.end": [...QUEUE, "students", "student", "batches", "teams", "opdDay", "seats", "schedule", "messages", "myToday", "me"],
  "student.batch": ["students", "student", "batches", "teams", "opdDay", "sessions", "schedule", "myToday", "myDays"],
  "student.delete": [...QUEUE, "students", "student", "batches", "teams", "opdDay", "seats", "certificates", "messages", "removal"],
  "batch.change": ["batches", "students", "schedule", "myToday"],
  "batch.end": [...QUEUE, "batches", "students", "student", "teams", "opdDay", "seats", "schedule", "sessions", "messages", "myToday", "me"],
  "certificate.give": ["certificates", "student", "students", "today", "myCertificates", "notices"],
  "certificate.takeBack": ["certificates", "student", "myCertificates"],
  "certificate.setup": ["certificateSetup", "certificates"],
  "enquiry.change": ["enquiries", "today"],
  "college.change": ["colleges", "today"],
  /* Teaching */
  "lecture.change": ["lectures", "myToday", "myLearning"],
  "lecture.delete": ["lectures", "work", "today", "student", "myToday", "myLearning"],
  /* Messages */
  "message.send": ["sent", "messages", "student", "today", "notices"],
  "message.answer": [...QUEUE, "messages", "student", "myDoubts", "notices"],
  "doubt.hide": [...QUEUE, "messages", "myDoubts", "notices"],
  "email.fix": ["emails", "today", "queue", "student", "students"],
  "form.change": ["forms"],
  /* More */
  "settings.change": ["settings"],
  "app.close": ["settings", "today", "myToday"],
  "account.keep": [...QUEUE, "removal", "me", "notices"],
  /* Everybody */
  "notice.read": ["notices", "me", "myToday"],
  /** Something changed somewhere else (a notice arrived, the server's number moved). */
  "all.admin": ["today", "queue", "opdDay", "papers", "sessions", "messages", "students", "notices", "me"],
  "all.student": ["myToday", "myOpd", "myCases", "myDays", "myAttendance", "myRequests", "notices", "me"],
} as const satisfies Record<string, readonly Place[]>;
export type Action = keyof typeof ACTIONS;

/** The query keys an action touches, each once. */
export function keysOf(action: Action): QueryKey[] {
  const seen = new Set<string>();
  const out: QueryKey[] = [];
  for (const p of ACTIONS[action] as readonly Place[])
    for (const k of PLACES[p]) {
      const id = JSON.stringify(k);
      if (!seen.has(id)) {
        seen.add(id);
        out.push(k);
      }
    }
  return out;
}

/** An action happened (here or elsewhere): every place it belongs to is fetched again. */
export function changed(action: Action): void {
  for (const queryKey of keysOf(action)) void queryClient.invalidateQueries({ queryKey }, { cancelRefetch: false });
}
