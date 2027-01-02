"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";

import { cases } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { queueKey, typingIn } from "@/components/admin/queue-nav";
import type { ClinicOpdFileLink } from "@/lib/app-api/contract";
import type { ClinicAttendanceRow } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Notice, btn } from "../../_v2/kit";

const WIDE = "(min-width: 80rem)";
/** 1280px and up: the PDF opens beside the names. False on the server, so phones never draw it. */
export function useDeskWide(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia?.(WIDE);
      m?.addEventListener("change", cb);
      return () => m?.removeEventListener("change", cb);
    },
    () => Boolean(window.matchMedia?.(WIDE).matches),
    () => false,
  );
}

type Row = Pick<ClinicAttendanceRow, "userId" | "visit">;
export type DeskFile = { paperId: string; name: string | null; caseNo?: number | null };
/** The PDFs a student sent for this day, case 1 first as the server gives them. */
export const filesOf = (r: Row): DeskFile[] => {
  const v = r.visit;
  // Went and got no case: there is nothing to open.
  if (v?.noCase) return [];
  return v && v.files.length > 1 ? v.files.map((f) => ({ paperId: f.paperId, name: f.name, caseNo: f.caseNo })) : v?.paperId ? [{ paperId: v.paperId, name: null }] : [];
};
/** "3 cases"; says so when there are fewer PDFs than cases, because each case has its own. */
export const sentWords = (n: number, files: number): string => `${cases(n)}${files && files < n ? `, only ${files} ${files === 1 ? "PDF" : "PDFs"}` : ""}`;
const waiting = (r: Row) => r.visit?.state === "waiting" && Boolean(r.visit.paperId);

/** The one to look at after this one is decided: the next that waits, going round once. Null when none waits. */
export function nextWaiting(rows: readonly Row[], doneId: string, saving: { has: (id: string) => boolean } = new Set<string>()): string | null {
  const at = rows.findIndex((r) => r.userId === doneId);
  const round = [...rows.slice(at + 1), ...rows.slice(0, Math.max(0, at))];
  return round.find((r) => waiting(r) && !saving.has(r.userId))?.userId ?? null;
}

/** J and K: the student with a PDF after or before this one, stopping at the ends. */
export function stepFrom(rows: readonly Row[], id: string | null, dir: "next" | "prev"): string | null {
  const list = rows.filter((r) => filesOf(r).length);
  const at = list.findIndex((r) => r.userId === id);
  if (at < 0) return list[0]?.userId ?? null;
  return list[at + (dir === "next" ? 1 : -1)]?.userId ?? null;
}

export function useDeskKeys(on: boolean, move: (dir: "next" | "prev") => void) {
  const ref = React.useRef(move);
  React.useEffect(() => {
    ref.current = move;
  });
  React.useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || typingIn(e.target)) return;
      if (document.querySelector('[role="dialog"], [role="menu"]')) return;
      const dir = queueKey(e);
      if (!dir) return;
      e.preventDefault();
      ref.current(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);
}

type LinkFn = (paperId: string) => Promise<Res<ClinicOpdFileLink>>;

/** One PDF in the page. The address is the same short private link the new tab uses, asked for when it is shown. */
function Pdf({ paperId, title, link }: { paperId: string; title: string; link: LinkFn }) {
  const [got, setGot] = React.useState<{ url?: string; error?: string }>({});
  const [again, setAgain] = React.useState(0);
  const ask = React.useRef(link);
  React.useEffect(() => {
    ask.current = link;
  });
  React.useEffect(() => {
    let live = true;
    ask.current(paperId)
      .catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }))
      .then((r) => {
        if (live) setGot(r.ok ? { url: r.data.url } : { error: r.error });
      });
    return () => {
      live = false;
    };
  }, [paperId, again]);
  const box = "h-[max(24rem,calc(100dvh-var(--top-h)-17rem))] w-full rounded-md";
  if (got.error)
    return (
      <div className="flex flex-col items-start gap-3">
        <Notice tone="alert">{got.error}</Notice>
        <button
          type="button"
          className={btn.quiet}
          onClick={() => {
            setGot({});
            setAgain((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  return got.url ? <iframe title={title} src={got.url} className={cn(box, "border border-[var(--ds-card-line)] bg-[var(--ds-tint)]")} /> : <div aria-busy className={cn(box, "animate-pulse bg-[var(--ds-tint)] motion-reduce:animate-none")} />;
}

/**
 * The right side of the OPD session page on a computer: the chosen student's
 * PDF, and the decision above it. J and K move between students.
 */
export function PdfDesk({ name, detail, files, link, onNewTab, children }: { name: string; detail: string; files: DeskFile[]; link: LinkFn; onNewTab: (paperId: string) => void; children: React.ReactNode }) {
  const [at, setAt] = React.useState(0);
  const file = files[Math.min(at, files.length - 1)]!;
  return (
    <section aria-label={`Cases of ${name}`} className="sticky top-[calc(var(--top-h)+1rem)] flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0" aria-live="polite">
          <h2 className="type-h3 [overflow-wrap:anywhere]">{name}</h2>
          {detail ? <p className="type-small text-muted-foreground type-num">{detail}</p> : null}
        </div>
        <button type="button" className={btn.ghost} onClick={() => onNewTab(file.paperId)}>
          <ExternalLink aria-hidden /> New tab
        </button>
      </div>
      {/* Above the PDF, so the answer is on the screen without scrolling. */}
      {children}
      {files.length > 1 ? (
        <span role="group" aria-label="Cases" className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <button key={f.paperId} type="button" aria-pressed={f === file} title={f.name ?? undefined} className={cn(btn.ghost, f === file && "bg-[var(--ds-tint)] text-foreground")} onClick={() => setAt(i)}>
              Case {f.caseNo ?? i + 1}
            </button>
          ))}
        </span>
      ) : null}
      <Pdf key={file.paperId} paperId={file.paperId} title={`The PDF of ${name}`} link={link} />
      <p className="type-caption text-muted-foreground">J next, K back</p>
    </section>
  );
}
