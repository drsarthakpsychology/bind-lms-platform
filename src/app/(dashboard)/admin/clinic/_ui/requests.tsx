"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { dayShort } from "@/components/clinic/format";
import { agoLabel } from "@/lib/analytics/timeline";
import { giveDayHref } from "@/lib/admin/today-rows";
import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { ClinicNeedsDay, ClinicRequestDecideBody, ClinicRequestDecideResult, ClinicRequestItem, ClinicRequests, ClinicRequestSection } from "@/lib/app-api/contract";
import { Block, Empty, Field, More, Rows, RowItem, Status, Tag, btn, control } from "../../_v2/kit";

/**
 * The one Requests page: Leave, OPD leave, Online. Waiting first, decided
 * folded under it. Accept acts at once and offers Undo; Decline asks for an
 * optional reason; a decided one has Take back (it waits again, and the
 * leaves, attendance and OPD days go back as they were).
 */

export const SECTIONS: { id: ClinicRequestSection; title: string; none: string }[] = [
  { id: "leave", title: "Leave", none: "No leave requests waiting." },
  { id: "opd", title: "OPD leave", none: "No OPD leave waiting." },
  { id: "online", title: "Online", none: "No online requests waiting." },
];
const TONE = { waiting: "warn", approved: "ok", declined: "alert" } as const;
const WORD = { waiting: "Waiting", approved: "Accepted", declined: "Declined" } as const;

/** "Uses 1 leave, 2 left" or, with none left, "Uses 1 leave, none left". */
export function leavesLine(l: ClinicRequestItem["leaves"]): string | null {
  if (!l) return null;
  return `Uses ${l.uses} ${l.uses === 1 ? "leave" : "leaves"}, ${l.left > 0 ? `${l.left} left` : "none left"}`;
}

/** Why a student needs a day, and the free day to offer: "OPD cancelled on Mon, 21 Dec. Suggested: Thu, 24 Dec, morning". */
export function needsDayLine(n: ClinicNeedsDay, day: (d: string) => string): string {
  const off = n.cancelled ?? [];
  const other = n.dates.filter((d) => !off.includes(d));
  const parts = [off.length ? `OPD cancelled on ${off.map(day).join(", ")}` : "", other.length ? `In place of ${other.map(day).join(", ")}` : "", n.suggested ? `Suggested: ${day(n.suggested.date)}, ${n.suggested.batch}` : ""];
  return parts.filter(Boolean).join(". ");
}

type Partners = NonNullable<ClinicRequestDecideBody["partners"]>;
type Run = (x: ClinicRequestItem, d: ClinicRequestDecideBody["decision"], more?: { note?: string; partners?: Partners }) => Promise<boolean>;
type Decide = (body: ClinicRequestDecideBody) => Promise<Res<ClinicRequestDecideResult>>;

export function Requests({ data, decide, onlineLink }: { data: ClinicRequests; decide: Decide; onlineLink?: React.ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const run: Run = async (item, decision, more = {}) => {
    if (busy) return false;
    setBusy(item.id);
    const r = await decide({ source: item.source, id: item.id, decision, ...(more.note ? { note: more.note } : {}), ...(more.partners ? { partners: more.partners } : {}) }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    setBusy(null);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    const who = item.name ?? "Student";
    if (decision === "take_back") toast.success(`${who}: ${r.data.message}`);
    else toast.success(`${who}: ${r.data.message}`, { duration: 10_000, action: { label: "Take it back", onClick: () => void run({ ...item, status: r.data.status }, "take_back") } });
    // Days that are still missing: they also stay as a row on this page until one is given.
    if (r.data.giveDay) toast.warning(`${who} needs an OPD day.`, { duration: 20_000, action: { label: "Give a day", onClick: () => router.push(giveDayHref(data.cohortId, r.data.giveDay!.userId)) } });
    router.refresh();
    return true;
  };

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      {data.needsDay?.length ? (
        <Block title="Needs an OPD day" count={data.needsDay.length}>
          <Rows label="Students who need an OPD day">
            {data.needsDay.map((n) => (
              <RowItem key={n.userId} className="flex-row flex-wrap items-center justify-between gap-x-4">
                <span className="flex min-w-0 flex-col">
                  <StudentLink userId={n.userId}>{n.name ?? "Student"}</StudentLink>
                  <span className="type-small text-muted-foreground">{needsDayLine(n, dayShort)}</span>
                </span>
                {data.canWrite ? (
                  <Link href={giveDayHref(data.cohortId, n.userId, n.suggested)} className={btn.ink} aria-label={`Give ${n.name ?? "this student"} a day`}>
                    Give a day
                  </Link>
                ) : null}
              </RowItem>
            ))}
          </Rows>
        </Block>
      ) : null}
      {SECTIONS.map((s) => {
        const part = data.sections[s.id];
        return (
          <Block key={s.id} id={s.id} title={s.title} count={part.waiting.length || undefined} action={s.id === "online" ? onlineLink : undefined}>
            {part.waiting.length ? (
              <Rows label={`${s.title} waiting`}>
                {part.waiting.map((x) => (
                  <Waiting key={x.id} x={x} canWrite={data.canWrite} busy={busy === x.id} locked={busy !== null} run={run} />
                ))}
              </Rows>
            ) : (
              <Empty>{s.none}</Empty>
            )}
            {part.decided.length ? (
              <More summary="Decided">
                <Rows label={`${s.title} decided`}>
                  {part.decided.map((x) => (
                    <RowItem key={x.id}>
                      <Ask x={x} />
                      {data.canWrite ? (
                        <button type="button" disabled={busy !== null} onClick={() => void run(x, "take_back")} className={`${btn.quiet} self-start`}>
                          {busy === x.id ? "Taking back" : "Take back"}
                        </button>
                      ) : null}
                    </RowItem>
                  ))}
                </Rows>
              </More>
            ) : null}
          </Block>
        );
      })}
    </div>
  );
}

/** Who asks, for what, why, and what it costs. */
function Ask({ x }: { x: ClinicRequestItem }) {
  const cost = leavesLine(x.leaves);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <StudentLink userId={x.userId}>{x.name ?? "Student"}</StudentLink>
        {x.status === "waiting" ? <span className="type-small text-muted-foreground" suppressHydrationWarning>{agoLabel(x.createdAt)}</span> : <Status tone={TONE[x.status]}>{WORD[x.status]}</Status>}
      </span>
      <span className="type-body [overflow-wrap:anywhere]">{x.what}</span>
      {x.reason ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{x.reason}</span> : null}
      {x.status === "waiting" && x.partners ? (
        <span className="type-small">
          Travels with {x.partners.names}, so they move together. {x.partners.note}
        </span>
      ) : null}
      {cost ? (
        <span className="flex flex-wrap items-center gap-2 type-small type-num">
          {cost}
          {x.leaves!.over ? <Tag tone="warn">More than allowed</Tag> : null}
        </span>
      ) : null}
      {x.note ? <span className="type-small [overflow-wrap:anywhere]">Your note: {x.note}</span> : null}
    </div>
  );
}

function Waiting({ x, canWrite, busy, locked, run }: { x: ClinicRequestItem; canWrite: boolean; busy: boolean; locked: boolean; run: Run }) {
  const [declining, setDeclining] = React.useState(false);
  const [note, setNote] = React.useState("");
  return (
    <RowItem>
      <Ask x={x} />
      {!canWrite ? null : declining ? (
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void run(x, "decline", { note: note.trim() || undefined });
          }}
        >
          <Field label="Reason for the student (optional)">
            <input autoFocus value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={control} />
          </Field>
          <span className="flex gap-2">
            <button type="submit" disabled={locked} className={btn.danger}>
              {busy ? "Declining" : "Decline"}
            </button>
            <button type="button" disabled={locked} onClick={() => setDeclining(false)} className={btn.ghost}>
              Keep waiting
            </button>
          </span>
        </form>
      ) : (
        <span className="flex flex-wrap gap-2">
          <button type="button" disabled={locked} onClick={() => void run(x, "approve", x.partners ? { partners: "together" } : {})} className={btn.ink} aria-label={`Accept ${x.name ?? "student"}${x.partners ? ` together with ${x.partners.names}` : ""}, ${x.what}`}>
            {busy ? "Accepting" : x.partners ? "Accept together" : "Accept"}
          </button>
          <button type="button" disabled={locked} onClick={() => setDeclining(true)} className={btn.quiet} aria-label={`Decline ${x.name ?? "student"}, ${x.what}`}>
            Decline
          </button>
        </span>
      )}
    </RowItem>
  );
}
