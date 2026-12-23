"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { CountUp, primaryButton, quietButton } from "@/components/ds";
import { PendingRing } from "@/components/ds/save";
import { EndReaction } from "@/components/reactions/graphics";
import { cn } from "@/lib/utils";
import { useFocusOnMount } from "./feedback";

/**
 * How a round ends, the same in every game: how many were right, one kind
 * line, the points, what to read again, and one main button for the next
 * round. The picture above the number is the slot for a character.
 */
export function RoundEnd({
  right,
  total,
  points,
  missed = [],
  againLabel,
  onAgain,
  busy = false,
  error,
  change,
  children,
  about,
}: {
  right: number;
  total: number;
  points: number;
  missed?: { prompt: string; answer: string }[];
  againLabel: string;
  onAgain: () => void;
  busy?: boolean;
  error?: React.ReactNode;
  /** The Change topic button. */
  change?: React.ReactNode;
  children?: React.ReactNode;
  /** What the round was about: Soch may close it. Left out for rounds with patients. */
  about?: string;
}) {
  const head = useFocusOnMount<HTMLHeadingElement>();
  const share = right / Math.max(1, total);
  const line = share === 1 ? "Every one." : share >= 0.8 ? "Strong round." : share >= 0.5 ? "Good. The ones you missed will come back." : "That was a hard round. The ones you missed will come back.";
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <EndReaction right={right} total={total} round={about ? "quiz" : undefined} about={about} beside={JSON.stringify(missed)} />
        <h2 ref={head} tabIndex={-1} className="type-h1 outline-none">
          <CountUp value={right} /> of {total} right
        </h2>
        <p className="type-body text-muted-foreground">
          {line}
          {points > 0 ? ` +${points} points.` : ""}
        </p>
      </div>
      {missed.length ? (
        <section aria-labelledby="read-again" className="flex flex-col gap-2">
          <h3 id="read-again" className="type-h3">
            To read again
          </h3>
          <ul className="divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {missed.map((m, i) => (
              <li key={i} className="flex flex-col gap-1 py-3">
                <span className="line-clamp-3 type-small text-muted-foreground [overflow-wrap:anywhere]">{m.prompt}</span>
                <span className="type-body font-semibold [overflow-wrap:anywhere]">{m.answer}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {error}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} aria-busy={busy} onClick={onAgain} className={cn(primaryButton, "min-w-40")}>
          {againLabel} {busy ? <PendingRing delayMs={0} /> : <RotateCcw className="size-5" aria-hidden />}
        </button>
        {change}
        <Link href="/practise" className={quietButton}>
          Done
        </Link>
      </div>
      {children}
    </div>
  );
}
