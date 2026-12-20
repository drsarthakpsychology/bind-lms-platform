"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { Fold } from "@/components/ds/parts";
import type { ClinicOpdBoard, ClinicOpdBoardRow } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, Status, Tag, btn } from "../../_v2/kit";
import { failText, type BoardActions } from "./board-actions";
import { BOARD_CHIPS, PRIORITY_LABEL, casesLine, countsLine, papersText, plannerLine, rowState, runLine, seatText } from "./board-logic";
import { AwayRequests } from "./board-ranges";
import { StudentSheet, useDayChange } from "./board-student";

/**
 * The OPD planner board: one cohort. The planner line with Plan now, a
 * waiting proposal with Apply and Discard, plans the checker refused with the
 * broken rules, kept days that can no longer happen, then every student with
 * a finder and quick filters. A row opens the student panel (their days,
 * why each date, history, staff fields). Secondary actions sit in menus.
 */
export function BoardView({ board, today, canWrite, actions, initial }: { board: ClinicOpdBoard; today: string; canWrite: boolean; actions: BoardActions; initial?: { query?: string | null; chip?: string | null } }) {
  const router = useRouter();
  const [version, setVersion] = React.useState(board.rules.version);
  const [seen, setSeen] = React.useState(board.rules.version);
  if (seen !== board.rules.version) {
    setSeen(board.rules.version);
    setVersion(board.rules.version);
  }
  const [open, setOpen] = React.useState<string | null>(null);
  const write = canWrite && !board.readOnly;
  const find = useListFind({ items: board.rows, person: rowPerson, chips: BOARD_CHIPS, defaultChip: "all", initial });
  const change = useDayChange({ cohortId: board.cohortId, version, setVersion, act: actions.dayAction, onDone: () => router.refresh() });
  const openRow = board.rows.find((r) => r.userId === open) ?? null;

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {board.readOnly ? <Notice>This batch has ended. It is view only. Reopen the batch from Cohorts to change anything.</Notice> : null}
      <PlannerStrip board={board} today={today} write={write} version={version} actions={actions} />
      {board.proposal ? <Proposal proposal={board.proposal} write={write} actions={actions} /> : null}
      <Refused board={board} onOpen={setOpen} />
      {board.awayRequests?.length ? <AwayRequests requests={board.awayRequests} cohortId={board.cohortId} write={write} actions={actions} /> : null}
      {board.needsFix.length ? (
        <Block title="Days that can no longer happen" count={board.needsFix.length}>
          <p className="type-small text-muted-foreground">The planner keeps these days. Remove each one or move the student to another day.</p>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {board.needsFix.map((f) => (
              <li key={`${f.userId}|${f.date}|${f.batch}`} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                <span className="min-w-0">
                  <button type="button" className="type-small font-semibold underline-offset-4 hover:underline focus-visible:underline outline-none" onClick={() => setOpen(f.userId)}>
                    {f.name ?? "Student"}
                  </button>
                  <span className="type-small text-muted-foreground">, {seatText(f)}. {f.text}</span>
                </span>
                {write ? (
                  <button type="button" className={btn.quiet} disabled={change.busy} onClick={() => change.run({ action: "remove", userId: f.userId, date: f.date, batch: f.batch, name: f.name })}>
                    Remove
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <Block title="Students" count={board.rows.length}>
        <ListFinder {...find.bar} label="Find a student" sticky noun={{ one: "student", many: "students" }} onEnter={() => find.rows.length === 1 && setOpen(find.rows[0].userId)} />
        {find.rows.length ? (
          <ul aria-label="Students" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-b border-[var(--ds-hairline)]">
            {find.rows.map((r) => (
              <StudentRow key={r.userId} r={r} onOpen={() => setOpen(r.userId)} />
            ))}
          </ul>
        ) : (
          <Empty>{board.rows.length ? "No student matches. Clear the search or pick another filter." : "No students in this cohort yet. Add them from Cohorts."}</Empty>
        )}
      </Block>

      {board.free.length ? (
        <Fold title={`Free seats in the coming days (${board.free.reduce((n, f) => n + f.free, 0)})`}>
          <ul className="flex min-w-0 flex-col gap-1 py-2">
            {board.free.map((f) => (
              <li key={`${f.date}|${f.batch}`} className="type-small">
                <span className="font-semibold">{seatText(f)}</span>: {f.free} free. <span className="text-muted-foreground">{f.text}</span>
              </li>
            ))}
          </ul>
          <p className="pb-2 type-caption text-muted-foreground">To fill one, open a student and add that day.</p>
        </Fold>
      ) : null}

      {board.pairSplits?.length ? (
        <Fold title={`Students who travel together, days apart (${board.pairSplits.filter((x) => x.date).length})`}>
          <ul className="flex min-w-0 flex-col gap-1 py-2">
            {board.pairSplits.map((x) => (
              <li key={`${x.pairId}|${x.date ?? "more"}|${x.batch ?? ""}`} className="type-small [overflow-wrap:anywhere]">
                {x.date && x.userIds[0] ? (
                  <button type="button" className="text-left underline-offset-4 hover:underline focus-visible:underline outline-none" onClick={() => setOpen(x.userIds[0]!)}>
                    {x.text}
                  </button>
                ) : (
                  <span className="text-muted-foreground">{x.text}</span>
                )}
              </li>
            ))}
          </ul>
        </Fold>
      ) : null}

      <StudentSheet
        key={open ?? "none"}
        row={openRow}
        cohortId={board.cohortId}
        open={Boolean(openRow)}
        onClose={() => setOpen(null)}
        write={write}
        change={change}
        actions={actions}
        rows={board.rows}
        splits={board.pairSplits ?? []}
      />
      {change.confirm}
    </div>
  );
}

const rowPerson = (r: ClinicOpdBoardRow) => ({ name: r.name, roll: r.roll });

function StudentRow({ r, onOpen }: { r: ClinicOpdBoardRow; onOpen: () => void }) {
  const st = rowState(r);
  return (
    <li>
      <button type="button" onClick={onOpen} aria-haspopup="dialog" className="group/row flex min-h-14 w-full min-w-0 items-center gap-3 py-2.5 text-left outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring md:px-1">
        <span className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,0.6fr)_minmax(0,0.8fr)] md:items-center">
          <span className="min-w-0">
            <span className="block type-small font-semibold [overflow-wrap:anywhere]">
              {r.name ?? "Student"}
              {r.priority !== "normal" ? (
                <Tag tone={r.priority === "high" ? "warn" : "quiet"} className="ml-2 align-middle">
                  {PRIORITY_LABEL[r.priority]}
                </Tag>
              ) : null}
              {r.onList === true ? (
                <Tag tone={r.prefs === "waiting" ? "warn" : "quiet"} className="ml-2 align-middle">
                  {r.prefs === "waiting" ? "Preferences: waiting" : "Preferences: filled"}
                </Tag>
              ) : r.onList === false ? (
                <Tag className="ml-2 align-middle">Off OPD list</Tag>
              ) : null}
            </span>
            <span className="block type-caption text-muted-foreground [overflow-wrap:anywhere]">{[r.roll, r.duration?.label].filter(Boolean).join(" · ") || "Details missing"}</span>
          </span>
          <Status tone={st.tone}>{st.text}</Status>
          <span className="type-small type-num">
            <span className="md:hidden text-muted-foreground">Cases </span>
            {casesLine(r.cases)}
          </span>
          <span className={cn("type-small", r.papers.overdue ? "font-semibold text-status-alert-fg" : "text-muted-foreground")}>
            <span className="md:hidden">Papers: </span>
            {papersText(r.papers)}
          </span>
          {r.note ? <span className="type-caption text-muted-foreground md:col-span-4 [overflow-wrap:anywhere]">{r.note}</span> : null}
        </span>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-hover/row:translate-x-0.5" />
      </button>
    </li>
  );
}

function PlannerStrip({ board, today, write, version, actions }: { board: ClinicOpdBoard; today: string; write: boolean; version: number; actions: BoardActions }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  // A refused plan with its broken rules is shown in full below, so the line here stays quiet.
  const last = board.lastRun?.status === "refused" && board.lastRun.violations.length ? null : runLine(board.lastRun);
  const off = board.rules.mode === "off";
  async function planNow() {
    setBusy(true);
    const r = await actions.planNow({ cohortId: board.cohortId, version });
    setBusy(false);
    if (!r.ok) return void toast.error(failText(r));
    const run = r.data;
    if (run.status === "proposed") toast.success(`Plan ready to review: ${countsLine(run.counts)}.`);
    else if (run.status === "applied") toast.success(`Planned: ${countsLine(run.counts)}. Students were told.`);
    else if (run.status === "noop") toast("Nothing needed to change.");
    else if (run.status === "refused") toast.error("The plan broke a rule, so nothing was written. See the list below.");
    else toast.error(run.error ?? "The plan did not finish. Nothing changed. Try again in a minute.");
    router.refresh();
  }
  return (
    <div className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="min-w-0 space-y-0.5">
        <p className="type-small font-semibold [overflow-wrap:anywhere]">{plannerLine(board, today)}</p>
        {last ? <Status tone={last.tone}>{last.text}</Status> : null}
      </div>
      {write ? (
        off ? (
          <a href={`/admin/clinic/opd-board?cohort=${board.cohortId}&view=rules`} className={btn.quiet}>
            Turn on the planner
          </a>
        ) : (
          <button type="button" className={btn.ink} disabled={busy} aria-busy={busy || undefined} onClick={planNow}>
            {busy ? "Planning" : "Plan now"}
          </button>
        )
      ) : null}
    </div>
  );
}

function Proposal({ proposal, write, actions }: { proposal: NonNullable<ClinicOpdBoard["proposal"]>; write: boolean; actions: BoardActions }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<"apply" | "discard" | null>(null);
  const n = proposal.changes.length;
  async function go(kind: "apply" | "discard") {
    setBusy(kind);
    const r = kind === "apply" ? await actions.applyRun(proposal.id) : await actions.discardRun(proposal.id);
    setBusy(null);
    if (!r.ok) return void toast.error(failText(r));
    if (kind === "apply") {
      if (r.data.status === "refused") toast.error("The plan broke a rule, so nothing was written. See the list below.");
      else toast.success(`Applied: ${countsLine(r.data.counts)}. Students were told.`);
    } else toast("Plan discarded. Nothing changed.");
    router.refresh();
  }
  return (
    <section aria-labelledby="opd-proposal" className="flex min-w-0 flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="opd-proposal" className="type-h3">
          {n === 1 ? "1 change is ready" : `${n} changes are ready`}
        </h2>
        <span className="type-small text-muted-foreground">{countsLine(proposal.counts)}</span>
      </div>
      {n ? (
        <ul className="flex max-h-72 min-w-0 flex-col divide-y divide-[var(--ds-hairline)] overflow-y-auto">
          {proposal.changes.map((c, i) => (
            <li key={`${c.userId}-${i}`} className="py-2 type-small [overflow-wrap:anywhere]">
              <span className="font-semibold">{c.name ?? "Student"}</span>: {c.text}
            </li>
          ))}
        </ul>
      ) : null}
      {write ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.primary} disabled={busy !== null} onClick={() => go("apply")}>
            {busy === "apply" ? "Applying" : "Apply"}
          </button>
          <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => go("discard")}>
            {busy === "discard" ? "Discarding" : "Discard"}
          </button>
        </div>
      ) : null}
    </section>
  );
}

/** The last plan the checker refused: the broken rules in plain words, each student opens their panel. */
function Refused({ board, onOpen }: { board: ClinicOpdBoard; onOpen: (userId: string) => void }) {
  const r = board.lastRun;
  if (!r || r.status !== "refused" || !r.violations.length) return null;
  return (
    <section aria-labelledby="opd-refused" className="flex min-w-0 flex-col gap-2">
      <Notice tone="alert">
        <span id="opd-refused">The last plan was not written because it broke {r.violations.length === 1 ? "a rule" : `${r.violations.length} rules`}. Nothing changed. Fix these, then press Plan now.</span>
      </Notice>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {r.violations.map((v, i) => (
          <li key={i} className="flex min-w-0 items-start justify-between gap-3 py-2 type-small [overflow-wrap:anywhere]">
            <span className="min-w-0">
              {v.name ? <span className="font-semibold">{v.name}: </span> : null}
              {v.text}
            </span>
            {v.userId ? (
              <button type="button" className={btn.ghost} onClick={() => onOpen(v.userId!)} aria-label={`Open ${v.name ?? "student"}`}>
                Open
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
