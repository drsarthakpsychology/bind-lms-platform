import { useNavigation } from "expo-router";
import * as React from "react";
import { Platform, View } from "react-native";

import { messageOf } from "@/api/errors";
import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { useHardwareBack } from "@/nav/back";
import { space, useTheme } from "@/theme";
import { answerText, formPages, keepable, STEPPER_MAX, validateAnswers, visibleFields, YES_NO, type AnswerValue, type Answers, type FormField } from "./fields";
import { ChoiceQ, DateQ, ListQ, PhoneQ, StepperQ, TextQ, TimeQ } from "./kit";

type Values = Record<string, AnswerValue | undefined>;
export type SendResult = { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** An answer as people say it (the website's sayAnswer). */
export function sayAnswer(f: Pick<FormField, "type">, v: AnswerValue | undefined): string {
  const t = answerText(v);
  if (f.type === "checkbox") return t ? "Yes" : "No";
  const d = f.type === "date" ? /^(\d{4})-(\d\d)-(\d\d)$/.exec(t) : null;
  if (d) return `${Number(d[3])} ${MONTHS[Number(d[2]) - 1]} ${d[1]}`;
  const c = f.type === "time" ? /^(\d\d):(\d\d)$/.exec(t) : null;
  if (c) return `${Number(c[1]) % 12 || 12}:${c[2]} ${Number(c[1]) < 12 ? "am" : "pm"}`;
  return t;
}

/** Drafts are forgotten after a day, and phone and ID numbers are never kept (as on the website). */
const DRAFT_MS = 24 * 60 * 60 * 1000;
const draftUntil = () => Date.now() + DRAFT_MS;
const NEXT_MS = 240;

/**
 * A whole form from its question definitions, native: one question or one small
 * group at a time, Back on the phone goes one question back, a tap on a single
 * answer goes on by itself, everything can be checked, and it is sent once.
 * Put it inside a Screen. The caller shows its own "sent" when `onSend` says ok.
 */
export function KitForm({ fields, onSend, initial, draftKey = null, sendLabel = "Send", testID = "form" }: { fields: readonly FormField[]; onSend: (a: Answers) => Promise<SendResult>; initial?: Readonly<Values>; draftKey?: string | null; sendLabel?: string; testID?: string }) {
  const c = useTheme();
  const [typed, setTyped] = React.useState<Values>({});
  const [old, setOld] = React.useState<Values>({});
  const [at, setAt] = React.useState(0);
  const [toCheck, setToCheck] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [problem, setProblem] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);
  const busy = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  React.useEffect(() => {
    if (!draftKey) return;
    let live = true;
    void loadDraft<{ until: number; values: Values }>(draftKey).then((d) => {
      if (live && d?.values && typeof d.until === "number" && Date.now() < d.until) setOld(d.values);
    });
    return () => {
      live = false;
    };
  }, [draftKey]);

  const values: Values = { ...initial, ...old, ...typed };
  const every = React.useMemo(() => formPages(fields), [fields]);
  const asked = new Set(visibleFields(fields, values).map((f) => f.key));
  const pages = every.map((p) => ({ ...p, fields: p.fields.filter((f) => asked.has(f.key)) })).filter((p) => p.fields.length);
  const steps = pages.length > 1 ? pages.length + 1 : 1;
  const step = Math.min(at, steps - 1);
  const checking = step >= pages.length;
  const page = checking ? undefined : pages[step];

  const check = (vals: Values) => {
    const r = validateAnswers(fields as FormField[], vals);
    return r.ok ? { answers: r.answers, bad: {} as Record<string, string> } : { answers: null, bad: r.errors };
  };

  function goTo(i: number) {
    clearTimeout(timer.current);
    setAt(i);
  }

  function next(vals: Values) {
    clearTimeout(timer.current);
    if (busy.current) return;
    const { answers, bad } = check(vals);
    if (page) {
      const here = Object.fromEntries(page.fields.filter((f) => bad[f.key]).map((f) => [f.key, bad[f.key]!]));
      if (Object.keys(here).length) {
        haptic.warn();
        return setErrors(here);
      }
      if (step < steps - 1) {
        const missing = pages.findIndex((p) => p.fields.some((f) => bad[f.key]));
        const to = toCheck ? (missing >= 0 ? missing : steps - 1) : step + 1;
        if (to === steps - 1) setToCheck(false);
        return goTo(to);
      }
    }
    if (!answers) return show(bad, "Please check the answers marked below.");
    void sendIt(answers);
  }

  function show(bad: Record<string, string>, text: string) {
    haptic.warn();
    setErrors(bad);
    setProblem(text);
    const i = pages.findIndex((p) => p.fields.some((f) => bad[f.key]));
    if (i >= 0) goTo(i);
  }

  async function sendIt(answers: Answers) {
    busy.current = true;
    setSending(true);
    setProblem(null);
    try {
      const r = await onSend(answers);
      if (r.ok) {
        haptic.success();
        if (draftKey) await clearDraft(draftKey);
      } else if (r.errors && Object.keys(r.errors).length) show(r.errors, r.error);
      else setProblem(r.error);
    } catch (e) {
      setProblem(messageOf(e));
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function change(key: string, v: AnswerValue) {
    clearTimeout(timer.current);
    const now = { ...values, [key]: v };
    setTyped({ ...typed, [key]: v });
    if (errors[key]) setErrors(Object.fromEntries(Object.entries(errors).filter(([k]) => k !== key)));
    setProblem(null);
    if (draftKey) {
      const keep = Object.fromEntries(fields.filter((f) => keepable(f) && now[f.key]?.length).map((f) => [f.key, now[f.key]]));
      void saveDraft(draftKey, { until: draftUntil(), values: keep });
    }
    const one = page?.fields.length === 1 ? page.fields[0]!.type : null;
    if (steps > 1 && (one === "single_choice" || one === "yes_no")) timer.current = setTimeout(() => next(now), NEXT_MS);
  }

  function blur(key: string) {
    if (!values[key]?.length) return;
    const e = check(values).bad[key];
    if (e) setErrors((cur) => ({ ...cur, [key]: e }));
  }

  // The phone's Back goes one question back; on the first one it leaves, as everywhere.
  useHardwareBack(() => {
    clearTimeout(timer.current);
    setToCheck(false);
    setAt(step - 1);
  }, step > 0);
  // iPhone has no such button, and a swipe would leave the whole form: off after the first question (Back is on the page).
  const navigation = useNavigation();
  const far = step > 0;
  React.useEffect(() => {
    if (Platform.OS !== "ios" || !far) return;
    navigation.setOptions({ gestureEnabled: false });
    return () => navigation.setOptions({ gestureEnabled: true });
  }, [navigation, far]);

  const word = step === steps - 1 ? sendLabel : toCheck || step === pages.length - 1 ? "Check answers" : "Next";
  return (
    <View style={{ gap: space[6] }} testID={testID}>
      {steps > 1 ? (
        <View style={{ gap: space[2] }}>
          <T v="small" tone="muted" num accessibilityLiveRegion="polite">
            Step {step + 1} of {steps}
          </T>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: c.tint, overflow: "hidden" }}>
            <View style={{ height: 8, borderRadius: 4, width: `${((step + 1) / steps) * 100}%`, backgroundColor: c.link }} />
          </View>
        </View>
      ) : null}

      {page ? (
        <View key={page.fields[0]!.key} style={{ gap: space[6] }}>
          {page.title ? (
            <T v="small" tone="link">
              {page.title}
            </T>
          ) : null}
          {page.fields.map((f) => (
            <Question key={f.key} f={f} big={page.fields.length === 1} value={values[f.key]} error={errors[f.key]} onChange={(v) => change(f.key, v)} onBlur={() => blur(f.key)} testID={`${testID}-${f.key}`} />
          ))}
        </View>
      ) : (
        <View style={{ gap: space[2] }}>
          <T v="h1">Check your answers</T>
          {pages.flatMap((p, i) =>
            p.fields.map((f) => (
              <View key={f.key} style={{ flexDirection: "row", alignItems: "center", gap: space[3], borderTopWidth: 1, borderColor: c.hairline, paddingVertical: space[2] }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="small" tone="muted">
                    {f.label}
                  </T>
                  <T v="bodyStrong">{sayAnswer(f, values[f.key]) || "Not answered"}</T>
                </View>
                <Button
                  kind="text"
                  label="Change"
                  accessibilityHint={f.label}
                  onPress={() => {
                    setToCheck(true);
                    goTo(i);
                  }}
                  testID={`${testID}-change-${f.key}`}
                />
              </View>
            )),
          )}
        </View>
      )}

      {problem ? (
        <T v="bodyStrong" tone="danger" accessibilityRole="alert">
          {problem}
        </T>
      ) : null}

      <View style={{ gap: space[2] }}>
        <Button label={word} busy={sending} onPress={() => next(values)} testID={`${testID}-next`} />
        {step > 0 ? (
          <Button
            kind="quiet"
            label="Back"
            disabled={sending}
            onPress={() => {
              setToCheck(false);
              goTo(step - 1);
            }}
            testID={`${testID}-back`}
          />
        ) : null}
      </View>
    </View>
  );
}

function Question({ f, value, error, big, onChange, onBlur, testID }: { f: FormField; value: AnswerValue | undefined; error?: string; big: boolean; onChange: (v: AnswerValue) => void; onBlur: () => void; testID: string }) {
  const common = { label: f.label, required: f.required, help: f.help, error, big, testID };
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const text = list[0] ?? "";
  const p = { ...common, value: text, onChange, onBlur };
  switch (f.type) {
    case "multiple_choice":
      return <ChoiceQ {...common} many value={list} options={f.options ?? []} onPick={(o) => onChange((f.options ?? []).filter((x) => (x === o ? !list.includes(o) : list.includes(x))))} />;
    case "single_choice":
      return <ChoiceQ {...common} value={list} options={f.options ?? []} onPick={onChange} />;
    case "yes_no":
      return <ChoiceQ {...common} value={list} options={YES_NO} onPick={onChange} />;
    case "checkbox":
      return <ChoiceQ {...common} many help={f.help ?? ""} value={text ? ["Yes, I agree"] : []} options={["Yes, I agree"]} onPick={() => onChange(text ? "" : "Yes")} />;
    case "dropdown":
      return <ListQ {...p} options={f.options ?? []} />;
    case "long_text":
      return <TextQ {...p} area />;
    case "email":
      return <TextQ {...p} input={{ keyboardType: "email-address", autoCapitalize: "none", autoCorrect: false, autoComplete: "email" }} />;
    case "number":
      return <TextQ {...p} input={{ keyboardType: "numeric" }} />;
    case "phone":
      return <PhoneQ {...p} />;
    case "date":
      return <DateQ {...p} />;
    case "time":
      return <TimeQ {...p} />;
    case "stepper":
      return <StepperQ {...p} max={STEPPER_MAX} />;
    default:
      return <TextQ {...p} />;
  }
}
