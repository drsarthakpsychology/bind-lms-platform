"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { btn } from "../_v2/kit";
import { remindNotSentAction } from "./actions";

/** "Remind those who have not sent": one notice, once a day per lecture (Super Admin only). */
export function RemindButton({ lessonId, notSent }: { lessonId: string; notSent: number }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-2">
      <button
        type="button"
        className={btn.quiet}
        disabled={pending || notSent === 0}
        onClick={() => {
          setMsg({ text: "Sending...", bad: false });
          start(async () => {
            const r = await remindNotSentAction(lessonId);
            if (r.error) setMsg({ text: r.error, bad: true });
            else if (r.already) setMsg({ text: "Already reminded today.", bad: false });
            else setMsg({ text: r.sent ? `Reminder sent to ${r.sent}.` : "Nobody to remind.", bad: false });
          });
        }}
      >
        {pending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
        Remind those who have not sent
      </button>
      {msg ? (
        <span role={msg.bad ? "alert" : "status"} className={msg.bad ? "type-small text-status-alert-fg" : "type-small text-muted-foreground"}>
          {msg.text}
        </span>
      ) : null}
    </span>
  );
}
