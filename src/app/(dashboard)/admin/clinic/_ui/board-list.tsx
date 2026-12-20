"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { ClinicOpdListBody, ClinicOpdListResult, ClinicOpdPrefsClearBody, ClinicOpdPrefsClearResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Field, btn, control } from "../../_v2/kit";
import { failText, type ActionRes } from "./board-actions";
import { CLEAR_WORDS, listResultLine, nameMatches, parseEmails, prefsSummaryLine } from "./opd-list-logic";

/**
 * The OPD list and preferences, Super Admin only: paste emails to put students
 * on the OPD list (only they are asked to fill OPD preferences), the counts,
 * and "clear and ask again" for the whole cohort (typed name, no Undo).
 * Ticking one student off or on, and clearing or setting one student's
 * preferences, is on the student's panel.
 */

export type ListActions = {
  setList: (body: ClinicOpdListBody) => Promise<ActionRes<ClinicOpdListResult>>;
  /** Optional: before the planner is set up only the list is shown. */
  clearAll?: (body: ClinicOpdPrefsClearBody) => Promise<ActionRes<ClinicOpdPrefsClearResult>>;
};

export function OpdListPanel({ cohortId, cohortName, summary, actions }: { cohortId: string; cohortName: string; summary: Pick<ClinicOpdPrefsSummary, "onList" | "filled" | "waiting" | "students"> | null; actions: ListActions }) {
  return (
    <Block title="OPD list">
      {summary ? (
        <p className="type-small type-num" data-testid="opd-list-summary">
          {prefsSummaryLine(summary)}
        </p>
      ) : null}
      <PasteList cohortId={cohortId} save={actions.setList} />
      {actions.clearAll && summary ? <ClearAll cohortId={cohortId} cohortName={cohortName} students={summary.students} clear={actions.clearAll} /> : null}
    </Block>
  );
}

function PasteList({ cohortId, save }: { cohortId: string; save: ListActions["setList"] }) {
  const router = useRouter();
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  async function send(onList: boolean) {
    const { emails, bad } = parseEmails(text);
    if (!emails.length) return setMsg({ ok: false, text: bad.length ? `Not an email: ${bad.join(", ")}.` : "Paste at least one email." });
    setBusy(true);
    setMsg(null);
    const r = await save({ cohortId, onList, emails });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: failText(r) });
    setMsg({ ok: true, text: listResultLine(r.data, onList, bad) });
    if (!r.data.notFound.length && !r.data.notInCohort.length && !bad.length) setText("");
    router.refresh();
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Field label="Emails of students who do OPD" hint="One per line, or with commas. Only students on the list are asked to fill their OPD preferences.">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className={cn(control, "min-h-32 py-2")} spellCheck={false} autoCapitalize="off" data-testid="opd-list-emails" />
      </Field>
      <div className="flex min-w-0 flex-wrap gap-2">
        <button type="button" className={btn.ink} disabled={busy} onClick={() => void send(true)} data-testid="opd-list-add">
          {busy ? "Saving" : "Put on OPD list"}
        </button>
        <button type="button" className={btn.quiet} disabled={busy} onClick={() => void send(false)} data-testid="opd-list-remove">
          Take off OPD list
        </button>
      </div>
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small [overflow-wrap:anywhere]", msg.ok ? "text-foreground" : "text-status-alert-fg")} data-testid="opd-list-result">
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}

function ClearAll({ cohortId, cohortName, students, clear }: { cohortId: string; cohortName: string; students: number; clear: NonNullable<ListActions["clearAll"]> }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const ok = nameMatches(typed, cohortName);
  async function go() {
    if (!ok) return setErr(CLEAR_WORDS.type(cohortName));
    setBusy(true);
    const r = await clear({ cohortId, confirmName: typed });
    setBusy(false);
    if (!r.ok) return setErr(failText(r));
    toast.success(CLEAR_WORDS.done(r.data.cleared, r.data.notified));
    setOpen(false);
    setTyped("");
    setErr(null);
    router.refresh();
  }
  return (
    <div className="flex min-w-0 flex-col gap-3 border-t border-[var(--ds-hairline)] pt-4">
      {!open ? (
        <div>
          <button type="button" className={btn.danger} onClick={() => setOpen(true)} data-testid="opd-clear-open">
            {CLEAR_WORDS.open}
          </button>
        </div>
      ) : (
        <div role="group" aria-label={CLEAR_WORDS.title} className="flex min-w-0 flex-col gap-3">
          <p className="type-small font-semibold text-status-alert-fg">{CLEAR_WORDS.warn(students, cohortName)}</p>
          <Field label={CLEAR_WORDS.type(cohortName)}>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className={control} autoComplete="off" data-testid="opd-clear-name" />
          </Field>
          {err ? (
            <p role="alert" className="type-small text-status-alert-fg">
              {err}
            </p>
          ) : null}
          <div className="flex min-w-0 flex-wrap gap-2">
            <button type="button" className={btn.danger} disabled={busy || !ok} onClick={() => void go()} data-testid="opd-clear-go">
              {busy ? "Deleting" : CLEAR_WORDS.go}
            </button>
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Students who filled OPD preferences but are not on the OPD list (they are not planned): Tick adds them. */
export function filledNotListed<T extends { onList?: boolean | null; prefs?: "filled" | "waiting" }>(rows: readonly T[]): T[] {
  return rows.filter((r) => r.onList !== true && r.prefs === "filled");
}

export function FilledNotListed({ cohortId, rows, setList }: { cohortId: string; rows: readonly { userId: string; name: string | null; roll: string | null; onList?: boolean | null; prefs?: "filled" | "waiting" }[]; setList: ListActions["setList"] }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const list = filledNotListed(rows);
  if (!list.length) return null;
  async function tick(userId: string, name: string, undo = false) {
    setBusy(userId);
    const r = await setList({ cohortId, onList: !undo, userIds: [userId] });
    setBusy(null);
    if (!r.ok) return void toast.error(failText(r));
    if (undo) toast(`${name} is off the OPD list again.`);
    else toast.success(`${name} is on the OPD list.`, { duration: 8000, action: { label: "Undo", onClick: () => void tick(userId, name, true) } });
    router.refresh();
  }
  return (
    <Block title={`Filled, not on the OPD list (${list.length})`}>
      <p className="type-small text-muted-foreground">They filled their OPD preferences. Only students on the OPD list get OPD days.</p>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]" data-testid="opd-filled-not-listed">
        {list.map((r) => (
          <li key={r.userId} className="flex min-h-12 min-w-0 items-center justify-between gap-3 py-2 type-small">
            <span className="min-w-0 [overflow-wrap:anywhere]">
              <span className="font-semibold">{r.name ?? "Student"}</span>
              {r.roll ? <span className="text-muted-foreground"> · {r.roll}</span> : null}
            </span>
            <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void tick(r.userId, r.name ?? "Student")}>
              {busy === r.userId ? "Saving" : "Tick"}
            </button>
          </li>
        ))}
      </ul>
    </Block>
  );
}
