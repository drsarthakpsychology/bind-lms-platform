import Link from "next/link";
import { EmptyLine, PageFrame, BackLink } from "@/components/ds";
import { AdminStudentMenu } from "./record-more";
import { RecordButtons } from "./record-buttons";
import type { TodayRecord } from "@/lib/app-api/contract-today";
import { dayTitle, whenWords } from "./record-words";

/** One thing a student asked, and how it stands: who, what, when, the decision with its name and time, the note. */
export function RecordBody({ r, canWrite, no }: { r: TodayRecord; canWrite: boolean; /** Opened with "Decline": the reason is open. */ no?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        {r.what ? <p className="type-body [overflow-wrap:anywhere]">{r.what}</p> : null}
        {r.words ? <p className="type-reading whitespace-pre-line italic [overflow-wrap:anywhere]">“{r.words}”</p> : null}
        {r.askedAt ? <p className="type-small text-muted-foreground">{whenWords(r.askedAt)}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-t border-[var(--ds-hairline)] pt-4">
        <p className="type-body font-semibold [overflow-wrap:anywhere]">{r.state === "waiting" ? "This still waits for an answer." : [r.line, r.at ? whenWords(r.at) : null].filter(Boolean).join(" ")}</p>
        {r.note ? <p className="type-body whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">{r.note}</p> : null}
      </div>
      <RecordButtons recordKey={r.key} state={r.state} web={r.web} name={r.who?.name ?? null} here={canWrite && /^(leave|range|online):/.test(r.key)} change={canWrite && r.change ? { tells: r.change.tells } : null} open={no} />
    </div>
  );
}

/** The page of one record. */
export function RecordPageView({ r, canWrite, no, back }: { r: TodayRecord | undefined; canWrite: boolean; no?: boolean; back: { href: string; label: string } }) {
  return (
    <PageFrame width="reading" className="gap-4">
      <div className="flex min-w-0 items-center justify-between gap-4">
        <BackLink href={back.href}>{back.label}</BackLink>
        {r?.who ? <AdminStudentMenu userId={r.who.userId} name={r.who.name} /> : null}
      </div>
      {r ? (
        <>
          <h1 className="type-h1 [overflow-wrap:anywhere]">{r.title}</h1>
          <RecordBody r={r} canWrite={canWrite} no={no} />
        </>
      ) : (
        <EmptyLine title="This was deleted">Nothing is left to do here.</EmptyLine>
      )}
    </PageFrame>
  );
}

/** Lines with a small word at the right: the things of one notice, or Done. */
export function RecordList({ records, grouped, label }: { records: readonly TodayRecord[]; /** With Today, Yesterday and so on above, and who decided. */ grouped?: boolean; label: string }) {
  const groups: { title: string; rows: TodayRecord[] }[] = [];
  for (const r of records) {
    const title = grouped ? dayTitle(r.at ?? r.askedAt) : "";
    if (groups.at(-1)?.title !== title) groups.push({ title, rows: [] });
    groups.at(-1)!.rows.push(r);
  }
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {groups.map((g) => (
        <section key={g.title} className="flex min-w-0 flex-col gap-2">
          {g.title ? <h2 className="type-small font-semibold text-muted-foreground">{g.title}</h2> : null}
          <ul aria-label={g.title || label} className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {g.rows.map((r) => (
              <li key={r.key} className="min-w-0">
                <Link href={recordHref(r)} prefetch={false} className="-mx-2 flex min-h-14 min-w-0 items-start justify-between gap-4 rounded-lg px-2 py-3 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="type-body font-medium [overflow-wrap:anywhere]">{r.title}</span>
                    <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{[grouped ? r.line : r.what, r.at ? whenWords(r.at) : null].filter(Boolean).join(grouped ? " " : ". ")}</span>
                  </span>
                  <span className="shrink-0 type-small font-semibold">{r.word}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
export const recordHref = (r: Pick<TodayRecord, "key" | "kind" | "web">) => (r.kind === "doubt" || r.kind === "concern" ? (r.web ?? "/admin/doubts") : `/notifications/record?key=${encodeURIComponent(r.key)}`);
