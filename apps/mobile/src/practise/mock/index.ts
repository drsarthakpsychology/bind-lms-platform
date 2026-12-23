/**
 * The mock play server (mock builds only): POST /play/:game/:action and the
 * Library routes, answered with the website's shapes from sampled real
 * content. The answer keys live here, never in a screen. Loaded by the app's
 * mock server only when EXPO_PUBLIC_API_MODE is "mock", so a live build does
 * not carry this file or its content.
 */
import type { RawResponse } from "@/api/client";
import type { MedicineClassPage, MedicineList, MedicinePage, ReferenceHome } from "../contract";
import { CASES, resetCases } from "./cases";
import * as R from "./routes";
import { GAMES, resetGames } from "./games";
import { resetWwyd, WWYD } from "./wwyd";
import { CONTENT, PlayError, resetSeeds } from "./kit";
import * as S from "./smart";
import * as W from "./written";

const ok = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string, details?: Record<string, unknown>): RawResponse => ({ status, json: { ok: false, error: { code, message, ...(details ? { details } : {}) } } });

const HANDLERS: Record<string, Record<string, (...args: never[]) => unknown>> = {
  ...GAMES,
  ...CASES,
  osce: { debrief: (id: unknown) => R.osceDebrief(id) },
  clinic: { expert: (id: unknown) => R.clinicExpert(id) },
  wwyd: WWYD,
  league: R.league as unknown as Record<string, (...args: never[]) => unknown>,
  prep: { ...CASES.prep, save: (i: { id?: string; saved?: boolean }) => (i?.id ? (R.toggleSaved(i.id, !!i.saved), { ok: true }) : { ok: false }) },
};

/** The website's own medicine pages, for the sample medicines (refreshed by the repo's scripts/mock-medicines.ts). */
const MEDICINES = CONTENT.MEDICINES as { rows: MedicineList["rows"]; pages: MedicinePage[]; families: NonNullable<MedicineList["families"]>; familyPages: MedicineClassPage[]; byMechanism: ReferenceHome["byMechanism"] };
const GROUPS = ["Antidepressants", "Antipsychotics", "Mood stabilisers", "Anxiety and sleep", "ADHD, dementia and addiction", "Side-effect medicines"];

export function medicineList(): MedicineList {
  return { v: 1, groups: GROUPS, classes: GROUPS, rows: MEDICINES.rows, families: MEDICINES.families };
}
export function medicinePage(id: string): MedicinePage | null {
  return MEDICINES.pages.find((p) => p.id === id) ?? null;
}
export function medicineFamily(id: string): MedicineClassPage | null {
  return MEDICINES.familyPages.find((p) => p.id === id) ?? null;
}
/** GET /library/reference: the sample medicines grouped by what they act on. */
export function referenceHome(): ReferenceHome {
  return { v: 1, drugs: MEDICINES.rows.map((r) => ({ slug: r.id, name: r.name })), byMechanism: MEDICINES.byMechanism, notice: "" };
}

/** Answers a Practise or Library route, or null when the path is not one of them. */
export function practiseRoute(method: string, path: string, body: unknown, kind: string): RawResponse | null {
  const seg = path.split("?")[0]!.split("/").filter(Boolean);
  // The teacher's marking list (the app shows it to admins only).
  if (seg[0] === "admin" && seg[1] === "written" && (kind === "admin" || kind === "viewadmin")) {
    try {
      const id = decodeURIComponent(seg[2] ?? "");
      if (method === "POST") return kind === "admin" ? ok(W.markSent(id, (body ?? {}) as { ticks?: number[]; comment?: string })) : fail(403, "forbidden", "Only a full admin can mark answers.");
      return ok(id ? W.sentOne(id) : W.sentList(new URLSearchParams(path.split("?")[1] ?? "").get("show") === "marked" ? "marked" : "sent"));
    } catch {
      return fail(404, "not_found", "That could not be found.");
    }
  }
  if (seg[0] === "library") {
    if (kind === "lecture") return fail(403, "scope", "Your account is for lectures only.");
    if (method === "GET" && seg[1] === "medicines" && seg.length === 2) return ok(medicineList());
    if (method === "GET" && seg[1] === "reference" && seg.length === 2) return ok(referenceHome());
    if (method === "GET" && seg[1] === "medicines" && seg.length === 3) {
      const p = medicinePage(decodeURIComponent(seg[2]!));
      return p ? ok(p) : fail(404, "not_found", "That could not be found.");
    }
    if (method === "GET" && seg[1] === "medicines" && seg[2] === "classes" && seg.length === 4) {
      const p = medicineFamily(decodeURIComponent(seg[3]!));
      return p ? ok(p) : fail(404, "not_found", "That could not be found.");
    }
    return null;
  }
  if (seg[0] === "practise" || seg[0] === "prep" || seg[0] === "leaderboards") {
    if (kind === "lecture") return fail(403, "scope", "Your account is for lectures only.");
    const q = new URLSearchParams(path.split("?")[1] ?? "");
    const d = (i: number) => decodeURIComponent(seg[i] ?? "");
    try {
      if (method === "GET" && seg[0] === "practise" && seg.length === 1) return ok(R.hub());
      if (method === "GET" && seg[0] === "practise" && seg[1] === "tools" && seg.length === 3) return ok(R.practiseTool(d(2), q));
      if (method === "POST" && seg[0] === "practise" && seg[1] === "records") return ok({ ok: true });
      if (method === "POST" && seg[0] === "practise" && seg[1] === "duel") return fail(503, "unavailable", "Duels are not set up yet.");
      // Smart practice parts (./smart.ts): the coach, the quiz path, a lesson, revise.
      if (seg[0] === "prep" && seg[1] === "smart" && seg.length > 2) {
        const b = (body ?? {}) as Record<string, unknown>;
        if (method === "GET" && seg[2] === "more") return ok(S.smartMore());
        if (method === "GET" && seg[2] === "quizzes") return ok(S.smartQuizzes());
        if (method === "PUT" && seg[2] === "quizzes") return ok(S.setGoal(b.dailyGoal));
        if (method === "GET" && seg[2] === "revise") return ok(S.smartRevise());
        if (method === "GET" && seg[2] === "coach" && seg.length === 3) return ok(S.smartCoach(q.get("domain")));
        if (method === "POST" && seg[2] === "coach" && seg[3] === "check") return ok(S.smartCoachCheck(String(b.ticket ?? ""), (b.pick as string | null) ?? null));
        if (method === "POST" && seg[2] === "coach" && seg[3] === "finish") return ok(S.smartCoachFinish(b.receipts));
        if (seg[2] === "play" && seg[3]) {
          if (method === "GET" && seg.length === 4) {
            const p = S.smartPlay(d(3));
            return p ? ok(p) : fail(404, "not_found", "That could not be found.");
          }
          if (method === "POST" && seg[4] === "check") {
            const r = S.smartCheck(String(b.item ?? ""), b.answer as never);
            return r ? ok(r) : fail(404, "not_found", "That could not be found.");
          }
          if (method === "POST" && seg[4] === "finish") return ok(S.smartFinish(d(3), b.receipts));
        }
        return fail(404, "not_found", "That could not be found.");
      }
      if (method === "POST" && seg[0] === "prep" && seg[1] === "written") return ok(seg[2] === "photo" ? { path: "me/page.jpg" } : { sent: true });
      if (method === "GET" && seg[0] === "prep") {
        if (seg.length === 1) return ok(R.prepHome());
        if (seg[1] === "subjects" && seg.length === 3) return ok(R.prepSubject(d(2)));
        if (seg[1] === "subjects" && seg[3] === "topics" && seg.length === 5) return ok(R.prepTopic(d(2), d(4), Number(q.get("set")) || 0));
        if (seg[1] === "smart") return ok(R.prepSmart());
        if (seg[1] === "lists" && seg.length === 3) return ok(R.prepList(d(2)));
        if (seg[1] === "written" && seg.length === 2) return ok(W.writtenHome(q.get("kind") === "short" ? "short" : "long"));
        if (seg[1] === "written" && seg[2] === "open") return ok(W.writtenOpen(q));
        if (seg[1] === "written" && seg[2] === "question") return ok(W.writtenQuestion(d(3), d(4)));
        if (seg[1] === "long") return ok(R.prepLong(seg[2] && d(2), seg[3] && d(3), seg[4] && d(4)));
        if (seg[1] === "mock" && seg.length === 2) return ok(R.prepMocks());
        if (seg[1] === "mock" && seg[2] === "result" && seg.length === 4) return ok(R.prepMockResult(d(3)));
      }
      if (method === "GET" && seg[0] === "leaderboards" && seg[1] === "shop") return ok(R.shop());
      if (method === "GET" && seg[0] === "leaderboards" && (kind === "admin" || kind === "viewadmin") && ["league", "quiz", "overall"].includes(d(1))) return ok(R.adminBoard(d(1), q));
      if (method === "GET" && seg[0] === "leaderboards") return ok(R.board(seg[1] === "games" ? d(2) : d(1)));
    } catch (e) {
      if (e instanceof PlayError) return fail(e.status, e.code, e.message);
      throw e;
    }
    return fail(404, "not_found", "That could not be found.");
  }
  if (seg[0] !== "play" || seg.length !== 3 || method !== "POST") return null;
  if (kind === "lecture") return fail(403, "scope", "Your account is for lectures only.");
  const game = decodeURIComponent(seg[1]!);
  const action = decodeURIComponent(seg[2]!);
  const fn = HANDLERS[game]?.[action];
  if (!fn) return fail(404, "not_found", "That could not be found.");
  const args = (body as { args?: unknown[] } | null)?.args ?? [];
  try {
    return ok({ kind: `${game}.${action}`, v: 1, data: (fn as (...a: unknown[]) => unknown)(...args) });
  } catch (e) {
    if (e instanceof PlayError) return fail(e.status, e.code, e.message, e.details);
    return fail(400, "bad_request", "That didn't work. Try again.");
  }
}

export function resetPractiseMock() {
  W.resetSent();
  R.resetShop();
  S.resetSmart();
  resetSeeds();
  resetCases();
  resetGames();
  resetWwyd();
}
