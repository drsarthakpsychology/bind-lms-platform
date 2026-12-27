"use client";

import { hoursWords } from "@/lib/times";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ProgressLine, primaryButton, quietButton } from "@/components/ds/parts";
import type { ClinicBatchTimes, ClinicVisitRoundFields } from "@/lib/app-api/contract";
import type { ClinicBatch, ClinicBatchBody, ClinicMyOpd, ClinicVisit } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { BATCH_LABEL, caseTarget, cases, clock, dayLong, extraCases, timeRange } from "./format";
import { travelWords } from "@/lib/clinic/opd-day";
import type { Res } from "./result";
import { NOT_IN_SCHEDULE, teamWord } from "./round-format";
import { namesLine } from "./opd-plan-card";
import { StatusText } from "./sessions";

/**
 * OPD cases: the batch (picked once), cases done of the total and the OPD
 * days. The cases of a day and its one PDF are sent together (visit-send.tsx);
 * a day still to send links there.
 */

export type OpdActions = {
  chooseBatch: (body: ClinicBatchBody) => Promise<Res<unknown>>;
};

const VISIT: Record<ClinicVisit["state"], { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" }> = {
  upcoming: { text: "Coming up", tone: "quiet" },
  today: { text: "Today", tone: "info" },
  due: { text: "Cases to send", tone: "warn" },
  done: { text: "Present", tone: "ok" },
  absent: { text: "Absent", tone: "alert" },
  missed: { text: "Absent", tone: "alert" },
  on_leave: { text: "On leave", tone: "quiet" },
};

/** Days to send cases for now: today's, and past ones not accepted yet (one the admin has not marked waits below). */
export function needsLog(v: ClinicVisit): boolean {
  return (v.state === "today" || v.state === "due") && !v.sent && !v.notMarked;
}

/** Cases done of the ones asked, with the extra ones apart: "3 of 8 + 2 extra cases". On My cases (and My days when the summary above does not show it). */
export function CaseCount({ data, estimate = false }: { data: Pick<ClinicMyOpd, "quota" | "casesPerVisit">; estimate?: boolean }) {
  const q = data.quota;
  const target = caseTarget(q.total, extraCases(q));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="type-display type-num">{q.done}</span>
        <span className="type-h3 text-muted-foreground type-num">of {target} cases</span>
      </p>
      <ProgressLine pct={q.total ? (q.done / q.total) * 100 : 0} label={`${q.done} of ${target} cases done`} />
      <p className="type-small text-muted-foreground type-num">{`${q.pending ? `${cases(q.pending)} to go` : "All cases done"}.${estimate ? ` About ${cases(data.casesPerVisit)} a visit.` : ""}`}</p>
    </div>
  );
}

/**
 * `times`: the clock times of morning and evening (from the team answer), shown with the choice.
 * `teamMode`: the student is in an OPD team, so days follow the team and the cases-a-visit estimate is left out.
 * `round`: the server sent an OPD preference round, so the one-time morning or evening pick is hidden (the preference form replaces it).
 */
export function OpdPanel({ data, actions, times, teamMode = false, round = null, count = true, shown, children }: { /** The day on the card above: it is not listed twice. */ shown?: string;  /** False when the summary above already shows the case count. */ count?: boolean; data: ClinicMyOpd; actions: OpdActions; times?: ClinicBatchTimes; teamMode?: boolean; round?: "waiting" | "published" | "absent" | null; children?: React.ReactNode }) {
  const router = useRouter();
  const rows = data.visits.filter((v) => v.assignmentId !== shown);
  const now = rows.filter(needsLog);
  const later = rows.filter((v) => v.state === "upcoming");
  const past = rows.filter((v) => !needsLog(v) && v.state !== "upcoming").reverse();
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {count ? <CaseCount data={data} estimate={!teamMode} /> : null}

      {round ? null : <BatchChoice batch={data.batch} canChoose={data.canChooseBatch} choose={actions.chooseBatch} onDone={() => router.refresh()} times={times} />}

      {children}

      {now.length ? (
        <section aria-labelledby="opd-now" className="flex min-w-0 flex-col gap-2">
          <h2 id="opd-now" className="type-h3">
            Cases to send
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {now.map((v) => (
              <VisitRow key={v.assignmentId} v={v} send />
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="opd-next" className="flex min-w-0 flex-col gap-2">
        <h2 id="opd-next" className="type-h3">
          {shown ? "Coming up" : "My OPD days"}
        </h2>
        {later.length ? (
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {later.map((v) => (
              <VisitRow key={v.assignmentId} v={v} />
            ))}
          </ul>
        ) : (
          <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">{round === "waiting" ? "Your OPD days show here once the schedule is ready." : round === "absent" ? NOT_IN_SCHEDULE : round || data.batch ? shown ? "No more days planned yet." : "No OPD days given yet." : "Pick morning or evening first. Your OPD days then show here."}</p>
        )}
      </section>

      {past.length ? (
        <section aria-labelledby="opd-past" className="flex min-w-0 flex-col gap-2">
          <h2 id="opd-past" className="type-h3">
            Done
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {past.map((v) => (
              <VisitRow key={v.assignmentId} v={v} send={v.notMarked} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function batchWords(b: ClinicBatch, times?: ClinicBatchTimes): string {
  return times ? `${BATCH_LABEL[b]}, ${hoursWords(times[b].start, times[b].end)}` : BATCH_LABEL[b];
}

function BatchChoice({ batch, canChoose, choose, onDone, times }: { batch: ClinicBatch | null; canChoose: boolean; choose: OpdActions["chooseBatch"]; onDone: () => void; times?: ClinicBatchTimes }) {
  const [pick, setPick] = React.useState<ClinicBatch | null>(batch);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  if (!canChoose) {
    return (
      <p className="type-body">
        Time of day: <span className="font-semibold">{batch ? batchWords(batch, times) : "not set"}</span>
        <span className="block type-small text-muted-foreground">To change it, ask the admin.</span>
      </p>
    );
  }
  return (
    <section aria-labelledby="opd-batch" className="flex min-w-0 flex-col gap-3">
      <h2 id="opd-batch" className="type-h3">
        Time of day
      </h2>
      <p className="type-small text-muted-foreground">You pick once. After that only the admin can change it.</p>
      <div role="radiogroup" aria-labelledby="opd-batch" className="grid min-w-0 grid-cols-2 gap-2 sm:flex">
        {(["morning", "evening"] as const).map((b) => (
          <button
            key={b}
            type="button"
            role="radio"
            aria-checked={pick === b}
            onClick={() => setPick(b)}
            className={cn(
              "ds-press inline-flex min-h-12 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-6 type-body font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              pick === b ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
            )}
          >
            {times ? (
              <span className="flex flex-col items-center">
                <span>{BATCH_LABEL[b]}</span>
                <span className="type-small font-normal type-num">
                  {hoursWords(times[b].start, times[b].end)}
                </span>
              </span>
            ) : (
              BATCH_LABEL[b]
            )}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!pick || busy}
        className={cn(primaryButton, "sm:self-start")}
        onClick={async () => {
          if (!pick) return;
          setBusy(true);
          const res = await choose({ batch: pick }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
          setBusy(false);
          if (!res.ok) setErr(res.error);
          else onDone();
        }}
      >
        {busy ? "Saving" : "Save"}
      </button>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </section>
  );
}

function VisitRow({ v, send = false }: { v: ClinicVisit & ClinicVisitRoundFields; send?: boolean }) {
  const st = VISIT[v.state];
  return (
    <li className="flex min-w-0 flex-col gap-2 py-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex min-w-0 flex-col">
          <span className="type-body font-semibold">{dayLong(v.date)}</span>
          <span className="type-small text-muted-foreground type-num">
            {BATCH_LABEL[v.batch]}
            {v.start ? `, ${timeRange(v.start, v.end)}` : ""}
            {v.guest && v.teamName ? `. With ${teamWord(v.teamName)}` : ""}
            {v.teamMateNames && v.teamMateNames.length ? `. With ${namesLine(v.teamMateNames)}` : ""}
          </span>
          {travelWords(v.travelsWith ?? []) ? <span className="type-small font-semibold">{travelWords(v.travelsWith ?? [])}</span> : null}
        </span>
        <StatusText tone={v.notMarked ? "quiet" : st.tone}>{v.log && !v.log.absent ? `Present, ${cases(v.log.cases)}` : v.sent ? "Waiting for approval" : v.back ? "Sent back" : v.notMarked ? "Not marked yet" : st.text}</StatusText>
      </div>
      {v.log?.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{v.log.note}</p> : null}
      {send ? (
        <Link href={`/opd?view=papers&day=${v.assignmentId}`} className={cn(quietButton, "self-start")}>
          {v.back ? "Send again" : "Send cases"}
        </Link>
      ) : null}
    </li>
  );
}
