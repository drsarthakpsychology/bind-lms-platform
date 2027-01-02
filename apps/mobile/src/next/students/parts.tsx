import * as React from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { ApiFailure, messageOf } from "@/api/errors";
import { haptic } from "@/lib/haptics";
import type * as S from "../api/students";
import { patchStudents, remindBody, studentsApi, useCanWrite } from "../api/students";
import { Avatar, Badge, Button, changed, confirmed, Field, later, open, Options, Panel, Picker, Quiet, Round, Row, say, SwipeRow, T, useLook, type Action } from "../kit";
import { facts, firstOf, many, NO_FILTER, type Filter } from "./logic";

export const useId = (): string => {
  const p = useLocalSearchParams<{ id: string }>().id;
  return typeof p === "string" ? p : "";
};
export const useParam = (name: string): string | null => {
  const p = useLocalSearchParams()[name];
  return typeof p === "string" && p ? p : null;
};
export const messageTo = (ids: string[]): void => open(`/admin/message/new?to=${ids.map(encodeURIComponent).join(",")}`);
export const studentAt = (id: string, part = ""): string => `/admin/student/${encodeURIComponent(id)}${part ? `/${part}` : ""}`;

/** Does something that cannot be taken back in 10 seconds, and says how it went. For a main button. */
export async function act(run: () => Promise<unknown>, o: { done?: string; changes: Action | Action[] }): Promise<boolean> {
  try {
    await run();
    if (o.done) say(o.done);
    (Array.isArray(o.changes) ? o.changes : [o.changes]).forEach((a) => changed(a));
    return true;
  } catch (e) {
    haptic.warn();
    say(messageOf(e));
    return false;
  }
}

/** Whose link is asked about or on its way: a second tap is the same tap. */
const linking = new Map<string, Promise<boolean>>();
/** A new login link for one student. The one way to send it: it asks first, in the words of the website. */
export function sendLink(p: Pick<S.Student, "id" | "name" | "email">, o: { done?: string; /** With the link, once it went. */ then?: (url: string | null) => unknown } = {}): Promise<boolean> {
  const on = linking.get(p.id);
  if (on) return on;
  const run = confirmed({
    policy: "student.link",
    ask: { title: `Email ${p.name || "this student"} a login link?`, body: `It goes to ${p.email}. Older links stop working. A password they already set stays.`, yes: "Send the link" },
    word: o.done ?? `Login link sent to ${p.email}`,
    run: async () => {
      const r = await studentsApi.loginLinks([p.id]);
      if (!r.sent) throw new ApiFailure("server_error", "The email did not go. Try again later.", 500);
      await o.then?.(r.url);
    },
    changes: "student.edit",
  }).finally(() => linking.delete(p.id));
  linking.set(p.id, run);
  return run;
}

/** One line for a view admin, on every page. */
export function LookOnly() {
  return useCanWrite() ? null : <T tone="soft">You can look, not change.</T>;
}

/** Sign in off or on, for one or many, at once. A pause has Undo: a wrong tap locks somebody out. */
export function pause(list: Pick<S.Student, "id" | "name">[], on: boolean): void {
  const ids = list.map((s) => s.id);
  const who = list.length === 1 ? firstOf(list[0]!.name) : many(list.length, "student");
  let back = () => {};
  later({
    policy: on ? "student.pause" : "student.allow",
    word: `${who} ${on ? "paused" : "can sign in again"}`,
    note: on ? "OPD days stay" : undefined,
    show: () => (back = patchStudents(ids, { state: on ? "paused" : "active", since: on ? new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10) : null })),
    back: () => back(),
    run: () => studentsApi.pause(ids, on),
    undo: on ? () => studentsApi.pause(ids, false) : undefined,
    changes: "student.pause",
  });
}
export function reopen(s: Pick<S.Student, "id" | "name">): Promise<boolean> {
  return confirmed({
    policy: "student.reopen",
    ask: { title: `Take ${firstOf(s.name)} back?`, body: "They can sign in again. No OPD day comes back by itself.", yes: "Take back" },
    word: `${firstOf(s.name)} is back`,
    run: () => studentsApi.reopen(s.id),
    changes: "student.end",
  });
}
/** A short ready message. The phone waits the 10 seconds, so nobody is told before. */
export function remind(ids: string[], about: "papers" | "tasks" | "quiet", who: string): void {
  let back = () => {};
  later({
    policy: "student.remind",
    word: `Reminder to ${who}`,
    keep: [{ method: "POST", path: "/admin/messages", body: remindBody(ids, about) }],
    show: () => (back = patchStudents(ids, { wrote: true, already: "You wrote today" })),
    back: () => back(),
    run: (name) => studentsApi.remind(ids, about, name),
    changes: "message.send",
  });
}

export const FIX_WORD: Record<S.Fix, string> = { login: "Login stuck", mail: "Emails do not arrive", mobile: "No mobile number", details: "Details not filled", opdDay: "No OPD day yet", caseCount: "Case count due", leave: "No leave left" };

/** One person of the list: two facts, and one reason only when there is one. */
export const StudentRow = React.memo(function StudentRow({ s, filter = NO_FILTER, picking, picked, onPick, onMore }: { s: S.Student; filter?: Filter; picking?: boolean; picked?: boolean; onPick?: (id: string) => void; onMore?: (s: S.Student) => void }) {
  const { fit } = useLook();
  const why = (filter.why ? s.reasons.find((r) => r.key === filter.why) : null) ?? s.reasons[0];
  const fix = filter.fix ?? null;
  const row = (
    <Row
      lead={<Avatar name={s.name} photo={s.photo} />}
      title={s.name}
      // An address never breaks in the middle.
      sub={fix === "mobile" || fix === "mail" ? <T v="small" numberOfLines={1}>{facts(s, filter)}</T> : facts(s, filter)}
      more={
        why || fix || s.oftenLate || s.now ? (
          <View style={{ gap: 3, alignItems: "flex-start" }}>
            {why ? <Badge tone="careful">{why.words}</Badge> : fix ? <Badge tone="careful">{FIX_WORD[fix]}</Badge> : s.now ? <Badge tone="good" icon="eye">On VIBHA now</Badge> : s.oftenLate ? <Badge icon="late">Often late</Badge> : null}
            {why && s.already ? <T v="small">{s.already}</T> : null}
          </View>
        ) : undefined
      }
      label={[s.name, facts(s, filter), why?.words, s.already].filter(Boolean).join(", ")}
      picked={picking ? !!picked : undefined}
      onPress={picking ? () => onPick?.(s.id) : undefined}
      to={picking ? undefined : studentAt(s.id)}
      onHold={onPick && !picking ? () => onPick(s.id) : undefined}
      end={!picking && onMore && fit !== "tight" ? <Round icon="more" label={`More for ${s.name}`} onPress={() => onMore(s)} testID={`more-${s.id}`} /> : undefined}
      testID={`student-${s.id}`}
    />
  );
  return onMore && !picking ? (
    <SwipeRow more={{ run: () => onMore(s) }} noDots>
      {row}
    </SwipeRow>
  ) : (
    row
  );
});

/** A place behind the page: what it is, and how it stands there. */
export function Door({ icon, title, says, to, onPress, testID }: { icon: React.ComponentProps<typeof Row>["icon"]; title: string; says: string; to?: string; onPress?: () => void; testID?: string }) {
  return <Row icon={icon} title={title} sub={says} to={to} onPress={onPress} testID={testID} />;
}

/** Shows `n` things, the rest behind one word. */
export function Some<T>({ items, n = 3, word, children }: { items: T[]; n?: number; word: (n: number) => string; children: (x: T, i: number) => React.ReactNode }) {
  const [all, setAll] = React.useState(false);
  const list = all ? items : items.slice(0, n);
  return (
    <View style={{ gap: 8 }}>
      {list.map(children)}
      {items.length > list.length ? <Quiet onPress={() => setAll(true)}>{word(items.length)}</Quiet> : null}
    </View>
  );
}

/** One of the batches, for a panel or a form. */
export function BatchField({ label = "Batch", value, onChange, batches, not, testID }: { label?: string; value: string | null; onChange: (id: string) => void; batches: S.BatchInfo[]; not?: string; testID?: string }) {
  const list = batches.filter((b) => b.state !== "ended" && b.id !== not);
  return <Picker label={label} value={value} onChange={onChange} empty="Choose a batch" options={list.map((b) => ({ id: b.id, title: b.name, sub: `${many(b.size, "student")}${b.state === "soon" ? ", starts soon" : ""}` }))} testID={testID} />;
}

/** Asks for one sentence before something. */
export function ReasonPanel({ open: on, onClose, title, label, help, yes, tone, onYes, children, must = true }: { open: boolean; onClose: () => void; title: string; label: string; help?: string; yes: string; tone?: "problem"; onYes: (words: string) => unknown; children?: React.ReactNode; must?: boolean }) {
  return (
    <Panel open={on} onClose={onClose} title={title}>
      <ReasonBody {...{ label, help, yes, tone, onYes, children, must, onClose }} />
    </Panel>
  );
}
function ReasonBody({ label, help, yes, tone, onYes, children, must, onClose }: { label: string; help?: string; yes: string; tone?: "problem"; onYes: (words: string) => unknown; children?: React.ReactNode; must: boolean; onClose: () => void }) {
  const [words, setWords] = React.useState("");
  return (
    <View style={{ gap: 12 }}>
      {children}
      <ReasonField label={label} help={help} value={words} onChange={setWords} />
      <Button
        tone={tone}
        off={must && !words.trim() ? "Write a reason first" : false}
        onPress={async () => {
          const r = await onYes(words.trim());
          if (r !== false) onClose();
          return r;
        }}
      >
        {yes}
      </Button>
    </View>
  );
}
function ReasonField({ label, help, value, onChange }: { label: string; help?: string; value: string; onChange: (t: string) => void }) {
  return <Field label={label} help={help} value={value} onChange={onChange} lines={3} max={400} />;
}

/** The rows of a panel that closes itself before it does anything. */
export function MenuPanel({ open: on, onClose, title, items, children }: { open: boolean; onClose: () => void; title: string; items: ({ icon: React.ComponentProps<typeof Row>["icon"]; title: string; sub?: string; tone?: "problem"; run: () => void; testID?: string } | null | false)[]; children?: React.ReactNode }) {
  return (
    <Panel open={on} onClose={onClose} title={title}>
      {children}
      <Options items={items.filter((x) => !!x).map((x) => ({ icon: x.icon, title: x.title, sub: x.sub, tone: x.tone, testID: x.testID, onPress: () => (onClose(), x.run()) }))} />
    </Panel>
  );
}
