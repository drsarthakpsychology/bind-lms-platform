"use client";

import * as React from "react";
import { AlarmClock } from "lucide-react";
import { fieldClass, labelClass } from "@/components/ds";
import { SwitchRow } from "@/components/v2me/switch-row";
import { saveStudyReminder } from "@/app/(dashboard)/settings/reminder-actions";
import { STUDY_TIMES } from "@/lib/reminders/study";
import { cn } from "@/lib/utils";

/** "19:30" to "7:30 pm". */
export const timeWords = (t: string): string => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};

/**
 * One study reminder a day at the time the student picks, on their phone.
 * Nothing comes on a day they have already studied. `phone`: a phone with
 * notices on is signed in; without one the reminder has nowhere to arrive. `web`: browser notices exist here.
 */
export function StudyReminder({ on, time, phone, web = false }: { on: boolean; time: string; phone: boolean; /** Notices can be switched on in this browser too. */ web?: boolean }) {
  const [saved, setSaved] = React.useState({ on, time });
  const [shown, show] = React.useOptimistic(saved, (_: typeof saved, next: typeof saved) => next);
  const [, start] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId();
  const save = (next: typeof saved) => {
    setError(null);
    start(async () => {
      show(next);
      const ok = await saveStudyReminder(next).catch(() => false);
      if (ok) start(() => setSaved(next));
      else setError("That did not save. Try again.");
    });
  };
  return (
    <>
      <ul className="flex min-w-0 flex-col border-y border-[var(--ds-hairline)]">
        <SwitchRow icon={<AlarmClock />} title="Study reminder" meta={shown.on ? `At ${timeWords(shown.time)}, unless you have already studied` : "Once a day, on your phone"} checked={shown.on} onChange={(v) => save({ ...shown, on: v })} />
      </ul>
      {shown.on ? (
        <div className="flex min-w-0 max-w-xs flex-col gap-2">
          <label htmlFor={id} className={labelClass}>
            Remind me at
          </label>
          <select id={id} value={shown.time} onChange={(e) => save({ ...shown, time: e.target.value })} className={cn(fieldClass, "cursor-pointer")}>
            {(STUDY_TIMES.includes(shown.time) ? STUDY_TIMES : [shown.time, ...STUDY_TIMES]).map((t) => (
              <option key={t} value={t}>
                {timeWords(t)}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {shown.on && !phone ? <p className="type-small">{web ? "Turn on Notices under Permissions on this page first, so the reminder can reach you." : "Turn on notifications in the Android app first (Me, Settings). The reminder comes to your phone."}</p> : null}
      {error ? (
        <p role="alert" className="type-small text-destructive">
          {error}
        </p>
      ) : null}
    </>
  );
}
