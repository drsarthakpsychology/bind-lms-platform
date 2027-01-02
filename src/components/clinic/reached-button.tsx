"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { instantClock } from "./format";

export type Reached = { at: string; /** Until then it can be taken back; the server decides. */ undoUntil: string | null };

const tapId = () => crypto.randomUUID?.() ?? `tap-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * "I have reached" on the OPD day card, and after it the time with Take back.
 * Information for the admin, never attendance. Pressing twice, or again after
 * a lost answer, counts once: the same press keeps its own id.
 */
export function ReachedButton({ date, said, big }: { date: string; said: Reached | null; /** The main button of the card. */ big: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [now, setNow] = React.useState<{ from: Reached | null; said: Reached | null } | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const press = React.useRef<{ what: string; id: string } | null>(null);
  const line = React.useRef<HTMLParagraphElement>(null);
  // What this page just did counts until the server sends something newer.
  const mine = now && now.from?.at === said?.at ? now.said : said;
  const until = mine?.undoUntil ?? null;
  React.useEffect(() => {
    if (!until) return;
    const t = window.setTimeout(() => setOver(until), Math.max(0, Date.parse(until) - Date.now()));
    return () => window.clearTimeout(t);
  }, [until]);

  const tap = async (what: "reached" | "undo") => {
    if (busy) return;
    setBusy(true);
    if (press.current?.what !== what) press.current = { what, id: tapId() };
    const base = { date, clientId: press.current.id, tappedAt: new Date().toISOString() };
    const r = await import("@/app/(dashboard)/_clinic/bridge")
      .then((b) => b.tapMyOpdDay(what === "reached" ? { ...base, action: "reached" } : { ...base, action: "undo", what: "reached" }))
      .catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (r.ok) {
      press.current = null;
      const t = r.data.day?.reached ?? null;
      setNow({ from: said, said: t && { at: t.at, undoUntil: t.undoUntil } });
      if (t) requestAnimationFrame(() => line.current?.focus());
    } else toast.error(r.error);
    router.refresh();
  };

  if (mine)
    return (
      <div className="relative z-10 mt-1 flex min-w-0 flex-wrap items-center gap-x-4">
        <p ref={line} tabIndex={-1} role="status" className="type-body font-bold outline-none [overflow-wrap:anywhere]">
          You reached at {instantClock(mine.at)}
        </p>
        {until && over !== until ? (
          <button type="button" disabled={busy} aria-busy={busy} onClick={() => void tap("undo")} className="inline-flex min-h-11 items-center rounded-[var(--ds-radius)] type-body font-semibold underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-current/60">
            {busy ? "Taking back" : "Take back"}
          </button>
        ) : null}
      </div>
    );
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy}
      onClick={() => void tap("reached")}
      className={cn(
        "relative z-10 mt-3 inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-[var(--ds-radius)] border-[1.5px] px-5 py-2.5 text-center type-body font-bold outline-none ds-press focus-visible:ring-[3px] focus-visible:ring-current/60 sm:w-fit",
        big ? "border-[#111111] bg-primary text-primary-foreground" : "border-current",
      )}
    >
      <MapPin aria-hidden className="size-5 shrink-0" />
      {busy ? "Saving" : "I have reached"}
    </button>
  );
}
