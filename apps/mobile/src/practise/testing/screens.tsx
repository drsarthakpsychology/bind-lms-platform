import type { UseQueryResult } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { pushOnce } from "@/api/prefetch";
import { Button, Field as TextBox, Label, Loaded, QuietEmpty, Row, SkeletonGroup, SkeletonRow, Stone, T, TabRow } from "@/ds";
import { dur, Enter, Wait } from "@/motion";
import { space, useTheme } from "@/theme";
import { Page } from "@/lab/shell";
import { checkAdministration, checkConversion, checkInterpretation, checkReport, checkScoring, draft, noteMarked, openStep, useTestingHome, useTestingTool } from "./data";
import { Choices, ClientCard, FieldSheet, Fold, NormsTables, Practice, StepTally, toGiven, Verdict, type Values } from "./parts";
import { caseState, isLocked, item, LEVEL, type ConvertPublic, type InterpretPublic, type InterpretResult, type ProtocolPublic, type ReportResult, type StepResult, type TestingTool, type ToolPublic } from "./types";

/**
 * The Testing Lab on the phone: the tools, then per tool the administration
 * script and its checks, then per case score, convert, interpret and report.
 * Every step is marked on the server (src/lib/testing/server.ts, the same
 * marking as the website), each opens once the one before it is marked, and
 * the first try at a step is the one kept.
 */

const enc = encodeURIComponent;
const caseHref = (tool: string, id: string) => `/testing/case?tool=${enc(tool)}&id=${enc(id)}`;

/** The first load, through the shared gate: a skeleton in the page's shape, "Still trying", the offline wait, or the error with Try again. */
function Loading({ q, title, testID }: { q: UseQueryResult<unknown>; title: string; testID: string }) {
  return (
    <Page testID={testID} home="/practise" title={title} area="practise">
      <Loaded q={q} what="the Testing Lab" skeleton={<SkeletonGroup>{[0, 1, 2, 3, 4].map((i) => <SkeletonRow key={i} i={i} />)}</SkeletonGroup>}>
        {() => null}
      </Loaded>
    </Page>
  );
}

/** Under a Check button: the calm wait once marking passes a second. */
export function Marking({ on, label = "Marking your answers" }: { on: boolean; label?: string }) {
  return on ? <Wait after={dur.waitHint} late={false} label={label} testID="testing-marking" /> : null;
}

/** /testing : the tools. */
export function TestingHomeScreen() {
  const q = useTestingHome();
  if (!q.data) return <Loading q={q} title="Testing Lab" testID="testing-home" />;
  return (
    <Page testID="testing-home" home="/practise" title="Testing Lab" lead="Give, score and report on tests." area="practise">
      <View>
        {q.data.tools.map((t) => (
          <Row key={t.id} testID={`testing-tool-${t.id}`} title={t.name} meta={t.short} trailing={t.status ?? undefined} onPress={() => pushOnce(`/testing/${enc(t.id)}`)} />
        ))}
      </View>
    </Page>
  );
}

/** Step 1: the script and the "what would you do" checks. */
function Administer({ tool, done }: { tool: ToolPublic; done: boolean }) {
  const c = useTheme();
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const byId = new Map((result?.rows ?? []).map((r) => [r.id, r]));
  const all = tool.checks.every((c) => answers[c.id]);

  const submit = async () => {
    if (busy || !all) return;
    setBusy(true);
    const r = await checkAdministration(tool.id, answers);
    setBusy(false);
    if (!r) return;
    setResult(r);
    noteMarked(tool.id, item.admin(tool.id), r.passed, r.practice);
  };

  return (
    <View style={{ gap: space[4] }}>
      <View style={{ borderBottomWidth: 1, borderColor: c.hairline }}>
        {tool.script.map((p, i) => (
          <Fold key={p.title} title={p.title} lines={p.lines} open={i === 0} testID={`script-${i}`} />
        ))}
      </View>
      <T v="h3" accessibilityRole="header">
        What would you do?
      </T>
      {done && !result ? (
        <T v="small" tone="muted">
          You have passed these before. Try them again any time.
        </T>
      ) : null}
      {tool.checks.map((k, n) => {
        const r = byId.get(k.id);
        return (
          <View key={k.id} style={{ gap: space[2] }}>
            <T v="bodyStrong">{`${n + 1}. ${k.prompt}`}</T>
            <Choices options={k.options} value={answers[k.id] ?? ""} onChange={(v) => setAnswers((a) => ({ ...a, [k.id]: v }))} locked={busy || !!result} label={k.prompt} testID={`check-${k.id}`} />
            {r ? <Verdict ok={r.ok} wrong={`Better: ${r.answer}`} why={r.why} testID={`check-verdict-${k.id}`} /> : null}
          </View>
        );
      })}
      {result ? (
        <>
          <StepTally result={result} pass="All right." testID="admin-tally" />
          <Button
            kind="quiet"
            label="Try again"
            testID="admin-again"
            onPress={() => {
              setResult(null);
              setAnswers({});
            }}
          />
        </>
      ) : (
        <>
        <Button label="Check my answers" testID="admin-check" busy={busy} disabled={!all} needsServer onPress={() => void submit()} />
        <Marking on={busy} />
        </>
      )}
    </View>
  );
}

function caseWord(id: string, marked: TestingTool["marked"]): { word?: string; note?: string } {
  const p = caseState(id, marked);
  if (p.state === "done") return { word: "Done", note: p.firstReport === false ? "First try: needs work" : undefined };
  return { word: p.state === "started" ? "Started" : undefined };
}

/** /testing/:id : give the test, then the cases. */
export function TestingToolScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const toolId = String(id ?? "");
  const q = useTestingTool(toolId);
  if (!q.data) {
    if (q.isError && (q.error as { code?: string } | null)?.code === "not_found") return <Missing />;
    return <Loading q={q} title="Testing Lab" testID="testing-tool" />;
  }
  const { tool, marked } = q.data;
  return (
    <Page testID="testing-tool" home="/testing" title={tool.name} lead={tool.short} area="practise">
      <T v="small" tone="muted">
        {tool.source}
      </T>
      <View style={{ gap: space[3] }}>
        <Label>1. Give the test</Label>
        <Administer tool={tool} done={marked[item.admin(tool.id)] === true} />
      </View>
      <View style={{ gap: space[2] }}>
        <Label>2. Score, convert, report</Label>
        <View>
          {tool.protocols.map((p) => {
            const s = caseWord(p.id, marked);
            return (
              <Row
                key={p.id}
                testID={`testing-case-${p.id}`}
                title={p.title}
                meta={`${LEVEL[p.level]}. ${p.client.setting}${s.note ? `. ${s.note}` : ""}`}
                trailing={p.unavailable ? "Not available" : s.word}
                onPress={p.unavailable ? undefined : () => pushOnce(caseHref(tool.id, p.id))}
              />
            );
          })}
        </View>
      </View>
    </Page>
  );
}

function Missing() {
  return (
    <Page testID="testing-missing" home="/testing" title="Testing Lab">
      <QuietEmpty title="That is not here" body="Choose a tool from the Testing Lab." action={{ label: "All tools", onPress: () => router.replace("/testing") }} />
    </Page>
  );
}

type Step = "score" | "convert" | "report";
const STEPS: { id: Step; name: string }[] = [
  { id: "score", name: "Score" },
  { id: "convert", name: "Convert" },
  { id: "report", name: "Interpret and report" },
];
const LOCKED: Record<"convert" | "report", string> = {
  convert: "Score this case first. The next step opens once your scoring is checked.",
  report: "Convert the score first. This step opens once that is checked.",
};
type Passes = Partial<Record<"score" | "convert" | "interpret", string>>;

/** /testing/case?tool=&id= : one case, step by step. */
export function TestingCaseScreen() {
  const { tool: t, id } = useLocalSearchParams<{ tool?: string; id?: string }>();
  const q = useTestingTool(String(t ?? ""));
  const protocol = q.data?.tool.protocols.find((p) => p.id === String(id ?? "") && !p.unavailable);
  if (!q.data) {
    if (q.isError && (q.error as { code?: string } | null)?.code === "not_found") return <Missing />;
    return <Loading q={q} title="Testing Lab" testID="testing-case" />;
  }
  if (!protocol) return <Missing />;
  return <CaseRun key={protocol.id} toolId={q.data.tool.id} protocol={protocol} marked={q.data.marked} />;
}

function CaseRun({ toolId, protocol, marked }: { toolId: string; protocol: ProtocolPublic; marked: TestingTool["marked"] }) {
  const [step, setStep] = React.useState<Step>("score");
  const [convert, setConvert] = React.useState<ConvertPublic | null>(null);
  const [interpret, setInterpret] = React.useState<InterpretPublic | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [passes, setPasses] = React.useState<Passes>({});
  const seen = (s: "score" | "convert" | "interpret" | "report") => item.step(protocol.id, s) in marked;
  const keep = (s: keyof Passes, pass?: string) => pass && setPasses((p) => ({ ...p, [s]: pass }));
  const mark = (s: "score" | "convert" | "interpret" | "report", ok: boolean, practice?: boolean) => noteMarked(toolId, item.step(protocol.id, s), ok, practice);
  const open: Record<Step, boolean> = { score: true, convert: !!convert || seen("score"), report: !!interpret || seen("convert") };

  // The tap answers at once: the step changes now, and a line shows while the server replies.
  // Only the latest tap's answer is used: an older reply that lands late must not show its note.
  const latest = React.useRef(0);
  async function go(s: Step) {
    const mine = ++latest.current;
    setNote(null);
    setStep(s);
    setLoading(false);
    if (s === "score" || (s === "convert" && convert) || (s === "report" && interpret)) return;
    if (!open[s]) {
      setNote(LOCKED[s]);
      return;
    }
    setLoading(true);
    const r = await openStep(protocol.id, s === "convert" ? "convert" : "interpret", s === "convert" ? passes.score : passes.convert);
    if (mine !== latest.current) return;
    setLoading(false);
    if (!r) setNote("error");
    else if (isLocked(r)) setNote(LOCKED[s]);
    else if ("tables" in r.sheet) setConvert(r.sheet);
    else setInterpret(r.sheet);
  }

  return (
    <Page testID="testing-case" home={`/testing/${enc(toolId)}`} title={protocol.title} lead={LEVEL[protocol.level]} area="practise">
      <TabRow tabs={STEPS} value={step} onChange={(s) => void go(s)} />
      {loading ? (
        <T v="body" tone="muted" accessibilityLiveRegion="polite">
          Opening
        </T>
      ) : null}
      {note === "error" ? (
        <QuietEmpty testID="step-error" title="Could not load" body="Check your connection and try again." action={{ label: "Try again", onPress: () => void go(step) }} />
      ) : note ? (
        <T v="body" testID="step-locked">
          {note}
        </T>
      ) : null}
      {step === "score" ? (
        <ScoreStep
          protocol={protocol}
          check={async (given) => {
            const r = await checkScoring(protocol.id, given);
            if (!r) return null;
            setConvert(r.next);
            keep("score", r.result.pass);
            mark("score", r.result.passed, r.result.practice);
            return r.result;
          }}
          onNext={() => void go("convert")}
        />
      ) : null}
      {step === "convert" && convert ? (
        <ConvertStep
          sheet={convert}
          check={async (given) => {
            const r = await checkConversion(protocol.id, given, passes.score);
            if (!r) return null;
            if (isLocked(r)) {
              setNote(LOCKED.convert);
              return null;
            }
            setInterpret(r.next);
            keep("convert", r.result.pass);
            mark("convert", r.result.passed, r.result.practice);
            return r.result;
          }}
          onNext={() => void go("report")}
        />
      ) : null}
      {step === "report" && interpret ? (
        <ReportStep
          caseId={protocol.id}
          referral={protocol.client.referral}
          sheet={interpret}
          interpreted={seen("interpret")}
          checkReading={async (choice) => {
            const r = await checkInterpretation(protocol.id, choice, passes.convert);
            if (!r) return null;
            if (isLocked(r)) {
              setNote(LOCKED.report);
              return null;
            }
            keep("interpret", r.pass);
            mark("interpret", r.ok, r.practice);
            return r;
          }}
          checkText={async (text) => {
            const r = await checkReport(protocol.id, text, passes.interpret);
            if (!r) return null;
            if (isLocked(r)) {
              setNote(LOCKED.report);
              return null;
            }
            mark("report", r.passed, r.practice);
            return r;
          }}
        />
      ) : null}
    </Page>
  );
}

function useSheet() {
  const [values, setValues] = React.useState<Values>({});
  const set = React.useCallback((id: string, v: string) => setValues((cur) => ({ ...cur, [id]: v })), []);
  return { values, set, reset: () => setValues({}) };
}

function ScoreStep({ protocol, check, onNext }: { protocol: ProtocolPublic; check: (given: ReturnType<typeof toGiven>) => Promise<StepResult | null>; onNext: () => void }) {
  const { values, set, reset } = useSheet();
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const fields = protocol.score.flatMap((g) => g.fields);
  const empty = fields.filter((f) => !values[f.id]).length;
  const submit = async () => {
    setBusy(true);
    const r = await check(toGiven(fields, values));
    setBusy(false);
    if (r) setResult(r);
  };
  return (
    <View style={{ gap: space[5] }}>
      <ClientCard client={protocol.client} />
      {protocol.intro ? <T v="bodyStrong">{protocol.intro}</T> : null}
      {protocol.record?.map((r) => (
        <View key={r.title} style={{ gap: space[1] }}>
          <Label>{r.title}</Label>
          {r.lines.map((l) => (
            <T key={l} v="small" tone="muted">
              {l}
            </T>
          ))}
        </View>
      ))}
      <FieldSheet groups={protocol.score} values={values} onChange={set} result={result} locked={busy || !!result} />
      {result ? (
        <View style={{ gap: space[3] }}>
          <StepTally result={result} pass="Clean scoring." testID="score-tally" />
          <Button label="Convert the score" testID="score-next" onPress={onNext} />
          <Button
            kind="quiet"
            label="Score it again"
            testID="score-again"
            onPress={() => {
              setResult(null);
              reset();
            }}
          />
        </View>
      ) : (
        <View style={{ gap: space[2] }}>
          {empty ? (
            <T v="small" tone="muted">
              {empty === 1 ? "One line is still empty." : `${empty} lines are still empty.`}
            </T>
          ) : null}
          <Button label="Check my scoring" testID="score-check" busy={busy} needsServer onPress={() => void submit()} />
          <Marking on={busy} />
        </View>
      )}
    </View>
  );
}

function ConvertStep({ sheet, check, onNext }: { sheet: ConvertPublic; check: (given: ReturnType<typeof toGiven>) => Promise<StepResult | null>; onNext: () => void }) {
  const { values, set, reset } = useSheet();
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const submit = async () => {
    setBusy(true);
    const r = await check(toGiven(sheet.fields, values));
    setBusy(false);
    if (r) setResult(r);
  };
  return (
    <View style={{ gap: space[5] }}>
      <NormsTables tables={sheet.tables} />
      <FieldSheet groups={[{ title: "Read it off", fields: sheet.fields }]} values={values} onChange={set} result={result} locked={busy || !!result} />
      {result ? (
        <View style={{ gap: space[3] }}>
          <StepTally result={result} pass="Read off correctly." testID="convert-tally" />
          <Button label="Interpret and report" testID="convert-next" onPress={onNext} />
          <Button
            kind="quiet"
            label="Try again"
            testID="convert-again"
            onPress={() => {
              setResult(null);
              reset();
            }}
          />
        </View>
      ) : (
        <>
        <Button label="Check" testID="convert-check" busy={busy} needsServer onPress={() => void submit()} />
        <Marking on={busy} />
        </>
      )}
    </View>
  );
}

const MIN_WORDS = 50;
const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

function ReportStep({ caseId, referral, sheet, interpreted, checkReading, checkText }: { caseId: string; referral: string; sheet: InterpretPublic; interpreted: boolean; checkReading: (choice: string) => Promise<InterpretResult | null>; checkText: (text: string) => Promise<ReportResult | null> }) {
  const [read, setRead] = React.useState(interpreted);
  return (
    <View style={{ gap: space[6] }}>
      <Interpret sheet={sheet} check={checkReading} onDone={() => setRead(true)} />
      {read ? <Report caseId={caseId} referral={referral} check={checkText} /> : null}
    </View>
  );
}

function Interpret({ sheet, check, onDone }: { sheet: InterpretPublic; check: (choice: string) => Promise<InterpretResult | null>; onDone: () => void }) {
  const [pick, setPick] = React.useState("");
  const [result, setResult] = React.useState<InterpretResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const submit = async () => {
    if (!pick) return;
    setBusy(true);
    const r = await check(pick);
    setBusy(false);
    if (!r) return;
    setResult(r);
    onDone();
  };
  return (
    <View style={{ gap: space[3] }}>
      <T v="h3" accessibilityRole="header">
        {sheet.prompt}
      </T>
      <Choices options={sheet.options} value={pick} onChange={setPick} locked={busy || !!result} label={sheet.prompt} testID="reading" />
      {result ? (
        <View style={{ gap: space[3] }}>
          {result.rows.map((r) => (
            <View key={r.id} style={{ gap: space[1] }}>
              <T v="small">{r.text}</T>
              <Verdict ok={r.ok} right="Defensible" wrong="Over or under reads" why={r.why} testID={`reading-verdict-${r.id}`} />
            </View>
          ))}
          <T v="bodyStrong" testID="reading-result" accessibilityLiveRegion="polite">
            {result.ok ? "That reading holds up." : "Not that one. Read why, then write the report."}
          </T>
          {result.practice ? <Practice /> : null}
        </View>
      ) : (
        <>
        <Button label="Check my reading" testID="reading-check" busy={busy} disabled={!pick} needsServer onPress={() => void submit()} />
        <Marking on={busy} />
        </>
      )}
    </View>
  );
}

function Report({ caseId, referral, check }: { caseId: string; referral: string; check: (text: string) => Promise<ReportResult | null> }) {
  const c = useTheme();
  const [text, setText] = React.useState("");
  const [result, setResult] = React.useState<ReportResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const typed = React.useRef(false);
  // The unsent draft comes back from this phone, unless the student has already started typing.
  React.useEffect(() => {
    let live = true;
    void draft.read(caseId).then((d) => {
      if (live && d && !typed.current) setText(d);
    });
    return () => {
      live = false;
    };
  }, [caseId]);
  const n = countWords(text);
  const save = (v: string) => {
    typed.current = true;
    setText(v);
    draft.write(caseId, v);
  };
  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    const r = await check(text);
    setBusy(false);
    if (r) setResult(r);
  };
  return (
    <View style={{ gap: space[3] }}>
      <T v="h3" accessibilityRole="header">
        Write the report paragraph
      </T>
      <T v="small" tone="muted">
        {`For: ${referral}`}
      </T>
      <TextBox
        area
        label="Your paragraph"
        testID="report-text"
        value={text}
        maxLength={4000}
        editable={!busy}
        onChangeText={(v) => {
          save(v);
          if (result) setResult(null);
        }}
        hint={`${n} ${n === 1 ? "word" : "words"}${n < MIN_WORDS ? ", aim for 80 to 180" : ""}`}
      />
      <Button label={result ? "Check again" : "Check my paragraph"} testID="report-check" busy={busy} disabled={!text.trim()} needsServer onPress={() => void submit()} />
      <Marking on={busy} label="Reading your paragraph" />
      {result ? (
        <Enter kind="fade">
          <View style={{ gap: space[4] }} testID="report-result">
            <Stone>
              <View style={{ gap: space[1] }} accessibilityLiveRegion="polite">
                <T v="bodyStrong">{`${result.met} of ${result.of} checks met.${result.passed ? " A sound paragraph." : ""}`}</T>
                {result.practice ? <Practice /> : null}
              </View>
            </Stone>
            <View>
              {result.lines.map((l) => (
                <View key={l.id} style={{ paddingVertical: space[2], borderTopWidth: 1, borderColor: c.hairline }}>
                  <Verdict ok={l.ok} right={l.label} wrong={l.label} why={l.ok ? undefined : l.tip} testID={`rubric-${l.id}`} />
                </View>
              ))}
            </View>
            {result.flags.map((f) => (
              <T key={f} v="small" tone="danger">
                {f}
              </T>
            ))}
            <View style={{ gap: space[2] }}>
              <Label>A model paragraph</Label>
              <View style={{ borderLeftWidth: 2, borderColor: c.ink, paddingLeft: space[4] }}>
                <T v="reading" testID="report-model">
                  {result.model}
                </T>
              </View>
            </View>
            <Button
              kind="quiet"
              label="Start the paragraph again"
              testID="report-again"
              onPress={() => {
                save("");
                setResult(null);
              }}
            />
          </View>
        </Enter>
      ) : null}
    </View>
  );
}
