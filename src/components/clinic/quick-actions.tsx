import Link from "next/link";
import { Bus, CalendarOff, FileUp, QrCode } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The things a student does most on OPD, one tap each at the top of the page
 * (owner, 20 and 23 Dec 2026): send the day's cases, and "I can't come" (one
 * place for every day: leave for a class, OPD leave for an OPD day). Scan shows only on a day with a class to scan (owner, 23 Dec
 * 2026: OPD attendance is marked by the admin). Large targets, plain words.
 */
export const QUICK = [
  { href: "/attendance/scan", label: "Scan attendance", icon: QrCode, needs: "scan" as const },
  { href: "/opd?view=papers", label: "Send my cases", icon: FileUp, needs: "papers" as const },
  { href: "/leave", label: "I can't come", icon: CalendarOff },
  { href: "/clinic/travel", label: "Travel, or held up", icon: Bus },
];

export function OpdQuickActions({ papers, scan = false }: { papers: boolean; /** They have a session today that is not OPD and can be scanned. */ scan?: boolean }) {
  const items = QUICK.filter((q) => (q.needs === "papers" ? papers : q.needs === "scan" ? scan : true));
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
