import * as React from "react";

import { CAN, opd, useNews, useTeams, type Team, type TeamNews, type TeamPerson } from "@/next/api/opd";
import { Badge, Button, Card, Confirm, Empty, Field, forgetField, goBack, Group, Load, Notice, open, Options, Panel, Quiet, Round, Row, Screen, Search, Segmented, Stack, SwipeRow, T } from "@/next/kit";
import { todayOf, useClock } from "./clock";
import { act, Face, INSIDE, lookOnly, Reach, send, sure, useBatchTop } from "./parts";
import { Sheets, type Sheet } from "./sheets";
import { ago, count, first, HALF, list, near, short } from "./words";

/** Find a team, also by the name of somebody in it. */
export function TeamsPage() {
  const q = useTeams();
  const top = useBatchTop();
  const today = todayOf(useClock());
  const [find, setFind] = React.useState("");
  const [sheet, setSheet] = React.useState<Sheet>(null);
  const [make, setMake] = React.useState(false);
  const [most, setMost] = React.useState(30);
  const [put, setPut] = React.useState<TeamPerson | null>(null);
  const f = find.trim().toLowerCase();
  const all = q.data?.teams ?? [];
  const teams = all.filter((t) => !f || t.name.toLowerCase().includes(f) || t.members.some((m) => m.name.toLowerCase().includes(f)));
  const attention = teams.filter((t) => !t.leadId || t.unread);
  const rest = teams.filter((t) => !attention.includes(t));
  const without = (q.data?.without ?? []).filter((p) => !f || p.name.toLowerCase().includes(f));
  const noLead = all.filter((t) => !t.leadId).length;
  const can = top.canWrite && (q.data?.canWrite ?? true);
  const row = (t: Team) => {
    const lead = t.members.find((m) => m.lead);
    const hit = f ? t.members.filter((m) => m.name.toLowerCase().includes(f)).map((m) => m.name) : [];
    const body = (
      <Row
        icon="people"
        title={t.name}
        sub={`${count(t.members.length, "student")}${t.days[0] ? `, next OPD ${near(t.days[0], today) === "Today" ? "today" : short(t.days[0])}` : ", no day planned"}`}
        more={hit.length ? <T v="small" tone="word">{list(hit.slice(0, 3))}</T> : lead ? <T v="small">{`${lead.name} leads`}</T> : undefined}
        end={!t.leadId ? <Badge tone="careful">No lead</Badge> : t.unread ? <Badge tone="word" icon="message">{`${t.unread} new`}</Badge> : undefined}
        to={`/admin/opd/team/${t.id}`}
        testID={`team-${t.id}`}
      />
    );
    return can && t.members.length ? (
      <SwipeRow key={t.id} noDots more={{ word: "Message", run: () => setSheet({ is: "message", to: t.members.map((m) => ({ id: m.id, name: m.name })) }) }}>
        {body}
      </SwipeRow>
    ) : (
      <React.Fragment key={t.id}>{body}</React.Fragment>
    );
  };
  return (
    <>
      <Screen title="Teams" under={q.data ? `${count(all.length, "team")}${noLead ? `, ${noLead} without a lead` : ""}` : undefined} over={top.over} onOver={top.onOver} back="/admin/opd" onRefresh={() => q.refetch()} side={can && CAN.makeTeam ? <Round icon="plus" label="Make a team" onPress={() => setMake(true)} testID="team-make" /> : undefined} testID="page-teams">
        {lookOnly(top.o)}
        {all.length > 5 || f ? <Search value={find} onChange={setFind} hint="A team or a student" /> : null}
        <Load q={q} skeleton="rows" what="the teams" isEmpty={(d) => !d.teams.length && !d.without.length} empty={<Empty title="No teams yet" button="Make the schedule" onPress={() => open("/admin/opd/ask")}>Teams are made with the schedule.</Empty>}>
          {() => (
            <>
              {attention.length ? <Group title="Look at these first">{attention.map(row)}</Group> : null}
              {without.length ? (
                <Group title={`In no team, ${without.length}`}>
                  {without.slice(0, most).map((p) => <Row key={p.id} lead={<Face name={p.name} photo={p.photo} />} title={p.name} sub={`${p.done} of ${p.need} cases`} end={can ? <Quiet onPress={() => setPut(p)} label={`Put ${first(p.name)} in a team`}>Put in</Quiet> : undefined} />)}
                  {without.length > most ? <Row icon="down" title={`Show ${without.length - most} more`} onPress={() => setMost(most + 30)} testID="without-more" /> : null}
                </Group>
              ) : null}
              {(["morning", "evening"] as const).map((h) => {
                const mine = rest.filter((t) => t.half === h);
                return mine.length ? <Group key={h} title={HALF[h]}>{mine.map(row)}</Group> : null;
              })}
              {f && !teams.length && !without.length ? <T tone="soft">{`Nothing is called ${find}.`}</T> : null}
            </>
          )}
        </Load>
      </Screen>
      {top.panel}
      <Sheets at={sheet} set={setSheet} />
      <MakeTeam open={make} close={() => setMake(false)} n={all.length} />
      <ToTeam p={put} close={() => setPut(null)} from={null} teams={all} />
    </>
  );
}

function MakeTeam({ open: on, close, n }: { open: boolean; close: () => void; n: number }) {
  const [name, setName] = React.useState("");
  const [h, setH] = React.useState(0);
  return (
    <Panel open={on} onClose={close} title="A new team" testID="sheet-maketeam" foot={<Button icon="plus" off={name.trim() ? false : "Give it a name"} onPress={async () => { const ok = await sure({ policy: "opd.save", button: true, word: `${name.trim()} is made`, run: () => opd.makeTeam(h ? "evening" : "morning", name.trim()), changes: "team.change" }); if (ok) { close(); setName(""); } return ok; }}>Make the team</Button>}>
      <Field label="Name" hint={`Team ${n + 1}`} value={name} onChange={setName} max={40} />
      <Segmented label="When they come" items={["Morning", "Evening"]} on={h} onChange={setH} />
    </Panel>
  );
}

/** Choose a team for somebody. Teams of the same time first, each with its size. */
function ToTeam({ p, close, from, teams }: { p: TeamPerson | null; close: () => void; from: Team | null; teams: Team[] }) {
  const [last, setLast] = React.useState(p);
  const [to, setTo] = React.useState<Team | null>(null);
  if (p && p !== last) {
    setLast(p);
    setTo(null);
  }
  const x = p ?? last;
  if (!x) return null;
  const name = first(x.name);
  const mates = from ? from.members.filter((m) => x.partners.includes(m.id)).map((m) => first(m.name)) : [];
  const who = [name, ...mates];
  const order = teams.filter((t) => t.id !== from?.id).sort((a, b) => Number(b.half === from?.half) - Number(a.half === from?.half) || a.members.length - b.members.length);
  return (
    <Panel
      open={!!p}
      onClose={close}
      title={`Which team for ${name}?`}
      testID="sheet-toteam"
      foot={
        <>
          {to ? <T v="small">{`The coming days change to the days of ${to.name}${to.half !== from?.half && from ? `, in the ${to.half}` : ""}.${mates.length ? ` ${list(mates)} ${mates.length === 1 ? "travels" : "travel"} with ${name} and ${mates.length === 1 ? "moves" : "move"} too.` : ""}`}</T> : null}
          <Button off={to ? false : "Choose a team"} onPress={async () => { if (!to) return false; const ok = await sure({ policy: "opd.team", asked: true, button: true, word: `${list(who)} ${who.length > 1 ? "are" : "is"} in ${to.name}`, note: `${who.length > 1 ? "They are" : `${name} is`} told`, run: () => opd.moveTeam(x.id, to.id), changes: "team.change" }); if (ok) close(); return ok; }} testID="toteam-go">{to ? `${mates.length ? "Move both" : "Move"} to ${to.name}` : "Move"}</Button>
        </>
      }
    >
      {order.map((t) => <Row key={t.id} icon="people" title={t.name} sub={`${HALF[t.half]}, ${count(t.members.length, "student")}`} picked={to?.id === t.id} onPress={() => setTo(t)} testID={`to-${t.id}`} />)}
    </Panel>
  );
}

/** One team: write to it, and change who is in it. */
export function TeamPage({ id }: { id: string }) {
  const q = useTeams();
  const news = useNews(id);
  const top = useBatchTop();
  const now = useClock();
  const today = todayOf(now);
  const [sheet, setSheet] = React.useState<Sheet>(null);
  const [one, setOne] = React.useState<TeamPerson | null>(null);
  const [move, setMove] = React.useState<TeamPerson | null>(null);
  const [panel, setPanel] = React.useState<"more" | "name" | "swap" | "delete" | null>(null);
  const [reply, setReply] = React.useState<TeamNews | null>(null);
  const [name, setName] = React.useState("");
  const [allNews, setAllNews] = React.useState(false);
  const t = q.data?.teams.find((x) => x.id === id);
  const can = top.canWrite && (q.data?.canWrite ?? true);
  const write = () => t && setSheet({ is: "message", to: t.members.map((m) => ({ id: m.id, name: m.name })) });
  const x = one;
  return (
    <>
      <Screen
        title={t?.name ?? "Team"}
        under={t ? `${HALF[t.half]}, ${count(t.members.length, "student")}${t.days[0] ? `. Next OPD ${near(t.days[0], today) === "Today" ? "today" : short(t.days[0])}` : ""}` : undefined}
        back="/admin/opd/teams"
        side={t && can ? <Round icon="more" label="More" onPress={() => setPanel("more")} testID="team-more" /> : undefined}
        onRefresh={() => Promise.all([q.refetch(), news.refetch()])}
        testID="page-team"
        dock={t && can && t.members.length ? <Button icon="message" onPress={write} testID="team-write">Message the team</Button> : undefined}
      >
        <Load q={q} skeleton="rows" what="this team" isEmpty={() => !t} empty={<Empty title="This team is gone" button="All teams" onPress={() => goBack("/admin/opd/teams")} />}>
          {() =>
            t ? (
              <>
                {!t.leadId && t.members.length ? <Notice tone="careful" icon="star">No lead yet. Tap a name and choose one.</Notice> : null}
                <Group title="Who is in it">
                  {t.members.map((m) => <Row key={m.id} lead={<Face name={m.name} photo={m.photo} />} title={m.name} sub={`${m.done} of ${m.need} cases${withWhom(m, t)}`} end={m.lead ? <Badge tone="word" icon="star">Leads</Badge> : undefined} onPress={() => setOne(m)} testID={`member-${m.id}`} />)}
                  {!t.members.length ? <T tone="soft">Nobody is in this team.</T> : null}
                </Group>
                <Group title="Written in the team">
                  <Load q={news} skeleton="text" what="what they wrote">
                    {(all) => {
                      const seen = all.filter((n) => !n.removed);
                      return seen.length ? (
                        <>
                          {seen.slice(0, allNews ? 100 : 3).map((n) => <News key={n.id} n={n} now={now} can={can} onReply={() => setReply(n)} />)}
                          {seen.length > 3 && !allNews ? <Row icon="down" title={`Show ${seen.length - 3} more`} onPress={() => setAllNews(true)} /> : null}
                        </>
                      ) : <T tone="soft">Nothing from the lead yet.</T>;
                    }}
                  </Load>
                </Group>
                {t.days.length ? (
                  <Group title="Their days">
                    <Card>
                      <T>{t.days.slice(0, 12).map((d) => (near(d, today) === "Today" ? "Today" : short(d))).join(", ")}</T>
                    </Card>
                  </Group>
                ) : null}
              </>
            ) : null
          }
        </Load>
      </Screen>
      <Sheets at={sheet} set={setSheet} />
      <Panel open={!!x} onClose={() => setOne(null)} title={x?.name ?? ""} testID="sheet-member" gap={10}>
        {x && t ? (
          <>
            <T>{`${x.done} of ${x.need} cases${withWhom(x, t)}`}</T>
            <Reach userId={x.id} phone={x.phone} name={first(x.name)} onMessage={() => { setOne(null); setSheet({ is: "message", to: [{ id: x.id, name: x.name }] }); }} />
            <Options
              items={[
                ...(can && !x.lead ? [{ icon: "star" as const, title: `${first(x.name)} leads the team`, onPress: () => { setOne(null); void sure({ policy: "opd.team", ask: { title: `${first(x.name)} leads ${t.name}?`, body: "The team is told.", yes: "Yes" }, word: `${first(x.name)} leads ${t.name}`, note: "The team is told", run: () => opd.setLead(t.id, x.id), changes: "team.change" }); }, testID: "member-lead" }] : []),
                ...(can ? [{ icon: "people" as const, title: "Move to another team", onPress: () => { setOne(null); setMove(x); }, testID: "member-move" }] : []),
                { icon: "me", title: `Everything about ${first(x.name)}`, onPress: () => { setOne(null); open(`/admin/student/${x.id}`); } },
                ...(can ? [{ icon: "minus" as const, tone: "problem" as const, title: "Take out of the team", sub: "The planned days stay", onPress: () => { setOne(null); act({ policy: "opd.small", word: `${first(x.name)} is in no team`, run: () => opd.outOfTeam(t.id, x.id), changes: "team.change" }); }, testID: "member-out" }] : []),
              ]}
            />
          </>
        ) : null}
      </Panel>
      <ToTeam p={move} close={() => setMove(null)} from={t ?? null} teams={q.data?.teams ?? []} />
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="More">
        <Options items={[{ icon: "pen", title: "Change the name", onPress: () => { setName(t?.name ?? ""); setPanel("name"); } }, { icon: "refresh", title: "Swap the lead with another team", sub: "Both leads change team", onPress: () => setPanel("swap") }, ...(t && !t.members.length ? [{ icon: "trash" as const, tone: "problem" as const, title: "Delete this team", onPress: () => setPanel("delete") }] : [])]} />
      </Panel>
      <Panel open={panel === "name"} onClose={() => setPanel(null)} title="Name of the team" foot={<Button off={name.trim() && name.trim() !== t?.name ? false : "Write another name"} onPress={() => { setPanel(null); act({ policy: "opd.small", word: `Now called ${name.trim()}`, run: () => opd.renameTeam(id, name.trim()), changes: "team.change" }); }}>Save</Button>}>
        <Field bare label="Name" value={name} onChange={setName} max={40} />
      </Panel>
      <Panel open={panel === "swap"} onClose={() => setPanel(null)} title="Swap leads with">
        {(q.data?.teams ?? []).filter((o) => o.id !== id && o.leadId).map((o) => <Row key={o.id} icon="people" title={o.name} sub={`${first(o.members.find((m) => m.lead)?.name ?? "")} leads, ${o.half}`} onPress={() => { setPanel(null); void sure({ policy: "opd.team", ask: { title: "Swap the two leads?", body: "Both teams are told.", yes: "Swap them" }, word: `The leads of ${t?.name} and ${o.name} are swapped`, note: "Both teams are told", run: () => opd.swapLeads(id, o.id), changes: "team.change" }); }} />)}
      </Panel>
      <Confirm open={panel === "delete"} onClose={() => setPanel(null)} title={`Delete ${t?.name}?`} yes="Delete it" tone="problem" onYes={async () => { const ok = await send(() => opd.deleteTeam(id), "team.change"); if (ok) goBack("/admin/opd/teams"); return ok; }}>
        Nobody is in it. This cannot be taken back.
      </Confirm>
      <Reply n={reply} close={() => setReply(null)} />
    </>
  );
}
const withWhom = (m: TeamPerson, t: Team): string => {
  const mates = t.members.filter((o) => m.partners.includes(o.id)).map((o) => first(o.name));
  return mates.length ? `, travels with ${list(mates)}` : "";
};
function News({ n, now, can, onReply }: { n: TeamNews; now: number; can: boolean; onReply: () => void }) {
  const [more, setMore] = React.useState(false);
  return (
    <Card pad={false} gap={0}>
      <Row flat lead={<Face name={n.author} size={36} />} title={n.author} sub={ago(n.at, now)} end={can ? <Round icon="more" label={`More for what ${first(n.author)} wrote`} onPress={() => setMore(true)} /> : undefined} />
      <Stack gap={8} style={INSIDE}>
      <T>{n.text}</T>
      {n.replies.filter((r) => !r.removed).map((r) => <T key={r.id} v="small">{`${r.mine ? "You" : first(r.author)}: ${r.text}`}</T>)}
      {can ? <Quiet icon="undo" onPress={onReply} testID={`reply-${n.id}`}>Answer</Quiet> : null}
      </Stack>
      <Panel open={more} onClose={() => setMore(false)} title={`${first(n.author)} wrote`}>
        <Options items={[{ icon: "undo", title: "Answer", onPress: () => { setMore(false); onReply(); } }, { icon: "eye", tone: "problem", title: "Take it away for students", onPress: () => { setMore(false); void sure({ policy: "message.removeUpdate", ask: { title: "Take it away for students?", body: "The team does not see it any more.", yes: "Take it away", tone: "problem" }, word: "Students do not see it now", run: () => opd.removeNews(n.id), changes: "team.change" }); } }]} />
      </Panel>
    </Card>
  );
}
function Reply({ n, close }: { n: TeamNews | null; close: () => void }) {
  const [t, setT] = React.useState("");
  const keep = `team-news:${n?.id ?? ""}`;
  return (
    <Panel open={!!n} onClose={close} title="Answer the team" foot={<Button icon="send" needsNet done="Sent" off={t.trim() ? false : "Write something first"} onPress={async () => { const ok = await send(() => opd.replyNews(n!.id, t.trim()), "team.change"); if (ok) { forgetField(keep); setT(""); close(); } return ok; }}>Send</Button>}>
      {n ? <T tone="soft">{n.text}</T> : null}
      <Field bare label="Your answer" hint="Your answer" lines={3} value={t} onChange={setT} keep={n ? keep : undefined} />
    </Panel>
  );
}
