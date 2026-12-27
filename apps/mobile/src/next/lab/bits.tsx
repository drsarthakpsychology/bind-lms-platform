import * as React from "react";
import { View } from "react-native";

import type { LabExperiment } from "@/lab/types";
import { loadDraft, saveDraft } from "@/lib/drafts";
import { Field, Quiet, say, Stack, T, useLook } from "@/next/kit";
import { checkDone, reflected } from "./data";
import { Questions } from "./run";

export function CheckYourself({ e, onLeave }: { e: LabExperiment; onLeave: () => void }) {
  const [seed, setSeed] = React.useState(() => Date.now() % 10_000);
  const steps = React.useMemo(() => e.checks.map((k, i) => ({ id: `${e.id}-${i}`, prompt: k.q, options: k.options, answer: k.answer, why: k.why })), [e]);
  return (
    <Questions
      key={seed}
      title={e.title}
      steps={steps}
      seed={seed}
      onLeave={onLeave}
      onAgain={() => setSeed(seed + 1)}
      onDone={(r) =>
        checkDone(
          e.id,
          r.map((x) => x.picked),
          r.filter((x) => x.right).length,
        )
      }
      endWord="Back to the experiment"
    />
  );
}

/** What you do, as numbered steps. */
export function HowTo({ steps }: { steps: string[] }) {
  const { c } = useLook();
  return (
    <Stack gap={12}>
      <T v="h2">What you do</T>
      {steps.map((s, i) => (
        <View key={s} style={{ flexDirection: "row", gap: 14 }}>
          <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: c.rest, alignItems: "center", justifyContent: "center" }}>
            <T v="bold" style={{ lineHeight: 22 }}>
              {String(i + 1)}
            </T>
          </View>
          <T flex style={{ paddingTop: 5 }}>
            {s}
          </T>
        </View>
      ))}
    </Stack>
  );
}

/** Bars, each with its name. Many small ones (a curve over a list) stand up; few lie down. */
export function Bars({ items, label }: { items: { label: string; part: number; value?: string; mark?: boolean }[]; label?: string }) {
  const l = useLook();
  const { c } = l;
  if (!items.length) return null;
  const said = `${label ?? "Your result"}: ${items.map((b) => `${b.label} ${b.value ?? `${Math.round(b.part * 100)} percent`}`).join(", ")}`;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  return (
    <View accessible accessibilityLabel={said} style={{ gap: 10 }}>
      {label ? <T v="label">{label}</T> : null}
      {items.length > 6 ? (
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: 110 }}>
          {items.map((b, i) => (
            <View key={i} style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <View style={{ width: "100%", height: 5 + clamp(b.part) * 80, borderRadius: 3, backgroundColor: c.blue }} />
              <T style={{ fontSize: 12, lineHeight: 15, color: c.soft }}>{b.label}</T>
            </View>
          ))}
        </View>
      ) : (
        items.map((b) => (
          <View key={b.label} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
              <T v="bold" flex>
                {b.label}
              </T>
              {b.value ? <T v="bold">{b.value}</T> : null}
            </View>
            <View style={{ height: 18, borderRadius: 4, backgroundColor: c.rest, overflow: "hidden" }}>
              <View style={{ height: 18, width: `${clamp(b.part) * 100}%`, borderRadius: 4, backgroundColor: b.mark === false ? c.soft : c.blue }} />
            </View>
          </View>
        ))
      )}
    </View>
  );
}

/** What usually happens, why, in the clinic, and how sure we are. */
export function About({ e }: { e: LabExperiment }) {
  const part = (title: string, paras: string[]) => (
    <Stack gap={8} style={{ paddingTop: 20 }}>
      <T v="h2">{title}</T>
      {paras.map((p) => (
        <T key={p} v="read">
          {p}
        </T>
      ))}
    </Stack>
  );
  return (
    <View>
      {part("What usually happens", [e.finding])}
      {part("Why it happens", e.theory)}
      {part("In the clinic", e.clinic)}
      <Stack gap={8} style={{ paddingTop: 20 }}>
        <T v="h2">How sure are we?</T>
        <T v="h3">{e.evidence.status}</T>
        <T v="read">{e.evidence.note}</T>
      </Stack>
    </View>
  );
}

/** The reflection. The words stay on this phone, as on the website; the server only hears that it was written. */
export function Reflect({ e, done }: { e: LabExperiment; done: boolean }) {
  const name = `next.lab-reflect:${e.id}`;
  const [text, setText] = React.useState("");
  const typed = React.useRef(false);
  React.useEffect(() => {
    let on = true;
    void loadDraft<{ text: string }>(name).then((d) => {
      if (on && d?.text && !typed.current) setText(d.text);
    });
    return () => {
      on = false;
    };
  }, [name]);
  return (
    <Stack gap={10} style={{ paddingTop: 28 }}>
      <T v="h2">Think about it</T>
      <Field
        label={e.reflect}
        help={done && !text ? "You wrote one before. Its words stay on the phone you used." : done ? "You wrote this one. You can change it." : "Your words stay on this phone."}
        value={text}
        onChange={(t) => {
          typed.current = true;
          setText(t);
          void saveDraft(name, { text: t });
        }}
        lines={5}
        testID="reflect"
      />
      <Quiet
        icon="check"
        off={text.trim().length < 3}
        onPress={() => {
          reflected(e.id);
          say("Kept on this phone");
        }}
        testID="reflect-keep"
      >
        {done ? "Keep the change" : "Done"}
      </Quiet>
    </Stack>
  );
}
