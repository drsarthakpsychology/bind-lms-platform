"use client";

import * as React from "react";
import { Phone } from "lucide-react";
import { CRISIS } from "@/components/free/crisis";

/** The role-play stops here: the student said something about their own safety. */
export function PracticePaused({ onBack }: { onBack: () => void }) {
  const head = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => head.current?.focus(), []);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md space-y-4">
        <h1 ref={head} tabIndex={-1} className="text-h2 outline-none">
          Let&apos;s pause the practice
        </h1>
        <p className="text-base">
          It sounds like this may be about you. You matter more than this exercise, and you don&apos;t have to handle it alone. Please talk to someone now.
        </p>
        <a
          href={CRISIS.href}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-base font-semibold text-primary-foreground active:translate-y-px"
        >
          <Phone className="size-5 shrink-0" aria-hidden /> Call {CRISIS.name} {CRISIS.number}
        </a>
        <p className="text-small text-muted-foreground">Free and private, day and night.</p>
        <a
          href="tel:112"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md border-2 border-foreground bg-card px-4 py-3 text-base font-semibold text-foreground active:translate-y-px"
        >
          In danger now? Call {CRISIS.emergency}
        </a>
        <p className="text-small">Tell someone you trust today too. What you wrote was not sent to the patient.</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 w-full rounded-md px-4 py-2.5 text-small font-semibold text-link underline underline-offset-4"
        >
          Go back to the practice
        </button>
      </div>
    </main>
  );
}

/** When it is not clear who the words are about: one small line, nothing stops. */
export function QuietHelpLine() {
  return (
    <p className="border-t border-border bg-card px-4 py-1 text-caption text-muted-foreground" data-testid="quiet-help">
      If this is about you, call{" "}
      <a href={CRISIS.href} className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4">
        {CRISIS.name} {CRISIS.number}
      </a>
      . In danger, call{" "}
      <a href="tel:112" className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4">
        {CRISIS.emergency}
      </a>
      .
    </p>
  );
}

/** Shown on the live site too: pre-written lines are never passed off as the live patient. */
export function BackupRepliesNote() {
  return (
    <p className="border-b border-border bg-status-pending-bg px-4 py-2 text-small text-status-pending-fg" role="status">
      Backup replies, not the live patient.
    </p>
  );
}
