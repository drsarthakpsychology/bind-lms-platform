import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { ApiFailure, messageOf } from "@/api/errors";
import { useOffline } from "@/api/online";
import { api } from "@/auth";
import type { ClinicSession, LeavePage } from "@/clinic/contract";
import { useLeave } from "@/clinic/api";
import { dateLabel, earlyTimes, isOpd, istParts, rangeLabel, relDay, sessionTitle, timeLabel } from "@/clinic/logic";
import { openChoices, useMyOnline, type MyOnline } from "@/clinic/online";
import { REASONS } from "@/clinic/leave-form";
import { askId, clinicSends } from "@/next/api/clinic";
import { Beside, Button, Card, changed, DateField, Empty, Facts, Field, goBack, Group, Link, Load, open, Quiet, Row, say, Screen, Segmented, Stack, T, Won, type Fact } from "@/next/kit";
import { useEnded, useToday } from "./data";
import { andList, plural } from "./logic";
import { ASKED } from "./parts";
import { useMyTravel } from "@/clinic/travel";

type How = "leave" | "online" | "early";
const HOW_WORDS: Record<How, string> = { leave: "Leave", online: "Online", early: "Go early" };

/** The things that can still be asked for: not in a waiting or approved request already. */
export function askable(page: Pick<LeavePage, "upcoming" | "requests">): ClinicSession[] {
  const taken = new Set(page.requests.filter((r) => r.kind === "leave" && (r.status === "pending" || r.status === "approved")).flatMap((r) => r.sessions.map((s) => s.id)));
  const now = istParts(api.serverNow());
  // What has ended today can not be asked for any more.
  return page.upcoming.filter((s) => !taken.has(s.id) && !(s.date === now.date && s.end <= now.time));
}

/**
 * I can't come. First which one (one tap), then why (one tap), then ask.
 * Opened from a day, that one is chosen already. An OPD day is OPD leave; a session is leave, online, or leaving early.
 */
export function CantComePage() {
  const { day, thing, online: past } = useLocalSearchParams<{ day?: string; thing?: string; online?: string }>();
  const q = useLeave();
  const online = useMyOnline();
  const ended = useEnded();
  if (ended)
    return (
      <Screen title="I can’t come" back="/clinic" testID="cant-come-page">
        <Empty title="Your batch has ended">Nothing new can be asked. Your answers stay in My requests.</Empty>
      </Screen>
    );
  if (!q.data || (past && online.data === undefined && !online.isError))
    return (
      <Screen title="I can’t come" back="/clinic" testID="cant-come-page">
        <Load q={q} skeleton="rows" what="your days">
          {() => null}
        </Load>
      </Screen>
    );
  return <Form page={q.data} online={online.data} day={day} thing={thing} past={past} />;
}

function Form({ page, online, day, thing, past }: { page: LeavePage; online: MyOnline | undefined; day?: string; thing?: string; past?: string }) {
  const today = useToday();
  // The list as it was when the page opened: a refresh behind it never takes a choice away.
  const [things] = React.useState(() => askable(page));
  const choices = online?.ready ? openChoices(online) : { over: [], coming: [] };
  const over = past ? choices.over.find((c) => c.id === past) : undefined;
  const given = day ? things.filter((s) => s.date === day) : [];
  const one = things.find((s) => s.id === thing) ?? (given.length === 1 ? given[0] : !day && !past && things.length === 1 ? things[0] : undefined);
  const [picked, setPicked] = React.useState<string[]>(one ? [one.id] : []);
  const [how, setHow] = React.useState<How>(over ? "online" : "leave");
  const [many, setMany] = React.useState(false);
  const mine = things.filter((s) => picked.includes(s.id));
  if (!over && !mine.length) return many ? <Many things={things} onBack={() => setMany(false)} onPick={setPicked} /> : <Which things={given.length ? given : things} today={today} day={given.length ? day : undefined} onPick={(id) => setPicked([id])} onMany={() => setMany(true)} />;
  const canOnline = !!over || (mine.length > 0 && mine.every((s) => choices.coming.some((c) => c.id === s.id)));
  return <Why key={picked.join()} mine={mine} over={over} how={how} setHow={setHow} canOnline={canOnline} page={page} today={today} cohortId={online?.cohortId ?? null} onOther={one || over ? undefined : () => setPicked([])} />;
}

function Which({ things, today, day, onPick, onMany }: { things: ClinicSession[]; today: string; day?: string; onPick: (id: string) => void; onMany: () => void }) {
  const [all, setAll] = React.useState(false);
  const shown = all ? things : things.slice(0, 6);
  return (
    <Screen title="Which one can’t you come to?" back="/clinic" testID="cant-come-page">
      {shown.map((s) => (
        <Row key={s.id} icon={isOpd(s.kind) ? "clinic" : s.kind === "online_class" ? "video" : "people"} title={relDay(s.date, today)} sub={`${isOpd(s.kind) ? "OPD" : sessionTitle(s)}, ${rangeLabel(s.start, s.end)}`} onPress={() => onPick(s.id)} testID={`which-${s.id}`} />
      ))}
      {!things.length ? (
        <Empty title="Nothing to ask for" button="My requests" onPress={() => open("/clinic/leave")}>
          You have no coming days, or you asked for all of them already.
        </Empty>
      ) : null}
      {things.length > shown.length ? (
        <Quiet icon="down" onPress={() => setAll(true)} testID="which-all">
          {`Show all ${things.length}`}
        </Quiet>
      ) : null}
      {things.length > 1 && !day ? (
        <Quiet icon="calendar" onPress={onMany} testID="which-many">
          I am away for several days
        </Quiet>
      ) : null}
    </Screen>
  );
}

/** Several days: the first and the last. Everything of mine in between is asked for in one request. */
function Many({ things, onPick, onBack }: { things: ClinicSession[]; onPick: (ids: string[]) => void; onBack: () => void }) {
  const today = useToday();
  const [from, setFrom] = React.useState<string | null>(null);
  const [to, setTo] = React.useState<string | null>(null);
  const last = things[things.length - 1]?.date;
  const inside = from && to ? things.filter((s) => s.date >= from && s.date <= to) : [];
  const opd = inside.filter((s) => isOpd(s.kind)).length;
  return (
    <Screen
      title="When are you away?"
      back="/clinic"
      testID="cant-come-many"
      dock={
        <Button off={!from || !to ? "Choose both days" : !inside.length ? "You have nothing on these days" : false} onPress={() => onPick(inside.map((s) => s.id))} testID="many-next">
          Next
        </Button>
      }
    >
      <Beside min={9}>
        <DateField label="First day" value={from} from={today} to={last} onChange={(d) => { setFrom(d); if (to && to < d) setTo(null); }} testID="many-from" />
        <DateField label="Last day" value={to} from={from ?? today} to={last} onChange={setTo} testID="many-to" />
      </Beside>
      {inside.length ? (
        <Card gap={6}>
          <T v="h2">{[opd ? plural(opd, "OPD day") : "", inside.length - opd ? plural(inside.length - opd, "session") : ""].filter(Boolean).join(" and ")}</T>
          {inside.map((s) => (
            <T key={s.id} tone="soft">{`${dateLabel(s.date)}, ${sessionTitle(s)}`}</T>
          ))}
        </Card>
      ) : null}
      <Quiet onPress={onBack} testID="many-back">
        Only one day
      </Quiet>
    </Screen>
  );
}

function Why({ mine, over, how: asked, setHow, canOnline, page, today, cohortId, onOther }: { mine: ClinicSession[]; over?: { id: string; title: string; date: string; start: string; end: string }; how: How; setHow: (h: How) => void; canOnline: boolean; page: LeavePage; today: string; cohortId: string | null; onOther?: () => void }) {
  const offline = useOffline();
  const travel = useMyTravel();
  const [reason, setReason] = React.useState<string | null>(null);
  const [more, setMore] = React.useState("");
  const [write, setWrite] = React.useState(false);
  const [at, setAt] = React.useState<string | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<"sent" | "kept" | null>(null);
  // One name for this form, the same on every try: sending again never asks twice.
  const id = React.useRef(askId());
  const first = mine[0];
  const opd = mine.filter((s) => isOpd(s.kind));
  const single = mine.length === 1 ? first : undefined;
  const early = single && !isOpd(single.kind) ? earlyTimes(single.start, single.end) : [];
  const ways: How[] = over ? ["online"] : mine.some((s) => isOpd(s.kind)) ? ["leave"] : ["leave", ...(canOnline ? (["online"] as const) : []), ...(early.length ? (["early"] as const) : [])];
  // The way chosen for another day may not be open for this one: an OPD day is always leave.
  const how = ways.includes(asked) ? asked : ways[0]!;
  const partner = opd.length ? andList([...new Set(opd.flatMap((s) => travel.data?.partners?.[s.date] ?? []))]) : "";
  const cost = how === "leave" ? mine.length : 0;
  const left = page.left - page.pending;
  const other = reason === "Other";
  const words = other ? more.trim() : [reason, more.trim()].filter(Boolean).join(". ");
  const gap = how === "early" && !at ? "Choose the time" : !reason ? "Choose why" : other && more.trim().length < 3 ? "Write why" : false;
  const title = over ? `Count ${dateLabel(over.date)} as online?` : opd.length === mine.length ? (mine.length === 1 ? "OPD leave" : `OPD leave, ${mine.length} days`) : mine.length > 1 ? `Leave for ${mine.length} days` : "I can’t come";
  const facts: (Fact | null)[] = [
    cost ? { icon: "leave", text: cost > left ? `You have ${left > 0 ? plural(left, "leave") : "no leaves"} left. You can still ask.` : `This uses ${plural(cost, "leave")}. ${left - cost || "None"} left after that.` } : null,
    how === "online" ? { icon: "video", text: over ? "It then counts as coming." : "Counts as coming. It uses no leave." } : null,
    how === "early" ? { icon: "check", text: "Counts as coming. It uses no leave." } : null,
    opd.length ? { icon: "calendar", text: opd.length === 1 ? "If Kavya says yes, he gives you another day." : "If Kavya says yes, he gives you other days." } : null,
    opd.length && partner ? { icon: "people", text: `Then ${partner} is told too.` } : null,
  ];
  const send = async () => {
    setFault(null);
    const p =
      how === "online"
        ? clinicSends.online({ sessionIds: over ? [over.id] : mine.map((s) => s.id), reason: words, clientId: id.current, ...(cohortId ? { cohortId } : {}) })
        : how === "early"
          ? clinicSends.early({ sessionId: single!.id, leaveAt: at!, reason: words, clientId: id.current })
          : clinicSends.leave({ sessionIds: mine.map((s) => s.id), reason: words, clientId: id.current });
    const action = how === "online" ? "online.ask" : "leave.ask";
    if (offline) {
      // It waits on the phone and goes by itself; what the server says later is told then.
      p.then(() => changed(action), (e: unknown) => say(`Kavya did not get your request. ${messageOf(e)}`));
      setDone("kept");
      return;
    }
    try {
      await p;
      changed(action);
      setDone("sent");
    } catch (e) {
      // A clear no: the next one is a new request. When only the answer was lost it may be there already, so the name stays.
      if (e instanceof ApiFailure && e.status >= 400 && e.status < 500) id.current = askId();
      setFault(messageOf(e));
      throw e;
    }
  };
  const ask = how === "online" ? "Ask to join online" : how === "early" ? "Ask to leave early" : "Ask for leave";
  return (
    <>
      <Screen
        title={title}
        back="/clinic"
        testID="cant-come-why"
        dock={
          <Button icon="send" off={gap} done="Asked" onPress={send} testID="ask-send">
            {over ? "Ask Kavya" : ask}
          </Button>
        }
      >
        <Card gap={4} testID="what">
          {(over ? [over] : mine.slice(0, 4)).map((s) => (
            <Stack key={s.id} gap={1}>
              <T v="bold">{relDay(s.date, today) === dateLabel(s.date) ? dateLabel(s.date, true) : `${relDay(s.date, today)}, ${dateLabel(s.date, true)}`}</T>
              <T v="small">{`${"kind" in s && isOpd((s as ClinicSession).kind) ? "OPD" : s.title}, ${rangeLabel(s.start, s.end)}`}</T>
            </Stack>
          ))}
          {mine.length > 4 ? <T v="small">{`and ${mine.length - 4} more`}</T> : null}
          {onOther ? <Link onPress={onOther} testID="other-day">Choose another</Link> : null}
        </Card>
        {ways.length > 1 ? <Segmented items={ways.map((w) => HOW_WORDS[w])} on={ways.indexOf(how)} onChange={(i) => setHow(ways[i]!)} label="What do you want" /> : null}
        {how === "early" ? (
          <Group title="When do you leave?">
            <Beside min={5.4}>
              {early.map((t) => (
                <Row key={t} title={timeLabel(t)} picked={at === t} onPress={() => setAt(t)} testID={`early-${t}`} />
              ))}
            </Beside>
          </Group>
        ) : null}
        <Group title="Why?">
          <Beside min={8.6}>
            {REASONS.map((r) => (
              <Row key={r} title={r} picked={reason === r} onPress={() => setReason(r)} testID={`why-${r}`} />
            ))}
          </Beside>
          {other || write ? (
            <Field label={other ? "Your own words" : "A few words more"} value={more} onChange={setMore} lines={3} max={400} keep="cant-come" error={fault && /reason/i.test(fault) ? fault : null} testID="why-more" />
          ) : reason ? (
            <Link onPress={() => setWrite(true)} testID="why-add">Add a few words</Link>
          ) : null}
        </Group>
        <Facts items={facts} />
        {fault ? <T tone="problem" accessibilityLiveRegion="polite" testID="ask-fault">{fault}</T> : null}
      </Screen>
      <Won
        open={!!done}
        burst={false}
        title={done === "kept" ? "Saved on your phone" : "Asked. Kavya decides."}
        facts={done === "kept" ? [{ icon: "offline", text: "It goes to Kavya by itself when you are online." }, { icon: "info", text: "Is it today? Then call the clinic." }] : [...ASKED, how === "leave" ? { icon: "calendar", text: "Until he says yes, plan to come." } : null]}
        onClose={() => {
          setDone(null);
          goBack("/clinic");
        }}
      />
    </>
  );
}
