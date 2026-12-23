"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";
import { fieldClass, primaryButton, quietButton, Section } from "@/components/ds";
import type { Practical, ReportSection, ReportText, RunSummary } from "@/lib/lab/practical";
import { clippedSections, EMPTY_REPORT, gradeReport, REPORT_LIMITS, reportAsText, RUBRIC, RUBRIC_SECTION, SECTIONS, unitOf, wordCount, type ReportGrade } from "@/lib/lab/report";
import { cn } from "@/lib/utils";

/**
 * Stage 6: the lab report. Four short sections, written one at a time, each
 * with what the check looks for under its box. The student's numbers sit in
 * the Results step, where they are needed. The check is
 * rule-based and says what it cannot judge.
 */

const KEY = (exp: string) => `vibha-lab-report-v1:${exp}`;

/* The draft lives on this device, so a half-written report survives a reload. */
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: ReportText }>();

function readDraft(exp: string): ReportText {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY(exp));
  } catch {
    /* storage blocked: the draft lives in memory only */
    raw = cache.get(exp)?.raw ?? null;
  }
  const hit = cache.get(exp);
  if (hit && hit.raw === raw) return hit.value;
  let value = EMPTY_REPORT;
  try {
    const p = raw ? (JSON.parse(raw) as Partial<ReportText>) : {};
    value = { aim: String(p.aim ?? ""), method: String(p.method ?? ""), results: String(p.results ?? ""), discussion: String(p.discussion ?? "") };
  } catch {
    /* an unreadable draft starts empty */
  }
  cache.set(exp, { raw, value });
  return value;
}

function writeDraft(exp: string, value: ReportText) {
  const raw = JSON.stringify(value);
  cache.set(exp, { raw, value });
  try {
    window.localStorage.setItem(KEY(exp), raw);
  } catch {
    /* storage blocked */
  }
  listeners.forEach((l) => l());
}

function useDraft(exp: string): ReportText {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => readDraft(exp),
    () => EMPTY_REPORT,
  );
}

type Props = {
  title: string;
  practical: Practical;
  summary: RunSummary;
  onChecked: (grade: ReportGrade, text: ReportText) => void;
  /** What comes after a checked report (background reading, the way back). */
  children?: React.ReactNode;
};

const met = (g: ReportGrade, id: string) => g.items.find((i) => i.id === id)?.met === true;

/** Rubric lines: what the check looks for, and after a check whether it was found and what to do. */
function Rubric({ rows, grade, basis }: { rows: typeof RUBRIC; grade: ReportGrade | null; basis?: string }) {
  return (
    <ul className="space-y-2" aria-label="What the check looks for">
      {rows.map((r) => {
        const got = grade?.items.find((i) => i.id === r.id);
        return (
          <li key={r.id} className="flex gap-2 type-small">
            {got?.met ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-status-success-fg" /> : <Minus aria-hidden className={cn("mt-0.5 size-4 shrink-0", got ? "text-status-alert-fg" : "text-muted-foreground")} />}
            <span className="min-w-0">
              <span className="font-semibold">{r.label}</span>
              {r.id === "conclusion" && basis ? <span className="block text-muted-foreground">{basis}</span> : null}
              {got ? (
                <span className={cn("block", !got.met && "text-status-alert-fg")}>
                  <span className="sr-only">{got.met ? "Met. " : "Not met. "}</span>
                  {got.feedback}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function ReportStage({ title, practical, summary, onChecked, children }: Props) {
  const text = useDraft(practical.id);
  const [grade, setGrade] = React.useState<ReportGrade | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const numbers = practical.report.numbers(summary);
  const sec = SECTIONS[at];
  const last = at === SECTIONS.length - 1;
  const n = wordCount(text[sec.id]);

  function open(k: number) {
    setAt(k);
    requestAnimationFrame(() => box.current?.focus());
  }

  function set(id: ReportSection, value: string) {
    writeDraft(practical.id, { ...text, [id]: value });
  }

  function check() {
    const g = gradeReport(text, practical.report, summary);
    setGrade(g);
    onChecked(g, text);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(reportAsText(title, text));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="space-y-2">
        <h2 className="type-h2">Lab report</h2>
        <p className="max-w-[65ch] type-body text-muted-foreground">Four short sections, in your own words.</p>
      </div>

      <div className="flex max-w-[65ch] min-w-0 flex-col gap-6">
        <nav aria-label="Sections of the report" className="grid grid-cols-4 gap-1.5">
          {SECTIONS.map((x, k) => {
            const written = wordCount(text[x.id]) >= x.minWords;
            return (
              <button
                key={x.id}
                type="button"
                aria-current={k === at ? "step" : undefined}
                onClick={() => open(k)}
                className={cn("flex min-h-11 min-w-0 flex-col justify-end gap-1.5 text-left type-small outline-none focus-visible:ring-2 focus-visible:ring-ring", k === at ? "font-bold" : "text-muted-foreground")}
              >
                <span className="flex min-w-0 items-center gap-1">
                  <span className="truncate">{x.title}</span>
                  {written ? <Check aria-label="written" className="size-3.5 shrink-0" /> : null}
                </span>
                <span aria-hidden className={cn("h-1 rounded-full", k === at ? "bg-foreground" : written ? "bg-primary" : "bg-[var(--ds-hairline)]")} />
              </button>
            );
          })}
        </nav>

        {sec.id === "results" ? (
          <Section title="Your numbers">
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 type-small type-num">
              {numbers.map((x) => (
                <React.Fragment key={x.label}>
                  <dt className="text-muted-foreground">{x.label}</dt>
                  <dd className="text-right font-bold">
                    {x.value.toFixed(x.dp)}
                    {unitOf(x.label)}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
            <p className="type-small">{practical.data(summary).reading}</p>
          </Section>
        ) : null}

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`lab-report-${sec.id}`} className="type-h3">
            {sec.title}
          </label>
          <p id={`lab-report-${sec.id}-guide`} className="type-small text-muted-foreground">
            {practical.report.guide[sec.id]}
            {sec.id === "method" && summary.mode !== "timed" ? (summary.mode === "sample" ? " Your numbers come from the sample data set: say so here." : " Your numbers come from your untimed run: say so here.") : null}
          </p>
          <textarea key={sec.id} ref={box} id={`lab-report-${sec.id}`} aria-describedby={`lab-report-${sec.id}-guide`} rows={sec.id === "aim" ? 3 : 6} value={text[sec.id]} onChange={(e) => set(sec.id, e.target.value)} className={cn(fieldClass, sec.id === "aim" ? "min-h-24" : "min-h-40")} />
          <p className="type-caption type-num text-muted-foreground">
            {n} {n === 1 ? "word" : "words"}. Aim for {sec.minWords} or more.
          </p>
        </div>

        <Rubric rows={RUBRIC.filter((r) => RUBRIC_SECTION[r.id] === sec.id)} grade={grade} basis={practical.report.basis} />

        {clippedSections(text).length ? (
          <p className="type-small font-semibold" role="status">
            {clippedSections(text).map((id) => SECTIONS.find((s) => s.id === id)?.title).join(", ")}: this is longer than can be kept with your record, so only the first part is saved there. The full text stays on this device. Copy the report to keep all of it.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          {last || grade ? (
            <button type="button" className={primaryButton} onClick={check}>
              {grade ? "Check again" : "Check my report"}
            </button>
          ) : (
            <button type="button" className={primaryButton} onClick={() => open(at + 1)}>
              Next: {SECTIONS[at + 1].title}
            </button>
          )}
          {last || grade ? (
            <button type="button" className={quietButton} onClick={copy}>
              {copied ? "Copied" : "Copy the report"}
            </button>
          ) : null}
        </div>

        {grade ? (
          <Section title={`${grade.met} of ${grade.total} met`}>
            <div className="flex flex-col gap-4" aria-live="polite">
              <Rubric rows={[...RUBRIC].sort((a, b) => Number(met(grade, a.id)) - Number(met(grade, b.id)))} grade={grade} />
              <p className="type-small text-muted-foreground">{REPORT_LIMITS}</p>
            </div>
          </Section>
        ) : null}
      </div>

      {grade ? children : null}
    </div>
  );
}
