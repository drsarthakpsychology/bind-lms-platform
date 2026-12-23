"use client";

import * as React from "react";
import Link from "next/link";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { primaryButton, textButton } from "@/components/ds";
import { cn } from "@/lib/utils";
import type { ConductState } from "@/lib/wall/conduct-rules";
import { agreeToConduct } from "./conduct-actions";

/**
 * The posting rules before a student's first post in Doubts or on the wall.
 *
 *   const gate = useConductGate(conduct);
 *   gate.check(() => void send());   // runs at once when already agreed
 *   {gate.sheet}
 *
 * I agree posts straight away and stores the agreement in the background;
 * until it can be stored (the SQL not pasted) the rules show before every
 * post. Not now keeps the draft. Admins and pages without `conduct` skip it.
 */
export function useConductGate(conduct: ConductState | null | undefined) {
  const [accepted, setAccepted] = React.useState(!conduct || conduct.accepted);
  const [open, setOpen] = React.useState(false);
  const next = React.useRef<(() => void) | null>(null);

  const check = React.useCallback(
    (go: () => void) => {
      if (accepted) return go();
      next.current = go;
      setOpen(true);
    },
    [accepted],
  );

  const agree = () => {
    const go = next.current;
    next.current = null;
    setOpen(false);
    void agreeToConduct()
      .then((r) => {
        if (r.saved) setAccepted(true);
      })
      .catch(() => undefined);
    go?.();
  };

  const sheet = conduct ? (
    <MobileBottomSheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) next.current = null;
      }}
      title={conduct.title}
      className="mx-auto max-w-xl"
      footer={
        <div className="flex flex-col gap-2 sm:flex-row-reverse sm:justify-start">
          <button type="button" onClick={agree} className={cn(primaryButton, "min-h-11")} data-testid="conduct-agree">
            I agree
          </button>
          <button type="button" onClick={() => setOpen(false)} className={cn(textButton, "min-h-11")}>
            Not now
          </button>
        </div>
      }
    >
      <ol className="flex list-decimal flex-col gap-2 pl-5 type-body text-foreground" data-testid="conduct-rules">
        {conduct.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p className="mt-3 type-small">
        <Link href={conduct.link} target="_blank" className="font-semibold text-link underline underline-offset-4">
          Read the full code of conduct
        </Link>
      </p>
    </MobileBottomSheet>
  ) : null;

  return { check, sheet, accepted };
}
