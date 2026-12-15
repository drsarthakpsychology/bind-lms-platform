import type { Metadata } from "next";
import Link from "next/link";
import { PlayFrame } from "@/components/play/play-frame";
import { uiV2 } from "@/lib/ui/v2-server";
import { isFeatureEnabled, requireFeature } from "@/lib/flags";
import { Detective } from "@/components/learn/detective";
import { CLINICS, randomClinicStart } from "@/lib/practice/clinic";
import { clinicLineOf } from "@/lib/practice/clinic-split";
import { viewerId } from "@/lib/history/viewer";
import { caseContext } from "@/lib/cases/server";
import { arrangeCases } from "@/lib/cases/fresh";
import { mergeProgress, startedIds } from "@/lib/cases/progress";
import { fromRows, seededRng } from "@/lib/history/order";
import { progressSnapshot } from "@/lib/cases/progress-server";
import { TwoMinuteClinic } from "../two-minute-clinic/clinic";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Clinic detective" };

/**
 * Clinic detective: diagnostic reasoning from a presentation, in two modes.
 * - Clues (default): name the disorder or medicine from clues, one at a time.
 * - Two-minute clinic (when its switch `two_minute_clinic` is on): one
 *   clinical line, type a differential and the next question, then compare
 *   with the expert. It used to be its own Practice tile; it lives here now so
 *   Practice has one place for "reason from the presentation".
 */
export default async function DetectivePage({ searchParams }: { searchParams: Promise<{ mode?: string; from?: string }> }) {
  await requireFeature("learn");
  const [{ mode, from }, clinicOn] = await Promise.all([searchParams, isFeatureEnabled("two_minute_clinic")]);
  const clinic = clinicOn && mode === "clinic";
  const keep = from ? `&from=${encodeURIComponent(from)}` : "";

  const tabs = clinicOn ? (
    <nav aria-label="Mode" className="flex gap-2 px-4 pt-3 pb-1 lg:px-6">
      {[
        { key: "clues", label: "Clues", href: `/practice/detective?mode=clues${keep}`, on: !clinic },
        { key: "clinic", label: "Two-minute clinic", href: `/practice/detective?mode=clinic${keep}`, on: clinic },
      ].map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.on ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full border-2 border-foreground px-4 text-sm font-semibold",
            t.on ? "bg-foreground text-background" : "bg-card",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  ) : null;

  if (clinic) {
    // A fresh starting line on each visit (the page is rendered per request).
    const start = randomClinicStart();
    // Fresh-case order (src/lib/cases/fresh.ts): the one left half way, new this week, new, done last.
    const ctx = await caseContext("two-minute", CLINICS.map((c) => c.id), "two-minute");
    const order = arrangeCases(CLINICS, (c) => c.id, { history: fromRows(ctx.history), now: ctx.now, student: ctx.student, started: startedIds(mergeProgress(ctx.progress.rows, [])), rng: seededRng(ctx.now) }).list.map((x) => x.id);
    return (
      <PlayFrame v2={await uiV2()} fallback="/practice" title="Two-minute clinic" tip={{ id: "two-minute-clinic", label: "How it works", steps: ["Read the line, then start the clock.", "Type your top diagnoses and the one question you would ask next."] }} before={tabs}>
        <div className="p-4 lg:p-6">
          {/* One-liners only: the expert side is fetched at compare (two-minute-clinic/actions.ts). */}
          <TwoMinuteClinic deck={CLINICS.map(clinicLineOf)} start={start} order={order} ctx={ctx} />
        </div>
      </PlayFrame>
    );
  }

  const [serverState, progress] = await Promise.all([loadLearnState(), viewerId().then((id) => progressSnapshot(id, "detective"))]);
  return (
    <PlayFrame v2={await uiV2()} fallback="/practice" title="Clinic detective" titleAs="p" tip={{ id: "clinic-detective", label: "How it works", steps: ["Guess, or open another clue.", "Fewer clues, more points. Wrong guesses cost points."] }} before={tabs}>
      <Detective serverState={serverState} save={saveLearnState} progress={progress} />
    </PlayFrame>
  );
}
