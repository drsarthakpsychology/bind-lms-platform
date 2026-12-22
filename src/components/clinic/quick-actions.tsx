import Link from "next/link";
import { CalendarOff, CalendarX, FileUp, QrCode } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The things a student does most on OPD, one tap each at the top of the page
 * (owner, 20 Dec 2026): upload a case paper, ask for leave, and the dates they
 * cannot come. Scan shows only on a day with a class to scan (owner, 23 Dec
 * 2026: OPD attendance is marked by the admin). Large targets, plain words.
 */
export const QUICK = [
  { href: "/attendance/scan", label: "Scan attendance", icon: QrCode, needs: "scan" as const },
  { href: "/opd?view=papers", label: "Upload case paper", icon: FileUp, needs: "papers" as const },
  { href: "/leave", label: "Ask for leave", icon: CalendarOff },
  { href: "/opd?view=availability", label: "Days I cannot come", icon: CalendarX, needs: "away" as const },
];

export function OpdQuickActions({ papers, away, scan = false }: { papers: boolean; away: boolean; /** They have a session today that is not OPD and can be scanned. */ scan?: boolean }) {
  const items = QUICK.filter((q) => (q.needs === "papers" ? papers : q.needs === "away" ? away : q.needs === "scan" ? scan : true));
  return (
    <nav aria-label="Quick actions" className="grid min-w-0 grid-cols-2 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
      {items.map((q, i) => (
        <Link
          key={q.href}
          href={q.href}
          className={cn(
            "ds-press flex min-h-14 min-w-0 items-center gap-2 rounded-[10px] border-[1.5px] px-3 py-2 type-small font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            i === 0 ? "border-foreground bg-primary text-primary-foreground" : "border-[var(--ds-hairline)] bg-card text-foreground hover:bg-[var(--ds-tint)]",
          )}
        >
          <q.icon aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{q.label}</span>
        </Link>
      ))}
    </nav>
  );
}
