import * as React from "react";
import { View } from "react-native";
import Svg, { Path, Rect, Text as SvgText } from "react-native-svg";

import type { Achievements } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { shareCard } from "@/share/capture";
import type { CardSvgHandle } from "@/share/card";
import { can, meCalls, meKeys, useFinish, type Finish } from "@/next/api/me";
import { Arrive, Beside, Burst, Button, Choices, Empty, Field, forgetField, goBack, open, Pop, Quiet, say, Screen, Skeleton, StepLine, T, useLook } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import { BluePage } from "./blue-page";
import { roadOf, type Road as RoadData } from "./journey";
import { Fig } from "./parts";
import { Road } from "./road";
import { useRoad } from "./use-road";
import { useStepBack } from "./use-back";
import { dayMonth, firstName, many } from "./words";

/** The preview has no student who is through, so it shows the last day of the one it has. Never in the live app. */
const asDone = (r: ReturnType<typeof useRoad>, a: Achievements | undefined): RoadData | null =>
  r.record?.cases && r.stamps
    ? roadOf({ record: { ...r.record, cases: { ...r.record.cases, done: r.record.cases.base } }, stamps: { ...r.stamps, cases: r.stamps.cases.map((c, i) => ({ ...c, state: "accepted", reflection: "written", on: c.on ?? r.stamps!.cases[i]!.on })) }, achievements: a, ended: true })
    : r.road;

/** The last day: the whole road behind you, one line from Kavya, then three small questions. */
export function FinishPage() {
  const l = useLook();
  const r = useRoad();
  const q = useFinish();
  const [ask, setAsk] = React.useState(false);
  const [fire, setFire] = React.useState(0);
  const card = React.useRef<CardSvgHandle | null>(null);
  React.useEffect(() => {
    const t = setTimeout(() => setFire(1), 900);
    return () => clearTimeout(t);
  }, []);
  const sample = can.finish && !r.road?.finished;
  const road = sample ? asDone(r, r.achievements.data) : r.road;
  const f = q.data;
  const name = firstName(r.me?.name);
  if (!can.finish || (q.isFetched && !f?.ready))
    return (
      <Screen title="The last day" back="/me" testID="finish">
        <Empty title="Not yet" button="See my journey" onPress={() => open("/journey")}>
          This page opens on the last day of your course.
        </Empty>
      </Screen>
    );
  if (ask && f) return <Questions f={f} back={() => setAsk(false)} />;
  const hours = r.stamps ? r.stamps.hours.opd + r.stamps.hours.discussion + r.stamps.hours.class + r.stamps.hours.roleplay : 0;
  const big = Math.min(l.grow(20, 1.7), l.width * 0.125);
  const cases = road?.done ?? 0;
  const share = () => void shareCard({ svg: card.current, size: "square", id: "journey", title: "My journey at VIBHA", text: `${many(cases, "case")}${hours ? ` and ${hours} hours` : ""} at VIBHA School of Psychology.` });
  return (
    <BluePage
      back="/me"
      testID="finish"
      foot={
        <>
          {f && !f.answered && f.questions.length ? (
            <Button icon="pen" onPress={() => setAsk(true)} testID="finish-ask">
              Three small questions
            </Button>
          ) : (
            <Button icon="share" onPress={share}>
              Share my journey
            </Button>
          )}
          {f && !f.answered ? (
            <Quiet icon="share" onPress={share} testID="finish-share">
              Share my journey
            </Quiet>
          ) : null}
          {road?.certificate ? <Quiet icon="certificate" onPress={() => open(`/certificate/${road.certificate!.credentialId}`)}>See my certificate</Quiet> : null}
        </>
      }
    >
      <View style={{ gap: 20, paddingTop: 4 }}>
        <View style={{ gap: 6 }}>
          <T v="display" testID="title" style={{ fontSize: big, lineHeight: big * 1.02 }}>{name ? `You made it,\n${name}` : "You made it"}</T>
          {road?.from ? <T v="lead">{`${dayMonth(road.from)} to ${road.to ? dayMonth(road.to) : "today"}`}</T> : null}
        </View>
        {road ? (
          <View>
            <Road road={road} />
            <Burst fire={fire} />
          </View>
        ) : null}
        <Beside min={5.4}>
          <Fig value={String(cases)} word="cases" />
          {hours ? <Fig value={String(hours)} word="hours" /> : null}
          <Fig value={String(r.stamps?.sessions ?? r.record?.attendance?.came ?? 0)} word="sessions" />
        </Beside>
        {f?.line ? (
          <Arrive i={3}>
            <View style={{ backgroundColor: "#fbfaf5", borderRadius: 8, padding: 18, gap: 10, transform: [{ rotate: "-0.8deg" }], boxShadow: "0px 8px 24px rgba(8,11,28,0.28)" }}>
              <T v="readItalic" style={{ color: "#10131f" }}>
                {f.line}
              </T>
              <T v="bold" style={{ color: "#1f35e0" }}>
                Kavya
              </T>
            </View>
          </Arrive>
        ) : q.isPending ? (
          <Skeleton kind="text" />
        ) : null}
      </View>
      <View style={{ position: "absolute", left: -4000, top: 0 }} aria-hidden>
        <JourneyCard ref={card} name={r.me?.name ?? ""} cases={cases} hours={hours} dates={road?.from ? `${dayMonth(road.from)} to ${road.to ? dayMonth(road.to) : "today"}` : ""} />
      </View>
    </BluePage>
  );
}

function Questions({ f, back }: { f: Finish; back: () => void }) {
  const [i, setI] = React.useState(0);
  const [a, setA] = React.useState<Record<string, string>>({});
  const q = f.questions[i]!;
  const last = i === f.questions.length - 1;
  const step = () => (i ? setI(i - 1) : back());
  useStepBack(true, step);
  const send = async () => {
    try {
      await meCalls.finish(a);
    } catch (e) {
      say(messageOf(e));
      return false;
    }
    f.questions.forEach((x) => forgetField(`finish.${x.id}`));
    setTimeout(() => {
      queryClient.setQueryData<Finish>(meKeys.finish, (x) => (x ? { ...x, answered: true } : x));
      back();
      say("Thank you. Kavya reads every word.");
    }, 650);
    return true;
  };
  const has = !!a[q.id]?.trim();
  return (
    <Screen
      title="Three small questions"
      still
      testID="finish-questions"
      dock={
        last ? (
          <Button key="s" icon="send" done="Thank you" needsNet onPress={send} testID="finish-send">
            Send
          </Button>
        ) : (
          <Button key={`n${i}`} soft={!has} onPress={() => setI(i + 1)} testID="finish-next">
            {has ? "Next" : "Leave it out"}
          </Button>
        )
      }
    >
      <StepLine words={f.questions.map((_, k) => `${k + 1}`)} on={i} onPress={setI} />
      <Pop on={q.id} style={{ gap: 14 }}>
        <T v="h2">{q.text}</T>
        {q.options ? <Choices items={q.options} on={a[q.id] ? q.options.indexOf(a[q.id]!) : null} onChange={(k) => setA({ ...a, [q.id]: q.options![k]! })} label={q.text} testID="finish-choice" /> : <Field bare label={q.text} value={a[q.id] ?? ""} onChange={(t) => setA({ ...a, [q.id]: t })} lines={5} max={1000} keep={`finish.${q.id}`} testID="finish-words" />}
      </Pop>
      <Quiet onPress={() => goBack("/me")}>Another time</Quiet>
    </Screen>
  );
}

/** The picture that is shared: name, cases, hours, dates. Never a patient, never a place. */
const JourneyCard = React.forwardRef<CardSvgHandle, { name: string; cases: number; hours: number; dates: string }>(function JourneyCard({ name, cases, hours, dates }, ref) {
  const n = Math.max(1, Math.min(cases, 12));
  const w = 1080;
  return (
    <Svg ref={ref as never} width={360} height={360} viewBox={`0 0 ${w} ${w}`}>
      <Rect width={w} height={w} fill="#1f35e0" />
      <SvgText x={84} y={150} fill="#ffffff" fontFamily="Archivo-Wordmark" fontSize={62} letterSpacing={3}>
        VIBHA
      </SvgText>
      <SvgText x={84} y={196} fill="#ffffff" fontFamily={font.medium} fontSize={28}>
        School of Psychology
      </SvgText>
      <SvgText x={78} y={440} fill="#ffffff" fontFamily={font.number} fontSize={250}>
        {String(cases)}
      </SvgText>
      <SvgText x={84} y={500} fill="#ffffff" fontFamily={font.bold} fontSize={44}>
        {`${cases === 1 ? "case" : "cases"}${hours ? `, ${hours} hours of work` : ""}`}
      </SvgText>
      {Array.from({ length: n }, (_, i) => (
        <Path key={i} d={`M${84 + i * (912 / n)} 580h${912 / n - 16}v74h-${912 / n - 16}z`} fill="#ffffff" />
      ))}
      <SvgText x={84} y={820} fill="#ffffff" fontFamily={font.title} fontSize={name.length > 20 ? 52 : 74} letterSpacing={-2}>
        {name.length > 34 ? `${name.slice(0, 33)}...` : name}
      </SvgText>
      <SvgText x={84} y={880} fill="#ffffff" fontFamily={font.medium} fontSize={34}>
        {dates}
      </SvgText>
      <SvgText x={84} y={1000} fill="#ffffff" fontFamily={font.medium} fontSize={28}>
        vibhapsychology.com
      </SvgText>
    </Svg>
  );
});
