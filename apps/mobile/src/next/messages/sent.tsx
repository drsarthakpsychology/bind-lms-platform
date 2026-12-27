import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useSentOne, type MailState, type SentOne, type SentPerson } from "@/next/api/messages";
import { Avatar, BlueCard, Button, Card, Empty, Group, Load, open, Panel, Quiet, Row, Rows, Screen, Search, T, Tabs, type IconName, type Tone } from "@/next/kit";
import { draftKept } from "./act";
import { designStore } from "./design-store";
import { Email } from "./email-look";
import { Small, studentPage, useCanSend } from "./parts";
import { ago, first, names } from "./talks";
import { clockOf, dayIn, dayWords, midDay } from "./when";

type Side = "not" | "opened" | "back";
const isBack = (p: SentPerson) => p.mail === "back";
const titleOf = (d: SentOne): string => {
  if (d.total === 1) {
    const p = d.people[0];
    if (!p) return d.title;
    if (p.state === "not") return `${first(p.name)} has not opened it`;
    return `${first(p.name)} ${p.state === "read" ? "has read it" : `opened it${p.at ? ` at ${clockOf(p.at)}` : ""}`}`;
  }
  if (d.read !== null) return d.read === d.total ? "Everybody has read it" : `${d.read} of ${d.total} have read it`;
  return d.opened === d.total ? "Everybody opened it" : `${d.opened} of ${d.total} opened it`;
};
const MAIL: Record<MailState, { icon: IconName; tone: Tone; word: string }> = {
  arrived: { icon: "mail", tone: "soft", word: "Email arrived" },
  opened: { icon: "eye", tone: "soft", word: "Email opened" },
  back: { icon: "warn", tone: "problem", word: "Email came back" },
  waits: { icon: "clock", tone: "careful", word: "Email goes tomorrow morning" },
};

/** Who opened it, who did not. */
export function SentPage() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useSentOne(String(id));
  const write = useCanSend();
  const d = q.data;
  // Asked for a tap: whoever did not tap counts as not reached.
  const reached = (p: SentPerson) => (d?.askRead ? p.state === "read" : p.state !== "not");
  const not = d?.people.filter((p) => !reached(p)) ?? [];
  const yes = d?.people.filter(reached) ?? [];
  const back = d?.people.filter(isBack) ?? [];
  const [tab, setTab] = React.useState<Side | null>(null);
  const [find, setFind] = React.useState("");
  const [see, setSee] = React.useState(false);
  const on: Side = tab ?? (not.length ? "not" : "opened");
  const w = find.trim().toLowerCase();
  const one = d?.total === 1;
  const people = d && !one ? (on === "not" ? not : on === "back" ? back : [...yes].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""))).filter((p) => !w || p.name.toLowerCase().includes(w)) : [];

  const remind = () => open(`/admin/message/new?to=${not.map((p) => encodeURIComponent(p.id)).join(",")}&title=${encodeURIComponent(`Did you see this? ${d?.title ?? ""}`.slice(0, 118))}&text=${encodeURIComponent(d?.text ?? "")}`);
  const again = () => {
    if (!d) return;
    if (d.design) designStore.set({ design: d.design, chosen: true });
    draftKept.write({ title: d.title, text: d.text, email: d.byEmail, askRead: d.askRead, ...(d.design ? { design: d.design } : {}) });
    // The page reads the words from the phone, so a long message does not have to fit in an address.
    setTimeout(() => open("/admin/message/new?kept=1"), 0);
  };

  const words = d ? (
    <Group title="What you sent">
      {d.design ? (
        <>
          <Row icon="mail" title={d.design.subject} sub={`To ${d.to}, ${ago(d.at)}`} onPress={() => setSee(true)} testID="see-email" />
          <Panel open={see} onClose={() => setSee(false)} title="The email">
            <Email design={d.design} name={d.people[0]?.name ?? "Riya Shah"} />
          </Panel>
        </>
      ) : (
        <Card gap={6}>
          <T v="bold">{d.title}</T>
          {d.text ? <T selectable>{d.text}</T> : null}
          <T v="small">{`To ${d.to}, ${midDay(dayWords(dayIn(d.at)))} at ${clockOf(d.at)}${d.byEmail ? ", also by email" : ""}`}</T>
        </Card>
      )}
      {write ? (
        <Quiet icon="copy" onPress={again} testID="send-again">
          Send the same to others
        </Quiet>
      ) : null}
    </Group>
  ) : null;

  const top = (
    <Load q={q} skeleton="blue" what="this message">
      {(m) => (
        <>
          {not.length && !one ? (
            <BlueCard icon="eye" kind={m.askRead ? "Have not read it" : "Not opened yet"} lead={names(not.map((p) => p.name), 3)} big={String(not.length)} testID="not-opened">
              {write ? (
                <Button icon="bell" onPress={remind} testID="remind">
                  {not.length === 1 ? `Remind ${first(not[0]!.name)}` : `Remind the ${not.length}`}
                </Button>
              ) : null}
            </BlueCard>
          ) : null}
          {one && m.people[0] ? <PersonRow p={m.people[0]} asked={m.askRead} /> : null}
          {one && not.length && write ? (
            <Button icon="bell" onPress={remind} testID="remind">
              {`Remind ${first(not[0]!.name)}`}
            </Button>
          ) : null}
          {words}
          {one ? null : (
            <>
              <Tabs
                on={on}
                onChange={(x) => setTab(x as Side)}
                items={[
                  ...(not.length ? [{ id: "not", title: "Not yet", count: not.length }] : []),
                  { id: "opened", title: m.askRead ? "Read" : "Opened", count: yes.length || undefined },
                  ...(back.length ? [{ id: "back", title: "Came back", count: back.length }] : []),
                ]}
              />
              {m.total > 12 ? <Search value={find} onChange={setFind} /> : null}
              {!people.length ? <Empty title={w ? `Nobody is called ${find.trim()}` : "Nobody yet"} pose={null} /> : null}
              {m.byEmail && on === "not" ? <T v="small">Some phones hide that an email was opened.</T> : null}
            </>
          )}
        </>
      )}
    </Load>
  );
  return <Screen title={d ? titleOf(d) : "Your message"} back="/admin/messages" onRefresh={q.refetch} testID="sent-one" list={<Rows data={people} keyOf={(p) => p.id} head={top} row={(p) => <PersonRow p={p} asked={!!d?.askRead} />} />} />;
}

function PersonRow({ p, asked }: { p: SentPerson; asked: boolean }) {
  const mail = p.mail ? MAIL[p.mail] : null;
  const words = p.state === "not" ? "Not opened" : `${p.state === "read" ? "Read" : asked ? "Opened, not tapped" : "Opened"}${p.at ? ` ${ago(p.at)}` : ""}`;
  return <Row lead={<Avatar name={p.name} size={40} />} title={p.name} sub={words} more={mail && p.mail !== "opened" ? <Small icon={mail.icon} tone={mail.tone}>{mail.word}</Small> : undefined} to={studentPage(p.id)} testID={`person-${p.id}`} />;
}
