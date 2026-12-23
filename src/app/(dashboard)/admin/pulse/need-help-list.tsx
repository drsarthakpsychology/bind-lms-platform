"use client";

import * as React from "react";
import Link from "next/link";

import type { AdminNeedHelp, NeedHelpDraft, NeedHelpReason } from "@/lib/app-api/contract-practise-admin";
import { NEED_HELP_DRAFTS, NEED_HELP_REASONS } from "@/lib/people/need-help";
import { cn } from "@/lib/utils";
import { btn } from "../_v2/kit";

const messageHref = (emails: string[], draft: NeedHelpDraft = NEED_HELP_DRAFTS.mixed) => `/admin/emails?folder=notify&to=${encodeURIComponent(emails.join(","))}&title=${encodeURIComponent(draft.title)}&text=${encodeURIComponent(draft.text)}`;
/** Several at once: the reason they all share, else the neutral text. */
const draftForAll = (list: AdminNeedHelp["students"]): NeedHelpDraft => {
  const same = NEED_HELP_REASONS.find((r) => list.every((s) => s.reasons.length === 1 && s.reasons[0]!.key === r.key));
  return NEED_HELP_DRAFTS[same?.key ?? "mixed"];
};

const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 type-small font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-9",
    on ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] text-muted-foreground hover:text-foreground",
  );

/** The names, filtered by reason. One action on each: Message. */
export function NeedHelpList({ data, canMessage }: { data: AdminNeedHelp; canMessage: boolean }) {
  const [reason, setReason] = React.useState<NeedHelpReason | null>(null);
  const shown = reason ? data.students.filter((s) => s.reasons.some((r) => r.key === reason)) : data.students;
  const unchecked = NEED_HELP_REASONS.filter((r) => data.unchecked.includes(r.key)).map((r) => r.name);
  const filters = [{ key: null, name: "All", count: data.students.length }, ...NEED_HELP_REASONS.map((r) => ({ ...r, count: data.students.filter((s) => s.reasons.some((x) => x.key === r.key)).length }))];
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div role="group" aria-label="Reason" className="flex min-w-0 flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f.key ?? "all"} type="button" aria-pressed={reason === f.key} className={chip(reason === f.key)} onClick={() => setReason(f.key)}>
            {f.name} <span className="type-num">{f.count}</span>
          </button>
        ))}
      </div>
      {unchecked.length ? (
        <p role="status" className="type-small text-status-alert-fg">
          Could not check just now: {unchecked.join(", ")}. Reload to try again.
        </p>
      ) : null}
      {shown.length ? (
        <>
          <ul className="flex min-w-0 flex-col border-y border-[var(--ds-hairline)] divide-y divide-[var(--ds-hairline)]">
            {shown.map((s) => (
              <li key={s.id} className="flex min-w-0 items-center gap-3 py-3">
                <Link href={`/admin/students/${s.id}`} className="flex min-w-0 flex-1 flex-col gap-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.name}</span>
                  <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">{[s.rollNumber, s.cohorts.join(", ")].filter(Boolean).join(" · ")}</span>
                  <span className="flex flex-wrap gap-1">
                    {s.reasons.map((r) => (
                      <span key={r.key} className="rounded-full bg-[var(--ds-tint)] px-2.5 py-0.5 type-caption font-semibold">
                        {r.label}
                      </span>
                    ))}
                    {s.messaged ? <span className="px-1 py-0.5 type-caption text-muted-foreground">{s.messaged}</span> : null}
                  </span>
                </Link>
                {canMessage ? (
                  <Link href={messageHref([s.email], s.draft)} className={btn.quiet} aria-label={`Message ${s.name}`}>
                    Message
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
          {canMessage && shown.length > 1 ? (
            <Link href={messageHref(shown.map((s) => s.email), reason ? NEED_HELP_DRAFTS[reason] : draftForAll(shown))} className={cn(btn.primary, "self-start")}>
              Message all {shown.length}
            </Link>
          ) : null}
        </>
      ) : (
        <p className="type-body text-muted-foreground">{data.students.length ? "Nobody for this reason." : "Nobody needs help right now."}</p>
      )}
    </div>
  );
}
