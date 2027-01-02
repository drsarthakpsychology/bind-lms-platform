"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { useFresh } from "@/components/live/use-fresh";
import type { AdminSessionRecording, AdminSessionRecordingBody } from "@/lib/app-api/contract-day";
import { cn } from "@/lib/utils";
import { btn, control } from "../../_v2/kit";
import { usePress } from "./attendance-tools";

const only = (names?: string[]) => (names?.length ? `Only ${names.join(" and ")} can open it` : "");

/** A class that is over: which lecture is its recording. Who missed it gets "Watch the recording". */
export function SessionRecording({ first, canWrite, save }: { first: AdminSessionRecording; canWrite: boolean; save: (sessionId: string, body: AdminSessionRecordingBody) => Promise<Res<AdminSessionRecording>> }) {
  const [page, setPage] = useFresh(first);
  const [open, setOpen] = React.useState(false);
  const [find, setFind] = React.useState("");
  const { busy, press } = usePress();
  const now = page.linked;
  const needle = find.trim().toLowerCase();
  const rows = page.lectures.filter((l) => !needle || l.title.toLowerCase().includes(needle));
  const close = () => {
    setOpen(false);
    setFind("");
  };
  const choose = (lessonId: string | null) =>
    press(lessonId ?? "none", async () => {
      const r = await save(page.sessionId, { lessonId }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
      if (!r.ok) return void toast.error(r.error);
      setPage(r.data);
      close();
      toast.success(lessonId ? "Recording linked." : "Link removed.");
    });
  const line = now ? [now.title, now.closed ? "Students cannot open it now" : only(now.only)].filter(Boolean).join(". ") : "Not linked";
  return (
    <div className="flex min-h-14 min-w-0 items-center gap-3 border-y border-[var(--ds-hairline)] py-2">
      <div className="min-w-0 flex-1">
        <p className="type-body font-semibold">Recording</p>
        <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{line}</p>
      </div>
      {canWrite ? (
        <>
          <button type="button" className={btn.quiet} aria-haspopup="dialog" aria-expanded={open} aria-label={now ? "Change the recording" : "Choose the recording"} onClick={() => setOpen(true)}>
            {now ? "Change" : "Choose"}
          </button>
          <MobileBottomSheet open={open} onOpenChange={(o) => (o ? setOpen(true) : close())} title="Recording" className="mx-auto max-w-xl">
            <div className="flex min-w-0 flex-col gap-3">
              {now ? (
                <button type="button" className={cn(btn.quiet, "self-start")} disabled={busy !== null} onClick={() => void choose(null)}>
                  {busy === "none" ? "Saving..." : "Remove the link"}
                </button>
              ) : null}
              {now ? null : <p className="type-small text-muted-foreground">Who missed it gets one notice that it is here.</p>}
              {page.lectures.length > 8 ? <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Name of the lecture" aria-label="Find a lecture" className={cn(control, "w-full")} /> : null}
              {rows.length ? (
                <ul aria-label="Lectures" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
                  {rows.map((l) => {
                    const on = l.id === now?.id;
                    const under = [l.week ? `Week ${l.week}` : "", only(l.only)].filter(Boolean).join(". ");
                    return (
                      <li key={l.id}>
                        <button type="button" aria-pressed={on} disabled={busy !== null} onClick={() => (on ? close() : void choose(l.id))} className={cn("flex min-h-14 w-full min-w-0 flex-col justify-center rounded-lg px-2 py-2 text-left outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring", on && "bg-[var(--ds-tint)]")}>
                          <span className="type-body font-semibold [overflow-wrap:anywhere]">{busy === l.id ? "Saving..." : l.title}</span>
                          {under ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{under}</span> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="type-small text-muted-foreground">{needle ? `No lecture is called ${find.trim()}.` : "This batch has no open lecture with a video yet."}</p>
              )}
            </div>
          </MobileBottomSheet>
        </>
      ) : null}
    </div>
  );
}
