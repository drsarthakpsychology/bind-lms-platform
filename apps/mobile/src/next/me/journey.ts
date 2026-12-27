import type { Achievements, CertStanding, CourseRecord, Credential } from "@/api/contract";
import type { CaseStamp, Stamps } from "@/next/api/me";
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

export function roadOf(o: { record: CourseRecord; stamps?: Stamps; achievements?: Achievements; standing?: CertStanding | null; ended?: boolean }): Road {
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
  if (stamps) {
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

/** The title of Me and of the road: what matters now. */
export function roadTitle(r: Road): string {
  if (r.certificate) return "You made it";
  if (!r.of) return "Your road starts here";
  if (!r.left) return `All ${r.of} cases done`;
  return r.done ? `${s(r.left, "case")} to go` : `${r.of} cases ahead`;
}
