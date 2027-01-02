import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { studentsApi, useCanWrite, useLetter } from "../api/students";
import { AskLeave, Badge, Beside, Button, Card, confirmed, Counter, dayWords, Field, goBack, Group, Icon, Load, Notice, open, Panel, Press, Quiet, Round, Row, Screen, StepLine, T, useLook, Under } from "../kit";
import { firstOf, many } from "./logic";
import { openPdf } from "./certificates";
import { act, LookOnly, MenuPanel, ReasonPanel, Some, studentAt, useId } from "./parts";

const STEPS: S.Letter["stage"][] = ["hours", "text", "print", "ready"];
type Written = Record<string, number>;
const sum = (h: S.HourLine[], w: Written) => h.reduce((n, x) => n + (w[x.kind] ?? x.written), 0);
const wordFor = (h: S.HourLine) => (h.kind === "opd" ? "OPD" : h.label.toLowerCase());
/** The hours in the text, when they no longer say what the table says. */
function stale(l: S.Letter): { from: number; to: number; kind: string } | null {
  for (const h of l.hours ?? []) {
    const m = new RegExp(`(\\d+) hours of ${wordFor(h)}\\b`).exec(l.body);
    if (m && Number(m[1]) !== h.written) return { from: Number(m[1]), to: h.written, kind: wordFor(h) };
  }
  return null;
}
function corrected(l: S.Letter): string {
  let t = l.body;
  for (const h of l.hours ?? []) t = t.replace(new RegExp(`\\d+( hours of ${wordFor(h)}\\b)`), `${h.written}$1`);
  return t.replace(/\d+( hours together)/, `${sum(l.hours ?? [], {})}$1`);
}

/** S13. Correct the hours, then the letter, then print it. */
export default function LetterPage() {
  const id = useId();
  const q = useLetter(id);
  const may = useCanWrite();
  const l = q.data;
  const [w, setW] = React.useState<Written>({});
  const [text, setText] = React.useState<string | null>(null);
  const [days, setDays] = React.useState<S.HourLine | null>(null);
  const [dots, setDots] = React.useState(false);
  const [no, setNo] = React.useState(false);
  const stage = l?.stage ?? "hours";
  const at = STEPS.indexOf(stage);
  const save = (b: Parameters<S.StudentsSource["saveLetter"]>[1], done?: string) =>
    act(
      async () => {
        await studentsApi.saveLetter(id, b);
        await q.refetch();
      },
      { done, changes: "letter.answer" },
    );
  const total = l?.hours ? sum(l.hours, w) : 0;
  const old = l ? stale(l) : null;
  const body = text ?? l?.body ?? "";
  const approveHours = async () => {
    const hours = Object.fromEntries((l?.hours ?? []).map((h) => [h.kind, w[h.kind] ?? h.written]));
    const next = { ...l!, hours: l!.hours!.map((h) => ({ ...h, written: hours[h.kind]! })) };
    const ok = await save({ hours, stage: "text", body: corrected(next) });
    if (ok) setText(null);
    return ok;
  };
  const ready = async () => {
    const ok = await confirmed({
      policy: "letter.ready",
      ask: { title: "Signed and ready?", body: `${l ? firstOf(l.name) : "The student"} is told to collect it.`, yes: "Yes, tell them" },
      word: "Signed and ready",
      note: `${l ? firstOf(l.name) : "The student"} is told to collect it`,
      run: () => studentsApi.saveLetter(id, { stage: "ready" }),
      changes: "letter.answer",
    });
    if (ok) goBack("/admin/certificates");
  };
  const dock = !may || !l ? undefined : stage === "hours" ? (
    <Button icon="check" off={total ? false : "Write the hours"} onPress={approveHours} testID="letter-hours">
      {`Accept ${many(total, "hour")}`}
    </Button>
  ) : stage === "text" ? (
    <Button
      icon="check"
      off={body.trim() ? false : "The letter is empty"}
      onPress={async () => {
        const ok = await save({ body, stage: "print" });
        if (ok) setText(null);
        return ok;
      }}
      testID="letter-text"
    >
      Accept the letter
    </Button>
  ) : stage === "print" ? (
    <Beside min={8} grow={[2, 3]}>
      <Quiet icon="paper" onPress={() => void openPdf(id, "letter")} testID="letter-pdf">
        Open PDF
      </Quiet>
      <Button icon="pen" onPress={ready} testID="letter-ready">
        Signed and ready
      </Button>
    </Beside>
  ) : (
    <Button icon="paper" onPress={() => void openPdf(id, "letter")}>
      Open the PDF
    </Button>
  );
  const first = l ? firstOf(l.name) : "";
  const title = !l ? "Letter" : stage === "hours" ? `${first}’s letter: check the hours` : stage === "text" ? `${first}’s letter: read the words` : stage === "print" ? `${first}’s letter: print and sign` : `${first}’s letter is ready`;
  return (
    <>
      <Screen title={title} back="/admin/certificates" dock={dock} side={l && may ? <Round icon="more" label="More" onPress={() => setDots(true)} testID="letter-dots" /> : undefined} testID="letter">
        <LookOnly />
        <Load q={q} skeleton="card" what="the letter">
          {(x) => (
            <>
              {x.hours ? <StepLine words={["Hours", "Words", "Print"]} on={Math.min(2, at)} onPress={may && stage !== "ready" ? (i) => i < at && void save({ stage: STEPS[i] }) : undefined} /> : null}
              {x.gaps && stage === "hours" ? <Notice tone="careful" onPress={() => open(studentAt(x.studentId, "cases"))} word="Look">{x.gaps}</Notice> : null}
              {x.hours && stage === "hours" ? (
                <>
                  <Hours lines={x.hours} w={w} may={may} total={total} onChange={(k, n) => setW((o) => ({ ...o, [k]: n }))} onDays={setDays} />
                  {x.dayHours !== null ? (
                    <Under title="Hours of one OPD day" sub={`${many(x.dayHours, "hour")}, for every letter`} testID="day-hours-open">
                      <Counter label="Hours of one OPD day" sub="For every letter from now on" value={x.dayHours} min={1} max={12} onChange={(n) => void save({ dayHours: n })} testID="day-hours" />
                    </Under>
                  ) : null}
                </>
              ) : null}
              <Card gap={6}>
                <T v="label">{`What ${first} wrote`}</T>
                <T v="bold">{x.purpose || "No reason given"}</T>
                {x.to ? <T>{`To: ${x.to}`}</T> : null}
                {x.neededBy ? <Badge tone="careful" icon="late">{`Needed by ${dayWords(x.neededBy)}`}</Badge> : null}
                {x.about ? <T tone="soft">{x.about}</T> : null}
              </Card>
              {stage !== "hours" || !x.hours ? (
                <>
                  {old && stage === "text" ? (
                    <Notice tone="careful" onPress={() => setText(corrected({ ...x, body }))} word="Change">{`The hours in the letter still say ${old.from} for ${old.kind}. Change them to ${old.to}?`}</Notice>
                  ) : null}
                  {stage === "text" && may ? (
                    <Field label="The letter" value={body} onChange={setText} lines={14} testID="letter-body" />
                  ) : (
                    <Card>
                      <T v="read">{x.body}</T>
                      <View style={{ marginTop: 28, gap: 4 }}>
                        <Rule />
                        <T v="small">Kavya Bothra, VIBHA School of Psychology. You sign on paper.</T>
                      </View>
                    </Card>
                  )}
                  {stage === "print" && may ? (
                    <Quiet icon="pen" onPress={() => void save({ stage: "text" }, "Accept it again when you are done")}>
                      Change the words
                    </Quiet>
                  ) : null}
                  {stage === "ready" ? (
                    <Notice tone="good">{`${first} was told that it can be collected.`}</Notice>
                  ) : null}
                </>
              ) : null}
            </>
          )}
        </Load>
        <AskLeave on={(text !== null && text !== (l?.body ?? "")) || (stage === "hours" && (l?.hours ?? []).some((h) => w[h.kind] !== undefined && w[h.kind] !== h.written))} home="/admin/certificates" />
      </Screen>
      <Panel open={!!days} onClose={() => setDays(null)} title={days ? `${days.label}: ${days.counted ?? 0} hours in VIBHA` : ""}>
        {days?.days.length ? (
          <Some items={days.days} n={12} word={(n) => `Show all ${n}`}>
            {(d, i) => <Row key={i} title={dayWords(d.day, true)} sub={d.words} end={<T v="bold">{`${d.hours} h`}</T>} />}
          </Some>
        ) : (
          <T tone="soft">VIBHA has counted none of these. Write what you know.</T>
        )}
      </Panel>
      {l ? (
        <>
          <MenuPanel
            open={dots}
            onClose={() => setDots(false)}
            title={`${first}’s letter`}
            items={[
              { icon: "me", title: `Open ${first}`, run: () => open(studentAt(l.studentId)) },
              stage === "text" ? { icon: "check", title: "Save for later", run: () => void save({ body }, "Saved") } : null,
              stage === "text" ? { icon: "refresh", title: "Start the text again", sub: "From the hours and what they wrote", run: () => setText(fresh(l)) } : null,
              stage === "ready" ? { icon: "undo", title: "Go one step back", sub: `${first} was told it is ready. Message them too`, run: () => void save({ stage: "print" }) } : null,
              stage !== "ready" ? { icon: "cross", title: "Say no", tone: "problem", run: () => setNo(true) } : null,
            ]}
          />
          <ReasonPanel open={no} onClose={() => setNo(false)} title={`No letter for ${first}?`} label="Why" help={`${first} reads this.`} yes="Say no" tone="problem" onYes={async (why) => {
            const ok = await act(() => studentsApi.answerAsk(id, "no", why), { done: `${first} is told`, changes: "letter.answer" });
            if (ok) goBack("/admin/certificates");
            return ok;
          }} />
        </>
      ) : null}
    </>
  );
}
function Rule() {
  const { c } = useLook();
  return <View style={{ height: 1.5, width: 190, maxWidth: "70%", backgroundColor: c.ink }} />;
}
function fresh(l: S.Letter): string {
  const h = (l.hours ?? []).filter((x) => x.written > 0);
  const list = h.map((x) => `${x.written} hours of ${wordFor(x)}`);
  const said = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : (list[0] ?? "the training");
  return `To\n${l.to || "Whom it may concern"}\n\nThis letter is about ${l.name}, a student of the VIBHA School of Psychology in Ahmedabad.\n\n${l.name} took part in our clinical training and completed ${said}${h.length ? `, ${sum(h, {})} hours together` : ""}. All work was supervised.\n\nWe write this letter for the following reason: ${l.purpose.replace(/\.$/, "")}.\n\nPlease write to us if you need anything more.`;
}

/** The hours by kind. What VIBHA counted stands under the name, what he writes stands on the right. */
function Hours({ lines, w, may, total, onChange, onDays }: { lines: S.HourLine[]; w: Written; may: boolean; total: number; onChange: (kind: string, n: number) => void; onDays: (h: S.HourLine) => void }) {
  const { fit } = useLook();
  return (
    <Group title="Hours by kind">
      {lines.map((h) => {
        const now = w[h.kind] ?? h.written;
        return (
          <Card key={h.kind} gap={6}>
            <View style={{ flexDirection: fit === "tight" ? "column" : "row", alignItems: fit === "tight" ? "stretch" : "center", gap: 10 }}>
              <Press onPress={() => onDays(h)} label={`${h.label}. ${h.counted ?? 0} hours in VIBHA, ${h.from}. See the days`} style={{ flex: fit === "tight" ? undefined : 1, minHeight: 48, justifyContent: "center" }} testID={`hours-${h.kind}-days`}>
                <T v="bold">{h.label}</T>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <T v="small" style={{ flexShrink: 1 }}>{`${h.counted ?? 0} h ${h.from}`}</T>
                  <Icon name="next" size="small" tone="soft" />
                </View>
              </Press>
              <View style={{ width: fit === "tight" ? undefined : 104 }}>
                <Field bare label={`Hours of ${h.label}`} type="number" value={String(now)} onChange={(t) => onChange(h.kind, Math.min(2000, Number(t.replace(/\D/g, "")) || 0))} off={!may} testID={`hours-${h.kind}`} />
              </View>
            </View>
            {now !== (h.counted ?? 0) ? <Badge tone="careful" icon="pen">{`You changed it, was ${h.counted ?? 0}`}</Badge> : null}
          </Card>
        );
      })}
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10, paddingHorizontal: 16, paddingVertical: 6 }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`Total ${total} hours`}>
        <T v="h3">Total</T>
        <T v="num">{`${total} h`}</T>
      </View>
    </Group>
  );
}
