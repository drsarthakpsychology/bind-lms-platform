import * as React from "react";
import { Image, View } from "react-native";

import { opd, useBefore, type Before, type Step } from "@/next/api/opd";
import { Button, Card, Confirm, Empty, Field, Group, Load, Options, Panel, PhotoPicker, Quiet, Row, Screen, T, Toggle, useLook, useRoom, type Picked } from "@/next/kit";
import { lookOnly, sure, useBatchTop } from "./parts";
import { count } from "./words";

/** What students read before they come: the list, the steps to the room, the first OPD. Written once. */
export function BeforePage() {
  const q = useBefore();
  const top = useBatchTop();
  const [line, setLine] = React.useState<{ i: number; words: string } | null>(null);
  const [step, setStep] = React.useState<{ i: number; s: Step } | null>(null);
  const [text, setText] = React.useState<string | null>(null);
  const [see, setSee] = React.useState(false);
  const [fresh, setFresh] = React.useState<Picked | null>(null);
  const b = q.data;
  const can = top.canWrite;
  const save = (word: string, p: Partial<Before>) => sure({ policy: "opd.save", word, run: () => opd.saveBefore(p), changes: "opd.rules" });
  /** From a panel with words in it: it closes only when they are saved. */
  const keep = async (word: string, p: Partial<Before>) => {
    const ok = await sure({ policy: "opd.save", button: true, word, run: () => opd.saveBefore(p), changes: "opd.rules" });
    if (ok) close();
    return ok;
  };
  const close = () => {
    setLine(null);
    setStep(null);
    setText(null);
    setFresh(null);
  };
  const shift = <X,>(list: X[], i: number, by: number): X[] => {
    const l = [...list];
    const [x] = l.splice(i, 1);
    if (x !== undefined) l.splice(i + by, 0, x);
    return l;
  };
  const photo = fresh ? fresh.uri : step?.s.photo;
  const saveStep = () => {
    if (!b || !step) return false;
    const s: Step = { ...step.s, text: step.s.text.trim(), photo: fresh ? (fresh.base64 ? `data:${fresh.mimeType};base64,${fresh.base64}` : fresh.uri) : step.s.photo };
    const steps = step.i < b.steps.length ? b.steps.map((x, i) => (i === step.i ? s : x)) : [...b.steps, s];
    return keep(`Step ${step.i + 1} is saved`, { steps });
  };
  return (
    <>
      <Screen
        title="Before the OPD"
        under="What students read before they come"
        back="/admin/opd"
        onRefresh={() => q.refetch()}
        testID="page-before"
        dock={b && (b.bring.length || b.first || b.steps.length) ? <Button icon="eye" onPress={() => setSee(true)} testID="before-see">See it as a student</Button> : undefined}
      >
        {lookOnly(top.o)}
        <Load q={q} skeleton="rows" what="these words">
          {(d) => (
            <>
              <Group title="What to bring">
                {d.bring.map((w, i) => <Row key={`${i}${w}`} icon="bag" title={w} onPress={can ? () => setLine({ i, words: w }) : undefined} testID={`bring-${i}`} />)}
                {!d.bring.length ? <T tone="soft">Nothing on the list yet.</T> : null}
                {can ? <Quiet icon="plus" onPress={() => setLine({ i: d.bring.length, words: "" })} testID="bring-add">Add a thing</Quiet> : null}
                <T v="small">For one day only: open the day, the three dots, What to bring this day.</T>
              </Group>
              <Group title="Steps to the room">
                {d.steps.length ? <Row icon="eye" title={d.showSteps ? "Students see the steps" : "Students do not see them yet"} sub={d.steps.every((s) => s.photo) ? undefined : "Every step needs a photo first"} end={<Toggle on={d.showSteps} off={!can || (!d.showSteps && !d.steps.every((s) => s.photo))} onChange={(on) => void save(on ? "Students see the steps" : "The steps are hidden", { showSteps: on })} label="Show the steps to students" testID="steps-show" />} grow={false} /> : null}
                {d.steps.map((s, i) => <Row key={s.id} lead={<StepPhoto uri={s.photo} n={i + 1} />} title={s.text || "No words yet"} sub={`Step ${i + 1}`} onPress={can ? () => setStep({ i, s }) : undefined} testID={`step-${i}`} />)}
                {!d.steps.length ? (
                  <Card>
                    <T v="bold">From the gate to the room, with photos</T>
                    <T>One photo and one sentence for each step. Students see nothing until you switch it on.</T>
                    {can ? <Quiet icon="camera" onPress={() => setStep({ i: 0, s: { id: `s${Date.now()}`, photo: null, text: "" } })} testID="step-first">Add the first step</Quiet> : null}
                  </Card>
                ) : can ? <Quiet icon="plus" onPress={() => setStep({ i: d.steps.length, s: { id: `s${Date.now()}`, photo: null, text: "" } })} testID="step-add">Add a step</Quiet> : null}
              </Group>
              <Group title="First OPD, shown once to a new student">
                {d.first ? <Card onPress={can ? () => setText(d.first) : undefined} testID="first-text"><T v="read">{d.first}</T></Card> : can ? <Quiet icon="pen" onPress={() => setText("")}>Write the first text</Quiet> : <T tone="soft">Nothing written yet.</T>}
              </Group>
            </>
          )}
        </Load>
      </Screen>

      <Panel open={!!line} onClose={close} title={line && b && line.i >= b.bring.length ? "One more thing to bring" : "What to bring"} testID="sheet-line" foot={<Button off={line?.words.trim() ? false : "Write something first"} onPress={() => { if (!b || !line) return false; const bring = line.i < b.bring.length ? b.bring.map((x, i) => (i === line.i ? line.words.trim() : x)) : [...b.bring, line.words.trim()]; return keep("Saved", { bring }); }} testID="line-save">Save</Button>}>
        <Field bare label="Thing" hint="White coat" value={line?.words ?? ""} onChange={(words) => line && setLine({ ...line, words })} max={80} testID="line-words" />
        {b && line && line.i < b.bring.length ? <Options items={[...(line.i ? [{ icon: "up" as const, title: "Move up", onPress: () => { const bring = shift(b.bring, line.i, -1); close(); void save("Moved up", { bring }); } }] : []), ...(line.i < b.bring.length - 1 ? [{ icon: "down" as const, title: "Move down", onPress: () => { const bring = shift(b.bring, line.i, 1); close(); void save("Moved down", { bring }); } }] : []), { icon: "trash", tone: "problem", title: "Take it off", onPress: () => { const bring = b.bring.filter((_, i) => i !== line.i); close(); void save(`${line.words} is off the list`, { bring }); } }]} /> : null}
      </Panel>

      <Panel open={!!step && !fresh} onClose={close} title={`Step ${(step?.i ?? 0) + 1}`} testID="sheet-step" foot={<Button off={step?.s.text.trim() ? false : "Write one sentence"} onPress={saveStep} testID="step-save">Save the step</Button>}>
        <PhotoPicker label="Photo" why="Show the way, not people. No patient may be in the picture." value={photo} onPick={setFresh} />
        <Field label="One sentence" hint="Enter by the main gate." lines={2} value={step?.s.text ?? ""} onChange={(t) => step && setStep({ ...step, s: { ...step.s, text: t } })} max={140} testID="step-words" />
        {b && step && step.i < b.steps.length ? <Options items={[...(step.i ? [{ icon: "up" as const, title: "Earlier", onPress: () => { const steps = shift(b.steps, step.i, -1); close(); void save("Moved", { steps }); } }] : []), ...(step.i < b.steps.length - 1 ? [{ icon: "down" as const, title: "Later", onPress: () => { const steps = shift(b.steps, step.i, 1); close(); void save("Moved", { steps }); } }] : []), { icon: "trash", tone: "problem", title: "Take this step out", onPress: () => { const steps = b.steps.filter((_, i) => i !== step.i); close(); void save("The step is out", { steps, ...(steps.length ? {} : { showSteps: false }) }); } }]} /> : null}
      </Panel>
      <Confirm open={!!fresh} onClose={() => setFresh(null)} title="No patient in the picture?" yes="No patient, use it" no="Take another" onYes={() => { if (step && fresh) setStep({ ...step, s: { ...step.s, photo: fresh.base64 ? `data:${fresh.mimeType};base64,${fresh.base64}` : fresh.uri } }); }}>
        Look at the whole picture once more, also the back.
      </Confirm>

      <Panel open={text !== null} onClose={close} title="First OPD" testID="sheet-first" foot={<Button onPress={() => { const t = (text ?? "").trim(); return keep("Saved", { first: t }); }} testID="first-save">Save</Button>}>
        <Field bare label="What a new student reads" lines={9} value={text ?? ""} onChange={setText} max={1500} testID="first-words" />
      </Panel>

      <Panel open={see} onClose={() => setSee(false)} title="What a student sees" testID="sheet-see" gap={12}>
        {b ? (
          <>
            {b.first ? <Card><T v="h3">Your first OPD</T><T v="read">{b.first}</T></Card> : null}
            <Group title={`Pack ${count(b.bring.length, "thing")}`}>{b.bring.map((w) => <Row key={w} icon="check" title={w} />)}</Group>
            {b.showSteps ? <Group title="Steps to the room">{b.steps.map((s, i) => <BigStep key={s.id} s={s} n={i + 1} />)}</Group> : <Empty title="No steps" pose={null}>{b.steps.length ? "You have not switched them on." : "Students see nothing here until you add them."}</Empty>}
          </>
        ) : null}
      </Panel>
    </>
  );
}
function StepPhoto({ uri, n }: { uri: string | null; n: number }) {
  const { c } = useLook();
  return uri ? <Image source={{ uri }} accessibilityLabel={`Photo of step ${n}`} style={{ width: 56, height: 56, borderRadius: 6, backgroundColor: c.rest }} /> : <View style={{ width: 56, height: 56, borderRadius: 6, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}><T v="num" tone="word">{String(n)}</T></View>;
}
function BigStep({ s, n }: { s: Step; n: number }) {
  const room = useRoom();
  return (
    <Card pad={false} gap={0}>
      {s.photo ? <Image source={{ uri: s.photo }} accessibilityLabel={`Photo of step ${n}`} style={{ width: room, height: room * 0.62, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} /> : null}
      <Row flat lead={<T v="num" tone="word">{String(n)}</T>} title={s.text} />
    </Card>
  );
}
