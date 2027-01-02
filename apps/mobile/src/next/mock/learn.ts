import type * as C from "@/api/contract";
import type { SavedLine } from "@/next/api/learn";
import type { QuickItem, QuickNoteView } from "@/library/quick-notes-types";
import { addMock, matcher, mockFail, mockOk, type MockAsk } from "./hook";
import { at, day, PEOPLE, TODAY } from "./people";

/**
 * Learn with the real course text (dumped from the website's own builders into learn-data.json: every subject and
 * its list, a part of the sections, every note, word and disorder) and invented people. Mock builds only.
 */
type Data = {
  home: C.StudyHome;
  details: Record<string, C.ModuleDetail>;
  sections: Record<string, C.SectionContent>;
  cps: Record<string, C.CheckpointContent>;
  notes: C.RevisionNoteList;
  note: Record<string, C.RevisionNote>;
  lib: { items: QuickItem[] };
  views: Record<string, QuickNoteView>;
  terms: unknown;
  entries: Record<string, unknown>;
  figures: Record<string, C.Figure>;
  answers: Record<string, number>;
  why: Record<string, string>;
};
const D = require("./learn-data.json") as Data;

/* ------------------------------------------------------ what Riya did */

const done: Record<string, string> = {};
const read = (id: string, n: number, ago: number) => D.details[id]!.sections.filter((s) => !s.isTest).slice(0, n).forEach((s, i) => (done[`${id}/${s.id}`] = day(-ago - Math.floor((n - i) / 3))));
read("anxiety", 3, 0);
read("depression", 37, 6);
read("interview-mse", 12, 3);
read("mse-deep", 4, 4);
read("antidepressants", 6, 9);
const learn = {
  v: 1,
  xp: 640,
  streak: { count: 6, best: 11, lastDay: TODAY, freezes: 1 },
  daily: { day: TODAY, xp: 12, goalHit: false },
  dailyGoal: 20,
  lessons: {},
  srs: {},
  badges: [],
  bestCombo: 6,
  answered: 212,
  correct: 158,
  chests: 0,
  blitzBest: 14,
  coach: { concepts: {}, confusions: {} },
  history: {},
  detectiveBest: 0,
  notesRead: { depression: day(-7), anxiety: day(-1) },
  study: { done, secs: {}, tests: { depression: { best: 26, total: 30, day: day(-6), tries: 1 } }, written: { depression: day(-6) }, acts: {}, last: { module: "anxiety", section: "0-4" } },
  lab: {},
} as C.LearnState;
let state = learn;
let marks: C.Marks = {
  v: 1,
  bookmarks: { "anxiety/0-3": { on: true, at: Date.parse(at(-1)) }, "depression/0-2": { on: true, at: Date.parse(at(-8)) }, "interview-mse/0-1": { on: true, at: Date.parse(at(-20)) } },
  notes: { "anxiety/0-2": { text: "Ask what the person has stopped doing. That tells you more than how strong the fear is.", at: Date.parse(at(-1)) }, "depression/0-3": { text: "Sleep and appetite every single time, also when the person came for something else.", at: Date.parse(at(-9)) } },
};
const firstText = (key: string): string => {
  const b = D.sections[key]?.chunks.flatMap((c) => c.blocks).find((x) => x.t === "p");
  return b && b.t === "p" ? (b.text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? b.text) : "";
};
let lines: SavedLine[] = ["anxiety/0-1", "anxiety/0-2", "depression/0-1", "antipsychotics/0-1"].map((k, i) => ({ id: `m${i}`, path: `/study/${k}`, title: D.sections[k]!.section.title, text: firstText(k), at: Date.parse(at(-i - 1)) }));

const statusOf = (m: C.ModuleSummary): C.ModuleStatus => {
  const n = Object.keys(state.study.done).filter((k) => k.startsWith(`${m.id}/`)).length;
  const t = state.study.tests[m.id];
  const readDone = Math.min(n, m.status.readTotal);
  return { ...m.status, readDone, written: !!state.study.written[m.id], tested: !!t, best: t?.best ?? null, total: t?.total ?? null, pct: Math.round((readDone / Math.max(1, m.status.readTotal)) * (t ? 100 : 90)), complete: readDone >= m.status.readTotal && !!t };
};
const nextIn = (id: string): C.StudyNext => {
  const d = D.details[id]!;
  const s = d.sections.find((x) => !x.isTest && !state.study.done[`${id}/${x.id}`]);
  const web = `/study/${id}`;
  if (s) return { kind: "read", moduleId: id, sectionId: s.id, label: `${s.num} ${s.title}`, target: { screen: "studySection", moduleId: id, sectionId: s.id, web: `${web}/${s.id}` } as unknown as C.AppTarget };
  return { kind: "done", label: "", target: { screen: "studyModule", moduleId: id, web } as C.AppTarget };
};
const cpStatus = (id: string, c: C.ModuleDetail["checkpoints"][number]) => (state.study.tests[c.key] ? "done" : c.sectionIds.every((s) => state.study.done[`${id}/${s}`]) ? "ready" : "early");

/* -------------------------------------------------------------- doubts */

const who = (i: number) => PEOPLE[(i * 7 + 3) % PEOPLE.length]!.name;
const doubt = (id: string, title: string, o: Partial<C.DoubtThread> & { said?: [string, string, number, boolean?][] } = {}): C.DoubtThread => {
  const { said, ...rest } = o;
  return {
    id,
    title,
    topic: null,
    kind: "doubt",
    status: "open",
    cohortId: "b-evening",
    author: who(Number(id.slice(1))),
    mine: false,
    createdAt: at(-Number(id.slice(1)), "18:20"),
    body: "",
    ...rest,
    replies: (said ?? []).map(([author, body, votes, right], k) => ({ id: `${id}r${k}`, author, mine: author === "You", body, votes, youVoted: false, isSolution: !!right, createdAt: at(-Number(id.slice(1)), `2${k}:05`) })),
  };
};
const doubts: C.DoubtThread[] = [
  doubt("d1", "Can someone have panic attacks and not have panic disorder?", { mine: true, author: "You", topic: "Anxiety disorders", place: { at: "notes", page: "Anxiety disorders", part: "0.3 The main anxiety disorders, in plain words", path: "/study/anxiety/0-3" }, body: "In the lecture the patient had two attacks in one month, but the diagnosis on the slide was something else.", answer: { body: "Yes. Panic attacks can come with many conditions.", by: "faculty" }, status: "solved", said: [["Meera Iyer", "I had the same question. In my case the attacks came only before exams.", 2], ["Kavya", "Yes. Panic attacks can come with many conditions. Panic disorder needs attacks that come without a warning, and then at least a month of worry about the next one, or a change in what the person does because of it.", 9, true]] }),
  doubt("d2", "How do I ask about suicide without making it worse?", { topic: "Suicide, self-harm and risk", said: [["Kavya", "Asking does not put the idea in someone's head. Ask plainly, stay calm, and tell your supervisor the same day whatever the answer is.", 14]] }),
  doubt("d3", "Difference between mood and affect in one line?", { topic: "The MSE in depth", status: "solved", said: [["Kabir Mehta", "Mood is what the patient tells you. Affect is what you see.", 11, true]] }),
  doubt("d4", "My patient answered every question with one word. What do I write under speech?", { mine: true, author: "You", topic: "The psychiatric interview & MSE", said: [] }),
  doubt("d5", "Why is lithium checked 12 hours after the last dose?", { topic: "Mood stabilisers, anxiolytics and sleep medicines", said: [["Ananya Rao", "I think because the level has settled by then, so it can be compared each time.", 3]] }),
  doubt("d6", "Is a person allowed to refuse admission under the 2017 Act?", { topic: "Ethics and Indian mental health law" }),
  doubt("d7", "Compulsion or habit, how do I tell them apart in the interview when the person themself is not sure and the family says it has always been like this?", { topic: "Obsessive-compulsive and related disorders", said: [["Isha Verma", "Ask what happens if they do not do it.", 5]] }),
  ...["What does flight of ideas sound like?", "Can grief become depression?", "Which test do we use for attention?", "Do I write the patient's exact words?", "What is a formulation, really?", "How long is a first interview?", "When do we stop an antidepressant?", "What if the patient cries?"].map((t, i) => doubt(`d${8 + i}`, t, { status: i % 3 ? "open" : "solved", said: i % 2 ? [[who(i + 30), "This is in the notes, look under the first section.", i]] : [] })),
];
const rowOf = ({ body, replies, ...d }: C.DoubtThread): C.DoubtRow => {
  const last = replies[replies.length - 1];
  return { ...d, ...(d.mine && d.kind === "complaint" ? { start: body.slice(0, 90) } : {}), replies: replies.length, lastReplyBy: last ? (last.author === "Kavya" ? "faculty" : "student") : null };
};
let agreed = false;
const CONDUCT: C.Conduct = { accepted: false, title: "Before you post", rules: ["Be kind and respectful to everyone.", "Never share anything that could show who a real client, patient or other person is."], link: "/policies/code-of-conduct" };

/* -------------------------------------------------------------- answer */

const grade = (picks: Record<string, number>, keys: string[]): C.QuestionReview[] => keys.map((key) => ({ key, picked: picks[key] ?? null, answer: D.answers[key] ?? 0, correct: picks[key] === D.answers[key], why: D.why[key] ?? null }));
const LECTURE_SUBJECT: Record<string, string> = { l1: "foundations", l2: "interview-mse", l3: "interview-mse", l4: "mse-deep", l5: "depression", l6: "bipolar", l7: "anxiety" };
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function answer(ask: MockAsk) {
  if (ask.side === "admin" || ask.side === "viewadmin") return null;
  const is = matcher(ask);
  let m: string[] | null;
  if (ask.path.startsWith("/study") && ask.side === "lecture") return mockFail(403, "scope", "Your account is for lectures only.");

  if ((m = is("GET", "/lectures/:id/subject"))) {
    const id = LECTURE_SUBJECT[m[0]!];
    return mockOk({ subject: id && ask.side !== "lecture" ? { moduleId: id, title: D.details[id]!.title } : null });
  }

  if (is("GET", "/study/modules")) return mockOk<C.StudyHome>({ ...D.home, modules: D.home.modules.map((x) => ({ ...x, status: statusOf(x) })), next: nextIn("anxiety"), goal: { points: 12, goal: 20, streak: 6 } });
  if ((m = is("GET", "/study/modules/:id"))) {
    const d = D.details[m[0]!];
    if (!d) return mockFail(404, "not_found", "We could not find that.");
    return mockOk<C.ModuleDetail>({ ...d, status: statusOf(d), next: nextIn(d.id), sections: d.sections.map((s) => ({ ...s, doneOn: state.study.done[`${d.id}/${s.id}`] ?? null })), checkpoints: d.checkpoints.map((c) => ({ ...c, status: cpStatus(d.id, c), best: state.study.tests[c.key]?.best ?? null, total: state.study.tests[c.key]?.total ?? null })) });
  }
  if ((m = is("GET", "/study/modules/:id/sections/:sid"))) {
    const d = D.details[m[0]!];
    const toc = d?.sections.find((s) => s.id === m![1]);
    if (!d || !toc) return mockFail(404, "not_found", "We could not find that.");
    const own = D.sections[`${d.id}/${toc.id}`];
    if (own) return mockOk(own);
    // Not in the preview's part of the course: the subject's first section stands in, under this title.
    const first = D.sections[`${d.id}/${d.sections[0]!.id}`] ?? D.sections["anxiety/0-1"]!;
    const at0 = d.sections.indexOf(toc);
    const near = (i: number) => (d.sections[i] ? { sectionId: d.sections[i].id, title: d.sections[i].title } : null);
    return mockOk<C.SectionContent>({ ...first, moduleId: d.id, moduleNum: d.num, moduleTitle: d.title, section: toc, prev: near(at0 - 1), next: near(at0 + 1), checkpoints: d.checkpoints.map((c) => ({ n: c.n, key: c.key, sectionIds: c.sectionIds, later: [] })), test: toc.isTest ? D.sections["anxiety/6-6"]!.test : null });
  }
  if ((m = is("GET", "/study/modules/:id/checkpoints/:n"))) {
    const c = D.details[m[0]!]?.checkpoints.find((x) => x.n === Number(m![1]));
    const own = D.cps[`${m[0]}/${m[1]}`] ?? D.cps["anxiety/1"]!;
    return c ? mockOk<C.CheckpointContent>({ ...own, n: c.n, key: c.key, title: c.title }) : mockFail(404, "not_found", "We could not find that.");
  }
  if ((m = is("POST", "/study/modules/:id/checkpoints/:n/answers"))) {
    const picks = (ask.body.picks ?? {}) as Record<string, number>;
    const review = grade(picks, Object.keys(picks));
    const right = review.filter((r) => r.correct).length;
    const key = D.details[m[0]!]?.checkpoints.find((x) => x.n === Number(m![1]))?.key ?? "";
    state = { ...state, study: { ...state.study, tests: { ...state.study.tests, [key]: { best: right, total: review.length, day: TODAY, tries: 1 } } } };
    return mockOk({ right, asked: review.length, total: review.length, review, state });
  }
  if ((m = is("POST", "/study/modules/:id/test"))) {
    const picks = (ask.body.picks ?? {}) as Record<string, number>;
    const review = grade(picks, Object.keys(picks));
    const right = review.filter((r) => r.correct).length;
    const best = Math.max(right, state.study.tests[m[0]!]?.best ?? 0);
    state = { ...state, study: { ...state.study, tests: { ...state.study.tests, [m[0]!]: { best, total: review.length, day: TODAY, tries: 1 } } } };
    return mockOk({ right, total: review.length, best, review, state });
  }
  if (is("GET", "/study/state")) return mockOk<C.LearnStateResult>({ state, today: TODAY });
  if (is("PUT", "/study/state")) {
    state = ask.body.state as C.LearnState;
    return mockOk({ state });
  }
  if (is("GET", "/study/marks")) return mockOk<C.MarksResult>({ marks, synced: true });
  if (is("PUT", "/study/marks")) {
    const ch = (ask.body.changes ?? {}) as Partial<C.Marks>;
    marks = { v: 1, bookmarks: { ...marks.bookmarks, ...ch.bookmarks }, notes: { ...marks.notes, ...ch.notes } };
    return mockOk<C.SaveMarksResult>({ marks, synced: true });
  }
  if (is("GET", "/study/lines")) return mockOk({ lines });
  if (is("PUT", "/study/lines")) {
    const add = (ask.body.add ?? []) as SavedLine[];
    const gone = new Set([...((ask.body.remove ?? []) as string[]), ...add.map((l) => l.id)]);
    lines = [...add, ...lines.filter((l) => !gone.has(l.id))];
    return mockOk({ lines });
  }
  if (is("GET", "/study/notes")) return mockOk<C.RevisionNoteList>({ ...D.notes, notes: D.notes.notes.map((n) => ({ ...n, readOn: state.notesRead[n.id] ?? null })) });
  if ((m = is("GET", "/study/notes/:id"))) return D.note[m[0]!] ? mockOk(D.note[m[0]!]) : mockFail(404, "not_found", "We could not find that.");
  if (is("GET", "/study/quick-notes")) return mockOk(D.lib);
  if (is("GET", "/study/quick-notes/search")) {
    const q = plain(String(ask.query.q ?? ask.body.q ?? ""));
    const hits: { key: string; snippet: string | null }[] = [];
    if (q)
      for (const i of D.lib.items) {
        const v = D.views[i.key];
        const inName = plain([i.title, ...i.aka].join(" ")).includes(q);
        const body = v ? [v.oneLine, ...v.facts.map((f) => f.value), ...v.sections.flatMap((s) => [...(s.bullets ?? []), ...(s.steps ?? []), ...(s.table?.rows.flat() ?? []), ...(s.pairs ?? []).map((p) => p.value)])] : [i.line];
        const line = body.find((b) => plain(b).includes(q));
        if (inName || line) hits.push({ key: i.key, snippet: inName ? null : (line ?? null) });
      }
    return mockOk({ q, hits: hits.sort((a, b) => Number(!!a.snippet) - Number(!!b.snippet)).slice(0, 40) });
  }
  if ((m = is("GET", "/study/quick-notes/:id"))) return D.views[m[0]!] ? mockOk(D.views[m[0]!]) : mockFail(404, "not_found", "We could not find that.");
  if ((m = is("GET", "/study/figures/:id"))) return D.figures[m[0]!] ? mockOk(D.figures[m[0]!]) : null; // the medicine figures are in ./library.ts; never another drawing in its place
  if (is("GET", "/library/terms")) return mockOk(D.terms);
  if ((m = is("GET", "/library/terms/:slug"))) return D.entries[m[0]!] ? mockOk(D.entries[m[0]!]) : mockFail(404, "not_found", "We could not find that.");

  if (is("GET", "/doubts")) return mockOk<C.DoubtList>({ items: doubts.filter((d) => !(ask.query.mine || ask.query.spots) || d.mine).map(rowOf), nextCursor: null, cohorts: [{ id: "b-evening", name: "Cohort 2, evening" }], ready: true, wall: false, conduct: { ...CONDUCT, accepted: agreed } });
  if (is("POST", "/doubts")) {
    const id = `d0${doubts.length}`;
    if (ask.body.acceptConduct) agreed = true;
    doubts.unshift({ ...doubt("d0", String(ask.body.title), { mine: true, author: "You", topic: (ask.body.topic as string) ?? null, body: String(ask.body.body ?? ""), kind: ask.body.markAs === "complaint" ? "complaint" : "doubt", ...(ask.body.place ? { place: ask.body.place as C.DoubtPlace } : {}) }), id, createdAt: new Date().toISOString() });
    return mockOk<C.AskDoubtResult>({ id });
  }
  if (is("POST", "/doubts/reports")) return mockOk<C.DoubtReportResult>({ reported: true });
  if ((m = ask.path.match(/^\/doubts\/([^/]+)/)?.slice(1) ?? null)) {
    const d = doubts.find((x) => x.id === m![0]);
    if (!d) return mockFail(404, "not_found", "We could not find that.");
    const [, , , part, rid, act] = ask.path.split("/");
    if (ask.method === "GET") return mockOk(d);
    if (part === "solved") {
      d.replies.forEach((r) => (r.isSolution = r.id === ask.body.replyId));
      d.status = ask.body.replyId ? "solved" : "open";
    } else if (act === "vote") {
      const r = d.replies.find((x) => x.id === rid);
      if (r && r.youVoted !== (ask.body.on === true)) {
        r.votes += ask.body.on ? 1 : -1;
        r.youVoted = ask.body.on === true;
      }
    } else d.replies.push({ id: `n${d.replies.length}`, author: "You", mine: true, body: String(ask.body.body), votes: 0, youVoted: false, isSolution: false, createdAt: new Date().toISOString() });
    return mockOk<C.DoubtActionResult>({ thread: { ...d, replies: d.replies.map((r) => ({ ...r })) } });
  }
  return null;
}
addMock("learn", answer);
