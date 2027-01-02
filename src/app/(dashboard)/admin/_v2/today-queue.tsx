"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CalendarDays, CalendarX2, ChevronRight, ClipboardCheck, Clock, FileCheck, Mail, MessageCircleQuestion, Phone, Play, ShieldCheck, Stethoscope, UserRound, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { Fold } from "@/components/ds";
import type { QueueRow } from "@/lib/today/web";
import type { decideTodayAction, undoTodayAction } from "../today-actions";
import { Status, btn } from "./kit";

const ICON: Record<string, LucideIcon> = { award: Award, calendar: CalendarDays, calendarOff: CalendarX2, clipboardCheck: ClipboardCheck, clock: Clock, fileCheck: FileCheck, mail: Mail, doubt: MessageCircleQuestion, phone: Phone, play: Play, shieldCheck: ShieldCheck, stethoscope: Stethoscope, user: UserRound };
/** More than this is folded away: the first ones are the ones that matter, and the classes stay near. */
const SHOWN = 6;

export type QueueActions = { decide: typeof decideTodayAction; undo: typeof undoTodayAction };

/**
 * Everything that waits, one row each, in the order of the phone app with late
 * and today first. The row opens the exact page; where nothing has to be read
 * first its yes stands beside it, with ten seconds of Undo before the student
 * hears of it.
 */
export function TodayQueue({ rows, actions, whole = true }: { rows: QueueRow[]; actions: QueueActions; /** False: a part could not be read, so an empty list is not "all done". */ whole?: boolean }) {
  const router = useRouter();
  // Answered here and not yet gone from the server's list.
  const [gone, setGone] = React.useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState<{ key: string; text: string } | null>(null);
  const put = (key: string, away: boolean) =>
    setGone((g) => {
      const n = new Set(g);
      if (away) n.add(key);
      else n.delete(key);
      return n;
    });

  async function yes(r: QueueRow) {
    if (busy || !r.act) return;
    setBusy(r.key);
    setFailed(null);
    const res = await actions.decide(r.act.body).catch(() => ({ ok: false as const, error: "Check your internet. Reload the page and look before you try again." }));
    setBusy(null);
    if (!res.ok) return setFailed({ key: r.key, text: res.error });
    put(r.key, true);
    const { undo, message, stillOwed } = res.data;
    if (undo) toast.success(`${r.act.say}. ${r.title}`, { description: "The student hears it in 10 seconds", duration: undo.seconds * 1000, action: { label: "Undo", onClick: () => void back(r, undo.id) } });
    else toast.success(message);
    if (stillOwed.length) toast.warning("No free day was found for everyone. Give one from the list.");
    router.refresh();
  }

  async function back(r: QueueRow, id: string) {
    const res = await actions.undo(id).catch(() => ({ ok: false as const, error: "Check your internet. Undo did not arrive." }));
    if (!res.ok) return void toast.error(res.error);
    put(r.key, false);
    toast(res.data.message);
    router.refresh();
  }

  const left = rows.filter((r) => !gone.has(r.key));
  const list = (part: QueueRow[], label: string) => (
    <ul aria-label={label} className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
      {part.map((r) => {
        const Icon = ICON[r.icon] ?? ClipboardCheck;
        return (
          <li key={r.key} className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 py-1 sm:flex-nowrap">
              <Link href={r.href} className="ds-press ds-press-row group/row -mx-2 flex min-h-14 min-w-0 flex-[1_1_100%] items-center gap-3 rounded-lg px-2 py-2 outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring sm:flex-1">
                <Icon aria-hidden className="size-5 shrink-0" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.title}</span>
                  {r.meta ? <span className="line-clamp-2 type-small text-muted-foreground [overflow-wrap:anywhere]">{r.meta}</span> : null}
                </span>
                {r.urgent ? <Status tone={r.urgent === "Late" ? "alert" : "warn"}>{r.urgent}</Status> : null}
                <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              </Link>
              {r.act ? (
                <button type="button" className={`${btn.quiet} mb-2 ml-8 max-w-full sm:mb-0 sm:ml-0`} disabled={busy !== null} aria-busy={busy === r.key || undefined} aria-label={`${r.act.label}: ${r.title}`} onClick={() => void yes(r)}>
                  {busy === r.key ? "Saving" : r.act.label}
                </button>
              ) : null}
            </div>
            {failed?.key === r.key ? (
              <p role="alert" className="pb-2 pl-8 type-small font-semibold text-status-alert-fg">
                {failed.text}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );

  if (!left.length) return <p className="border-y border-[var(--ds-hairline)] py-6 type-body font-semibold">{whole ? "All done. Nothing is waiting for you." : "Nothing else is waiting in what could be read."}</p>;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {list(left.slice(0, SHOWN), "Waiting for you")}
      {left.length > SHOWN ? <Fold title={`${left.length - SHOWN} more`} className="-mt-4 border-t-0">{list(left.slice(SHOWN), "More waiting")}</Fold> : null}
    </div>
  );
}
