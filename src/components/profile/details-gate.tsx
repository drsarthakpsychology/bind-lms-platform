"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { submitMyDetails } from "@/app/(dashboard)/details-actions";
import { FirstSteps } from "@/components/first-steps/first-steps";
import { SentScreen } from "@/components/forms/kit";
import { KitForm, type Hows } from "@/components/forms/kit-form";
import { useBodyScrollLock, useKeyboardViewport } from "@/lib/hooks/use-visual-viewport";
import type { Details } from "@/lib/profile-details/fields";
import { DETAIL_FIELDS, DETAILS_HOW, DETAILS_WORDS, detailsOf, detailsStart } from "@/lib/profile-details/form";

const HOW: Hows = {
  ...DETAILS_HOW,
  country: { ...DETAILS_HOW.country, input: { autoComplete: "country-name" } },
  city: { ...DETAILS_HOW.city, input: { autoComplete: "address-level2" } },
  institution: { ...DETAILS_HOW.institution, input: { autoComplete: "organization" } },
};
const STOPS = "input, select, textarea, button, a[href]";

/**
 * First-login details. Shows over every page until it has been filled,
 * checked and sent once. It cannot be closed. A few questions at a time, then
 * "Check your answers" with the tick that they are correct.
 */
export function DetailsGate({ initial, draftKey = null, opd = true }: { /** False: this student has no OPD, so only two steps. */ opd?: boolean;  initial: Partial<Details>; draftKey?: string | null }) {
  const router = useRouter();
  const [done, setDone] = React.useState(false);
  const [start] = React.useState(() => detailsStart(initial));
  const top = React.useRef<HTMLDivElement>(null);

  // Lock the page behind the form; on phones the form fits above the keyboard.
  useBodyScrollLock(true);
  const kb = useKeyboardViewport();
  React.useEffect(() => top.current?.focus(), []);

  // The form covers the page and cannot be closed, so Tab stays inside it.
  const keepTabInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const stops = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(STOPS)).filter((el) => !el.hasAttribute("disabled") && el.tabIndex >= 0);
    if (!stops.length) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || at === top.current || !e.currentTarget.contains(at) : at === last || !e.currentTarget.contains(at)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center bg-background md:items-center md:bg-foreground/50 md:p-6" role="dialog" aria-modal="true" aria-labelledby="details-title" onKeyDown={keepTabInside} style={kb ? { top: kb.top, height: kb.height, bottom: "auto" } : undefined}>
      <div ref={top} tabIndex={-1} className="flex max-h-[100dvh] w-full min-w-0 flex-col overflow-y-auto bg-background px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] outline-hidden md:max-h-[90vh] md:max-w-xl md:rounded-[var(--ds-radius)] md:border-[1.5px] md:border-[var(--ds-card-line)] md:p-8">
        {done ? (
          <>
            <h2 id="details-title" className="sr-only">
              {DETAILS_WORDS.title}
            </h2>
            <SentScreen title="Thank you">{DETAILS_WORDS.saved}</SentScreen>
          </>
        ) : (
          <>
            <div className="pb-6">
              <FirstSteps now={1} opd={opd} />
            </div>
            <header className="flex min-w-0 flex-col gap-1 pb-6">
              <h2 id="details-title" className="type-h1">
                {DETAILS_WORDS.title}
              </h2>
              <p className="type-body text-muted-foreground">{DETAILS_WORDS.lead}</p>
            </header>
            <KitForm
              fields={DETAIL_FIELDS}
              how={HOW}
              initial={start}
              draftKey={draftKey}
              sendLabel="Submit"
              review={false}
              confirm={DETAILS_WORDS.confirm}
              beforeSend={() => (
                <p className="flex items-center gap-1.5 type-small text-muted-foreground">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden /> {DETAILS_WORDS.private}
                </p>
              )}
              onSend={async (a) => {
                // A dropped connection must not throw: this form sits over every page.
                const r = await submitMyDetails(detailsOf(a), true).catch(() => ({ error: "That did not go through. Check your connection and try again.", errors: undefined }));
                if (r.error) return { ok: false, error: r.error, errors: r.errors as Record<string, string> | undefined };
                setDone(true);
                setTimeout(() => router.refresh(), 900);
                return { ok: true };
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
