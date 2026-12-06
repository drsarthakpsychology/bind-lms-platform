"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";
import { fieldClass, primaryButton, quietButton, Section } from "@/components/ds";
import type { Practical, ReportSection, ReportText, RunSummary } from "@/lib/lab/practical";
import { clippedSections, EMPTY_REPORT, gradeReport, REPORT_LIMITS, reportAsText, RUBRIC, SECTIONS, wordCount, type ReportGrade, type RubricGroup } from "@/lib/lab/report";
import { cn } from "@/lib/utils";

/**
 * Stage 6: the lab report. Four short sections written by the student and
 * checked against a rubric they can see from the start. The check is
 * rule-based and says what it cannot judge.
 */

const GROUPS: RubricGroup[] = ["Structure", "Numbers", "Conclusion"];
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

export function ReportStage({ title, practical, summary, onChecked, children }: Props) {
  const text = useDraft(practical.id);
  const [grade, setGrade] = React.useState<ReportGrade | null>(null);
  const [copied, setCopied] = React.useState(false);
  const numbers = practical.report.numbers(summary);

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

      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          {SECTIONS.map((sec) => {
            const n = wordCount(text[sec.id]);
            return (
              <div key={sec.id} className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={`lab-report-${sec.id}`} className="type-h3">
                  {sec.title}
                </label>
                <p id={`lab-report-${sec.id}-guide`} className="type-small text-muted-foreground">
                  {practical.report.guide[sec.id]}
                </p>
                <textarea id={`lab-report-${sec.id}`} aria-describedby={`lab-report-${sec.id}-guide`} rows={sec.id === "aim" ? 3 : 6} value={text[sec.id]} onChange={(e) => set(sec.id, e.target.value)} className={cn(fieldClass, sec.id === "aim" ? "min-h-24" : "min-h-40")} />
                <p className="type-caption type-num text-muted-foreground">
                  {n} {n === 1 ? "word" : "words"}. Aim for {sec.minWords} or more.
                </p>
              </div>
            );
          })}
          {clippedSections(text).length ? (
            <p className="type-small font-semibold" role="status">
              {clippedSections(text).map((id) => SECTIONS.find((s) => s.id === id)?.title).join(", ")}: this is longer than can be kept with your record, so only the first part is saved there. The full text stays on this device. Copy the report to keep all of it.
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={primaryButton} onClick={check}>
              {grade ? "Check again" : "Check my report"}
            </button>
            <button type="button" className={quietButton} onClick={copy}>
              {copied ? "Copied" : "Copy the report"}
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-24">
          <Section title="Your numbers">
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 type-small type-num">
              {numbers.map((n) => (
                <React.Fragment key={n.label}>
                  <dt className="text-muted-foreground">{n.label}</dt>
                  <dd className="text-right font-bold">{n.value.toFixed(n.dp)}</dd>
                </React.Fragment>
              ))}
            </dl>
            {summary.mode !== "timed" ? <p className="type-small text-muted-foreground">{summary.mode === "sample" ? "From the sample data set. Say so in your method." : "From your untimed run. Say so in your method."}</p> : null}
          </Section>

          <Section title={grade ? `Rubric: ${grade.met} of ${grade.total} met` : "What the check looks for"}>
            <div className="flex flex-col gap-4" aria-live="polite">
              {GROUPS.map((g) => (
                <div key={g} className="space-y-1.5">
                  <p className="type-caption text-muted-foreground">{g}</p>
                  <ul className="space-y-2">
                    {RUBRIC.filter((r) => r.group === g).map((r) => {
                      const got = grade?.items.find((i) => i.id === r.id);
                      return (
                        <li key={r.id} className="flex gap-2 type-small">
                          {got?.met ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-status-success-fg" /> : <Minus aria-hidden className={cn("mt-0.5 size-4 shrink-0", got ? "text-status-alert-fg" : "text-muted-foreground")} />}
                          <span className="min-w-0">
                            <span className="font-semibold">{r.label}</span>
                            {r.id === "conclusion" ? <span className="block text-muted-foreground">{practical.report.basis}</span> : null}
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
                </div>
              ))}
              <p className="type-small text-muted-foreground">{REPORT_LIMITS}</p>
            </div>
          </Section>
        </div>
      </div>

      {grade ? children : null}
    </div>
  );
}
