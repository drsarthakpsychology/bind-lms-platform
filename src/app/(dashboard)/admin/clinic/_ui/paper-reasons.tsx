"use client";

import * as React from "react";

import { PAPER_REASONS, paperSentence } from "@/lib/admin/decision-words";
import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";

/**
 * Ready reasons for sending papers back: tap one or more and the note writes
 * itself. Once the admin has changed the words they are his: a later tap adds
 * nothing until the box is empty again.
 */
export function PaperReasons({ date, note, onNote, disabled }: { date: string; note: string; onNote: (text: string) => void; disabled?: boolean }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const made = (words: string[]) => paperSentence(PAPER_REASONS.filter((r) => words.includes(r.word)), date);
  const own = note.trim() !== "" && note !== made(picked);
  const on = own || !note.trim() ? [] : picked;
  return (
    <div role="group" aria-label="Ready reasons" className="flex min-w-0 flex-wrap gap-1.5">
      {PAPER_REASONS.map((r) => (
        <button
          key={r.word}
          type="button"
          disabled={disabled || own}
          aria-pressed={on.includes(r.word)}
          className={cn(btn.quiet, on.includes(r.word) && "border-foreground bg-[var(--ds-tint)]")}
          onClick={() => {
            const next = on.includes(r.word) ? on.filter((x) => x !== r.word) : [...on, r.word];
            setPicked(next);
            onNote(made(next));
          }}
        >
          {r.word}
        </button>
      ))}
    </div>
  );
}
