/** The answers of Me's own pages in the preview. The student is Riya Shah (./people). */
import { courseEndRoute } from "@/course-end/mock";
import { achievements } from "@/api/mock/fixtures";
import { addMoment } from "@/next/preview-moments";
import { addMock, matcher, mockFail, mockOk } from "./hook";
import { at as moment, BATCHES, day, ME, workday } from "./people";

const batch = BATCHES.find((b) => b.id === ME.batchId)!;
type Kase = { n: number; state: string; on: string | null; reflection: string; due: string | null };
const cases = (): Kase[] =>
  Array.from({ length: ME.casesAsked }, (_, i) => {
    const n = i + 1;
    if (s.through) return { n, state: "accepted", on: workday(-46 + i * 6), reflection: "written", due: null };
    if (n > ME.cases) return { n, state: "open", on: null, reflection: "none", due: null };
    return { n, state: "accepted", on: workday(-38 + i * 14), reflection: n === ME.cases ? "due" : "written", due: n === ME.cases ? day(1) : null };
  });

const fresh = () => ({
  character: { animal: "owl", ground: "sky" } as { animal: string; ground: string } | null,
  /** Every case is accepted and the certificate is given (a moment in the preview's bar). */
  through: false,
  asked: null as string | null,
  answered: false,
  problems: [] as unknown[],
  journal: [
    { id: "j-3", content: "He stopped talking when I looked at my paper. When I put the pen down he started again. I want to remember that.", moodTag: "hopeful", createdAt: moment(-3, "21:40") },
    { id: "j-2", content: "Long day. Two patients and then the discussion. I was so nervous before the first one that I forgot to say my name. Kabir laughed about it on the way home, and then so did I. Next time I say my name first, then sit down, then breathe, then ask. It helps to have an order for the first minute, because after the first minute it goes by itself.", moodTag: "tired", createdAt: moment(-12, "22:15") },
    { id: "j-1", content: "First OPD tomorrow. I have read the questions five times.", moodTag: "anxious", createdAt: moment(-39, "20:05") },
  ] as { id: string; content: string; moodTag: string | null; createdAt: string }[],
});
let s = fresh();
addMoment("Certificate received", () => (s = { ...fresh(), through: true }));
export const resetMeMock = () => void (s = fresh());

addMock("me", (ask) => {
  const at = matcher(ask);
  const b = ask.body;
  if (ask.side !== "student" && ask.side !== "teststudent" && ask.side !== "lecture") return null;
  if (at("GET", "/me/record"))
    return mockOk({
      v: 1, name: ME.name, roll: ME.roll, batch: batch.name, from: batch.starts, to: null,
      cases: { done: s.through ? ME.casesAsked : ME.cases, base: ME.casesAsked, extra: 0 },
      attendance: { percent: Math.round((100 * ME.sessionsCame) / ME.sessionsHeld), came: ME.sessionsCame, counted: ME.sessionsHeld },
      assignments: { sent: 5, accepted: 4 },
      tests: { passed: ["Interview and mental state", "Mood disorders", "Anxiety disorders"], total: 9, passMark: 80 },
      skills: [{ name: "Taking a history", times: 3 }, { name: "Mental state examination", times: 3 }, { name: "Writing a treatment plan", times: 2 }],
      madeOn: day(0),
    });
  if (s.through && at("GET", "/achievements"))
    return mockOk({ ...achievements, earned: [{ ...achievements.earned[0]!, credentialId: "VIBHA-C2-0123", title: "Clinical internship in psychology", description: null, kind: "completion", issuedAt: moment(-1), verifyUrl: null }, ...achievements.earned] });
  if (at("GET", "/me/requests")) {
    // The asks of the shared samples, with the standing of this student.
    const r = courseEndRoute({ method: "GET", path: ask.path, headers: {} }, "student");
    const data = (r?.json as { data?: Record<string, unknown> } | null)?.data;
    return mockOk({ ...data, standing: { cases: { done: ME.cases, needed: ME.casesAsked }, attendance: { percent: Math.round((100 * ME.sessionsCame) / ME.sessionsHeld), needed: 80 }, ready: false } });
  }
  if (at("GET", "/me/stamps")) return mockOk({ cases: cases(), hours: { opd: (s.through ? ME.casesAsked : ME.cases) * 6, discussion: 9, class: 6, roleplay: 2 }, sessions: ME.sessionsCame, lastDay: batch.ends });
  if (at("GET", "/me/finish"))
    return mockOk({
      ready: true,
      line: "You were the one who asked the quiet patient one more question. Keep doing that.",
      questions: [
        { id: "helped", text: "What helped you most?", options: ["The OPD days", "The discussions", "The lectures", "Practising in the app"] },
        { id: "change", text: "What should we do better?", options: null },
        { id: "again", text: "Would you tell a friend to come?", options: ["Yes", "Maybe", "No"] },
      ],
      answered: s.answered,
    });
  if (at("POST", "/me/finish")) {
    s.answered = true;
    return mockOk({ saved: true });
  }
  if (at("GET", "/me/sunday")) {
    const back = new Date(`${day(0)}T00:00:00Z`).getUTCDay();
    return mockOk({
      from: day(-back - 6), to: day(-back),
      did: ["Case 3 was accepted", "2 discussions, both from start to end", "6 lectures watched", "14 mistakes looked at again"],
      next: [{ text: "OPD with Kabir", when: "Monday at 5" }, { text: "Discussion: anxiety disorders", when: "Tuesday at 5" }, { text: "Reflection for case 3", when: "due on Monday night" }],
      good: "You answered a doubt about panic attacks, and four people said it helped them.",
    });
  }
  if (at("GET", "/me/character")) return mockOk(s.character);
  if (at("PUT", "/me/character")) {
    s.character = { animal: String(b.animal), ground: String(b.ground) };
    return mockOk(s.character);
  }
  if (at("GET", "/me/deletion-request")) return mockOk({ askedOn: s.asked, kept: null });
  if (at("POST", "/me/deletion-request")) {
    s.asked = day(0);
    return mockOk({ received: true, at: new Date().toISOString() });
  }
  if (at("DELETE", "/me/deletion-request")) {
    if (!s.asked) return mockFail(409, "conflict", "There is nothing to take back.");
    s.asked = null;
    return mockOk({ ok: true });
  }
  if (at("POST", "/me/problems")) {
    s.problems.push(b);
    return mockOk({ received: true });
  }
  if (at("PUT", "/people/:id/photo")) return mockOk({ version: "new" });
  if (at("GET", "/journal")) return mockOk({ entries: [...s.journal].sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1)) });
  if (at("POST", "/journal")) {
    const sent = (b.entries ?? []) as typeof s.journal;
    s.journal = [...s.journal.filter((x) => !sent.some((e) => e.id === x.id)), ...sent];
    return mockOk({ saved: sent.map((e) => e.id) });
  }
  const gone = at("DELETE", "/journal/:id");
  if (gone) {
    s.journal = s.journal.filter((e) => e.id !== gone[0]);
    return mockOk({ removed: gone[0] });
  }
  return null;
});
