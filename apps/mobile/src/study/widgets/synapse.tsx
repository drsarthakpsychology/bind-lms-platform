import * as React from "react";
import { View } from "react-native";

import type { ReleaseData, Synapse3dData, SynapseData } from "@/api/contract";
import { Button } from "@/ds/button";
import { Chips } from "@/ds/parts";
import { T } from "@/ds/text";
import { Model3D } from "@/models3d/model";
import type { SynapseDrug, SynapseState } from "@/models3d/shared/states";
import { SYNAPSE_STEPS, WEEKS, WEEKS_DRUG, hasMao, messageOf, synapseDrugs, weeksGap, weeksText } from "@/models3d/shared/synapse-drugs";
import { space } from "@/theme";
import { SceneArt, StepPicker, StepText } from "./engine";
import { WidgetFrame } from "./frame";
import { releaseDef } from "./scenes";

/** The synapse, the same steps, medicines and words as the website (src/components/study/synapse-widget.tsx). */

function Flat({ tx, step }: { tx: string; step: number }) {
  const def = releaseDef(tx);
  const s = def.steps[Math.min(step, def.steps.length - 1)] ?? null;
  return <SceneArt name="release" def={def} step={s} label="A synapse: nerve ending, gap and next cell" />;
}

function Release({ tx, title, caption, testID }: { tx: string; title?: string; caption?: string; testID: string }) {
  const drugs = synapseDrugs(tx);
  const [step, setStep] = React.useState(0);
  const [drug, setDrug] = React.useState<SynapseDrug>("none");
  const [guess, setGuess] = React.useState<"up" | "down" | null>(null);
  const cur = SYNAPSE_STEPS[step]!;
  const dr = drugs.find((x) => x.id === drug);
  const waiting = !!dr && guess === null;
  const state: SynapseState = { step: waiting ? "rest" : cur.id, drug: waiting ? "none" : drug, tx, mao: hasMao(tx) };
  const answer = (a: "up" | "down") => {
    setGuess(a);
    setStep(3);
  };
  const m = messageOf(cur.id, drug);
  return (
    <WidgetFrame label="At the synapse" title={title ?? `How ${tx} crosses a synapse`} caption={caption} testID={testID}>
      <Model3D kind="synapse" state={state} label={`A synapse cut open. ${cur.name}. ${cur.text(tx)}`} flat={<Flat tx={tx} step={step} />} />
      {waiting ? (
        <View style={{ gap: space[2] }}>
          <T v="bodyStrong">{`With ${dr.name.replace(/, such as.*| \(.*\)/, "")}, what happens to the message?`}</T>
          <Button kind="quiet" label="It gets stronger or lasts longer" onPress={() => answer("up")} testID="release-up" />
          <Button kind="quiet" label="It does not get through" onPress={() => answer("down")} testID="release-down" />
        </View>
      ) : (
        <>
          <T v="small" tone="muted">{`Message to the next cell: ${m > 0.8 ? "strong" : m > 0.1 ? "some" : "none"}`}</T>
          {dr ? <StepText text={`**${guess === dr.answer ? "Yes." : "Not quite."}** ${dr.text}`} k={`${drug}-${guess}`} /> : null}
          <StepPicker steps={SYNAPSE_STEPS} i={step} onPick={setStep} />
          <StepText text={cur.text(tx)} k={cur.id} />
        </>
      )}
      <T v="bodyStrong">Add a medicine</T>
      <Chips label="Add a medicine" options={[{ id: "none" as SynapseDrug, name: "None" }, ...drugs.map((x) => ({ id: x.id, name: x.name }))]} value={drug} onChange={(v) => (setDrug(v), setGuess(null))} />
    </WidgetFrame>
  );
}

export function ReleaseWidget({ d }: { d: ReleaseData }) {
  return <Release tx={d.transmitter ?? "serotonin"} title={d.title} caption={d.caption} testID="w-release" />;
}
export function Synapse3dWidget({ d }: { d: Synapse3dData }) {
  return <Release tx={d.transmitter ?? "serotonin"} title={d.title} caption={d.caption} testID="w-synapse3d" />;
}

/** Why an antidepressant takes weeks. */
export function SynapseWidget({ d }: { d: SynapseData }) {
  const m = d.drug === "none" ? null : WEEKS_DRUG[d.drug];
  const [on, setOn] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const state: SynapseState = { step: "rest", drug: on && m ? m.drug : "none", tx: "serotonin", tx2: m?.tx2, mao: true, steady: weeksGap(on, time) };
  const text = weeksText(m, on, time);
  return (
    <WidgetFrame label="Synapse" title={m ? `What ${m.name} changes at the synapse` : "Inside the synapse"} caption={d.caption} testID="w-synapse">
      <Model3D kind="synapse" state={state} label={`A synapse cut open. ${text}`} flat={<Flat tx="serotonin" step={on ? 3 : 2} />} />
      {m ? <Button kind={on ? "quiet" : "primary"} label={on ? "Take it away" : `Add ${m.name}`} onPress={() => (setOn((x) => !x), setTime(0))} testID="synapse-fire" /> : null}
      {on ? <Chips label="Time on the medicine" options={WEEKS.map((name, k) => ({ id: String(k), name }))} value={String(time)} onChange={(v) => setTime(Number(v))} /> : null}
      <StepText text={text} k={`${on}-${time}`} />
    </WidgetFrame>
  );
}
