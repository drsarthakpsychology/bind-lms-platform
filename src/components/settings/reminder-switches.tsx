"use client";

import * as React from "react";
import { BellRing, CalendarCheck, ClipboardList, LogOut, Timer } from "lucide-react";
import { SwitchRow } from "@/components/v2me/switch-row";
import type { ReminderPrefs } from "@/lib/app-api/contract";
import { saveReminders } from "@/app/(dashboard)/settings/reminder-actions";

const ROWS: { key: keyof ReminderPrefs; title: string; meta: string; icon: React.ReactNode }[] = [
  { key: "opdDay", title: "OPD day", meta: "In the morning of your OPD day", icon: <CalendarCheck /> },
  { key: "sessionSoon", title: "Before a class or OPD", meta: "30 minutes before one you must attend", icon: <Timer /> },
  { key: "scanOut", title: "Forgot to scan out", meta: "Just after a session ends", icon: <LogOut /> },
  { key: "caseLog", title: "Send your cases", meta: "The evening after OPD, if you have not yet", icon: <ClipboardList /> },
  { key: "leaveLow", title: "Only 1 leave left", meta: "Once, when it happens", icon: <BellRing /> },
];

/** The clinic reminder switches (same as Me, Settings, Reminders in the app). Saved for the account, on every device. */
export function ReminderSwitches({ initial }: { initial: ReminderPrefs }) {
  // What the server has saved; each flip shows at once on top of it and falls
  // back by itself if the save fails (useOptimistic), so two quick flips never
  // undo each other.
  const [prefs, setPrefs] = React.useState(initial);
  const [shown, flipShown] = React.useOptimistic(prefs, (p: ReminderPrefs, change: Partial<ReminderPrefs>) => ({ ...p, ...change }));
  const [, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const flip = (key: keyof ReminderPrefs, on: boolean) => {
    setError(null);
    startTransition(async () => {
      flipShown({ [key]: on });
      const r = await saveReminders({ [key]: on }).catch(() => null);
      if (r?.ok) startTransition(() => setPrefs(r.prefs));
      else setError(r && !r.ok && r.error ? r.error : "That did not save. Try again.");
    });
  };
  return (
    <>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {ROWS.map((r) => (
          <SwitchRow key={r.key} icon={r.icon} title={r.title} meta={r.meta} checked={shown[r.key]} onChange={(on) => flip(r.key, on)} />
        ))}
      </ul>
      {error ? (
        <p role="alert" className="type-small text-destructive">
          {error}
        </p>
      ) : null}
    </>
  );
}
