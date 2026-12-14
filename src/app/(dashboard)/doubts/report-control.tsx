"use client";

import * as React from "react";
import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { reportDoubt } from "./actions";

/**
 * "Report" under a doubt or an answer. It opens two plain choices: report the
 * writing, or the person who wrote it. Faculty sees it in the reports list.
 */
export function ReportControl({ doubtId, replyId, className }: { doubtId: string; replyId?: string; className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = React.useState<string | null>(null);
  const sending = React.useRef(false);
  const thing = replyId ? "answer" : "doubt";

  const send = async (about: "content" | "person") => {
    if (sending.current) return;
    sending.current = true;
    setState("sending");
    setErr(null);
    try {
      const res = await reportDoubt({ doubtId, replyId: replyId ?? null, about });
      if (res.error) {
        setErr(res.error);
        setState("idle");
      } else {
        setState("sent");
        setOpen(false);
      }
    } catch {
      setErr("Your report was not sent. Check your connection and try again.");
      setState("idle");
    } finally {
      sending.current = false;
    }
  };

  if (state === "sent") {
    return (
      <span role="status" className={cn("inline-flex min-h-9 items-center text-caption text-muted-foreground", className)}>
        Reported. Thanks for flagging it.
      </span>
    );
  }
  const choice = "inline-flex min-h-11 items-center rounded-md border-2 border-foreground bg-card px-3 text-caption font-bold disabled:opacity-60";
  return (
    <span className={cn("inline-flex flex-col gap-1", className)}>
      <button type="button" aria-expanded={open} aria-label={`Report this ${thing}`} onClick={() => setOpen((o) => !o)} className="inline-flex min-h-9 items-center gap-1 text-caption font-semibold text-muted-foreground underline pointer-coarse:min-h-11">
        <Flag className="size-3.5" aria-hidden /> Report
      </button>
      {open ? (
        <span className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={state === "sending"} onClick={() => void send("content")} className={choice}>
            Report this {thing}
          </button>
          <button type="button" disabled={state === "sending"} onClick={() => void send("person")} className={choice}>
            Report the person who wrote it
          </button>
        </span>
      ) : null}
      {err ? (
        <span role="alert" className="text-caption font-semibold text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </span>
  );
}
