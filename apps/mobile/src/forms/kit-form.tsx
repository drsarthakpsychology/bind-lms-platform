import { useNavigation } from "expo-router";
import * as React from "react";
import { Platform, View, type TextInputProps } from "react-native";

import { messageOf } from "@/api/errors";
import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { useHardwareBack } from "@/nav/back";
import { space, useTheme } from "@/theme";
import { answerText, checkAnswers, formPages, keepable, STEPPER_MAX, stillOpen, visibleFields, YES_NO, type AnswerValue, type Answers, type FormField, type HowBase } from "./fields";
import { ChoiceQ, DateQ, ListQ, PhoneQ, StepperQ, TextQ, TimeQ } from "./kit";

export type Values = Record<string, AnswerValue | undefined>;

/** What one of our own forms adds to a question (the website's How): words, rules, and a part it draws itself. */
export type How = HowBase & {
  /** Drawn by the form instead of the kit. Its answer is one string: "" means not answered. */
  draw?: (p: { label: string; required: boolean; help?: string; error?: string; big: boolean; testID: string; value: string; onChange: (v: string) => void; values: Readonly<Values> }) => React.ReactNode;
  input?: TextInputProps;
};
export type Hows = Readonly<Record<string, How>>;
export type SendResult = { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** An answer as people say it (the website's sayAnswer). */
export function sayAnswer(f: Pick<FormField, "type">, v: AnswerValue | undefined, how: HowBase = {}, all: Readonly<Values> = {}): string {
  if (how.say) return v?.length ? how.say(v, all) : "";
  if (how.names && f.type !== "checkbox") return (Array.isArray(v) ? v : v ? [v] : []).map((x) => how.names![x] ?? x).join(", ");
  const t = answerText(v);
  if (f.type === "checkbox") return t ? "Yes" : "No";
  const d = f.type === "date" ? /^(\d{4})-(\d\d)-(\d\d)$/.exec(t) : null;
  if (d) return `${Number(d[3])} ${MONTHS[Number(d[2]) - 1]} ${d[1]}`;
  const c = f.type === "time" ? /^(\d\d):(\d\d)$/.exec(t) : null;
  if (c) return `${Number(c[1]) % 12 || 12}:${c[2]} ${Number(c[1]) < 12 ? "am" : "pm"}`;
  return t;
}

/** Back and Next (or Send) with the line saying what is wrong, for a screen that pins them at the bottom. */
export type StepBar = { line: { text: string; alert: boolean } | null; back: (() => void) | null; backLabel: string; primary: { label: string; busy: boolean; onPress: () => void; testID: string } };

export function StepFooter({ bar, testID = "opd-form" }: { bar: StepBar; testID?: string }) {
  return (
    <View style={{ gap: space[2] }} testID={`${testID}-bar`}>
      {bar.line ? (
        <T v="small" tone={bar.line.alert ? "alert" : "muted"} accessibilityRole={bar.line.alert ? "alert" : undefined} testID={`${testID}-gap`}>
          {bar.line.text}
        </T>
      ) : null}
      <View style={{ flexDirection: "row", gap: space[2] }}>
        {bar.back ? (
          <View style={{ flex: 1 }}>
            <Button kind="quiet" label={bar.backLabel} disabled={bar.primary.busy} onPress={bar.back} testID={`${testID}-back`} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <Button label={bar.primary.label} busy={bar.primary.busy} needsServer={bar.primary.testID.endsWith("submit")} onPress={bar.primary.onPress} testID={bar.primary.testID} />
        </View>
      </View>
    </View>
  );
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
export function KitForm({ fields, onSend, initial, draftKey = null, sendLabel = "Send", sendingLabel, how = {}, startAt = 0, review = true, beforeSend, confirm, onClose, pin, testID = "form" }: { fields: readonly FormField[]; onSend: (a: Answers) => Promise<SendResult>; initial?: Readonly<Values>; draftKey?: string | null; sendLabel?: string; /** Shown while it is sent ("Sending 40%"). */ sendingLabel?: string; how?: Hows; /** Open on this screen: an earlier answer is already given. */ startAt?: number; /** False: no check screen. The lines and the promise stand under the last questions and it is sent from there. */ review?: boolean; /** More lines on the check screen. */ beforeSend?: (values: Readonly<Values>) => React.ReactNode; /** A promise to tick on the check screen. */ confirm?: string; /** Back on the first question. */ onClose?: () => void; /** The screen pins Back and Next itself: always in reach, never below a calendar. */ pin?: (bar: StepBar | null) => void; testID?: string }) {
  const c = useTheme();
  const [typed, setTyped] = React.useState<Values>({});
  const [old, setOld] = React.useState<Values>({});
  const [at, setAt] = React.useState(startAt);
  const [agreed, setAgreed] = React.useState(false);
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

  const every = React.useMemo(() => formPages(fields), [fields]);
  // Only what is still asked, and only choices that still exist.
  const kept = Object.fromEntries(
    fields.flatMap((f) => {
      const v = old[f.key];
      if (!v?.length || how[f.key]?.keep === false) return [];
      if (!f.options) return [[f.key, v]];
      const list = (Array.isArray(v) ? v : [v]).filter((x) => f.options!.includes(x));
      return list.length ? [[f.key, Array.isArray(v) ? list : list[0]!]] : [];
    }),
  );
  // Opened past the first question by a link: what the link says wins over an older draft.
  const values: Values = { ...initial, ...kept, ...(startAt ? initial : null), ...typed };
  const lay = (vals: Values) => {
    const asked = new Set(visibleFields(fields, vals).map((f) => f.key));
    const pages = every.map((p) => ({ ...p, fields: p.fields.filter((f) => asked.has(f.key)) })).filter((p) => p.fields.length);
    // Until the first answer says what else is asked, the number of steps is not known.
    const open = stillOpen(fields, vals);
    return { pages, open, steps: !review ? Math.max(1, pages.length + (open ? 1 : 0)) : pages.length > 1 || open ? pages.length + 1 : 1 };
  };
  const { pages, open, steps } = lay(values);
  const step = Math.min(at, steps - 1);
  const checking = step >= pages.length;
  const page = checking ? undefined : pages[step];

  const check = (vals: Values) => checkAnswers(fields, vals, how);

  function goTo(i: number) {
    clearTimeout(timer.current);
    setAt(i);
  }

  function next(vals: Values) {
    clearTimeout(timer.current);
    if (busy.current) return;
    const { answers, bad } = check(vals);
    // A tap that decides what else is asked comes here before the screen is drawn again.
    const { pages, steps } = lay(vals);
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
    if (confirm && !agreed) {
      haptic.warn();
      return setProblem("Tick the box first.");
    }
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
    const gone = Object.fromEntries((how[key]?.clears ?? []).map((k) => [k, ""]));
    const now = { ...values, ...gone, [key]: v };
    setTyped({ ...typed, ...gone, [key]: v });
    setAgreed(false);
    if (errors[key]) setErrors(Object.fromEntries(Object.entries(errors).filter(([k]) => k !== key)));
    setProblem(null);
    if (draftKey) {
      const keep = Object.fromEntries(fields.filter((f) => keepable(f) && how[f.key]?.keep !== false && now[f.key]?.length).map((f) => [f.key, now[f.key]]));
      void saveDraft(draftKey, { until: draftUntil(), values: keep });
    }
    const one = page?.fields.length === 1 ? page.fields[0]!.type : null;
    // A tap never sends: when this answer turns out to be the only question, Send waits for its own press.
    if (step < lay(now).steps - 1 && (one === "single_choice" || one === "yes_no")) timer.current = setTimeout(() => next(now), NEXT_MS);
  }

  function blur(key: string) {
    if (!values[key]?.length) return;
    const e = check(values).bad[key];
    if (e) setErrors((cur) => ({ ...cur, [key]: e }));
  }

  // The phone's Back goes one question back; on the first one it leaves, as everywhere.
  const close = React.useRef(onClose);
  React.useEffect(() => {
    close.current = onClose;
  });
  useHardwareBack(() => {
    clearTimeout(timer.current);
    if (step === 0) return close.current?.();
    setToCheck(false);
    setAt(step - 1);
  }, step > 0 || Boolean(onClose));
  // iPhone has no such button, and a swipe would leave the whole form: off after the first question (Back is on the page).
  const navigation = useNavigation();
  const far = step > 0 || Boolean(onClose);
  React.useEffect(() => {
    if (Platform.OS !== "ios" || !far) return;
    navigation.setOptions({ gestureEnabled: false });
    return () => navigation.setOptions({ gestureEnabled: true });
  }, [navigation, far]);

  const word = step === steps - 1 ? sendLabel : toCheck || step === pages.length - 1 ? "Check answers" : "Next";
  const back = step > 0 || onClose ? () => {
    if (step === 0) return onClose?.();
    setToCheck(false);
    goTo(step - 1);
  } : null;
  const line = problem ?? page?.fields.map((f) => errors[f.key]).find(Boolean) ?? null;
  // The pinned bar always runs the latest handlers.
  const run = React.useRef({ next: () => {}, back: () => {} });
  React.useLayoutEffect(() => {
    run.current = { next: () => next(values), back: () => back?.() };
  });
  const hasBack = Boolean(back);
  const last = step === steps - 1;
  React.useEffect(() => {
    pin?.({ line: line ? { text: line, alert: true } : null, back: hasBack ? () => run.current.back() : null, backLabel: step === 0 ? "Cancel" : "Back", primary: { label: sending && sendingLabel ? sendingLabel : word, busy: sending, onPress: () => run.current.next(), testID: `${testID}-${last ? "submit" : "next"}` } });
  }, [pin, line, hasBack, step, sending, sendingLabel, word, last, testID]);
  React.useEffect(() => (pin ? () => pin(null) : undefined), [pin]);

  /** The last lines and the promise to tick, right above Send. */
  const promise = (
    <>
      {beforeSend ? beforeSend(values) : null}
      {confirm ? (
        <ChoiceQ
          label=""
          required
          many
          help=""
          value={agreed ? [confirm] : []}
          options={[confirm]}
          onPick={() => {
            setAgreed(!agreed);
            setProblem(null);
          }}
          testID={`${testID}-confirm`}
        />
      ) : null}
    </>
  );

  return (
    <View style={{ gap: space[6] }} testID={testID}>
      {steps > 1 ? (
        <View style={{ gap: space[2] }}>
          <T v="small" tone="muted" num accessibilityLiveRegion="polite" testID={`${testID}-step-line`}>
            {open ? `Step ${step + 1}` : `Step ${step + 1} of ${steps}`}
          </T>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: c.tint, overflow: "hidden" }}>
            <View style={{ height: 8, borderRadius: 4, width: `${((step + 1) / (open ? every.length + 1 : steps)) * 100}%`, backgroundColor: c.link }} />
          </View>
        </View>
      ) : null}

      {page ? (
        <View key={page.fields[0]!.key} testID={`${testID}-step-${page.fields[0]!.key}`} style={{ gap: space[6] }}>
          {page.title ? (
            <T v="small" tone="link">
              {page.title}
            </T>
          ) : null}
          {page.fields.map((f) => (
            <Question key={f.key} f={f} how={how[f.key]} values={values} big={page.fields.length === 1} value={values[f.key]} error={pin ? undefined : errors[f.key]} onChange={(v) => change(f.key, v)} onBlur={() => blur(f.key)} testID={`${testID}-${f.key}`} />
          ))}
          {!review && step === steps - 1 ? promise : null}
        </View>
      ) : (
        <View style={{ gap: space[2] }} testID={`${testID}-step-review`}>
          {pages.length ? <T v="h1">Check your answers</T> : null}
          {pages.flatMap((p, i) =>
            p.fields.map((f) => (
              <View key={f.key} style={{ flexDirection: "row", alignItems: "center", gap: space[3], borderTopWidth: 1, borderColor: c.hairline, paddingVertical: space[2] }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="small" tone="muted">
                    {f.label}
                  </T>
                  <T v="bodyStrong">{sayAnswer(f, values[f.key], how[f.key], values) || "Not answered"}</T>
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
          {promise}
        </View>
      )}

      {problem && !pin ? (
        <T v="bodyStrong" tone="danger" accessibilityRole="alert">
          {problem}
        </T>
      ) : null}

      {pin ? null : <View style={{ gap: space[2] }}>
        <Button label={sending && sendingLabel ? sendingLabel : word} busy={sending && !sendingLabel} disabled={sending} needsServer={step === steps - 1} onPress={() => next(values)} testID={`${testID}-next`} />
        {back ? <Button kind="quiet" label="Back" disabled={sending} onPress={back} testID={`${testID}-back`} /> : null}
      </View>}
    </View>
  );
}

function Question({ f, how = {}, values, value, error, big, onChange, onBlur, testID }: { f: FormField; how?: How; values: Readonly<Values>; value: AnswerValue | undefined; error?: string; big: boolean; onChange: (v: AnswerValue) => void; onBlur: () => void; testID: string }) {
  const common = { label: f.label, required: f.required, help: f.help, error, big, testID };
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const text = list[0] ?? "";
  const p = { ...common, value: text, onChange, onBlur };
  if (how.draw) return how.draw({ ...common, value: text, onChange, values });
  const words = { names: how.names, notes: how.notes };
  const input: TextInputProps = { ...(how.max ? { maxLength: how.max } : {}), ...(how.placeholder ? { placeholder: how.placeholder } : {}), ...how.input };
  switch (f.type) {
    case "multiple_choice":
      return <ChoiceQ {...common} {...words} many value={list} options={f.options ?? []} onPick={(o) => onChange((f.options ?? []).filter((x) => (x === o ? !list.includes(o) : list.includes(x))))} />;
    case "single_choice":
      return <ChoiceQ {...common} {...words} value={list} options={f.options ?? []} onPick={onChange} />;
    case "yes_no":
      return <ChoiceQ {...common} value={list} options={YES_NO} onPick={onChange} />;
    case "checkbox":
      return <ChoiceQ {...common} many help={f.help ?? ""} names={how.names} value={text ? ["Yes, I agree"] : []} options={["Yes, I agree"]} onPick={() => onChange(text ? "" : "Yes")} />;
    case "dropdown":
      return <ListQ {...p} options={f.options ?? []} />;
    case "long_text":
      return <TextQ {...p} area input={input} />;
    case "email":
      return <TextQ {...p} input={{ keyboardType: "email-address", autoCapitalize: "none", autoCorrect: false, autoComplete: "email" }} />;
    case "number":
      return <TextQ {...p} input={{ keyboardType: "numeric" }} />;
    case "phone":
      return <PhoneQ {...p} />;
    case "date":
      return <DateQ {...p} min={how.minDate} />;
    case "time":
      return <TimeQ {...p} />;
    case "stepper":
      return <StepperQ {...p} min={how.min} max={how.max ?? STEPPER_MAX} />;
    default:
      return <TextQ {...p} input={input} />;
  }
}
