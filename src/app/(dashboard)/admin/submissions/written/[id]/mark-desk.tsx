"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UnsentWords } from "@/components/admin/unsent-words";
import { OwnText, PointList, Score, panel } from "@/components/answers/parts";
import { fieldClass, labelClass, primaryButton, quietButton } from "@/components/ds";
import { useDraft } from "@/lib/hooks/use-draft";
import { checkPoints } from "@/lib/prep/key-words";
import { scoreOf } from "@/lib/prep/written";
import { saveMarks } from "@/lib/prep/written-actions";
import type { reviewById } from "@/lib/prep/written-server";
import { cn } from "@/lib/utils";

type Review = NonNullable<Awaited<ReturnType<typeof reviewById>>>;

/** The student's answer on the left, the same point list the student used on the right. Starts from what the student ticked. */
export function MarkDesk({ review: r, viewerId, canMark, next }: { review: Review; /** Who is signed in: a draft belongs to one admin, also on a shared computer. */ viewerId: string; canMark: boolean; next: string | null }) {
  const router = useRouter();
  const [ticks, setTicks] = React.useState(() => new Set(r.ticks ?? r.ownTicks));
  // Kept on this device until the marks are saved, one for each copy the student sent.
  // When the saved comment changed since (another phone, another admin), the saved one shows and the draft is offered.
  const draft = useDraft(`admin-mark-comment:${viewerId}:${r.id}:${r.sentAt}`, r.comment ?? "", { startedFrom: r.comment ?? "" });
  const { value: comment, setValue: setComment, settle } = draft;
  const [state, setState] = React.useState<{ busy?: boolean; saved?: boolean; error?: string }>({});
  const checks = React.useMemo(() => (r.body.trim() ? checkPoints(r.points, r.body) : null), [r.points, r.body]);
  const total = r.marks.reduce((a, b) => a + b, 0);
  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className={cn(panel, "space-y-4 p-4 sm:p-6 lg:self-start")}>
        <h2 className="type-h3 [overflow-wrap:anywhere]">{r.question}</h2>
        {r.photoUrls.map((u, i) => (
          <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="block outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            {/* A private, signed link: next/image cannot fetch it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt={`Page ${i + 1}`} className="w-full rounded-[var(--ds-radius)] bg-[var(--ds-tint)]" />
          </a>
        ))}
        {r.body.trim() ? <OwnText text={r.body} checks={checks} /> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
        <div className={cn(panel, "p-4 sm:p-5")}>
          <Score live got={scoreOf(r.marks, ticks)} of={total} label={r.ticks ? "Marked" : "Starts from the student's ticks"} />
        </div>
        <PointList
          name="Points"
          points={r.points}
          marks={r.marks}
          checks={checks}
          ticks={ticks}
          locked={!canMark}
          teacher
          onTick={(i, on) => {
            setState({});
            setTicks((t) => {
              const n = new Set(t);
              if (on) n.add(i);
              else n.delete(i);
              return n;
            });
          }}
        />
        {canMark ? <UnsentWords title="Your unsent words" parts={[{ draft }]} onChange={() => setState({})} /> : null}
        <div className="space-y-1.5">
          <label htmlFor="mark-comment" className={labelClass}>
            Comment for the student
          </label>
          <textarea id="mark-comment" rows={4} maxLength={2000} value={comment} disabled={!canMark} onChange={(e) => (setComment(e.target.value), setState({}))} className={cn(fieldClass, "min-h-28 resize-y py-3")} />
        </div>
        {canMark ? (
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className={primaryButton}
              disabled={state.busy}
              onClick={() => {
                setState({ busy: true });
                saveMarks(r.id, [...ticks], comment, r.sentAt).then(
                  (x) => {
                    setState(x.error ? { error: x.error } : { saved: true });
                    if (x.error) return;
                    settle(comment);
                    router.refresh();
                  },
                  () => setState({ error: "The marks were not saved. Try again." }),
                );
              }}
            >
              {state.busy ? "Saving" : state.saved ? "Saved" : r.status === "marked" ? "Save again" : "Give these marks"}
            </button>
            {next ? (
              <Link replace href={next} className={cn(quietButton, "min-h-[3.25rem]")}>
                Next answer
              </Link>
            ) : null}
          </div>
        ) : null}
        <p role="alert" className="type-small font-semibold text-destructive empty:hidden">
          {state.error}
        </p>
      </div>
    </div>
  );
}
