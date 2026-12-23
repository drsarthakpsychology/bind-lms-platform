import Link from "next/link";

import { PersonPhoto } from "@/components/person/person-photo";
import { cn } from "@/lib/utils";

/**
 * A student's name as a link to their page. Inside the clinic it opens the
 * Clinic tab (attendance, leave, OPD days, case counts) for the cohort on
 * screen, so every clinic list is one tap from the whole record.
 */

export type StudentTab = "overview" | "clinic" | "access" | "activity" | "credentials" | "messages";

export function studentHref(userId: string, opts?: { tab?: StudentTab; cohort?: string | null }): string {
  const p = new URLSearchParams();
  if (opts?.tab && opts.tab !== "overview") p.set("tab", opts.tab);
  if (opts?.cohort) p.set("cohort", opts.cohort);
  const s = p.toString();
  return `/admin/students/${userId}${s ? `?${s}` : ""}`;
}

export const studentLinkClass = "font-semibold text-foreground underline-offset-4 outline-none [overflow-wrap:anywhere] hover:underline focus-visible:underline";

export function StudentLink({ userId, cohort, tab = "clinic", className, children }: { userId: string; cohort?: string | null; tab?: StudentTab; className?: string; children: React.ReactNode }) {
  return (
    <Link href={studentHref(userId, { tab, cohort })} className={cn(studentLinkClass, className)}>
      <PersonPhoto id={userId} name={null} onlyPhoto className="mr-2 size-7 align-middle" />
      {children}
    </Link>
  );
}
