import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { CRISIS } from "@/calm/data";
import { useSession } from "@/auth";
import { openLink } from "@/lib/open";
import { Blocks, Button, Card, Choices, Empty, Facts, goBack, Group, Lines, Panel, Pop, Quiet, Row, say, Screen, T, useLook } from "@/next/kit";
import { getInstrument, scoreInstrument, TRAITS, type Instrument, type Result } from "@/selfcheck/tests";
import { Talk } from "./care";
import { forgetChecks, keepCheck, keptChecks, loadChecks } from "./kept-checks";
import { Bar } from "./parts";
import { useStepBack } from "./use-back";
import { dayMonth, many, whenWas } from "./words";

/** /selfcheck/[id], and /free/check/[id] for visitors. */
export function CheckPage({ home = "/care" }: { home?: string }) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const inst = getInstrument(String(id ?? ""));
  if (!inst)
    return (
      <Screen title="Care" back={home}>
        <Empty title="This check is not here" button="See all of them" onPress={() => goBack(home)}>
          Choose one from the list.
        </Empty>
      </Screen>
    );
  return <Run key={inst.id} inst={inst} home={home} />;
}

function Run({ inst, home }: { inst: Instrument; home: string }) {
  const mine = useSession((s) => (s.phase === "ready" ? (s.me?.id ?? null) : null));
  const kept = keptChecks.use((s) => s.list).filter((k) => k.id === inst.id);
  const [stage, setStage] = React.useState<"start" | "ask" | "extra" | "result">("start");
  const [i, setI] = React.useState(0);
  const [answers, setAnswers] = React.useState<(number | null)[]>(() => inst.items.map(() => null));
  const [extra, setExtra] = React.useState<number | null>(null);
  const [old, setOld] = React.useState(false);
  const wait = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => void (wait.current && clearTimeout(wait.current)), []);
  React.useEffect(() => {
    if (mine) void loadChecks(mine);
  }, [mine]);
  const back = () => {
    if (wait.current) clearTimeout(wait.current);
    if (stage === "extra") setStage("ask");
    else if (i > 0) setI(i - 1);
    else setStage("start");
  };
  useStepBack(stage === "ask" || stage === "extra", back);

  if (stage === "start")
    return (
      <Screen title={inst.short} back={home} testID="check-start" dock={<Button icon="play" onPress={() => setStage("ask")} testID="check-go">Start</Button>}>
        <Card gap={14}>
          <T v="read">{inst.intro}</T>
          <Facts items={[{ icon: "clock", text: `About ${many(inst.minutes, "minute")}` }, { icon: "lock", text: "Your answers stay on this phone" }, { icon: "info", text: "A first look, not a diagnosis" }]} />
        </Card>
        {kept.length ? <Row icon="calendar" title="What you kept" sub={`${kept[0]!.label}, ${whenWas(kept[0]!.at)}`} onPress={() => setOld(true)} testID="check-kept" /> : null}
        <Talk />
        <Panel
          open={old}
          onClose={() => setOld(false)}
          title="What you kept"
          foot={
            <Quiet
              icon="trash"
              tone="problem"
              onPress={() => {
                setOld(false);
                void forgetChecks(inst.id).then(() => say("Removed from this phone"));
              }}
            >
              Remove all of them
            </Quiet>
          }
        >
          <Card>
            <Lines items={kept.map((k) => `${dayMonth(k.at)}: ${k.label}, ${k.score}`)} />
          </Card>
        </Panel>
      </Screen>
    );

  if (stage === "result")
    return (
      <ResultPage
        inst={inst}
        home={home}
        result={scoreInstrument(inst, answers.map((a) => a ?? 0))}
        extra={extra}
        canKeep={!!mine}
        onAgain={() => {
          setAnswers(inst.items.map(() => null));
          setExtra(null);
          setI(0);
          setStage("start");
        }}
      />
    );

  const asking = stage === "ask";
  const item = inst.items[i]!;
  const total = inst.items.length + (inst.extra ? 1 : 0);
  const options = asking ? inst.options.map((o) => o.label) : inst.extra!.options;
  const picked = asking ? inst.options.findIndex((o) => o.value === answers[i]) : extra;
  const on = picked !== null && picked >= 0 ? picked : null;
  const next = () => {
    if (asking && i < inst.items.length - 1) setI(i + 1);
    else if (asking && inst.extra) setStage("extra");
    else setStage("result");
  };
  // Whoever marked thoughts of hurting themselves sees the number at once, also when they stop before the result.
  const urgent = !asking && inst.id === "phq-9" && (answers[8] ?? 0) > 0;
  const pick = (n: number) => {
    if (asking) setAnswers((a) => a.map((v, k) => (k === i ? inst.options[n]!.value : v)));
    else setExtra(n);
    // The answer is seen for a moment, then the next question comes by itself.
    if (wait.current) clearTimeout(wait.current);
    wait.current = setTimeout(next, 280);
  };
  return (
    <Screen
      title={inst.short}
      back={home}
      still
      testID="check-ask"
      dock={
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 2 }}>
            <Quiet icon="back" onPress={back} testID="check-back">
              Back
            </Quiet>
          </View>
          {on !== null ? (
            <View style={{ flex: 3 }}>
              <Quiet onPress={next} testID="check-next">
                Next
              </Quiet>
            </View>
          ) : null}
        </View>
      }
    >
      <Blocks kind="points" of={total} done={asking ? i + 1 : total} label={`Question ${asking ? i + 1 : total} of ${total}`} />
      <Pop on={asking ? i : "extra"} style={{ gap: 14 }}>
        <View style={{ gap: 6 }}>
          <T v="small">{asking ? inst.stem : "The last one"}</T>
          <T v="h2">{asking ? item.text : inst.extra!.text}</T>
        </View>
        <Choices items={options} on={on} onChange={pick} label={asking ? item.text : inst.extra!.text} testID="check-option" />
      </Pop>
      {urgent ? <Talk urgent /> : null}
    </Screen>
  );
}

/** Our kind words. The clinical ones (band and advice) stand below them and are never changed. */
const KIND = { ok: "You are doing all right", mild: "A little more than usual", moderate: "This is worth talking about", high: "Please do not carry this alone" } as const;

function stepsFor(inst: Instrument, r: Result): string[] {
  // Whoever thinks of hurting themselves gets the steps to a person, however low the number is.
  const urgent = r.flags.includes("self-harm");
  if (r.kind === "total" || r.kind === "who5")
    return r.band.tone === "ok" && !urgent
      ? ["Keep doing what helps you: sleep, movement, people you trust.", "Look again whenever something changes."]
      : r.band.tone === "mild" && !urgent
        ? ["Try one of the calm tools, and take this again in 2 weeks.", "Tell somebody you trust how you have been.", "If it gets worse or does not ease, talk to a professional."]
        : ["See a clinical psychologist or a psychiatrist, and show them this result.", `${CRISIS.name}, ${CRISIS.number}, can talk with you today and point you to help near you. It is free.`, "You do not have to wait until it gets worse."];
  if (r.kind === "asrs")
    return r.positive
      ? ["Ask a psychiatrist or a clinical psychologist for a full ADHD assessment.", "Low mood, anxiety, poor sleep and thyroid problems can look the same. A proper assessment checks for these too."]
      : ["If it is still hard to focus, look at sleep, stress and mood first.", "The low mood and anxiety checks here take 2 to 3 minutes each."];
  return ["Personality is fairly steady, and it moves slowly with age and experience.", "There is no good or bad result. Each side has its strengths."];
}

function ResultPage({ inst, home, result: r, extra, canKeep, onAgain }: { inst: Instrument; home: string; result: Result; extra: number | null; canKeep: boolean; onAgain: () => void }) {
  const { c } = useLook();
  const [kept, setKept] = React.useState(false);
  const urgent = r.flags.includes("self-harm");
  const banded = r.kind === "total" || r.kind === "who5";
  const title = banded ? KIND[r.band.tone] : r.kind === "asrs" ? (r.positive ? "Worth a proper look" : "This does not point to ADHD") : "This is you, today";
  const label = banded ? r.band.label : r.kind === "asrs" ? (r.positive ? "Positive" : "Negative") : "Done";
  const score = banded ? `${r.score} of ${r.max}` : r.kind === "asrs" ? `${r.positives} of 6` : "five traits";
  const bands = inst.bands ?? [];
  return (
    <Screen title={urgent ? "You matter. Please read this" : title} back={home} still testID="check-result">
      {urgent ? (
        <Card tone="problem" gap={12} testID="check-urgent">
          <T v="h3">You said that you have had thoughts of being better off dead or of hurting yourself.</T>
          <T>{`Whatever the number says, this matters. Tell somebody you trust today, and call ${CRISIS.name} on ${CRISIS.number}. If you might act on these thoughts now, call ${CRISIS.emergency}.`}</T>
          <Button icon="phone" onPress={() => void openLink(CRISIS.href)} testID="check-call">
            {`Call ${CRISIS.number} now`}
          </Button>
        </Card>
      ) : null}
      {r.kind === "bigfive" ? (
        <Card gap={18}>
          {r.traits.map((t) => (
            <View key={t.key} style={{ gap: 6 }}>
              <Bar title={TRAITS[t.key].name} sub={{ low: "Low", middle: "In the middle", high: "High" }[t.level]} part={(t.score - 4) / 16} />
              <T v="small">{t.level === "high" ? TRAITS[t.key].high : t.level === "low" ? TRAITS[t.key].low : TRAITS[t.key].mid}</T>
            </View>
          ))}
        </Card>
      ) : (
        <Card gap={12}>
          <T v="h2">{banded ? r.band.label : `${r.kind === "asrs" ? r.positives : 0} of 6 answers count`}</T>
          {banded && bands.length ? (
            <View accessible accessibilityLabel={`${r.band.label}, ${score}`} style={{ flexDirection: "row", gap: 4 }}>
              {bands.map((b) => (
                <View key={b.label} style={{ flex: b.max - b.min + 1, height: 12, borderRadius: 3, backgroundColor: b.label === r.band.label ? c.blue : c.rest }} />
              ))}
            </View>
          ) : null}
          <T>{banded ? r.band.advice : r.kind === "asrs" && r.positive ? "4 or more answers in that range fit adult ADHD. A full assessment by a psychiatrist or a clinical psychologist is worth it." : "Fewer than 4 answers are in the range that counts."}</T>
          <T v="small">
            {`${inst.name}: ${score}. ${r.kind === "who5" ? "Higher is better." : inst.id === "self-esteem" ? "Higher means more self-esteem." : r.kind === "asrs" ? "Questions 1 to 3 count from Sometimes, 4 to 6 from Often." : "Higher means more signs."}${inst.extra && extra !== null ? ` Daily life: ${inst.extra.options[extra]!.toLowerCase()}.` : ""}`}
          </T>
        </Card>
      )}
      <Group title="What you can do">
        <Card>
          <Lines items={stepsFor(inst, r)} />
        </Card>
      </Group>
      {canKeep && r.kind !== "bigfive" ? (
        kept ? (
          <T tone="good">Kept on this phone. It goes when you log out.</T>
        ) : (
          <Quiet
            icon="lock"
            onPress={() => {
              void keepCheck({ id: inst.id, at: new Date().toISOString(), label, score }).then(() => setKept(true));
            }}
            testID="check-keep"
          >
            Keep this on my phone only
          </Quiet>
        )
      ) : null}
      <Row icon="heart" title="Breathe for a minute" to={`${home === "/free" ? "/free" : ""}/calm/breathing`} />
      {urgent ? null : <Talk urgent={banded && r.band.tone === "high"} />}
      <Quiet icon="refresh" onPress={onAgain} testID="check-again">
        Take it again
      </Quiet>
      <T v="small">A first look, not a diagnosis. Only a clinician who has spoken with you can make one.</T>
    </Screen>
  );
}
