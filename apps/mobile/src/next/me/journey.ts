import type { Achievements, CertStanding, CourseRecord, Credential } from "@/api/contract";
import type { CaseStamp, Stamps } from "@/next/api/me";
import type { AssignmentRow } from "@/api/contract";
import type { ReflectionCase } from "@/api/contract-day";
import { reflectionWord, type Case } from "@/next/clinic/logic";
import type { IconName } from "@/next/kit";

/**
 * The road from the first day to the certificate, worked out from what the server knows. Pure.
 * With the stamps every stop has its day; without them (the server of today) the numbers are still right.
 */
export type StopState = "done" | "sent" | "next" | "todo";
export type Stop = { id: string; kind: "start" | "case" | "certificate"; n: number; state: StopState; on: string | null; case?: CaseStamp };
export type Missing = { id: string; icon: IconName; title: string; sub: string; met: boolean; late?: boolean; to: string };
export type Road = { stops: Stop[]; done: number; of: number; left: number; from: string | null; to: string | null; missing: Missing[]; certificate: Credential | null; finished: boolean };

/** The certificate of the course itself, not of one module. */
export const courseCertificate = (a: Achievements | undefined): Credential | null => a?.earned.find((c) => c.type === "certificate" && c.status === "issued" && c.kind !== "module" && c.kind !== "recognition") ?? null;

const s = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function roadOf(o: { record: CourseRecord; stamps?: Stamps; achievements?: Achievements; standing?: CertStanding | null; ended?: boolean; /** The list Today reads: which reflections are still owed. */ reflections?: readonly ReflectionCase[]; /** The cases with their numbers (My cases). */ cases?: readonly Case[] }): Road {
  const { record: r, stamps, achievements, standing, ended } = o;
  const done = r.cases?.done ?? 0;
  const of = Math.max(done, (r.cases?.base ?? 0) + (r.cases?.extra ?? 0));
  const certificate = courseCertificate(achievements);
  const list: CaseStamp[] = Array.from({ length: of }, (_, i) => stamps?.cases.find((c) => c.n === i + 1) ?? { n: i + 1, state: i < done ? "accepted" : "open", on: null, reflection: "none", due: null });
  const next = list.find((c) => c.state === "open" || c.state === "back")?.n;
  const stops: Stop[] = [
    { id: "start", kind: "start", n: 0, state: "done", on: r.from },
    ...list.map((c): Stop => ({ id: `case-${c.n}`, kind: "case", n: c.n, state: c.state === "accepted" ? "done" : c.state === "sent" ? "sent" : c.n === next && !ended ? "next" : "todo", on: c.on, case: c })),
    { id: "certificate", kind: "certificate", n: of + 1, state: certificate ? "done" : "todo", on: certificate?.issuedAt ?? null },
  ];
  const left = Math.max(0, of - done);

  const missing: Missing[] = [];
  if (of) missing.push({ id: "cases", icon: "clinic", title: left ? `${s(left, "case")} left` : `All ${of} cases accepted`, sub: `${done} of ${of} accepted`, met: !left, to: "/clinic/cases" });
  const owed = list.filter((c) => c.reflection === "late" || c.reflection === "due");
  if (o.reflections) {
    // The same list as on Today, so both say the same: each one by its case.
    const open = owedReflections(o.reflections, o.cases ?? []);
    const late = open.some((r) => r.late);
    missing.push(open.length ? { id: "reflections", icon: "pen", title: open.length === 1 ? open[0]!.title : `${open.length} reflections`, sub: open.length === 1 ? (late ? "Late. You can still write it" : "Three short answers") : nameList(open.map((r) => r.title.replace(/^.* (case \d+)$/, "$1").replace(/^c/, "C"))), met: false, late, to: open.length === 1 ? open[0]!.to : "/clinic/cases" } : { id: "reflections", icon: "pen", title: "Every reflection is written", sub: "One for each case", met: true, to: "/clinic/cases" });
  } else if (stamps) {
    const late = owed.filter((c) => c.reflection === "late");
    missing.push(owed.length ? { id: "reflections", icon: "pen", title: owed.length === 1 ? `The reflection for case ${owed[0]!.n}` : `${owed.length} reflections`, sub: late.length ? "Late. You can still write it" : "Three sentences", met: false, late: late.length > 0, to: owed.length === 1 ? `/clinic/reflection/${owed[0]!.n}` : "/clinic/cases" } : { id: "reflections", icon: "pen", title: "Every reflection is written", sub: "One for each case", met: true, to: "/clinic/cases" });
  }
  const at = standing?.attendance ?? null;
  if (at) missing.push({ id: "sessions", icon: "people", title: at.percent >= at.needed ? "Sessions are on track" : "Come to the next sessions", sub: `You came to ${at.percent}%, the certificate needs ${at.needed}%`, met: at.percent >= at.needed, to: "/clinic/attendance" });
  if (r.tests?.total) {
    const open = Math.max(0, r.tests.total - r.tests.passed.length);
    missing.push({ id: "tests", icon: "book", title: open ? `${s(open, "module test")} left` : "Every module test passed", sub: `${r.tests.passed.length} of ${r.tests.total} passed`, met: !open, to: "/study" });
  }
  // What needs doing first, and late before that.
  missing.sort((a, b) => Number(a.met) - Number(b.met) || Number(!!b.late) - Number(!!a.late));
  return { stops, done, of, left, from: r.from, to: stamps?.lastDay ?? r.to, missing, certificate, finished: !!certificate || (!!ended && left === 0) };
}

const nameList = (l: readonly string[]): string => (l.length < 2 ? (l[0] ?? "") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
type Owed = { id: string; title: string; to: string; late: boolean };
/** The reflections still to write, late ones first, each with the number of its case where it is known. */
export function owedReflections(list: readonly ReflectionCase[], cases: readonly Case[]): Owed[] {
  return list
    .filter((r) => r.state === "late" || r.state === "todo")
    .sort((a, b) => Number(b.state === "late") - Number(a.state === "late") || (a.dueAt ?? a.date).localeCompare(b.dueAt ?? b.date))
    .map((r) => {
      const n = cases.find((c) => c.reflection?.caseId === r.caseId)?.n;
      return { id: r.caseId, title: n ? `The reflection for case ${n}` : "A reflection", to: `/clinic/reflection/${encodeURIComponent(r.caseId)}`, late: r.state === "late" };
    });
}

/** One thing that is open: what it is, and the page where it is done. */
export type OpenItem = { id: string; icon: IconName; title: string; sub?: string; to: string; late?: boolean };
export type OpenThings = { back: OpenItem[]; todo: OpenItem[]; waiting: number; done: number; /** What waits and what is done, in words: "2 cases and 1 task". */ waits: string; did: string };
/** Everything of the student in four heaps: sent back, to do, waiting for VIBHA, done. From what the other pages read already. */
export function openThings(o: { cases: readonly Case[]; tasks: readonly AssignmentRow[]; reflections: readonly ReflectionCase[]; asks: readonly { status: string }[]; today: string }): OpenThings {
  const caseTo = (c: Case) => (c.visitId ? `/clinic/papers?day=${encodeURIComponent(c.visitId)}` : `/clinic/case/${c.n}`);
  const task = (r: AssignmentRow) => ({ id: `task-${r.id}`, icon: "book" as IconName, title: r.title === "Your task" ? r.lessonTitle : r.title, to: `/assignment/${encodeURIComponent(r.lessonId)}` });
  const back: OpenItem[] = [
    ...o.cases.filter((c) => c.state === "back").map((c) => ({ id: `case-${c.n}`, icon: "clinic" as IconName, title: `Case ${c.n}`, sub: c.note ?? "Send it again", to: caseTo(c) })),
    ...o.tasks.filter((r) => r.state === "redo" && !r.closed).map((r) => ({ ...task(r), sub: "Do it again" })),
  ];
  const todo: OpenItem[] = [
    ...o.cases.filter((c) => c.state === "send").map((c) => ({ id: `case-${c.n}`, icon: "clinic" as IconName, title: `Papers for case ${c.n}`, to: caseTo(c) })),
    ...owedReflections(o.reflections, o.cases).map((r) => {
      const c = o.cases.find((x) => x.reflection?.caseId === r.id);
      return { ...r, id: `write-${r.id}`, icon: "pen" as IconName, sub: c ? reflectionWord(c, o.today)?.word.replace(/^Reflection (is )?(\w)/, (_, _is: string, a: string) => a.toUpperCase()) : undefined };
    }),
    ...o.tasks.filter((r) => r.state === "not_done" && !r.closed).map(task),
  ];
  const words = (a: [number, string][]) => nameList(a.filter(([n]) => n).map(([n, w]) => s(n, w)));
  const wait: [number, string][] = [[o.cases.filter((c) => c.state === "waiting").length, "case"], [o.tasks.filter((r) => r.state === "sent").length, "task"], [o.asks.filter((r) => r.status === "waiting" || r.status === "preparing").length, "letter"]];
  const done: [number, string][] = [[o.cases.filter((c) => c.state === "accepted").length, "case"], [o.tasks.filter((r) => r.state === "accepted").length, "task"], [o.reflections.filter((r) => r.state === "written").length, "reflection"]];
  return { back, todo, waiting: wait.reduce((n, [x]) => n + x, 0), done: done.reduce((n, [x]) => n + x, 0), waits: words(wait), did: words(done) };
}

/** The line under Letters on Me: what is on its way, else the newest answer, also when it was a no. */
export function letterLine<R extends { status: string; kind: string; createdAt?: string | null }>(items: readonly R[]): R | undefined {
  const open = items.find((r) => r.status === "waiting" || r.status === "preparing");
  if (open) return open;
  return [...items].filter((r) => r.status !== "withdrawn").sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))[0];
}

/** The title of Me and of the road: what matters now. */
export function roadTitle(r: Road): string {
  if (r.certificate) return "You made it";
  if (!r.of) return "Your road starts here";
  if (!r.left) return `All ${r.of} cases done`;
  return r.done ? `${s(r.left, "case")} to go` : `${r.of} cases ahead`;
}
