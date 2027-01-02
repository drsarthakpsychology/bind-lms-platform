import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { Share } from "react-native";

import { messageOf } from "@/api/errors";
import { Avatar, Badge, Beside, Button, Card, Confirm, Empty, Field, Group, Load, Notice, Options, Panel, Quiet, Row, say, Screen, Segmented, Stack, T, addDays, changed, dayWords, todayIn } from "@/next/kit";
import { addAdmin, resendAdmin, setAdminRole, useAdminChanges, useAdminTeam, type NewAdminRole, type TeamAdmin } from "@/next/api/settings";
import { dayOf, FullAdmin, NeedsNet, timeOf, whenOf } from "./parts";

const MAY = { admin: "Everything", view_admin: "Only look" } as const;
const nameOf = (p: Pick<TeamAdmin, "name" | "email">) => p.name || p.email;
const plain = (n: string) => n.replace(/^Dr\.? /, "");
const firstOf = (p: Pick<TeamAdmin, "name" | "email">) => nameOf(p).replace(/^Dr\.? /, "").split(" ")[0]!;

/** Who can enter this side, and what each may do. */
export function Admins() {
  return (
    <FullAdmin title="Admins">
      <Page />
    </FullAdmin>
  );
}

function Page() {
  const q = useAdminTeam(true);
  const [add, setAdd] = React.useState(false);
  const [on, setOn] = React.useState<TeamAdmin | null>(null);
  const list = q.data?.items ?? [];
  const inside = list.filter((p) => !p.waiting);
  const waiting = list.filter((p) => p.waiting);
  const news = !q.data ? undefined : inside.length === 1 ? "Only you can enter this side" : `${inside.length} people can enter this side`;
  const line = (p: TeamAdmin) => (
    <Row
      key={p.id}
      flat
      lead={<Avatar name={plain(nameOf(p))} />}
      title={p.id === q.data?.me ? `${nameOf(p)} (you)` : nameOf(p)}
      sub={p.waiting ? `Link sent ${dayWords(dayOf(p.waiting), true)}` : MAY[p.role]}
      more={p.blocked ? <Badge tone="careful">Cannot sign in</Badge> : undefined}
      onPress={() => setOn(p)}
      testID={`admin-${p.id}`}
    />
  );
  return (
    <Screen
      title="Admins"
      under={news}
      back="/admin/more"
      testID="page-admins"
      onRefresh={q.refetch}
      dock={
        <Button icon="plus" needsNet onPress={() => setAdd(true)} testID="admin-add">
          Add an admin
        </Button>
      }
    >
      <NeedsNet />
      <Load q={q} what="the admins" n={3}>
        {() => (
          <>
            <Card pad={false} gap={0}>
              {inside.map(line)}
            </Card>
            {waiting.length ? (
              <Group title="Have not come in yet">
                <Card pad={false} gap={0}>
                  {waiting.map(line)}
                </Card>
              </Group>
            ) : null}
          </>
        )}
      </Load>
      <Changes />
      <AddPanel open={add} onClose={() => setAdd(false)} />
      {on ? <PersonPanel key={on.id} p={on} me={q.data?.me ?? ""} all={list} onClose={() => setOn(null)} /> : null}
    </Screen>
  );
}

/** What the others changed: the last five, then all. */
function Changes() {
  const q = useAdminChanges();
  const [all, setAll] = React.useState(false);
  const today = todayIn();
  const day = (iso: string) => (dayOf(iso) === today ? "Today" : dayOf(iso) === addDays(today, -1) ? "Yesterday" : dayWords(dayOf(iso)));
  return (
    <Group title="What others changed">
      <Load
        q={q}
        what="the changes"
        n={3}
        isEmpty={(d) => !d.items.length}
        empty={
          <Empty title="Nothing yet" pose={null}>
            When another admin accepts, moves or changes something, it stands here with the time.
          </Empty>
        }
      >
        {(d) => (
          <>
            <Card pad={false} gap={0}>
              {(all ? d.items : d.items.slice(0, 4)).map((x) => (
                <Row key={x.id} flat lead={<Avatar name={plain(x.who)} size={36} />} title={<T>{x.what}</T>} sub={`${x.who}, ${day(x.at).replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase())} at ${timeOf(x.at)}`} />
              ))}
            </Card>
            {!all && d.items.length > 4 ? <Quiet onPress={() => setAll(true)}>{`Show all ${d.items.length}`}</Quiet> : null}
          </>
        )}
      </Load>
    </Group>
  );
}

/** Copy or share the first link. The email has it too. */
function LinkBox({ email, link }: { email: string; link: string | null }) {
  return (
    <Stack gap={10}>
      <Notice tone="good">{link ? `${email} can enter this side now` : `Link sent to ${email}`}</Notice>
      <T tone="soft">{`${link ? "No email went out. Send them this link yourself. " : ""}With it they choose a password. The link works once, for 3 days.`}</T>
      {link ? (
        <Beside min={7}>
          <Quiet
            icon="copy"
            onPress={() => {
              void Clipboard.setStringAsync(link).then(() => say("Copied"), () => say("Could not copy. Use Share."));
            }}
          >
            Copy the link
          </Quiet>
          <Quiet icon="share" onPress={() => void Share.share({ message: link }).catch(() => undefined)}>
            Share it
          </Quiet>
        </Beside>
      ) : null}
    </Stack>
  );
}

function AddPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [email, setEmail] = React.useState("");
  const [kind, setKind] = React.useState(1);
  const [fault, setFault] = React.useState<string | null>(null);
  const [student, setStudent] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState<{ email: string; link: string | null; was: string | null } | null>(null);
  const role: NewAdminRole = kind === 0 ? "admin" : "view_admin";
  const close = () => {
    onClose();
    setTimeout(() => {
      setEmail("");
      setKind(1);
      setFault(null);
      setStudent(null);
      setSent(null);
    }, 300);
  };
  const send = async (yes?: true) => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFault(email.trim() ? "That does not look like an email address." : "Write their email address.");
      return false;
    }
    setFault(null);
    try {
      const r = await addAdmin({ email: email.trim(), role, ...(yes ? { studentToo: true } : {}) });
      if (r.needs) {
        setStudent(r.name);
        return false;
      }
      setSent({ email: r.email, link: r.link, was: student });
      changed("settings.change");
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
  };
  if (student && !sent)
    return (
      <Panel
        open={open}
        onClose={close}
        title={`${student} is a student here`}
        testID="admin-is-student"
        foot={
          <Beside min={8} grow={[2, 3]}>
            <Quiet onPress={() => setStudent(null)}>Go back</Quiet>
            <Button onPress={() => send(true)} testID="admin-student-yes">
              {`Make ${student.split(" ")[0]} an admin`}
            </Button>
          </Beside>
        }
      >
        <T>{`Make ${student.split(" ")[0]} an admin? The student side closes for them: no OPD days, no cases, no certificate.`}</T>
        <T tone="soft">{role === "admin" ? "They will see and change everything here." : "They will see everything here and change nothing."}</T>
        {fault ? <Notice tone="problem">{fault}</Notice> : null}
      </Panel>
    );
  return (
    <Panel
      open={open}
      onClose={close}
      title={sent ? "Done" : "Add an admin"}
      testID="admin-add-panel"
      foot={
        sent ? (
          <Button onPress={close}>Done</Button>
        ) : (
          <Button icon="key" needsNet onPress={() => send()} testID="admin-send">
            Make the link
          </Button>
        )
      }
    >
      {sent ? (
        sent.was ? (
          <Notice tone="good">{`${sent.was} is an admin now`}</Notice>
        ) : (
          <LinkBox email={sent.email} link={sent.link} />
        )
      ) : (
        <Stack gap={16}>
          <Field label="Their email" type="email" value={email} onChange={setEmail} error={fault} hint="name@example.com" onDone={() => void send()} doneWord="send" testID="admin-email" />
          <Stack gap={8}>
            <Segmented items={["Everything", "Only look"]} on={kind} onChange={setKind} label="What they may do" testID="admin-kind" />
            <T tone="soft">{kind === 0 ? "They see and change everything, also other admins." : "They see everything and change nothing."}</T>
          </Stack>
        </Stack>
      )}
    </Panel>
  );
}

type To = "admin" | "view_admin" | "student" | "none";
function PersonPanel({ p, me, all, onClose }: { p: TeamAdmin; me: string; all: TeamAdmin[]; onClose: () => void }) {
  const [open, setOpen] = React.useState(true);
  const [to, setTo] = React.useState<To | null>(null);
  const [sure, setSure] = React.useState(false);
  const [link, setLink] = React.useState<{ email: string; link: string | null } | null>(null);
  const mine = p.id === me;
  const last = p.role === "admin" && all.filter((x) => x.role === "admin" && !x.waiting).length <= 1;
  const who = firstOf(p);
  const close = () => {
    setOpen(false);
    setTo(null);
    setTimeout(onClose, 260);
  };
  const go = async () => {
    if (!to) return false;
    if (mine && !sure) {
      setSure(true);
      return false;
    }
    try {
      await setAdminRole(p.id, to, mine);
      changed("settings.change");
      say(to === "none" ? `${who} can no longer enter` : to === "student" ? `${who} is a student now` : `${who}: ${MAY[to].toLowerCase()}`);
      close();
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const resend = async () => {
    try {
      setLink(await resendAdmin(p));
    } catch (e) {
      say(messageOf(e));
    }
  };
  if (to) {
    const words = {
      admin: { t: `Let ${who} change everything?`, b: `${who} can then change everything here, also other admins.`, y: "Yes, everything" },
      view_admin: { t: `${who} may only look?`, b: `${who} still sees everything, and can change nothing.`, y: "Yes, only look" },
      student: { t: `Make ${who} a student?`, b: `${who} leaves this side and gets the student side. The account stays.`, y: "Make a student" },
      none: { t: `Take away ${who}’s access?`, b: `${who} can no longer enter. The account stays and can be opened again.`, y: "Take away access" },
    }[to];
    return (
      <Confirm open={open} onClose={close} title={mine ? (sure ? "Really sure?" : "This is you") : words.t} yes={sure ? "Yes, I am sure" : words.y} tone={to === "admin" ? undefined : "problem"} onYes={go}>
        {mine ? (sure ? "Another full admin has to let you back in." : "After this you cannot change it back alone.") : words.b}
      </Confirm>
    );
  }
  return (
    <Panel open={open} onClose={close} title={nameOf(p)} testID="admin-panel">
      <T tone="soft">{p.waiting ? `${p.email}. The link went out ${whenOf(p.waiting)}.` : `${p.email}. ${p.role === "admin" ? "May change everything." : "May only look."}`}</T>
      {link ? <LinkBox email={link.email} link={link.link} /> : null}
      {last ? (
        <Notice tone="careful">{mine ? "You are the only full admin. Make someone else a full admin first." : "This is the only full admin. Make someone else a full admin first."}</Notice>
      ) : (
        <Options
          items={[
            ...(p.waiting && !link ? [{ icon: "mail" as const, title: "Send the link again", sub: "The old link stops working", onPress: () => void resend(), testID: "admin-resend" }] : []),
            p.role === "admin" ? { icon: "eye" as const, title: "Only look", sub: "Sees everything, changes nothing", onPress: () => setTo("view_admin"), testID: "admin-only-look" } : { icon: "key" as const, title: "Everything", sub: "Sees and changes everything", onPress: () => setTo("admin"), testID: "admin-everything" },
            { icon: "me" as const, title: "Make a student", sub: "Leaves this side, gets the student side", onPress: () => setTo("student"), testID: "admin-to-student" },
            { icon: "lock" as const, title: "Take away access", sub: "The account stays", tone: "problem" as const, onPress: () => setTo("none"), testID: "admin-take-away" },
          ]}
        />
      )}
    </Panel>
  );
}
