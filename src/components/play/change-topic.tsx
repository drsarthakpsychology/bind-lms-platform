"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ChevronRight, SlidersHorizontal } from "lucide-react";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/**
 * The one small button that changes what a game asks. Every game opens on its
 * first question; this is for the student who wants something else. The list
 * sits in a sheet, so nothing has to be chosen before play.
 */
export type TopicChoice = { id: string; label: string; line?: string; on?: boolean; href?: string };
export type TopicGroup = { title?: string; choices: TopicChoice[] };

export function ChangeTopic({ now, groups: all, onPick, className, title = "Change topic", find = false }: { /** The words on the button and over the sheet. */ title?: string; /** A long list: a box to find one by name. */ find?: boolean;  /** What is being asked now ("Medicines"). */ now?: string; groups: TopicGroup[]; onPick?: (id: string) => void; className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  if (!all.some((g) => g.choices.length)) return null;
  const want = q.trim().toLowerCase();
  const shown = all.map((g) => (want ? { ...g, choices: g.choices.filter((c) => c.label.toLowerCase().includes(want)) } : g)).filter((g) => g.choices.length);
  const row = "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-left outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)]";
  const words = (c: TopicChoice) => (
    <span className="min-w-0 flex-1">
      <span className="block type-body font-semibold [overflow-wrap:anywhere]">{c.label}</span>
      {c.line ? <span className="block type-small text-muted-foreground [overflow-wrap:anywhere]">{c.line}</span> : null}
    </span>
  );
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          haptic("tap");
          setQ("");
          setOpen(true);
        }}
        className={cn("ds-press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] border-[var(--ds-card-line)] bg-card px-3.5 type-small font-semibold outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring", className)}
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        {title}
        {now ? <span className="sr-only">. Now: {now}</span> : null}
      </button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title={title} className="mx-auto max-w-xl">
        <div className="flex flex-col gap-5 pb-4">
          {find ? <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a topic" placeholder="Find a topic" className="min-h-12 w-full rounded-[6px] border-[1.5px] border-[var(--ds-card-line)] bg-background px-3 text-base outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring" /> : null}
          {want && !shown.length ? <p className="px-2 type-body text-muted-foreground">No topic has that name.</p> : null}
          {shown.map((g, i) => (
            <section key={g.title ?? i} aria-label={g.title}>
              {g.title ? <h3 className="px-2 pb-1 type-small font-semibold text-muted-foreground">{g.title}</h3> : null}
              <ul>
                {g.choices.map((c) => (
                  <li key={c.id}>
                    {c.href ? (
                      <Link href={c.href} className={row} onClick={() => setOpen(false)}>
                        {words(c)}
                        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-pressed={c.on}
                        className={row}
                        onClick={() => {
                          haptic("tap");
                          setOpen(false);
                          if (!c.on) onPick?.(c.id);
                        }}
                      >
                        {words(c)}
                        {c.on ? <Check className="size-5 shrink-0" aria-hidden /> : null}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </MobileBottomSheet>
    </>
  );
}
