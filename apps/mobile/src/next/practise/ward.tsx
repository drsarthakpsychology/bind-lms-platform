import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, saveCase, useMove, useTool } from "@/practise/api";
import { usePoll } from "@/practise/games/poll";
import { TEAM_LIMITS, WARD_KIND, WARD_QUALITY, WARD_VAR, type TeamJoin, type TeamListItem, type WardCampaign, type WardEnd, type WardPaper, type WardReveal, type WardScene, type WardSolo, type WardTeamView, type WardVars } from "@/practise/types";
import { questionKey } from "@/screens/doubts/place";
import { optionOrder } from "@/study/option-order";
import { Blocks, Button, Card, Choices, Empty, Facts, Group, Lines, Notice, open, Row, Screen, Load, Stack, T, useLook, useRoom } from "./kit";
import { Ask, Big, Coming, End, Fault, Play, Say, Stage } from "./stage";
import { Teams, TeamCard } from "./team";
import { AskAbout } from "./ways";

const TITLE = "One patient, a week";
/** Tells the server this build shows the papers of the ward. */
const PAPERS = { papers: true } as const;
const PAPER: Record<string, string> = { handover: "Handover sheet", round: "Ward round notes", family: "Family meeting", team: "Team note", note: "Note", chart: "Chart" };
const DAY = () => new Date(Date.now() + 19_800_000).toISOString().slice(0, 10);

/** One patient over several days. Every choice changes how they are and how it ends. */
export function Ward() {
  const p = useLocalSearchParams<{ item?: string; team?: string }>();
  React.useEffect(() => () => changed("practise.round"), []);
  if (p.team) return <Team id={p.team} />;
  if (p.item) return <Solo key={p.item} id={p.item} />;
  return <Choose />;
}

const link = (q: string) => `/game/ward?${q}`;
function Choose() {
  const q = useTool("ward");
  const mv = useMove();
  const [with_, setWith] = React.useState<string | null>(null);
  return (
    <Screen title={TITLE} under="Your choices change how it ends." back="/case/wwyd" testID="ward-choose" onRefresh={q.refetch}>
      <Load q={q} what="the patients" isEmpty={(d) => !((d.data.campaigns as WardCampaign[] | undefined) ?? []).length} empty={<Empty title="No patient waits here yet">New ones come soon.</Empty>}>
        {(d) => {
          const lib = d.cases;
          const half = new Set((lib?.progress ?? []).filter((r) => r.state).map((r) => r.item));
          const mark = new Map((lib?.items ?? []).map((x) => [x.id, x.mark]));
          const rank = (id: string) => (half.has(id) ? -1 : (lib?.items.findIndex((x) => x.id === id) ?? 0));
          const list = [...((d.data.campaigns as WardCampaign[] | undefined) ?? [])].sort((a, b) => rank(a.id) - rank(b.id));
          const first = with_ ?? list[0]!.id;
          return (
            <Stack>
              {list.map((c) => (
                <Row key={c.id} icon={half.has(c.id) ? "play" : mark.get(c.id) === "done" ? "check" : "people"} title={c.title} sub={`${c.patient}. ${c.place}`} more={half.has(c.id) ? "Go on where you stopped" : `${c.sessions} days. ${c.blurb}`} to={link(`item=${encodeURIComponent(c.id)}`)} testID={`patient-${c.id}`} />
              ))}
              <Teams
                on={!!d.data.teamsOn}
                teams={(d.data.teams as TeamListItem[] | undefined) ?? []}
                most={TEAM_LIMITS.ward.max}
                error={mv.error}
                onCreate={async () => {
                  setWith(first);
                  const r = await mv.run(() => play<TeamJoin>("ward", "createTeam", first));
                  if (r?.ok) open(link(`team=${encodeURIComponent(r.teamId)}`));
                  else if (r) mv.setError(r.reason);
                }}
                onJoin={async (code) => {
                  const r = await play<TeamJoin>("ward", "joinTeam", code);
                  if (!r.ok) return r.reason;
                  haptic.success();
                  open(link(`team=${encodeURIComponent(r.teamId)}`));
                  return null;
                }}
                onOpen={(id) => open(link(`team=${encodeURIComponent(id)}`))}
                line={(t) => `${list.find((c) => c.id === t.campaign)?.title ?? TITLE}. ${t.status === "done" ? "Finished" : "Waits for your vote"}`}
              />
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}

/* ----------------------------------------------------------------- alone */

function Solo({ id }: { id: string }) {
  const tool = useTool("ward");
  const mv = useMove();
  const [solo, setSolo] = React.useState<WardSolo | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [reveal, setReveal] = React.useState<WardReveal | null>(null);
  const [pick, setPick] = React.useState<string | null>(null);
  const [tries, setTries] = React.useState(0);
  const saved = (tool.data?.cases?.progress.find((r) => r.item === id && r.state)?.state as { token?: string } | undefined)?.token;
  const half = !!tool.data?.cases?.progress.some((r) => r.item === id && r.state);
  const ready = !!tool.data;
  const how = React.useRef({ saved, half });
  React.useEffect(() => {
    how.current = { saved, half };
  });
  React.useEffect(() => {
    if (!ready) return;
    let live = true;
    const h = how.current;
    (h.half ? play<WardSolo>("ward", "resume", h.saved ? { token: h.saved } : { campaign: id }, PAPERS).catch(() => play<WardSolo>("ward", "start", id, PAPERS)) : play<WardSolo>("ward", "start", id, PAPERS)).then(
      (r) => live && setSolo(r),
      (e: unknown) => live && setFailed(e),
    );
    return () => {
      live = false;
    };
  }, [id, ready, tries]);
  if (!solo) return <Coming title={TITLE} error={failed ?? (tool.isError ? tool.error : undefined)} onRetry={() => (setFailed(null), void tool.refetch(), setTries((n) => n + 1))} />;
  const s = solo.scene;
  if (solo.end && !reveal) return <Ending title={s.title} end={solo.end} again={() => open("/game/ward")} />;
  const choose = async () => {
    if (!pick || reveal) return;
    const r = await mv.run(() => play<WardSolo>("ward", "pick", { token: solo.token, option: pick }, PAPERS));
    if (!r) return false;
    setPick(null);
    saveCase("ward", id, r.end ? null : { token: r.token });
    if (r.reveal) {
      if (r.reveal.q === "best") haptic.success();
      else if (r.reveal.q !== "ok") haptic.wrong();
      setReveal(r.reveal);
    }
    setSolo(r);
  };
  if (reveal) return <After r={reveal} title={s.title} word={solo.end ? "See how it ends" : s.chapter !== reveal.chapter ? "The next day" : "What happens next"} onNext={() => setReveal(null)} days={s.sessions} />;
  return (
    <Scene s={s} pick={pick} onPick={setPick} sitting={`${DAY()}:${id}`} error={mv.error} dock={<Button off={pick ? false : "Choose what you do"} onPress={choose} testID="check">Do this</Button>} />
  );
}

/** What is going on today, and what you can do. */
function Scene({ s, pick, onPick, sitting, dock, error, above, off }: { s: WardScene; pick: string | null; onPick: (id: string) => void; sitting: string; dock?: React.ReactNode; error: string | null; above?: React.ReactNode; off?: boolean }) {
  const d = s.decision;
  const order = d ? optionOrder(d.options.map((o) => o.text), sitting, d.prompt).map((i) => d.options[i]!) : [];
  const [first, ...rest] = s.beats;
  return (
    <Play
      testID="ward"
      at={`${s.step}`}
      dock={dock}
      stage={
        <Stage
          title={s.title}
          count={`Day ${s.chapter + 1} of ${s.sessions}`}
          top={
            <View style={{ marginTop: 4, flexDirection: "row" }}>
              <Blocks kind="points" of={s.sessions} done={s.chapter} label={`Day ${s.chapter + 1} of ${s.sessions}`} />
            </View>
          }
        >
          <T v="lead">{s.chapterTitle}</T>
          <Big testID="beat">{first ?? s.patient}</Big>
        </Stage>
      }
    >
      {above}
      <Fault text={error} />
      {rest.length ? <Say text={rest.join("\n\n")} /> : null}
      <Papers papers={s.papers} />
      <How vars={s.vars} />
      {d ? (
        <Stack gap={8}>
          <Ask>{d.prompt}</Ask>
          <View pointerEvents={off ? "none" : "auto"}>
            <Choices items={order.map((o) => o.text)} on={pick ? order.findIndex((o) => o.id === pick) : null} onChange={(i) => onPick(order[i]!.id)} testID="answer" />
          </View>
        </Stack>
      ) : null}
    </Play>
  );
}

function Papers({ papers }: { papers?: WardPaper[] }) {
  const list = (Array.isArray(papers) ? papers : []).filter((p) => Array.isArray(p.lines) && p.lines.length);
  return (
    <>
      {list.map((p, i) => (
        <Say key={i} icon="paper" title={[PAPER[p.kind ?? ""] ?? "Note", p.from].filter(Boolean).join(", ")}>
          <Lines items={p.lines ?? []} />
        </Say>
      ))}
    </>
  );
}

const level = (n: number) => (n >= 75 ? "High" : n >= 50 ? "Good" : n >= 25 ? "Low" : "Very low");
const danger = (n: number) => (n >= 75 ? "Very high" : n >= 50 ? "High" : n >= 25 ? "Some" : "Low");
/** How the patient is, in five words with a bar each; after a choice also what moved. */
function How({ vars, before }: { vars: WardVars; before?: WardVars }) {
  const l = useLook();
  const room = useRoom();
  const under = l.fit === "tight" || room < 18 * l.rem;
  const keys = Object.keys(WARD_VAR) as (keyof WardVars)[];
  return (
    <Card testID="how-they-are" gap={9}>
      <T v="label">{before ? "What changed" : "How things are"}</T>
      {keys.map((k) => {
        const d = before ? vars[k] - before[k] : 0;
        const better = k === "risk" ? d < 0 : d > 0;
        const word = k === "risk" ? danger(vars[k]) : level(vars[k]);
        return (
          <View key={k} accessible accessibilityLabel={`${WARD_VAR[k]}: ${word}${d ? `, ${better ? "better" : "worse"}` : ""}`} style={{ flexDirection: under ? "column" : "row", alignItems: under ? "stretch" : "center", gap: under ? 4 : 10 }}>
            <T style={under ? null : { width: "40%" }}>{WARD_VAR[k]}</T>
            <View style={under ? { flexDirection: "row" } : { flex: 1, flexDirection: "row" }}>
              <Blocks kind="points" of={8} done={Math.round(vars[k] / 12.5)} />
            </View>
            <T v="bold" tone={d ? (better ? "good" : "problem") : "soft"} style={under ? null : { width: 66, textAlign: "right" }}>
              {d ? (better ? "Better" : "Worse") : word}
            </T>
          </View>
        );
      })}
    </Card>
  );
}

function After({ r, title, word, onNext, days, team }: { r: WardReveal; title: string; word: string; onNext: () => void; days: number; team?: string }) {
  const good = r.q === "best";
  return (
    <Play
      testID="ward-after"
      at={`${r.chapter}-${r.text}`}
      dock={
        <Button icon="next" onPress={onNext} testID="next">
          {word}
        </Button>
      }
      stage={
        <Stage title={WARD_QUALITY[r.q]} count={`Day ${r.chapter + 1} of ${days}`} calm={!good} testID={good ? "told-right" : "told-wrong"}>
          <T v="lead">{team ?? "You chose"}</T>
          <Big much={0.22}>{r.text}</Big>
        </Stage>
      }
    >
      <Say title="Why" text={r.why} testID="why" />
      {r.best ? <Say title="Stronger" icon="star"><T v="bold">{r.best.text}</T><T v="read">{r.best.why}</T></Say> : null}
      <How vars={r.after} before={r.before} />
      <AskAbout place={{ at: "case", page: title, part: r.chapterTitle, path: "/games/ward", q: { key: questionKey("ward", `${title} ${r.best?.text ?? r.text}`), text: r.beats[r.beats.length - 1] ?? r.text, right: r.best?.text ?? r.text, pick: r.text } }} />
    </Play>
  );
}

function Ending({ title, end, again, team }: { title: string; end: WardEnd; again: () => void; team?: string }) {
  const strong = end.log.filter((x) => x.q === "best").length;
  return (
    <End title={title} score={String(end.score)} right={end.score} of={100} line={`${end.title}. ${strong} of ${end.log.length} strong choices.`} againWord="Another patient" onAgain={again} testID="ward-end">
      {team ? <Facts items={[{ icon: "people", text: team }]} /> : null}
      <Say title="How it ended" text={end.text} />
      <How vars={end.vars} />
      {end.review?.length ? <Say title="The week again">{end.review.map((r, i) => <Row key={i} flat icon={r.good ? "check" : "info"} title={r.text} />)}</Say> : null}
      <Group title="Every choice">
        {end.log.map((x, i) => (
          <Row key={i} icon={x.q === "best" ? "check" : x.q === "harm" ? "warn" : "info"} title={x.text} sub={`Day ${x.chapter + 1}, ${WARD_KIND[x.kind]}. ${WARD_QUALITY[x.q]}`} more={x.best ? `Stronger: ${x.best}` : undefined} />
        ))}
      </Group>
    </End>
  );
}

/* ---------------------------------------------------------------- a team */

/** Results this phone has already looked at, for each team. */
const SEEN = new Map<string, number>();
/** Everybody votes; when most agree the story moves on. */
function Team({ id }: { id: string }) {
  const [view, setView] = React.useState<WardTeamView | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [seen, setSeen] = React.useState<number | null>(null);
  const [pick, setPick] = React.useState<string | null>(null);
  const [lost, setLost] = React.useState<string | null>(null);
  const apply = (v: WardTeamView | null) => {
    setMissing(!v);
    if (!v) return;
    setView(v);
    setSeen((s) => (s === null ? Math.min(SEEN.get(id) ?? v.reveals.length, v.reveals.length) : s));
  };
  const poll = usePoll(!view?.scene.done, 4000, () => play<WardTeamView | null>("ward", "teamView", id, PAPERS), apply);
  if (missing && !view) return <Screen title={TITLE} back="/game/ward"><Empty title="This team is not there" button="Back to the patients" onPress={() => open("/game/ward")}>You may not be in it any more.</Empty></Screen>;
  if (!view || seen === null) return <Coming title={TITLE} error={poll.down ? new Error("offline") : undefined} />;
  const s = view.scene;
  const told = seen < view.reveals.length ? view.reveals[seen]! : null;
  const names = view.members.map((x) => (x.me ? "you" : x.name)).join(", ");
  if (told)
    return (
      <After
        r={told}
        title={s.title}
        days={s.sessions}
        team={`The team chose${told.voters ? `, ${told.voters} ${told.voters === 1 ? "vote" : "votes"}` : ""}`}
        word={seen + 1 < view.reveals.length ? "The next result" : s.done ? "See how it ends" : "What happens next"}
        onNext={() => {
          SEEN.set(id, seen + 1);
          setSeen(seen + 1);
          setPick(null);
        }}
      />
    );
  if (s.done && view.end) return <Ending title={s.title} end={view.end} team={`${view.name}: ${names}`} again={() => open("/game/ward")} />;
  const need = Math.floor(Math.max(TEAM_LIMITS.ward.min, view.members.length) / 2) + 1;
  const vote = async () => {
    if (!pick || view.myVote) return;
    const v = await play<WardTeamView | null>("ward", "vote", { teamId: id, step: s.step, choice: pick }, PAPERS).catch(() => undefined);
    if (v === undefined) {
      setLost("Your vote did not go. Try again.");
      return false;
    }
    setLost(null);
    apply(v);
  };
  return (
    <Scene
      s={s}
      pick={view.myVote ?? pick}
      onPick={setPick}
      off={!!view.myVote}
      sitting={id}
      error={lost}
      dock={view.myVote ? undefined : <Button off={pick ? false : "Choose what you do"} onPress={vote} testID="vote">Vote for this</Button>}
      above={
        <>
          {poll.down ? <Notice tone="careful">No internet. This may be old.</Notice> : null}
          {view.myVote ? <Facts items={[{ icon: "clock", text: `Your vote is in. ${view.votes} of ${view.members.length} have voted. ${need} the same move it on.` }]} /> : null}
          <TeamCard code={view.code} name={view.name} most={TEAM_LIMITS.ward.max} message={`Join my team on VIBHA for ${s.title}.`} members={view.members.map((m) => ({ name: m.name, me: m.me, word: m.voted ? "Voted" : "Not yet" }))} />
        </>
      }
    />
  );
}
