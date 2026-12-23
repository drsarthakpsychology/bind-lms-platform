import type { QueryClient } from "@tanstack/react-query";
import * as React from "react";
import { AppState } from "react-native";

import type { LearnState, TestQuestion } from "@/api/contract";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";

import { begun, cleanOpen, joinOne, runFrom, type OpenTest, type OpenTests } from "./open-test";
import { saveLearn } from "./state";

/**
 * A checkpoint or module test left halfway. Every answer is written to the
 * phone at once (with the questions, never their answers), so a closed app, a
 * lost connection or a phone that kills the app loses nothing. The same try
 * also goes to the student's study progress a few seconds later and when the
 * app is left, so the website and their other phone open at the same question.
 * The phone's copy is the account's own and goes when it signs out.
 */
export type KeptTest = { key: string; title: string; open: OpenTest; questions: TestQuestion[] };

const nameOf = (userId: string, where: string) => `${userId}:test:${where}`;
const SEND_AFTER_MS = 10_000;

/** The started test inside a learn record, when it is still the current try. */
export function openIn(s: LearnState | undefined, key: string): OpenTest | undefined {
  return s ? cleanOpen((s.study as { open?: unknown }).open, s.study.tests)?.[key] : undefined;
}

export function withOpen(s: LearnState, key: string, open: OpenTest): LearnState {
  const all: OpenTests = { ...cleanOpen((s.study as { open?: unknown }).open, s.study.tests) };
  all[key] = joinOne(all[key], open) ?? open;
  return { ...s, study: { ...s.study, open: cleanOpen(all, s.study.tests) } as LearnState["study"] };
}

/** The phone's copy and the account's, joined: also a try just cleared with "Start again". */
function storedTry(kept: KeptTest | null, s: LearnState | undefined, key: string): OpenTest | undefined {
  const mine = kept?.key === key ? cleanOpen({ [key]: kept.open }, s?.study.tests ?? {})?.[key] : undefined;
  return joinOne(mine, openIn(s, key));
}

/** The try to go on with. Null when it was finished or never begun. */
export function currentTry(kept: KeptTest | null, s: LearnState | undefined, key: string): OpenTest | null {
  const o = storedTry(kept, s, key);
  return begun(o) ? o : null;
}

/** The numbers a new start carries, so its answers are never beaten by a cleared copy (see runFrom). */
export const currentRun = (kept: KeptTest | null, s: LearnState | undefined, key: string) => runFrom(storedTry(kept, s, key), s?.study.tests[key]?.tries);

/** What this phone kept for one test (`where` names it: a module id, or a module id and checkpoint number). undefined while it is read. */
export function useKeptTest(userId: string | undefined, where: string): KeptTest | null | undefined {
  const name = userId ? nameOf(userId, where) : null;
  const [got, setGot] = React.useState<{ name: string; kept: KeptTest | null } | null>(null);
  React.useEffect(() => {
    if (!name) return;
    let live = true;
    void loadDraft<KeptTest>(name).then((d) => {
      if (!live) return;
      const ok = d && typeof d.key === "string" && typeof d.title === "string" && Array.isArray(d.questions) && d.questions.every((q) => q && typeof q.key === "string" && typeof q.q === "string" && Array.isArray(q.options)) && cleanOpen({ x: d.open }, {});
      setGot({ name, kept: ok ? (d as KeptTest) : null });
    });
    return () => {
      live = false;
    };
  }, [name]);
  return got && got.name === name ? got.kept : undefined;
}

/** Keeps a running test: on the phone at once, on the account soon after. `done` when it is marked. */
export function useKeeper(qc: QueryClient, userId: string | undefined, where: string): { keep: (k: KeptTest) => void; done: () => void } {
  const waiting = React.useRef<KeptTest | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const send = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const k = waiting.current;
    waiting.current = null;
    if (k) void saveLearn(qc, (s) => withOpen(s, k.key, k.open)).catch(() => undefined);
  }, [qc]);
  React.useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") send();
    });
    return () => {
      sub.remove();
      send();
    };
  }, [send]);
  const keep = React.useCallback(
    (k: KeptTest) => {
      if (!userId) return;
      void saveDraft(nameOf(userId, where), k);
      waiting.current = k;
      timer.current ??= setTimeout(send, SEND_AFTER_MS);
    },
    [userId, where, send],
  );
  const done = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    waiting.current = null;
    if (userId) void clearDraft(nameOf(userId, where));
  }, [userId, where]);
  return { keep, done };
}
