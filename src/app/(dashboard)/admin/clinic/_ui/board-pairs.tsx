"use client";

import * as React from "react";
import { toast } from "sonner";

import { Fold } from "@/components/ds/parts";
import type { ClinicOpdBoardRow, ClinicOpdPairMember, ClinicOpdPairSplitView } from "@/lib/app-api/contract";
import { btn, control } from "../../_v2/kit";
import { failText, type BoardActions } from "./board-actions";

/**
 * Students who travel together, in the student panel (admins only; students
 * never see this). Link by roll number or name, unlink, both with Undo. The
 * planner keeps linked students on the same OPD days when it can; the days it
 * could not are listed here with the reason.
 */

type PairActions = Pick<BoardActions, "linkPair" | "unlinkPair">;

const label = (m: { name: string | null; roll: string | null }) => m.name?.trim() || m.roll || "Student";
const optionText = (r: Pick<ClinicOpdBoardRow, "name" | "roll">) => (r.roll ? `${label(r)} (${r.roll})` : label(r));

/** The student typed in the box: the exact option, a roll number, or a name only one student has. Null when none or more than one. */
export function findPartner(text: string, rows: readonly Pick<ClinicOpdBoardRow, "userId" | "name" | "roll">[]): Pick<ClinicOpdBoardRow, "userId" | "name" | "roll"> | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  const exact = rows.find((r) => optionText(r).toLowerCase() === t) ?? rows.find((r) => (r.roll ?? "").toLowerCase() === t);
  if (exact) return exact;
  const byName = rows.filter((r) => (r.name ?? "").trim().toLowerCase() === t);
  return byName.length === 1 ? byName[0]! : null;
}

/** "Travels with Ravi and Mira" */
export function pairTitle(partners: readonly ClinicOpdPairMember[]): string {
  if (!partners.length) return "Travels with";
  const names = partners.map(label);
  return `Travels with ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`}`;
}

export function TravelPair({ row, rows, splits, cohortId, write, actions, after }: { row: ClinicOpdBoardRow; rows: readonly ClinicOpdBoardRow[]; splits: readonly ClinicOpdPairSplitView[]; cohortId: string; write: boolean; actions: PairActions; after: () => void }) {
  const [text, setText] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const partners = row.travelsWith ?? [];
  const can = write && Boolean(actions.linkPair && actions.unlinkPair);
  const mine = splits.filter((s) => s.userIds.includes(row.userId) || (s.date === null && splits.some((x) => x.pairId === s.pairId && x.userIds.includes(row.userId))));
  const listId = `pair-options-${row.userId}`;
  const others = rows.filter((r) => r.userId !== row.userId && !partners.some((p) => p.userId === r.userId));

  async function link(userIds: string[]) {
    setBusy(true);
    const r = await actions.linkPair!({ cohortId, userIds });
    setBusy(false);
    if (!r.ok) return void toast.error(failText(r));
    return r.data;
  }
  async function unlink(userId: string) {
    setBusy(true);
    const r = await actions.unlinkPair!(userId, cohortId);
    setBusy(false);
    if (!r.ok) return void toast.error(failText(r));
    return r.data;
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const other = findPartner(text, others);
    if (!other) return setErr(text.trim() ? "No single student matches. Pick one from the list or type their roll number." : "Type a roll number or a name.");
    setErr(null);
    // The one who joins: the student who was not linked to anyone yet.
    const joining = partners.length ? other.userId : row.userId;
    const made = await link([row.userId, other.userId]);
    if (!made) return;
    setText("");
    toast.success(`${label(row)} and ${label(other)} travel together. The planner keeps them on the same days when it can.`, {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () =>
          void unlink(joining).then((x) => {
            if (x) {
              toast("Undone. They are no longer linked.");
              after();
            }
          }),
      },
    });
    after();
  }

  async function remove(p: ClinicOpdPairMember) {
    // Unlink this student (the panel's student) from the group; Undo links the same group again.
    const was = await unlink(row.userId);
    if (!was) return;
    toast.success(`${label(row)} no longer travels with ${partners.length > 1 ? "the group" : label(p)}.`, {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () =>
          void link(was.members.map((m) => m.userId)).then((x) => {
            if (x) {
              toast("Undone. They travel together again.");
              after();
            }
          }),
      },
    });
    after();
  }

  if (!can && !partners.length) return null;
  return (
    <Fold title={pairTitle(partners)}>
      <div className="flex min-w-0 flex-col gap-3 py-2">
        {partners.length ? (
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {partners.map((p) => (
              <li key={p.userId} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                <span className="type-small [overflow-wrap:anywhere]">
                  <span className="font-semibold">{label(p)}</span>
                  {p.roll && p.name ? <span className="text-muted-foreground"> · {p.roll}</span> : null}
                </span>
                {can && partners.length === 1 ? (
                  <button type="button" className={btn.quiet} disabled={busy} onClick={() => void remove(p)}>
                    Unlink
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-small text-muted-foreground">Link students who come together, for example on the same route. Only staff see this.</p>
        )}
        {can && partners.length > 1 ? (
          <button type="button" className={btn.quiet + " self-start"} disabled={busy} onClick={() => void remove(partners[0]!)}>
            Take {label(row)} out of this group
          </button>
        ) : null}
        {mine.length ? (
          <div className="flex min-w-0 flex-col gap-1">
            <p className="type-caption font-semibold text-muted-foreground">Days apart</p>
            <ul className="flex min-w-0 flex-col gap-1">
              {mine.map((s) => (
                <li key={`${s.pairId}|${s.date ?? "more"}|${s.batch ?? ""}`} className="type-small [overflow-wrap:anywhere]">
                  {s.text}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {can && partners.length < 3 ? (
          <form onSubmit={add} className="flex min-w-0 flex-wrap items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="type-caption font-semibold">{partners.length ? "Add someone else" : "Travels with"}</span>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                list={listId}
                placeholder="Roll number or name"
                aria-invalid={Boolean(err)}
                aria-describedby={err ? `${listId}-err` : undefined}
                className={control}
                autoComplete="off"
              />
              <datalist id={listId}>
                {others.map((r) => (
                  <option key={r.userId} value={optionText(r)} />
                ))}
              </datalist>
            </label>
            <button type="submit" className={btn.ink} disabled={busy}>
              Link
            </button>
            {err ? (
              <p id={`${listId}-err`} role="alert" className="basis-full type-small text-status-alert-fg">
                {err}
              </p>
            ) : null}
          </form>
        ) : null}
      </div>
    </Fold>
  );
}
