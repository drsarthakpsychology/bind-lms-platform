import "server-only";
import { z } from "zod";
import type { AdminNudge, CallResult, NudgeKind } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { owesCases } from "@/lib/clinic/case-count";
import { loadBundle, myVisits, opdTaking, todayOf, type Db } from "@/lib/clinic/data";
import { clinicDb } from "@/lib/clinic/db";
import { paperRules } from "@/lib/clinic/papers/records";
import { addDays } from "@/lib/clinic/time";
import { sendNotifications } from "@/lib/notify/send";
import { byClinicBatch, loadNeedHelp, runningStudents } from "./need-help-data";

/**
 * One nudge page for everything (owner, 25 Dec 2026): pick what it is about,
 * pick the students, send. Who owes what comes from the same rules as
 * "Students who need help" and the OPD pages; nothing is worked out twice.
 */
const LINK: Record<NudgeKind, [path: string, words: string] | null> = { pdf: ["/opd?view=papers", "Send my cases"], assignments: ["/assignments", "Open my assignments"], attendance: ["/attendance", "See my attendance"], quiet: ["/dashboard", "Open VIBHA"], any: null };
export const NUDGE_TEXTS: AdminNudge["texts"] = {
  pdf: { title: "Send your OPD cases", text: "Your OPD cases are not here yet. Send one PDF for each case." },
  assignments: { title: "Send your assignment", text: "You have an assignment that is not sent yet. Please send it soon." },
  attendance: { title: "Your attendance is low", text: "Your attendance is below what you need. Please come to the next classes." },
  quiet: { title: "We miss you", text: "You have not opened VIBHA for some days. Come back and carry on where you stopped." },
  any: { title: "", text: "" },
};
export const nudgeSchema = z.object({ kind: z.enum(["pdf", "assignments", "attendance", "quiet", "any"]), userIds: z.array(z.string().uuid()).min(1).max(300), title: z.string().trim().min(1).max(140), text: z.string().trim().min(1).max(2000), alsoEmail: z.boolean() }).strict();

type Owed = { date: string; last: string };
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "");

/** The OPD days each student still has to send, with the last date of each. */
export async function owedDays(db: Db, now: number, given?: Awaited<ReturnType<typeof runningStudents>>): Promise<Map<string, Owed[]>> {
  const { students, members } = given ?? (await runningStudents(now));
  const today = todayOf(now);
  const out = new Map<string, Owed[]>();
  for (const [cohortId, ids] of await byClinicBatch(db, students, members)) {
    const [b, taking, rules] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), opdTaking(db, cohortId), paperRules(db, cohortId)]);
    for (const id of ids) {
      if (taking && !taking.has(id)) continue;
      const owed = myVisits(b, id, today).filter((v) => v.date < today && owesCases(v)).map((v) => ({ date: v.date, last: addDays(v.date, rules.graceDays) }));
      if (owed.length) out.set(id, owed);
    }
  }
  return out;
}

export async function loadNudge(canSend: boolean, now: number): Promise<AdminNudge> {
  const all = await runningStudents(now);
  const [owed, help] = await Promise.all([owedDays(clinicDb(), now, all), loadNeedHelp(now)]);
  const more = new Map(help.students.map((s) => [s.id, s.reasons]));
  const students = all.students
    .map((s) => ({
      id: s.id,
      name: s.name,
      roll: s.roll ?? null,
      owes: [
        ...(owed.has(s.id) ? [{ key: "pdf" as const, label: owed.get(s.id)!.map((o) => `OPD ${day(o.date)}, last date ${day(o.last)}`).join(". ") }] : []),
        ...(more.get(s.id) ?? []).flatMap((r) => (r.key === "assignments" || r.key === "attendance" || r.key === "quiet" ? [{ key: r.key, label: r.label }] : [])),
      ],
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { v: 1, canSend, students, texts: NUDGE_TEXTS };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/** `deps` are for tests. A student who sent the cases in the meantime is left out. */
export async function sendNudge(by: string, b: z.infer<typeof nudgeSchema>, now: number, deps: { owed?: typeof owedDays; send?: typeof sendNotifications; running?: typeof runningStudents } = {}): Promise<CallResult> {
  const send = deps.send ?? sendNotifications;
  const all = await (deps.running ?? runningStudents)(now);
  const real = new Set(all.students.map((s) => s.id));
  const ids = [...new Set(b.userIds)].filter((id) => real.has(id));
  if (!ids.length) throw new ApiFail("conflict", "These students are not in a running batch any more. Reload the page.");
  const link = LINK[b.kind];
  const body = (extra = "") => `<p>${esc(b.text).replace(/\n/g, "<br>")}</p>${extra}${link ? `<p><a href="https://vibhapsychology.com${link[0]}">${link[1]}</a></p>` : ""}`;
  const base = { title: b.title, type: "nudge" as const, sentBy: by, alsoEmail: b.alsoEmail };
  let sent = 0;
  let waiting = 0;
  let failed = 0;
  const add = (r: Awaited<ReturnType<typeof sendNotifications>>, n: number) => {
    if (r.error) failed += n;
    sent += r.created;
    waiting += r.emailQueued ?? 0;
  };
  let skipped = 0;
  if (b.kind === "pdf") {
    const owed = await (deps.owed ?? owedDays)(clinicDb(), now, all);
    const today = todayOf(now);
    for (const id of ids) {
      const mine = owed.get(id);
      if (!mine) {
        skipped++;
        continue;
      }
      const lines = mine.map((o) => `<p><strong>OPD ${day(o.date)}.</strong> ${o.last < today ? `The last date was ${day(o.last)}. Please send it today.` : `Last date: ${day(o.last)}.`}</p>`).join("");
      add(await send({ ...base, userIds: [id], html: body(lines) }), 1);
    }
  } else add(await send({ ...base, userIds: ids, html: body() }), ids.length);
  if (!sent && !skipped) throw new ApiFail("server_error", "The nudge was not sent. Try again in a minute.");
  const s = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;
  return { message: [`Sent to ${s(sent)}.`, skipped ? `${s(skipped)} sent the cases already.` : "", waiting ? `${waiting} emails go out tomorrow, today's limit is reached.` : "", failed ? `Not sent to ${s(failed)}.` : ""].filter(Boolean).join(" ") };
}
