"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Draft } from "@/lib/hooks/use-draft";

type Part = {
  draft: Draft;
  label?: string;
  /** Goes along with the words but is not shown (which kind of email it is). */
  quiet?: boolean;
  /** The words as they read, for a draft that is stored as HTML. */
  show?: (raw: string) => string;
};

/**
 * Words written earlier that do not belong to what is open now: the saved text
 * changed since, or the email was for other people. They are shown here, and go
 * in the box only on a press. Nothing shows when there are none.
 */
export function UnsentWords({ title, parts, onChange }: { title: string; parts: Part[]; /** The words in the boxes changed from here. */ onChange?: () => void }) {
  const id = React.useId();
  const held = parts.filter((p) => p.draft.held !== null);
  const seen = held.filter((p) => !p.quiet);
  if (!seen.length) return null;

  function use() {
    // What was typed since goes back with one tap.
    const typed = held.some((p) => !p.quiet && p.draft.edited && p.draft.value.trim());
    const before = held.map((p) => ({ set: p.draft.setValue, value: p.draft.value, offer: p.draft.offer, held: p.draft.held }));
    for (const p of held) p.draft.takeHeld();
    onChange?.();
    if (typed)
      toast("Your earlier words replaced what you wrote.", {
        duration: 10_000,
        action: {
          label: "Undo",
          onClick: () => {
            for (const b of before) {
              b.set(b.value);
              if (b.held !== null) b.offer(b.held);
            }
            onChange?.();
          },
        },
      });
  }

  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3">
      <h3 id={id} className="type-small font-semibold">
        {title}
      </h3>
      <div className="max-h-40 space-y-1 overflow-y-auto whitespace-pre-wrap type-small [overflow-wrap:anywhere]">
        {seen.map((p, i) => (
          <p key={i}>
            {p.label ? <span className="font-semibold">{p.label}: </span> : null}
            {p.show ? p.show(p.draft.held ?? "") : p.draft.held}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="min-h-11" onClick={use}>
          Use these words
        </Button>
        <Button type="button" variant="ghost" className="min-h-11" onClick={() => held.forEach((p) => p.draft.dropHeld())}>
          Throw away
        </Button>
      </div>
    </section>
  );
}
