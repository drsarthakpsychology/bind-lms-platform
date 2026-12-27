import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, saveCase, useMove, useTool } from "@/practise/api";
import { usePoll } from "@/practise/games/poll";
import { say } from "@/practise/say";
import { useTicker } from "@/practise/ticker";
import { ESC_PENALTY_S, ESC_STAGE, TEAM_LIMITS, type EscDoor, type EscResult, type EscRoomCard, type EscTeamView, type EscView, type RaceRow, type TeamJoin, type TeamListItem } from "@/practise/types";
import { optionOrder } from "@/study/option-order";
import { Block, Button, Card, Choices, Counter, Empty, Facts, Group, Load, Notice, open, Round, Row, Screen, Stack, T, Ticks } from "./kit";
import { Elapsed, mmss } from "./clock";
import { Big, Coming, End, Fault, Play, Say, Stage, Told } from "./stage";
import { Teams, TeamCard } from "./team";

const TITLE = "Solve together";
const link = (q: string) => `/game/escape?${q}`;
const now = () => Date.now();

/** The case of one patient behind a row of doors. Alone, or everybody on their own phone. */
export function Escape() {
  const p = useLocalSearchParams<{ item?: string; team?: string }>();
  React.useEffect(() => () => changed("practise.round"), []);
  if (p.team) return <Team id={p.team} />;
  if (p.item) return <Solo key={p.item} id={p.item} />;
  return <Choose />;
}

function Choose() {
  const q = useTool("escape");
  const mv = useMove();
  return (
    <Screen title={TITLE} under="Open every door of one patient’s case." back="/case/wwyd" testID="escape-choose" onRefresh={q.refetch}>
      <Load q={q} what="the cases" isEmpty={(d) => !((d.data.rooms as EscRoomCard[] | undefined) ?? []).length} empty={<Empty title="No case waits here yet">New ones come soon.</Empty>}>
        {(d) => {
          const half = new Set((d.cases?.progress ?? []).filter((r) => r.state).map((r) => r.item));
          const rank = (id: string) => (half.has(id) ? -1 : (d.cases?.items.findIndex((x) => x.id === id) ?? 0));
          const list = [...((d.data.rooms as EscRoomCard[] | undefined) ?? [])].sort((a, b) => rank(a.id) - rank(b.id));
          return (
            <Stack>
              {list.map((r) => (
                <Row key={r.id} icon={half.has(r.id) ? "play" : "door"} title={r.title} sub={`${r.patient}. ${r.place}`} more={half.has(r.id) ? "Go on where you stopped" : `${r.doors} doors`} to={link(`item=${encodeURIComponent(r.id)}`)} testID={`room-${r.id}`} />
              ))}
              <Teams
                on={!!d.data.teamsOn}
                teams={(d.data.teams as TeamListItem[] | undefined) ?? []}
                most={TEAM_LIMITS.escape.max}
                error={mv.error}
                onCreate={async () => {
                  const r = await mv.run(() => play<TeamJoin>("escape", "createTeam", list[0]!.id));
                  if (r?.ok) open(link(`team=${encodeURIComponent(r.teamId)}`));
                  else if (r) mv.setError(r.reason);
                }}
                onJoin={async (code) => {
                  const r = await play<TeamJoin>("escape", "joinTeam", code);
                  if (!r.ok) return r.reason;
                  haptic.success();
                  open(link(`team=${encodeURIComponent(r.teamId)}`));
                  return null;
                }}
                onOpen={(id) => open(link(`team=${encodeURIComponent(id)}`))}
                line={(t) => `${t.title ?? TITLE}. ${t.status === "lobby" ? "Waits to start" : "Inside"}`}
              />
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}

function Doors({ v, at }: { v: EscView; at: number }) {
  return (
    <View style={{ marginTop: 6, flexDirection: "row", gap: 5 }} accessible accessibilityLabel={`${at} of ${v.doors} doors open`}>
      {Array.from({ length: v.doors }, (_, i) => (
        <View key={i} style={{ flex: 1 }}>
          <Block tone={i < at ? "full" : i === at ? "next" : "empty"}>{i + 1}</Block>
        </View>
      ))}
    </View>
  );
}

function Solo({ id }: { id: string }) {
  const tool = useTool("escape");
  const mv = useMove();
  const [res, setRes] = React.useState<EscResult | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  const [opened, setOpened] = React.useState(false);
  const [wrong, setWrong] = React.useState(0);
  const [startAt, setStartAt] = React.useState(0);
  const t = useTicker();
  const saved = (tool.data?.cases?.progress.find((r) => r.item === id && r.state)?.state as { token?: string } | undefined)?.token;
  const ready = !!tool.data;
  const tok = React.useRef(saved);
  React.useEffect(() => {
    tok.current = saved;
  });
  React.useEffect(() => {
    if (!ready) return;
    let live = true;
    const begin = () => play<EscResult>("escape", "start", id);
    (tok.current ? play<EscResult>("escape", "resume", tok.current).catch(begin) : begin()).then(
      (r) => {
        if (!live) return;
        const n = now();
        t.set(n);
        setStartAt(n - (r.elapsed ?? 0));
        setRes(r);
      },
      (e: unknown) => live && setFailed(e),
    );
    return () => {
      live = false;
    };
  }, [id, ready, tries, t]);
  const running = !!res && !res.state.done;
  React.useEffect(() => {
    if (!running) return;
    const k = setInterval(() => t.set(now()), 1000);
    return () => clearInterval(k);
  }, [running, t]);
  if (!res) return <Coming title={TITLE} error={failed ?? (tool.isError ? tool.error : undefined)} onRetry={() => (setFailed(null), void tool.refetch(), setTries((n) => n + 1))} />;
  const v = res.view;
  const st = res.state;
  const time = (n: number) => res.ms ?? n - startAt + st.wrong * ESC_PENALTY_S * 1000;
  if (st.done && !opened) return <Out v={v} ms={res.ms ?? t.get() - startAt} wrong={st.wrong} again={() => open("/game/escape")} />;
  const send = async (raw: string) => {
    const r = await mv.run(() => play<EscResult>("escape", "answer", { token: res.token, stage: st.stage, answer: raw }));
    if (!r) return false;
    saveCase("escape", r.state.room, r.state.done ? null : { token: r.token });
    if (r.right) {
      haptic.success();
      setOpened(true);
    } else {
      haptic.wrong();
      setWrong((n) => n + 1);
    }
    setRes(r);
    return !!r.right;
  };
  if (opened) return <DoorOpen v={v} at={v.opened.length - 1} done={st.done} onNext={() => (setOpened(false), setWrong(0))} />;
  return <DoorPage key={v.door?.id} v={v} at={st.stage} time={<Elapsed t={t} at={time} />} wrong={wrong} error={mv.error} onSend={send} sitting={st.room} />;
}

function DoorOpen({ v, at, done, onNext, by }: { v: EscView; at: number; done: boolean; onNext: () => void; by?: string }) {
  const o = v.opened[at];
  return (
    <Play
      testID="door-open"
      at={`open-${at}`}
      dock={
        <Button icon="door" onPress={onNext} testID="next">
          {done ? "Go out" : "Next door"}
        </Button>
      }
      stage={<Told right title={by ? `${by} opened it` : "The door opens"} big={`${at + 1}`} count={`of ${v.doors}`} lead={o ? ESC_STAGE[o.stage] : undefined} fire={at} />}
    >
      <Say title="Why" text={o?.why} testID="why" />
      <Say title="Behind it" text={o?.unlock} icon="door" />
    </Play>
  );
}

function DoorPage({ v, at, time, wrong, error, onSend, sitting, above, below }: { v: EscView; at: number; time: React.ReactNode; wrong: number; error: string | null; onSend: (raw: string) => Promise<boolean>; sitting: string; above?: React.ReactNode; below?: React.ReactNode }) {
  const door = v.door;
  const a = useDoor(door, sitting);
  if (!door) return null;
  return (
    <Play
      testID="escape"
      at={door.id}
      dock={
        <Button icon="key" off={a.off} onPress={() => onSend(a.raw).then((ok) => (ok ? undefined : false))} testID="check">
          Try the door
        </Button>
      }
      stage={
        <Stage title={v.title} top={<Stack gap={8}><Doors v={v} at={at} /><View style={{ alignItems: "flex-end" }}>{time}</View></Stack>}>
          <T v="lead">{ESC_STAGE[door.stage]}</T>
          <Big testID="question">{door.prompt}</Big>
        </Stage>
      }
    >
      {above}
      <Fault text={error} />
      {wrong ? <Notice tone="careful" testID="still-closed">{`Still closed. ${ESC_PENALTY_S} seconds more on the clock.`}</Notice> : null}
      {v.hint ? <Say title="A hint" icon="info" text={v.hint} /> : null}
      {at === 0 ? <Say title={v.patient} text={v.intro} /> : null}
      {a.body}
      {below}
    </Play>
  );
}

/** The answer of one door: one, many, an order, or a number. Always sent as the places the server gave. */
function useDoor(door: EscDoor | null, sitting: string): { raw: string; off: string | false; body: React.ReactNode } {
  const [one, setOne] = React.useState<number | null>(null);
  const [many, setMany] = React.useState<string[]>([]);
  const [order, setOrder] = React.useState<number[]>(() => (door?.kind === "order" ? door.items.map((_, i) => i) : []));
  const [num, setNum] = React.useState(door?.kind === "number" ? Math.round((door.min + door.max) / 2) : 0);
  if (!door) return { raw: "", off: false, body: null };
  if (door.kind === "pick") {
    const mix = optionOrder(door.options, sitting, door.id);
    return { raw: String(one ?? ""), off: one === null ? "Choose an answer" : false, body: <Choices items={mix.map((i) => door.options[i]!)} on={one === null ? null : mix.indexOf(one)} onChange={(k) => setOne(mix[k]!)} testID="answer" /> };
  }
  if (door.kind === "multi") {
    const mix = optionOrder(door.options, sitting, door.id);
    return {
      raw: many.map(Number).sort((a, b) => a - b).join(","),
      off: many.length ? false : "Tick all that fit",
      body: (
        <Stack gap={8}>
          <T tone="soft">Tick all that fit.</T>
          <Ticks items={mix.map((i) => ({ id: String(i), title: door.options[i]! }))} on={many} onChange={setMany} testID="tick" />
        </Stack>
      ),
    };
  }
  if (door.kind === "order") {
    const move = (k: number, by: -1 | 1) => {
      const j = k + by;
      if (j < 0 || j >= order.length) return;
      haptic.select();
      const next = [...order];
      [next[k], next[j]] = [next[j]!, next[k]!];
      setOrder(next);
      say(`${door.items[order[k]!]}, now number ${j + 1} of ${order.length}`);
    };
    return {
      raw: order.join(","),
      off: false,
      body: (
        <Stack gap={8}>
          <T tone="soft">Put them in order, the first on top.</T>
          {order.map((pos, k) => (
            <Card key={pos} pad={false}>
              <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 12 }}>
                <T v="num" tone="word" style={{ width: 30, fontSize: 24, lineHeight: 28 }}>{String(k + 1)}</T>
                <T v="bold" flex style={{ paddingVertical: 10 }}>{door.items[pos]}</T>
                <Round icon="up" label={`Move ${door.items[pos]} up`} off={k === 0} onPress={() => move(k, -1)} testID={`up-${k}`} />
                <Round icon="down" label={`Move ${door.items[pos]} down`} off={k === order.length - 1} onPress={() => move(k, 1)} testID={`down-${k}`} />
              </View>
            </Card>
          ))}
        </Stack>
      ),
    };
  }
  return { raw: String(num), off: false, body: <Counter label={door.unit ? door.unit[0]!.toUpperCase() + door.unit.slice(1) : "Your number"} value={num} min={door.min} max={door.max} onChange={setNum} testID="number" /> };
}

function Out({ v, ms, wrong, again, team, race }: { v: EscView; ms: number; wrong: number; again: () => void; team?: string; race?: RaceRow[] }) {
  return (
    <End title="You are out" score={mmss(ms)} line={wrong ? `${wrong} wrong ${wrong === 1 ? "try" : "tries"}, ${wrong * ESC_PENALTY_S} seconds added.` : "Not one wrong try."} againWord="Another case" onAgain={again} testID="escape-end">
      {team ? <Facts items={[{ icon: "people", text: team }]} /> : null}
      <Say title={v.patient} text={v.outro} />
      <Race rows={race ?? []} />
      <Say title="What each door taught">
        {v.opened.map((o, i) => (
          <Stack key={i} gap={2}>
            <T v="label">{ESC_STAGE[o.stage]}</T>
            <T>{o.why}</T>
          </Stack>
        ))}
      </Say>
    </End>
  );
}
/** Teams of this week by time. Only those who are out have a number: nobody is last. */
function Race({ rows }: { rows: RaceRow[] }) {
  const list = rows.filter((r) => r.done || r.me).slice(0, 5);
  if (!list.length) return null;
  return (
    <Group title="Fastest this week">
      {list.map((r) => (
        <Row key={r.id} icon={r.done ? "trophy" : "door"} title={r.me ? `${r.name}, your team` : r.name} sub={r.done ? mmss(r.ms) : `At door ${r.stage + 1}`} />
      ))}
    </Group>
  );
}

/** Two start; then anybody answers any door. */
function Team({ id }: { id: string }) {
  const [view, setView] = React.useState<EscTeamView | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [skew, setSkew] = React.useState(0);
  const [open_, setOpen] = React.useState<{ stage: number; by?: string } | null>(null);
  const [wrong, setWrong] = React.useState(0);
  const [lost, setLost] = React.useState<string | null>(null);
  const t = useTicker();
  const shown = React.useRef<EscTeamView | null>(null);
  const apply = (v: EscTeamView | null) => {
    setMissing(!v);
    if (!v) return;
    const n = now();
    setSkew(v.now - n);
    t.set(n);
    const old = shown.current;
    if (old && (old.state.stage !== v.state.stage || old.state.done !== v.state.done)) {
      const last = [...v.state.log].reverse().find((x) => x.ok);
      if (last) setOpen((o) => o ?? { stage: last.stage, by: last.name });
      haptic.success();
    }
    shown.current = v;
    setView(v);
  };
  const poll = usePoll(!view || view.status !== "done", 2000, () => play<EscTeamView | null>("escape", "view", id), apply);
  const playing = view?.status === "playing";
  React.useEffect(() => {
    if (!playing) return;
    const k = setInterval(() => t.set(now()), 1000);
    return () => clearInterval(k);
  }, [playing, t]);
  if (missing && !view) return <Screen title={TITLE} back="/game/escape"><Empty title="This team is not there" button="Back to the cases" onPress={() => open("/game/escape")}>You may not be in it any more.</Empty></Screen>;
  if (!view) return <Coming title={TITLE} error={poll.down ? new Error("offline") : undefined} />;
  const room = view.view;
  const st = view.state;
  const start = view.startedAt ? Date.parse(view.startedAt) : 0;
  const ms = (n: number) => (start ? Math.max(0, (view.finishedAt ? Date.parse(view.finishedAt) : n + skew) - start) + st.wrong * ESC_PENALTY_S * 1000 : 0);
  const card = <TeamCard code={view.code} name={view.name} members={view.members} most={TEAM_LIMITS.escape.max} message={`Solve a case with me on VIBHA: ${room.title}.`} />;
  if (view.status === "lobby") {
    const enough = view.members.length >= TEAM_LIMITS.escape.min;
    return (
      <Play
        testID="escape-lobby"
        dock={
          <Button
            icon="play"
            off={enough ? false : "Waits for one more"}
            onPress={async () => {
              const v = await play<EscTeamView | null>("escape", "startTeam", id).catch(() => undefined);
              if (v === undefined) {
                setLost("The clock did not start. Try again.");
                return false;
              }
              setLost(null);
              apply(v);
            }}
            testID="start"
          >
            Start the clock
          </Button>
        }
        stage={<Stage title={TITLE}><T v="lead">{room.place}</T><Big>{room.title}</Big></Stage>}
      >
        <Fault text={lost ?? (poll.down ? "No internet. This may be old." : null)} />
        {card}
        <Say title={room.patient} text={room.intro} />
        <Race rows={view.race} />
      </Play>
    );
  }
  const told = open_ && open_.stage < (st.done ? room.doors : st.stage) ? open_ : null;
  if (told) return <DoorOpen v={room} at={told.stage} done={st.done} by={told.by} onNext={() => (setOpen(null), setWrong(0))} />;
  if (st.done) return <Out v={room} ms={ms(t.get())} wrong={st.wrong} team={`${view.name}: ${view.members.map((m) => (m.me ? "you" : m.name)).join(", ")}`} race={view.race} again={() => open("/game/escape")} />;
  const send = async (raw: string) => {
    const r = await play<{ view: EscTeamView | null; ok: boolean }>("escape", "answerTeam", { teamId: id, stage: st.stage, answer: raw }).catch(() => null);
    // No internet is not a wrong answer.
    if (!r) {
      setLost("Your answer did not go. Try again.");
      return false;
    }
    setLost(null);
    if (r.ok) {
      haptic.success();
      setOpen({ stage: st.stage });
    } else {
      haptic.wrong();
      setWrong((n) => n + 1);
    }
    if (r.view) {
      setSkew(r.view.now - now());
      shown.current = r.view;
      setView(r.view);
    }
    return r.ok;
  };
  const log = st.log.slice(-3).reverse();
  return (
    <DoorPage
      key={`${room.door?.id}-${st.stage}`}
      v={room}
      at={st.stage}
      time={<Elapsed t={t} at={ms} />}
      wrong={wrong}
      error={lost ?? (poll.down ? "No internet. This may be old." : null)}
      onSend={send}
      sitting={id}
      below={
        <>
          {log.length ? <Facts items={log.map((x) => ({ icon: x.ok ? ("check" as const) : ("cross" as const), text: `${x.name} ${x.ok ? "opened" : "tried"} door ${x.stage + 1}` }))} /> : null}
          {card}
        </>
      }
    />
  );
}
