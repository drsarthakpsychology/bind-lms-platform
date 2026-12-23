"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { QueueNav } from "@/components/admin/queue-nav";
import { Fold, chipClass, chipRow } from "@/components/ds/parts";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { dayShort } from "@/components/clinic/format";
import { pdfCheckLines } from "@/lib/privacy/patient-details";
import type { ClinicMyOpdCases, ClinicOpdAdminPaper, ClinicOpdAdminPapers, ClinicOpdMissingPaper, ClinicOpdOldPapers } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Facts, Field, Notice, Status, btn, control } from "../../_v2/kit";
import { failText, type PapersActions } from "./board-actions";
import { whenText } from "./board-logic";
import { OfflineCases } from "./board-student";
import { KIND_LABEL, PAPER_FILTERS, SOURCE_LABEL, decidable, missingState, noteNeeded, paperStatus, papersHref, sizeText } from "./papers-logic";

type Filters = { cohort: string; show: string; from: string | null; to: string | null };

/* ------------------------------------------------------------------ list */

export function PapersList({ data, filters, initialQuery, today }: { data: ClinicOpdAdminPapers; filters: Filters; initialQuery?: string | null; today: string }) {
  const router = useRouter();
  const missing = React.useMemo(() => data.missing ?? [], [data.missing]);
  const find = useListFind({ items: data.papers, person: (p: ClinicOpdAdminPaper) => ({ name: p.name, roll: p.roll }), initial: { query: initialQuery } });
  const missFind = React.useMemo(() => {
    const q = find.query.trim().toLowerCase();
    return q ? missing.filter((m) => `${m.name ?? ""} ${m.roll ?? ""}`.toLowerCase().includes(q)) : missing;
  }, [missing, find.query]);
  const [from, setFrom] = React.useState(filters.from ?? "");
  const [to, setTo] = React.useState(filters.to ?? "");
  const showMissing = filters.show === "missing" || filters.show === "all";
  const showPapers = filters.show !== "missing";

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <nav aria-label="Show" className={chipRow}>
        {PAPER_FILTERS.map((f) => {
          const n = f.id === "all" ? null : (data.counts?.[f.id] ?? null);
          return (
            <Link key={f.id} href={papersHref({ ...filters, show: f.id })} aria-current={filters.show === f.id ? "page" : undefined} className={chipClass(filters.show === f.id)}>
              {f.label}
              {n !== null ? <span className="ml-1.5 type-num opacity-80">{n}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="flex min-w-0 flex-col gap-2">
        <ListFinder {...find.bar} total={data.papers.length + (showMissing ? missing.length : 0)} shown={find.rows.length + (showMissing ? missFind.length : 0)} label="Find a student" sticky noun={{ one: "paper", many: "papers" }} />
        <Fold title={filters.from || filters.to ? `Dates: ${filters.from ? dayShort(filters.from) : "any"} to ${filters.to ? dayShort(filters.to) : "any"}` : "Filter by visit date"}>
          <form
            className="flex min-w-0 flex-wrap items-end gap-2 py-2"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(papersHref({ ...filters, from: from || null, to: to || null }));
            }}
          >
            <Field label="From">
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={cn(control, "w-44")} />
            </Field>
            <Field label="To">
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={cn(control, "w-44")} />
            </Field>
            <button type="submit" className={btn.quiet}>
              Show
            </button>
            {filters.from || filters.to ? (
              <Link href={papersHref({ ...filters, from: null, to: null })} className={btn.ghost}>
                Any date
              </Link>
            ) : null}
          </form>
        </Fold>
      </div>

      {showPapers ? (
        find.rows.length ? (
          <ul aria-label="Papers" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {find.rows.map((p) => (
              <PaperRow key={p.id} p={p} href={papersHref({ ...filters, paper: p.id, q: find.query.trim() || null })} today={today} />
            ))}
          </ul>
        ) : (
          <Empty>{data.papers.length ? "No paper matches. Clear the search." : filters.show === "waiting" ? "Nothing to review. New papers show here." : "No papers here."}</Empty>
        )
      ) : null}
      {data.cursor && showPapers ? <p className="type-small text-muted-foreground">Showing the newest {data.papers.length}. Narrow by date to see older ones.</p> : null}

      {showMissing ? (
        <Block title="Missing papers" count={missFind.length}>
          {missFind.length ? (
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {missFind.map((m) => (
                <MissingRow key={`${m.caseId}|${m.kind}`} m={m} />
              ))}
            </ul>
          ) : (
            <Empty>No missing papers.</Empty>
          )}
        </Block>
      ) : null}
    </div>
  );
}

function PaperRow({ p, href, today }: { p: ClinicOpdAdminPaper; href: string; today: string }) {
  const st = paperStatus(p);
  return (
    <li>
      <Link href={href} className="group/row flex min-h-14 min-w-0 items-center gap-3 py-2.5 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring md:px-1">
        <span className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
          <span className="min-w-0">
            <span className="block type-small font-semibold [overflow-wrap:anywhere]">{p.name ?? "Student"}</span>
            <span className="block type-caption text-muted-foreground">{[p.roll, KIND_LABEL[p.kind], p.version > 1 ? `version ${p.version}` : ""].filter(Boolean).join(" · ")}</span>
          </span>
          <span className="type-small">
            Visit {dayShort(p.caseDate)}
            <span className="text-muted-foreground"> · {SOURCE_LABEL[p.caseSource]}</span>
          </span>
          <span className="flex min-w-0 flex-wrap items-center gap-x-3">
            <Status tone={st.tone}>{st.text}</Status>
            {p.late ? <Status tone="warn">Late</Status> : null}
            {p.check?.found.length || p.check?.scan ? <Status tone="warn">{p.check.found.length ? "Please look" : "Scan, please look"}</Status> : null}
            {p.uploadedAt ? <span className="type-caption text-muted-foreground">{whenText(p.uploadedAt, today)}</span> : null}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-hover/row:translate-x-0.5" />
      </Link>
    </li>
  );
}

function MissingRow({ m }: { m: ClinicOpdMissingPaper }) {
  const st = missingState(m.state, m.dueOn);
  return (
    <li className="grid min-h-12 min-w-0 gap-x-6 gap-y-0.5 py-2.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
      <span className="min-w-0">
        <span className="block type-small font-semibold [overflow-wrap:anywhere]">{m.name ?? "Student"}</span>
        <span className="block type-caption text-muted-foreground">{[m.roll, KIND_LABEL[m.kind]].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="type-small">
        Visit {dayShort(m.caseDate)}
        <span className="text-muted-foreground"> · {SOURCE_LABEL[m.caseSource]}</span>
      </span>
      <Status tone={st.tone}>{st.text}</Status>
    </li>
  );
}

/* ---------------------------------------------------------------- review */

export function PaperReview({ paper, list, filters, query, write, actions, today }: { paper: ClinicOpdAdminPaper; list: ClinicOpdAdminPaper[]; filters: Filters; query: string | null; write: boolean; actions: PapersActions; today: string }) {
  const router = useRouter();
  const i = list.findIndex((p) => p.id === paper.id);
  const href = (id: string | null) => papersHref({ ...filters, paper: id, q: query });
  const prev = i > 0 ? href(list[i - 1].id) : null;
  const next = i >= 0 && i < list.length - 1 ? href(list[i + 1].id) : null;
  const back = papersHref({ ...filters, q: query });
  const [note, setNote] = React.useState(paper.reviewNote ?? "");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [link, setLink] = React.useState<{ url: string | null; error: string | null }>({ url: null, error: null });
  const left = list.filter((p) => p.status === "submitted" || p.status === "under_review").length;

  React.useEffect(() => {
    let live = true;
    actions.link(paper.id, false).then(
      (r) => live && setLink(r.ok ? { url: r.data.url, error: null } : { url: null, error: failText(r) }),
      () => live && setLink({ url: null, error: "Could not open the paper. Check your connection and reload." }),
    );
    return () => {
      live = false;
    };
  }, [actions, paper.id]);

  async function decide(decision: "approve" | "changes" | "reject") {
    if (noteNeeded(decision) && !note.trim()) return setErr(decision === "changes" ? "Write what the student should change." : "Write why the paper is not accepted.");
    setErr(null);
    setBusy(decision);
    const r = await actions.review(paper.id, { decision, ...(note.trim() ? { note: note.trim() } : {}) });
    setBusy(null);
    if (!r.ok) return setErr(failText(r));
    toast.success(decision === "approve" ? `Accepted. ${paper.name ?? "The student"} was told.` : decision === "changes" ? `Sent back for changes. ${paper.name ?? "The student"} was told.` : `Marked not accepted. ${paper.name ?? "The student"} was told.`);
    router.push(next ?? back);
    router.refresh();
  }

  async function download() {
    const r = await actions.link(paper.id, true);
    if (!r.ok) return void toast.error(failText(r));
    window.location.assign(r.data.url);
  }

  const st = paperStatus(paper);
  return (
    <div className="flex min-h-[70vh] min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={back} className="-ml-1 inline-flex min-h-11 items-center px-1 type-small font-semibold text-muted-foreground hover:text-foreground lg:min-h-8">
            <span aria-hidden>←</span>&nbsp;All papers
          </Link>
          <h2 className="type-h2 [overflow-wrap:anywhere]">{paper.name ?? "Student"}</h2>
          <p className="type-small text-muted-foreground">
            {KIND_LABEL[paper.kind]}, visit {dayShort(paper.caseDate)}
            {paper.version > 1 ? `, version ${paper.version}` : ""}
          </p>
        </div>
        <span className="flex flex-wrap gap-2">
          {link.url ? (
            <a href={link.url} target="_blank" rel="noreferrer noopener" className={btn.quiet}>
              <ExternalLink aria-hidden /> Open in a new tab
            </a>
          ) : null}
          <button type="button" className={btn.quiet} onClick={() => void download()}>
            <Download aria-hidden /> Download
          </button>
        </span>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {link.error ? <Notice tone="alert">{link.error}</Notice> : null}
          {link.url ? (
            <iframe title={`${KIND_LABEL[paper.kind]} of ${paper.name ?? "the student"}`} src={link.url} className="h-[70vh] w-full rounded-md border border-[var(--ds-card-line)] bg-[var(--ds-tint)]" />
          ) : !link.error ? (
            <div aria-busy className="h-[70vh] w-full animate-pulse rounded-md bg-[var(--ds-tint)] motion-reduce:animate-none" />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          {pdfCheckLines(paper.check).map((l) => (
            <Status key={l} tone="warn">{l}</Status>
          ))}
          <Facts
            items={[
              { label: "State", value: <Status tone={st.tone}>{st.text}</Status> },
              { label: "Uploaded", value: paper.uploadedAt ? `${whenText(paper.uploadedAt, today)}${paper.late ? ", late" : ""}` : "Not yet" },
              { label: "Due", value: paper.dueOn ? dayShort(paper.dueOn) : "No due date" },
              { label: "Case", value: SOURCE_LABEL[paper.caseSource] },
              { label: "Size", value: sizeText(paper.bytes) || "Unknown" },
              ...(paper.reviewer ? [{ label: "Reviewed by", value: paper.reviewer }] : []),
            ]}
          />
          {paper.reviewNote && paper.status !== "submitted" && paper.status !== "under_review" ? <p className="type-small [overflow-wrap:anywhere]">Note sent: {paper.reviewNote}</p> : null}
          {write ? <Relink paper={paper} cohortId={filters.cohort} actions={actions} /> : null}
          {write ? <OfflineCases userId={paper.userId} cohortId={filters.cohort} actions={actions} after={() => router.refresh()} /> : null}
        </div>
      </div>

      <QueueNav
        prevHref={prev}
        nextHref={next}
        position={i + 1}
        total={list.length}
        left={left ? `${left} to review` : undefined}
        note={
          err ? (
            <p role="alert" className="type-small text-status-alert-fg">
              {err}
            </p>
          ) : null
        }
      >
        {write && decidable(paper) ? (
          <>
            <label className="sr-only" htmlFor="paper-note">
              Note for the student
            </label>
            <input id="paper-note" type="text" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Note for the student" className={cn(control, "w-full sm:w-72")} />
            <button type="button" className={btn.primary} disabled={busy !== null} onClick={() => void decide("approve")}>
              {busy === "approve" ? "Accepting" : "Accept"}
            </button>
            <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void decide("changes")}>
              {busy === "changes" ? "Sending" : "Ask for changes"}
            </button>
            <button type="button" className={btn.danger} disabled={busy !== null} onClick={() => void decide("reject")}>
              {busy === "reject" ? "Saving" : "Not accepted"}
            </button>
          </>
        ) : null}
      </QueueNav>
    </div>
  );
}

function Relink({ paper, cohortId, actions }: { paper: ClinicOpdAdminPaper; cohortId: string; actions: PapersActions }) {
  const router = useRouter();
  const [cases, setCases] = React.useState<ClinicMyOpdCases["cases"] | null>(null);
  const [pick, setPick] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  async function load() {
    if (cases) return;
    const r = await actions.casesOf(cohortId, paper.userId);
    if (!r.ok) return setErr(failText(r));
    setCases(r.data.cases.filter((c) => c.id !== paper.caseId && c.completion !== "void"));
  }
  return (
    <details className="min-w-0 border-y border-[var(--ds-hairline)]" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && void load()}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center type-small font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">Belongs to another case</summary>
      <form
        className="flex min-w-0 flex-col gap-2 pb-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!pick) return setErr("Pick the case this paper belongs to.");
          setBusy(true);
          const r = await actions.relink(paper.id, { caseId: pick });
          setBusy(false);
          if (!r.ok) return setErr(failText(r));
          setErr(null);
          toast.success(`Moved to the case of ${dayShort(r.data.caseDate)}.`);
          router.refresh();
        }}
      >
        {cases === null && !err ? <p className="type-small text-muted-foreground">Loading</p> : null}
        {cases && !cases.length ? <p className="type-small text-muted-foreground">This student has no other case.</p> : null}
        {cases?.length ? (
          <>
            <label className="sr-only" htmlFor={`relink-${paper.id}`}>
              Case
            </label>
            <select id={`relink-${paper.id}`} value={pick} onChange={(e) => setPick(e.target.value)} className={control}>
              <option value="">Pick a case</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {dayShort(c.date)}, {SOURCE_LABEL[c.source]}
                  {c.label ? `, ${c.label}` : ""}
                </option>
              ))}
            </select>
            <button type="submit" className={btn.quiet} disabled={busy}>
              {busy ? "Moving" : "Move paper"}
            </button>
          </>
        ) : null}
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : null}
      </form>
    </details>
  );
}

/* ------------------------------------------------------- remove old papers */

export function RemoveOldPapers({ cohortId, actions }: { cohortId: string; actions: Pick<PapersActions, "oldPapers" | "removeOld"> }) {
  const router = useRouter();
  const [info, setInfo] = React.useState<ClinicOpdOldPapers | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [ask, setAsk] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  async function load() {
    const r = await actions.oldPapers(cohortId);
    if (!r.ok) return setErr(failText(r));
    setErr(null);
    setInfo(r.data);
  }
  async function remove() {
    if (!info) return;
    setBusy(true);
    const r = await actions.removeOld(cohortId, info.count);
    setBusy(false);
    setAsk(false);
    if (!r.ok) {
      setErr(failText(r));
      return void load();
    }
    toast.success(`${r.data.removed} papers removed.${r.data.failed ? ` ${r.data.failed} could not be removed; press Remove again later.` : ""}`);
    void load();
    router.refresh();
  }
  return (
    <details className="min-w-0 border-y border-[var(--ds-hairline)]" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && !info && void load()}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center type-small font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Remove old papers</summary>
      <div className="flex min-w-0 flex-col gap-2 pb-3 type-small">
        {err ? <p role="alert" className="text-status-alert-fg">{err}</p> : null}
        {!info && !err ? <p className="text-muted-foreground">Loading</p> : null}
        {info ? (
          info.eligible ? (
            <>
              <p>
                {info.count} {info.count === 1 ? "paper is" : "papers are"} kept ({sizeText(info.bytes) || "0 KB"}). This cohort was completed more than 3 years ago, so they may be removed. The record that each paper existed stays.
              </p>
              {info.count ? (
                <div>
                  <button type="button" className={btn.danger} onClick={() => setAsk(true)}>
                    Remove {info.count} {info.count === 1 ? "paper" : "papers"}
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-muted-foreground">{info.removableFrom ? `Papers are kept until ${dayShort(info.removableFrom)}. They can be removed from then on.` : "Papers are kept while the cohort runs and for 3 years after it is completed."}</p>
          )
        ) : null}
      </div>
      <Dialog open={ask} onOpenChange={setAsk}>
        <DialogContent className="max-w-md">
          <DialogTitle>Remove {info?.count} papers?</DialogTitle>
          <DialogDescription>The PDF files are deleted for good. This cannot be undone. The list of who uploaded what stays.</DialogDescription>
          <DialogFooter>
            <button type="button" className={btn.quiet} onClick={() => setAsk(false)}>
              Keep them
            </button>
            <button type="button" className={btn.danger} disabled={busy} onClick={() => void remove()}>
              {busy ? "Removing" : `Remove ${info?.count ?? ""}`}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </details>
  );
}
