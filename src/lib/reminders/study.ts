import { localDate, instant } from "@/lib/clinic/time";

/**
 * The daily study reminder, at the time the student picked: once a day at
 * most, only to students who asked for it, only where phone notices are on,
 * and never on a day that is already done (study, a class or an OPD day).
 * Pure; the run is study-run.ts.
 */
export type StudyChoice = { userId: string; time: string; push: boolean };

/** How long after the chosen time it may still go out (the clock that sends it can be late). Later than that, it waits for tomorrow. */
export const STUDY_WINDOW_MIN = 90;

/** Is this student's chosen time now? `done`: today already counts for them. */
export function studyDue(c: StudyChoice, now: number, done: boolean): boolean {
  if (done || !c.push || !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time)) return false;
  const at = instant(localDate(now), c.time);
  return now >= at && now < at + STUDY_WINDOW_MIN * 60_000;
}

/** Two short texts, turn by turn. No streak at risk, no guilt. */
export const STUDY_TEXTS: readonly { title: string; body: string }[] = [
  { title: "Today's case is ready", body: "Five minutes is enough." },
  { title: "Time for a short study", body: "Carry on where you stopped." },
];
export const studyText = (day: string) => STUDY_TEXTS[Number(day.slice(-2)) % STUDY_TEXTS.length];

/** Times offered in Settings: every half hour from 6 am to 10 pm. */
export const STUDY_TIMES: readonly string[] = Array.from({ length: 33 }, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
