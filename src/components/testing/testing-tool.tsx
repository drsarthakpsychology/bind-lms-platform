"use client";

import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { Section } from "@/components/ds";
import { textButton } from "@/components/ds/parts";
import { noteAnswer, useToolHistory } from "@/lib/history/client";
import type { HistoryRow } from "@/lib/history/order";
import { caseProgress } from "@/lib/testing/gate";
import { historyItem, isLocked, type ConvertPublic, type InterpretPublic, type ProtocolPublic, type ToolPublic } from "@/lib/testing/types";
import { cn } from "@/lib/utils";
import { checkAdministration, checkConversion, checkInterpretation, checkReport, checkScoring, loadStep } from "@/app/(dashboard)/practice/testing/actions";
import { Administer } from "./administer";
import { ProtocolScorer } from "./protocol-scorer";
import { ConvertStep } from "./norms-table";
import { ReportWriter } from "./report-writer";

/**
 * One Testing Lab tool: give the test (the script and the checks), then
 * work through filled protocols, each in three steps: score, convert,
 * interpret and report. A step opens once the one before it is marked, on
 * this visit or an earlier one (answer history, tool "testing").
 */

type Step = "score" | "convert" | "report";
const STEPS: { id: Step; label: string }[] = [
  { id: "score", label: "Score" },
  { id: "convert", label: "Convert" },
  { id: "report", label: "Interpret and report" },
];
const LEVEL = { 1: "Starter", 2: "Tricky", 3: "Hard" } as const;

function caseStatus(id: string, history: ReadonlyMap<string, HistoryRow>): { word?: string; note?: string } {
  const p = caseProgress(id, (item) => history.get(item));
  if (p.state === "done") return { word: "Done", note: p.firstReport === false ? "First try: needs work" : undefined };
  return { word: p.state === "started" ? "Started" : undefined };
}

function CaseRun({ toolId, protocol, history, onBack }: { toolId: string; protocol: ProtocolPublic; history: ReadonlyMap<string, HistoryRow>; onBack: () => void }) {
  const [step, setStep] = React.useState<Step>("score");
  const [convert, setConvert] = React.useState<ConvertPublic | null>(null);
  const [interpret, setInterpret] = React.useState<InterpretPublic | null>(null);
  const [missing, setMissing] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState<Step | null>(null);
  // Signed proof from the server that a step was marked; opens the next one even if the history write failed.
  const [passes, setPasses] = React.useState<Partial<Record<"score" | "convert" | "interpret", string>>>({});
  const keepPass = (s: "score" | "convert" | "interpret", pass?: string) => {
    if (pass) setPasses((p) => ({ ...p, [s]: pass }));
  };
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), []);

  const seen = (s: "score" | "convert" | "interpret" | "report") => history.has(historyItem.step(protocol.id, s));
  const open: Record<Step, boolean> = { score: true, convert: Boolean(convert) || seen("score"), report: Boolean(interpret) || seen("convert") };

  const LOCKED: Record<"convert" | "report", string> = {
    convert: "Score this case first. The next step opens once your scoring is checked.",
    report: "Convert the score first. This step opens once that is checked.",
  };

  async function go(s: Step) {
    // The tap answers at once: the step changes now, and a loading line shows while the server replies.
    setMissing(null);
    setStep(s);
    if ((s === "convert" && convert) || (s === "report" && interpret) || s === "score") return;
    setLoading(s);
    try {
      const r = await loadStep(protocol.id, s === "convert" ? "convert" : "interpret", s === "convert" ? passes.score : passes.convert);
      if (r && "sheet" in r) {
        if ("tables" in r.sheet) setConvert(r.sheet);
        else setInterpret(r.sheet);
      } else if (isLocked(r)) setMissing(LOCKED[s]);
      else setMissing("error");
    } catch {
      setMissing("error");
    } finally {
      setLoading(null);
    }
  }

  /** The browser's copy of the history keeps the first marked attempt, like the server. */
  const mark = (s: "score" | "convert" | "interpret" | "report", ok: boolean, practice?: boolean) => {
    const item = historyItem.step(protocol.id, s);
    if (practice || history.has(item)) return;
    noteAnswer("testing", item, ok, { server: false });
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <button type="button" className={cn(textButton, "-ml-1 self-start text-muted-foreground")} onClick={onBack}>
        <ChevronLeft aria-hidden />
        All cases
      </button>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="type-small text-muted-foreground">{LEVEL[protocol.level]}</p>
        <h2 ref={heading} tabIndex={-1} className="type-h2 outline-hidden [overflow-wrap:anywhere]">
          {protocol.title}
        </h2>
      </div>
      <nav aria-label="Steps" className="min-w-0 border-b border-[var(--ds-hairline)]">
        <ol className="flex min-w-0 gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {STEPS.map((s, i) => (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                aria-current={step === s.id ? "step" : undefined}
                disabled={!open[s.id]}
                onClick={() => void go(s.id)}
                className={cn(
                  "ds-press relative inline-flex h-12 cursor-pointer items-center gap-2 px-1 type-small font-semibold outline-hidden transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                  "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full",
                  step === s.id ? "text-foreground after:bg-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="type-num">{i + 2}</span>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {loading ? (
        <p role="status" aria-busy="true" className="type-body text-muted-foreground">
          Opening
        </p>
      ) : null}
      {missing === "error" ? (
        <div role="alert" className="flex min-w-0 flex-col items-start gap-2">
          <p className="type-body">Could not load. Try again.</p>
          <button type="button" className={textButton} onClick={() => void go(step)}>
            Try again
          </button>
        </div>
      ) : missing ? (
        <p role="status" className="type-body">
          {missing}
        </p>
      ) : null}

      {step === "score" ? (
        <ProtocolScorer
          key={protocol.id}
          protocol={protocol}
          hasNext
          check={async (given) => {
            const r = await checkScoring(protocol.id, given);
            if (!r) return null;
            setConvert(r.next);
            keepPass("score", r.result.pass);
            mark("score", r.result.passed, r.result.practice);
            return r.result;
          }}
          onNext={() => void go("convert")}
        />
      ) : null}
      {step === "convert" && convert ? (
        <ConvertStep
          key={protocol.id}
          sheet={convert}
          check={async (given) => {
            const r = await checkConversion(protocol.id, given, passes.score);
            if (!r || isLocked(r)) {
              if (isLocked(r)) setMissing(LOCKED.convert);
              return null;
            }
            setInterpret(r.next);
            keepPass("convert", r.result.pass);
            mark("convert", r.result.passed, r.result.practice);
            return r.result;
          }}
          onNext={() => void go("report")}
        />
      ) : null}
      {step === "report" && interpret ? (
        <ReportWriter
          key={protocol.id}
          client={protocol.client}
          sheet={interpret}
          interpreted={seen("interpret")}
          draftKey={`vibha-testing-draft:${toolId}:${protocol.id}`}
          checkReading={async (choice) => {
            const r = await checkInterpretation(protocol.id, choice, passes.convert);
            if (!r || isLocked(r)) {
              if (isLocked(r)) setMissing(LOCKED.report);
              return null;
            }
            keepPass("interpret", r.pass);
            mark("interpret", r.ok, r.practice);
            return r;
          }}
          checkReport={async (text) => {
            const r = await checkReport(protocol.id, text, passes.interpret);
            if (!r || isLocked(r)) {
              if (isLocked(r)) setMissing(LOCKED.report);
              return null;
            }
            mark("report", r.passed, r.practice);
            return r;
          }}
        />
      ) : null}
    </div>
  );
}

export function TestingTool({ tool, rows, initialCase }: { tool: ToolPublic; rows: HistoryRow[]; initialCase?: string | null }) {
  const history = useToolHistory("testing", rows);
  const [openId, setOpenId] = React.useState<string | null>(tool.protocols.some((p) => p.id === initialCase) ? (initialCase as string) : null);
  const lastOpened = React.useRef<string | null>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const seen = (item: string) => {
    const r = history.get(item);
    return r ? r.ok : undefined;
  };

  const openCase = (id: string | null) => {
    if (id) lastOpened.current = id;
    setOpenId(id);
    try {
      const url = new URL(window.location.href);
      if (id) url.searchParams.set("case", id);
      else url.searchParams.delete("case");
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* no history API */
    }
    window.scrollTo({ top: 0 });
  };

  // Back from a case: focus returns to the case that was open.
  React.useEffect(() => {
    if (openId || !lastOpened.current) return;
    listRef.current?.querySelector<HTMLButtonElement>(`[data-case="${lastOpened.current}"]`)?.focus();
  }, [openId]);

  const current = tool.protocols.find((p) => p.id === openId && !p.unavailable);
  if (current) return <CaseRun toolId={tool.id} protocol={current} history={history} onBack={() => openCase(null)} />;

  const adminDone = seen(historyItem.admin(tool.id)) === true;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{tool.source}</p>
      <Section id="give" n={1} title="Give the test">
        <Administer
          script={tool.script}
          checks={tool.checks}
          done={adminDone}
          check={async (answers) => {
            const r = await checkAdministration(tool.id, answers);
            if (r && !r.practice && !history.has(historyItem.admin(tool.id))) noteAnswer("testing", historyItem.admin(tool.id), r.passed, { server: false });
            return r;
          }}
        />
      </Section>
      <Section id="cases" n={2} title="Score, convert, report">
        <ul ref={listRef} className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {tool.protocols.map((p) => {
            const status = caseStatus(p.id, history);
            return (
              <li key={p.id} className="min-w-0">
                <button
                  type="button"
                  data-case={p.id}
                  disabled={p.unavailable}
                  onClick={() => openCase(p.id)}
                  className="ds-press ds-press-row group/row -mx-2 flex min-h-14 w-[calc(100%+1rem)] min-w-0 cursor-pointer items-center gap-4 rounded-lg px-2 py-2 text-left outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="type-body font-semibold [overflow-wrap:anywhere]">{p.title}</span>
                    <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                      {LEVEL[p.level]}. {p.client.setting}
                    </span>
                    {status.note ? <span className="type-small font-semibold text-status-alert-fg">{status.note}</span> : null}
                  </span>
                  {p.unavailable ? <span className="shrink-0 type-small text-muted-foreground">Not available</span> : status.word ? <span className="shrink-0 type-small text-muted-foreground">{status.word}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
