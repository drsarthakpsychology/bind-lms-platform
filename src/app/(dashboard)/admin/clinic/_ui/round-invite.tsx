"use client";

import * as React from "react";

import type { ClinicRoundAdmin } from "@/lib/app-api/contract";
import { parseEmails } from "@/lib/clinic/invite-emails";
import { cn } from "@/lib/utils";
import { btn, control } from "../../_v2/kit";
import { INVITE, inviteLines, pastedLine } from "./round-logic";
import { Msg, useAct, type PrefsActions } from "./round";

/**
 * The invite list (admin): paste emails, add them, see what matched. Only
 * students of the round's cohort match; the emails that did not are listed so
 * they can be copied and fixed.
 */

type Result = NonNullable<ClinicRoundAdmin["inviteResult"]>;

/** The big text box for pasted emails, with a live count. */
export function EmailBox({ id, label, hint, value, onChange, boxRef }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void; boxRef?: React.Ref<HTMLTextAreaElement> }) {
  const n = parseEmails([value]).length;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="type-small font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="type-small text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <textarea
        id={id}
        ref={boxRef}
        rows={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        autoCapitalize="none"
        autoComplete="off"
        aria-describedby={hint ? `${id}-hint` : undefined}
        placeholder={"asha@example.com\nravi@example.com"}
        className={cn(control, "h-auto min-h-36 w-full max-w-2xl resize-y py-2 font-mono type-small")}
      />
      {n ? <p className="type-caption text-muted-foreground">{pastedLine(n)}</p> : null}
    </div>
  );
}

/** One list of emails, each on its own line so it can be copied. */
function EmailList({ title, emails }: { title: string; emails: readonly string[] }) {
  if (!emails.length) return null;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="type-small font-semibold">{title}</p>
      <ul className="flex min-w-0 flex-col gap-0.5 font-mono type-small select-all">
        {emails.map((e) => (
          <li key={e} className="[overflow-wrap:anywhere]">
            {e}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What adding emails did: added, already there, and the emails that did not match. */
export function InviteResult({ result }: { result: Result }) {
  return (
    <div role="status" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
      {inviteLines(result).map((l) => (
        <p key={l} className="type-small">
          {l}
        </p>
      ))}
      <EmailList title={INVITE.notFound} emails={result.notFound} />
      <EmailList title={INVITE.notInCohort} emails={result.notInCohort} />
    </div>
  );
}

/** The Preferences tab box: paste, "Add these students", the answer. */
export function InviteBox({ roundId, patch, result, onResult }: { roundId: string; patch: PrefsActions["patch"]; result: Result | null; onResult: (r: Result | null) => void }) {
  const [text, setText] = React.useState("");
  const { pending, msg, act } = useAct();
  const n = parseEmails([text]).length;
  return (
    <form
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!n) return;
        onResult(null);
        void act(
          "invite",
          () => patch(roundId, { action: "invite", emails: [text] }),
          (d) => {
            if (d.inviteResult) onResult(d.inviteResult);
            return null;
          },
        ).then((ok) => ok && setText(""));
      }}
    >
      <EmailBox id="opd-invite-emails" label={INVITE.boxLabel} hint={INVITE.boxHint} value={text} onChange={setText} />
      <button type="submit" disabled={!n || pending !== null} className={cn(btn.ink, "self-start")}>
        {pending ? INVITE.adding : INVITE.add}
      </button>
      <Msg msg={msg} />
      {result ? <InviteResult result={result} /> : null}
    </form>
  );
}
