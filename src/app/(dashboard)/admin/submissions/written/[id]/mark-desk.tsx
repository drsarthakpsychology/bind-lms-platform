"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PointList, markWord, num } from "@/components/answers/parts";
import { fieldClass, labelClass, primaryButton, quietButton } from "@/components/ds";
import { checkPoints } from "@/lib/prep/key-words";
import { scoreOf } from "@/lib/prep/written";
import { saveMarks } from "@/lib/prep/written-actions";
import type { reviewById } from "@/lib/prep/written-server";
import { cn } from "@/lib/utils";

type Review = NonNullable<Awaited<ReturnType<typeof reviewById>>>;

/** The student's answer on the left, the same point list the student used on the right. Starts from what the student ticked. */
export function MarkDesk({ review: r, canMark, next }: { review: Review; canMark: boolean; next: string | null }) {
  const router = useRouter();
  const [ticks, setTicks] = React.useState(() => new Set(r.ticks ?? r.ownTicks));
  const [comment, setComment] = React.useState(r.comment ?? "");
  const [state, setState] = React.useState<{ busy?: boolean; saved?: boolean; error?: string }>({});
  const checks = React.useMemo(() => (r.body.trim() ? checkPoints(r.points, r.body) : null), [r.points, r.body]);
  const total = r.marks.reduce((a, b) => a + b, 0);
  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <h2 className="type-h3 [overflow-wrap:anywhere]">{r.question}</h2>
        {r.photoUrls.map((u, i) => (
          <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="block outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            {/* A private, signed link: next/image cannot fetch it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt={`Page ${i + 1}`} className="w-full rounded-[var(--ds-radius)] bg-[var(--ds-tint)]" />
          </a>
        ))}
        {r.body.trim() ? <p className="type-body leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{r.body}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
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
        <p role="status" className="flex justify-between gap-3 type-body font-bold tabular-nums">
          <span>Marks</span>
          <span>
            {num(scoreOf(r.marks, ticks))} of {markWord(total)}
          </span>
        </p>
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
                saveMarks(r.id, [...ticks], comment).then(
                  (x) => {
                    setState(x.error ? { error: x.error } : { saved: true });
                    if (!x.error) router.refresh();
                  },
                  () => setState({ error: "The marks were not saved. Try again." }),
                );
              }}
            >
              {state.busy ? "Saving" : state.saved ? "Saved" : r.status === "marked" ? "Save again" : "Give these marks"}
            </button>
            {next ? (
              <Link href={next} className={cn(quietButton, "min-h-[3.25rem]")}>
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
