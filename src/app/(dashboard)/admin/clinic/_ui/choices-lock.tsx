"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import type { Res } from "@/components/clinic/result";
import { dayShort } from "@/components/clinic/format";
import { addDays, localDate } from "@/lib/clinic/time";
import type { ClinicOpdRules } from "@/lib/app-api/contract";
import { Block, Field, btn, control } from "../../_v2/kit";

/**
 * Step 1, with the OPD dates (owner, 21 Dec 2026; was in step 2): "Students can change choices until <date>".
 * After that date students see their choices read only and ask the admin;
 * admin changes still work. Students are not shown the date before it.
 */
export function ChoicesLock({ cohortId, value, save, canWrite }: { cohortId: string; value: string | null; save: (body: { cohortId: string; choicesLockOn: string | null }) => Promise<Res<ClinicOpdRules>>; canWrite: boolean }) {
  const router = useRouter();
  const [on, setOn] = React.useState(value ?? "");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  // Tomorrow at the earliest (the server says the same): a lock date of today would lock everyone out at once.
  const [tomorrow] = React.useState(() => addDays(localDate(Date.now()), 1));
  const early = Boolean(on && on !== value && on < tomorrow);
  async function send(next: string | null) {
    if (next && next !== value && next < tomorrow) return setMsg({ ok: false, text: "Pick tomorrow or a later day. Students need time to fill the form." });
    setBusy(true);
    setMsg(null);
    const r = await save({ cohortId, choicesLockOn: next }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setMsg({ ok: true, text: next ? `Saved. Students can change until ${dayShort(next)}.` : "Saved. Students can change any time." });
    router.refresh();
  }
  return (
    <Block title="Students can change choices until">
      {canWrite ? (
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <Field label="Last day" className="w-56">
            <input type="date" value={on} min={tomorrow} onChange={(e) => setOn(e.target.value)} className={control} data-testid="choices-lock-date" />
          </Field>
          <button type="button" className={btn.ink} disabled={busy || !on || early} onClick={() => void send(on)}>
            {busy ? "Saving" : "Save"}
          </button>
          {value ? (
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => void send(null)}>
              No last day
            </button>
          ) : null}
        </div>
      ) : (
        <p className="type-small">{value ? dayShort(value) : "No last day."}</p>
      )}
      {value ? <p className="type-small font-semibold" data-testid="choices-lock-line">{`Students can change until ${dayShort(value)}.`}</p> : null}
      <p className="type-small text-muted-foreground">After this day students see their choices but cannot change them. You still can.</p>
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "type-small text-muted-foreground" : "type-small text-status-alert-fg"}>
          {msg.text}
        </p>
      ) : null}
    </Block>
  );
}
