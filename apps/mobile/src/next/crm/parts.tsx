import * as React from "react";
import { AppState, View } from "react-native";

import { crmAddDays, NEXT_DAYS, nextWords, type CallResult, type CrmWord } from "@/api/contract-crm";
import { Badge, Button, DateField, Field, Group, leaveTo, Panel, Round, T, Tabs, todayIn } from "../kit";
import { ChoiceWrap } from "../students/list";
import { call } from "../students/open";

/** Parts that the people who want to join and the colleges share, so both lists look and work the same. */

const PAGES = { people: "/admin/enquiries", colleges: "/admin/colleges", week: "/admin/people/week" } as const;
/** The three pages beside each other. Back leads to More from each of them. */
export function CrmTabs({ on }: { on: keyof typeof PAGES }) {
  return <Tabs items={[{ id: "people", title: "People" }, { id: "colleges", title: "Colleges" }, { id: "week", title: "This week" }]} on={on} onChange={(id) => id !== on && leaveTo(PAGES[id as keyof typeof PAGES])} testID="crm" />;
}

/** The name in full, two lines if it must, and one line under it. */
export const oneLine = (title: string, sub: string) => ({
  title: <T v="bold" numberOfLines={2}>{title}</T>,
  sub: <T v="small" numberOfLines={1}>{sub}</T>,
});

/** The next day as a sentence: "Next: in 3 days.", and once it is there "Today." or "1 day late." */
export const nextLine = (next: string, today: string): string => {
  const words = nextWords(next, today);
  return next <= today ? `${words}.` : `Next: ${words.replace(/^[IT]/, (x) => x.toLowerCase())}.`;
};

/** The day to call, in a row. */
export function NextBadge({ next, today = todayIn() }: { next: string | null; today?: string }) {
  if (!next) return <Badge>No day yet</Badge>;
  return <Badge tone={next <= today ? "careful" : undefined} icon={next <= today ? "phone" : "calendar"}>{nextWords(next, today)}</Badge>;
}

/** Call and the dots, at the right of a row. Without a number the sign of what comes first instead. */
export function RowEnd({ name, phone, other, onCalled, onMore }: { name: string; phone: string | null; other?: { icon: "mail" | "plus"; label: string; onPress: () => void }; onCalled?: () => void; onMore?: () => void }) {
  const ring = useAfterCall(onCalled);
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {phone ? <Round icon="phone" label={`Call ${name}`} onPress={() => ring(phone)} testID={`call-${name}`} /> : other ? <Round icon={other.icon} label={other.label} onPress={other.onPress} /> : null}
      {onMore ? <Round icon="more" label={`More for ${name}`} onPress={onMore} testID={`more-${name}`} /> : null}
    </View>
  );
}

/** Rings the number, and asks how it went when he is back. Where the phone does not leave the app the question comes by itself. */
export function useAfterCall(ask?: () => void): (phone: string) => void {
  const waits = React.useRef(false);
  const said = React.useRef(ask);
  React.useEffect(() => void (said.current = ask));
  const now = React.useCallback(() => {
    if (!waits.current) return;
    waits.current = false;
    said.current?.();
  }, []);
  React.useEffect(() => {
    let gone = false;
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background") gone = true;
      if (s === "active" && gone) {
        gone = false;
        now();
      }
    });
    return () => sub.remove();
  }, [now]);
  return (phone) => {
    waits.current = true;
    call(phone);
    setTimeout(() => AppState.currentState === "active" && now(), 1200);
  };
}

export type StepAnswer<K extends string> = { call?: CallResult; step?: K; next?: string | null; note?: string };
type StepProps<K extends string> = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Opened by a call: asks first whether somebody answered. */
  called?: boolean;
  steps: readonly CrmWord<K>[] | null;
  stepTitle?: string;
  step: K | null;
  next: string | null;
  /** A step that brings its own next day (Resting). */
  restDay?: (step: K) => string | null | undefined;
  onSave: (a: StepAnswer<K>) => unknown;
};
/** After a call, or for a change at any time: the step, the next day, a few words, one Save. Only what was changed is sent. */
export function StepPanel<K extends string>(p: StepProps<K>) {
  return p.open ? <StepBody {...p} /> : null;
}
function StepBody<K extends string>({ onClose, title, called, steps, stepTitle = "Step", step, next, restDay, onSave }: StepProps<K>) {
  const today = todayIn();
  const [result, setResult] = React.useState<CallResult | null>(null);
  const [to, setTo] = React.useState<K | null>(step);
  // A day that is over is no plan for the next one.
  const [day, setDay] = React.useState<string | null>(next && next > today ? next : null);
  const [touched, setTouched] = React.useState(false);
  const [note, setNote] = React.useState("");
  const pickDay = (d: string | null) => (setDay(d), setTouched(true));
  const moved = to !== null && to !== step;
  const dayChanged = day !== next && (touched || !!called);
  const ready = called ? result !== null : moved || dayChanged || !!note.trim();
  const quick = NEXT_DAYS.map((d) => ({ id: crmAddDays(today, d.days), title: d.label }));
  const send = () => onSave({ ...(called && result ? { call: result } : {}), ...(moved ? { step: to } : {}), ...(dayChanged ? { next: day } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
  return (
    <Panel open onClose={onClose} title={title} testID="step-panel" foot={<Button icon="check" off={ready ? false : called ? "Say how it went" : "Nothing changed yet"} onPress={send} testID="step-save">Save</Button>}>
      <View style={{ gap: 16 }}>
        {called ? <ChoiceWrap items={[{ id: "talked", title: "We talked" }, { id: "no_answer", title: "No answer" }]} on={result} onPick={(r) => (setResult(r as CallResult), r === "no_answer" && !day && setDay(crmAddDays(today, 2)))} /> : null}
        {steps && (!called || result === "talked") ? (
          <Group title={stepTitle}>
            <ChoiceWrap
              items={steps.map((s) => ({ id: s.id, title: s.label }))}
              on={to}
              onPick={(s) => {
                setTo(s as K);
                const own = restDay?.(s as K);
                if (own !== undefined) pickDay(own);
              }}
            />
          </Group>
        ) : null}
        {!called || result ? (
          <>
            <Group title="Next day">
              <ChoiceWrap items={quick} on={day} onPick={(d) => pickDay(d === day ? null : d)} />
              <DateField label="Another day" value={day && !quick.some((q) => q.id === day) ? day : null} onChange={pickDay} from={today} />
            </Group>
            <Field label="A few words" value={note} onChange={setNote} lines={2} max={2000} testID="step-note" />
          </>
        ) : null}
      </View>
    </Panel>
  );
}
