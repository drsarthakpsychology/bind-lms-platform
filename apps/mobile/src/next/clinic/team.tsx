import * as React from "react";
import { View } from "react-native";

import { callLink, waNumber, whatsapp } from "@/admin/format";
import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { clockOf, indiaDayOf, relDay } from "@/clinic/logic";
import { teamPageCalls, useTeamPage } from "@/clinic/team-page";
import { useMyRound } from "@/clinic/rounds";
import { openLink } from "@/lib/open";
import { Avatar, Beside, Button, Card, changed, Confirm, Empty, Field, forgetField, Group, Link, Load, Options, Panel, Quiet, Round, Row, say, Screen, Stack, T, Toggle } from "@/next/kit";
import { useToday } from "./data";
import { firstName } from "./logic";
import { Flush } from "./parts";

/** My team: what the lead wrote and the answers, then the people with call and WhatsApp. */
export function TeamPage() {
  const q = useTeamPage();
  const chat = useMyRound().data?.schedule?.team?.chatLink ?? null;
  const d = q.data;
  return (
    <Screen title={d?.team?.name ?? "My team"} under={d?.team?.time} back="/clinic" onRefresh={() => q.refetch()} testID="clinic-team" aside={d?.team ? <People d={d} chat={chat} /> : null}>
      <Load q={q} skeleton="rows" what="your team">
        {(p) =>
          !p.team ? (
            <Empty title="You get a team soon">With your OPD days Kavya puts you in a team. Its people and messages show here.</Empty>
          ) : p.updatesReady ? (
            <Messages d={p} />
          ) : null
        }
      </Load>
    </Screen>
  );
}

const when = (at: string, today: string) => `${relDay(indiaDayOf(at), today)}, ${clockOf(at)}`;

function Messages({ d }: { d: W.ClinicTeamPage }) {
  const list = d.updates.filter((u) => !u.removed);
  const [all, setAll] = React.useState(false);
  const shown = all ? list : list.slice(0, 3);
  return (
    <Stack gap={12}>
      {d.canPost ? <Write label="Write to your team" keep="team-post" button="Send to the team" max={1000} send={(t) => teamPageCalls.post(t)} /> : null}
      {shown.map((u) => (
        <Update key={u.id} u={u} lead={d.canPost} />
      ))}
      {!list.length && !d.canPost ? <Empty title="No messages yet">What your lead writes to the team shows here. You can answer it.</Empty> : null}
      {list.length > shown.length ? (
        <Quiet icon="down" onPress={() => setAll(true)} testID="team-older">
          Older messages
        </Quiet>
      ) : null}
    </Stack>
  );
}

function Write({ label, keep, button, max, start = "", send, onDone }: { label: string; keep: string; button: string; max: number; start?: string; send: (t: string) => Promise<unknown>; onDone?: () => void }) {
  const [text, setText] = React.useState(start);
  const [fault, setFault] = React.useState<string | null>(null);
  return (
    <Stack gap={8}>
      <Field label={label} value={text} onChange={setText} lines={3} max={max} keep={start ? undefined : keep} error={fault} testID={keep} />
      <Button
        icon="send"
        needsNet
        off={text.trim() ? false : "Write something"}
        done="Sent"
        onPress={async () => {
          setFault(null);
          try {
            await send(text.trim());
            forgetField(keep);
            setText("");
            changed("phone.share");
            onDone?.();
          } catch (e) {
            setFault(messageOf(e));
            throw e;
          }
        }}
        testID={`${keep}-send`}
      >
        {button}
      </Button>
    </Stack>
  );
}

/** One message of the lead with its answers. A member sees the own talk with the lead; the lead sees each person's. */
function Update({ u, lead }: { u: W.ClinicTeamUpdate; lead: boolean }) {
  const today = useToday();
  const [to, setTo] = React.useState<string | null>(null);
  const [menu, setMenu] = React.useState(false);
  const [edit, setEdit] = React.useState(false);
  const [del, setDel] = React.useState(false);
  const replies = u.replies.filter((r) => !r.removed);
  const people = lead ? [...new Map(replies.filter((r) => r.memberId).map((r) => [r.memberId!, r.memberName ?? "Student"] as const))] : [];
  const line = (r: W.ClinicTeamReply) => (
    <View key={r.id} style={{ gap: 1 }}>
      <T v="small">{`${r.mine ? "You" : (r.authorName ?? "Student")}, ${when(r.at, today)}`}</T>
      <T>{r.text}</T>
    </View>
  );
  return (
    <Card gap={10} testID={`update-${u.id}`}>
      <Flush><Row flat lead={<Avatar name={u.authorName ?? "Lead"} size={40} />} title={lead && u.canEdit ? "You" : (u.authorName ?? "Your lead")} sub={`${when(u.at, today)}${u.edited ? ", changed" : ""}`} end={u.canDelete || u.canEdit ? <Round icon="more" label="More" onPress={() => setMenu(true)} testID={`more-${u.id}`} /> : undefined} /></Flush>
      {edit ? (
        <>
          <Write label="Change your message" keep={`team-edit-${u.id}`} button="Save" max={1000} start={u.text} send={(t) => teamPageCalls.edit(u.id, t)} onDone={() => setEdit(false)} />
          <Link onPress={() => setEdit(false)}>Leave it as it was</Link>
        </>
      ) : (
        <T v="lead">{u.text}</T>
      )}
      {lead ? replies.filter((r) => !r.memberId).map(line) : replies.map(line)}
      {people.map(([id, name]) => (
        <Stack key={id} gap={8}>
          {replies.filter((r) => r.memberId === id).map(line)}
          {to === id ? (
            <Write label={`Answer ${firstName(name)}`} keep={`team-answer-${u.id}-${id}`} button="Send" max={500} send={(t) => teamPageCalls.reply(u.id, { text: t, memberId: id })} onDone={() => setTo(null)} />
          ) : (
            <Quiet icon="message" onPress={() => setTo(id)} testID={`answer-${id}`}>{`Answer ${firstName(name)}`}</Quiet>
          )}
        </Stack>
      ))}
      {!lead ? (
        to === "me" ? (
          <>
            <Write label="Your answer" keep={`team-reply-${u.id}`} button="Send" max={500} send={(t) => teamPageCalls.reply(u.id, { text: t })} onDone={() => setTo(null)} />
            <T v="small">Your lead and Kavya can read it.</T>
          </>
        ) : (
          <Quiet icon="message" onPress={() => setTo("me")} testID={`reply-${u.id}`}>
            Answer
          </Quiet>
        )
      ) : null}
      <Panel open={menu} onClose={() => setMenu(false)} title="Your message">
        <Options items={[...(u.canEdit ? [{ icon: "pen" as const, title: "Change it", onPress: () => { setMenu(false); setEdit(true); }, testID: "update-edit" }] : []), { icon: "trash" as const, title: "Delete it", tone: "problem" as const, onPress: () => { setMenu(false); setDel(true); }, testID: "update-delete" }]} />
      </Panel>
      <Confirm
        open={del}
        onClose={() => setDel(false)}
        title="Delete this message?"
        yes="Delete it"
        tone="problem"
        onYes={async () => {
          try {
            await teamPageCalls.remove(u.id);
            changed("phone.share");
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        Its answers go too. This cannot be undone.
      </Confirm>
    </Card>
  );
}

/** Call and WhatsApp, only with the number that person shares. */
export function Reach({ name, phone }: { name: string; phone: string }) {
  return (
    <Beside min={7}>
      <Quiet icon="phone" onPress={() => void openLink(callLink(phone))} label={`Call ${name}`} testID="call">
        Call
      </Quiet>
      <Quiet icon="message" onPress={() => void openLink(whatsapp(phone))} label={`WhatsApp ${name}`} testID="whatsapp">
        WhatsApp
      </Quiet>
    </Beside>
  );
}

function People({ d, chat }: { d: W.ClinicTeamPage; chat: string | null }) {
  const [who, setWho] = React.useState<W.ClinicTeamMate | null>(null);
  const [share, setShare] = React.useState<boolean | null>(null);
  const on = share ?? d.share ?? false;
  const set = async (v: boolean) => {
    setShare(v);
    try {
      await teamPageCalls.share(v);
      changed("phone.share");
      say(v ? "Your team can see your number" : "Your number is hidden");
    } catch (e) {
      say(messageOf(e));
    } finally {
      setShare(null);
    }
  };
  const others = d.members.filter((m) => !m.me);
  return (
    <Group title={`${d.members.length} people`}>
      {chat ? (
        <Quiet icon="message" onPress={() => void openLink(chat)} testID="team-chat">
          Open the team’s chat
        </Quiet>
      ) : null}
      {others.map((m) => {
        const name = m.name ?? "Student";
        const can = !!m.phone && !!waNumber(m.phone);
        return <Row key={m.userId} lead={<Avatar name={name} size={40} />} title={name} sub={m.lead ? "Leads the team" : can ? undefined : "No number shared"} end={can ? <Round icon="phone" label={`Call or write to ${name}`} onPress={() => setWho(m)} testID={`reach-${m.userId}`} /> : undefined} testID={`mate-${m.userId}`} />;
      })}
      {d.updatesReady ? (
        <Row title="My team sees my number" sub={on && !d.hasNumber ? "We do not have your number yet. Add it in Me." : on ? "They can call you and write on WhatsApp" : "Nobody in the team can see it"} end={<Toggle on={on} onChange={(v) => void set(v)} label="My team sees my number" testID="share-number" />} testID="share-row" />
      ) : null}
      <Panel open={!!who} onClose={() => setWho(null)} title={who?.name ?? ""}>
        {who?.phone ? <Reach name={who.name ?? "Student"} phone={who.phone} /> : null}
      </Panel>
    </Group>
  );
}
