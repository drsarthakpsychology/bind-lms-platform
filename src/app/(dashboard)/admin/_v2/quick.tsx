import * as React from "react";
import Link from "next/link";
import { Award, BookOpen, CalendarDays, CalendarX2, ClipboardCheck, Mail, MessageCircleQuestion, Stethoscope, Users, type LucideIcon } from "lucide-react";

/** What waits, for the counts on the Home buttons. Missing numbers show no count. */
export type QuickCounts = { leave?: number; papers?: number; submissions?: number; doubts?: number; replies?: number };

type Quick = { href: string; label: string; icon: LucideIcon; count?: number; waiting?: string };

/**
 * The admin Home's big buttons: the jobs done most days, the same as the
 * phone app's admin Home and clinic home. A small count shows what waits.
 */
export function quickButtons(c: QuickCounts): Quick[] {
  return [
    { href: "/admin/clinic", label: "Clinic today", icon: CalendarDays },
    { href: "/admin/clinic/opd-board", label: "OPD", icon: Stethoscope, count: c.papers, waiting: "papers to review" },
    { href: "/admin/students", label: "Students", icon: Users },
    { href: "/admin/courses", label: "Courses", icon: BookOpen },
    { href: "/admin/clinic/leave", label: "Leave requests", icon: CalendarX2, count: c.leave, waiting: "waiting" },
    { href: "/admin/submissions", label: "Review submissions", icon: ClipboardCheck, count: c.submissions, waiting: "to review" },
    { href: "/admin/credentials/studio", label: "Certificates", icon: Award },
    { href: "/admin/emails", label: "Messages", icon: Mail, count: c.replies, waiting: "replies" },
    { href: "/admin/doubts", label: "Doubts", icon: MessageCircleQuestion, count: c.doubts, waiting: "waiting" },
  ];
}

export function QuickButtons({ counts }: { counts: QuickCounts }) {
  return (
    <nav aria-label="Shortcuts" className="min-w-0">
      <ul className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {quickButtons(counts).map((q) => {
          const Icon = q.icon;
          const n = q.count ?? 0;
          return (
            <li key={q.href} className="min-w-0">
              <Link
                href={q.href}
                aria-label={n > 0 ? `${q.label}, ${n} ${q.waiting}` : q.label}
                className="group/q flex h-full min-h-[76px] min-w-0 items-center gap-3 rounded-[10px] border border-[var(--ds-card-line)] bg-background p-3 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:border-foreground/60 hover:bg-[var(--ds-tint)] focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring sm:min-h-[88px] sm:p-4"
              >
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand text-brand-foreground">
                  <Icon className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{q.label}</span>
                  {n > 0 ? (
                    <span aria-hidden className="type-small text-muted-foreground">
                      {n} {q.waiting}
                    </span>
                  ) : null}
                </span>
                {n > 0 ? (
                  <span aria-hidden className="shrink-0 self-start rounded-full border border-foreground bg-primary px-2 py-0.5 type-caption font-bold text-primary-foreground type-num">
                    {n}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
