"use client";

import { WhatIsOpd } from "./what-is-opd";
import { FirstSteps } from "@/components/first-steps/first-steps";
import * as React from "react";

import { quietButton } from "@/components/ds";
import type { ClinicMyRound, ClinicMyTeam, ClinicOpdAvailability, ClinicOpdPrefField } from "@/lib/app-api/contract";
import { logout } from "@/lib/auth/actions";
import { useBodyScrollLock } from "@/lib/hooks/use-visual-viewport";
import { cn } from "@/lib/utils";
import { OpdForm, type OpdFormActions } from "./opd-form";

/**
 * OPD preferences must be filled: the ONE OPD form (the same steps as on the
 * OPD page) over every page, until the server says they
 * are complete. No close button, Escape and a tap outside do nothing; Sign
 * out stays. It goes away the moment the save is done.
 */

export const MUST_FILL = {
  title: "Fill your OPD preferences",
  line: "We plan your OPD days from these.",
  signOut: "Sign out",
};

const FIELD_WORDS: Record<ClinicOpdPrefField, string> = {
  durationKey: "how long your internship is",
  durationWeeks: "how many weeks your internship is",
  shift: "morning or evening",
};

/** "Still needed: how long your internship is and which time suits you." */
export function missingLine(missing: readonly ClinicOpdPrefField[]): string | null {
  const words = missing.map((m) => FIELD_WORDS[m]).filter(Boolean);
  if (!words.length) return null;
  const list = words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
  return `Still needed: ${list}.`;
}

export function OpdMustFill({ draftKey = null, a, missing, actions, round, team }: { draftKey?: string | null; a: ClinicOpdAvailability; missing: readonly ClinicOpdPrefField[]; actions: OpdFormActions; round?: ClinicMyRound | null; team?: (ClinicMyTeam & { mode?: "rotation" | "round" }) | null }) {
  const [done, setDone] = React.useState(false);
  const box = React.useRef<HTMLDivElement>(null);
  useBodyScrollLock(!done);
  React.useEffect(() => {
    box.current?.querySelector<HTMLElement>("h2")?.focus();
  }, []);
  // It cannot be closed, so Tab stays inside it.
  const keepTabInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      return;
    }
    if (e.key !== "Tab") return;
    const stops = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("input, select, button, a[href]")).filter((el) => !el.hasAttribute("disabled"));
    if (!stops.length) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || !e.currentTarget.contains(at) : at === last || !e.currentTarget.contains(at)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };
  if (done) return null;
  const need = missingLine(missing);
  return (
    <div className="fixed inset-0 z-[90] flex items-stretch justify-center bg-background md:items-center md:bg-foreground/50 md:p-6" role="dialog" aria-modal="true" aria-labelledby="opd-must-fill-title" aria-describedby="opd-must-fill-line" onKeyDown={keepTabInside} data-testid="opd-must-fill">
      <div ref={box} className="flex max-h-[100dvh] w-full min-w-0 flex-col gap-5 overflow-y-auto bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-5 md:max-h-[90vh] md:max-w-xl md:rounded-[var(--ds-radius)] md:border-[1.5px] md:border-[var(--ds-card-line)] md:px-8 md:pt-8">
        <FirstSteps now={3} />
        <header className="flex min-w-0 flex-col gap-2">
          <h2 id="opd-must-fill-title" tabIndex={-1} className="type-h1 outline-none">
            {MUST_FILL.title}
          </h2>
          <p id="opd-must-fill-line" className="type-body text-muted-foreground">
            {MUST_FILL.line}
            {need ? ` ${need}` : ""}
          </p>
          <WhatIsOpd />
        </header>
        <OpdForm draftKey={draftKey} a={a} round={round} team={team} actions={actions} onSaved={() => setDone(true)} />
        <form action={logout} className="border-t border-[var(--ds-hairline)] pt-4">
          <button type="submit" className={cn(quietButton, "w-full justify-center")}>
            {MUST_FILL.signOut}
          </button>
        </form>
      </div>
    </div>
  );
}
