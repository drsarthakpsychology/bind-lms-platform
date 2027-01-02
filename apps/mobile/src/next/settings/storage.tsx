import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { Share, View } from "react-native";

import { adminCalls, useSystem } from "@/admin/api";
import type { NewSupportKey, SupportKeyView } from "@/admin/extra";
import { useBatchesISee } from "@/admin/live";
import { useDatabaseSteps } from "@/admin/ops";
import { messageOf } from "@/api/errors";
import { removeOldPapers, useOldPapers, useUse, type Fill, type UseData } from "@/next/api/settings";
import { Badge, Beside, BlueCard, Blocks, Button, Card, Confirm, Empty, Field, Group, Link, Load, Notice, Options, Panel, Picker, Quiet, Row, say, Screen, Stack, T, changed, dayWords, open, Under } from "@/next/kit";
import { agoOf, dayOf, FullAdmin, NeedsNet, whenOf } from "./parts";

/** Storage and keys: warns before something is full or broken, in plain words. */
export function Storage() {
  return (
    <FullAdmin title="Storage and keys">
      <Page />
    </FullAdmin>
  );
}

const STEP: Record<Fill["id"], { word: string; why: string }> = {
  videos: { word: "See the lectures", why: "New videos stop at 100. Delete lectures nobody needs, or buy more space." },
  papers: { word: "Remove old papers", why: "Papers of batches that ended long ago can go." },
  database: { word: "Remove old papers", why: "The school’s list of names, marks and answers is nearly full." },
  emails: { word: "See the emails", why: "The rest go tomorrow morning by themselves." },
};

function Page() {
  const use = useUse();
  const sys = useSystem();
  const steps = useDatabaseSteps();
  const [old, setOld] = React.useState(false);
  // An older server has no list of its own: what the present page knows is shown instead.
  const fill = use.data?.fill ?? (sys.data?.usage ?? []).filter((u) => u.pct !== null).map((u) => ({ id: "database" as const, name: u.label, word: u.value, pct: u.pct ?? 0 }));
  const worst = [...fill].sort((a, b) => b.pct - a.pct)[0];
  const full = worst && worst.pct >= 80 ? worst : null;
  const rest = fill.filter((f) => f !== full);
  const waiting = (steps.data?.steps ?? []).filter((s) => s.state === "waiting");
  const broken = (use.data?.ai ?? []).filter((a) => !a.ok);
  const loaded = !!sys.data;
  const news = !loaded ? undefined : full ? undefined : waiting.length ? "Something is not switched on" : "Everything is fine";
  const act = (id: Fill["id"]) => (id === "videos" ? open("/admin/lectures") : id === "emails" ? open("/admin/emails") : setOld(true));
  return (
    <Screen title="Storage and keys" under={news} back="/admin/more" testID="page-storage" onRefresh={() => Promise.all([use.refetch(), sys.refetch(), steps.refetch()])}>
      <NeedsNet />
      {full ? (
        <BlueCard icon="play" kind={full.name} lead={full.word} big={`${full.pct}%`} testID="storage-full">
          <T>{STEP[full.id].why}</T>
          <Button icon="next" onPress={() => act(full.id)}>
            {STEP[full.id].word}
          </Button>
        </BlueCard>
      ) : null}
      {waiting.length ? (
        <Group title="Not switched on yet">
          <Card pad={false} gap={0}>
            {waiting.map((s) => (
              <Row
                key={s.id}
                flat
                icon="late"
                tone="careful"
                title={s.title}
                sub={s.turnsOn}
                more={
                  s.file ? (
                    <Link
                      onPress={() => {
                        void Clipboard.setStringAsync(s.file!).then(() => say("The file name is copied"));
                      }}
                    >
                      Copy the file name
                    </Link>
                  ) : undefined
                }
              />
            ))}
          </Card>
        </Group>
      ) : null}
      {/* The fullest one has the blue card. */}
      {rest.length ? (
        <Group title="How full">
          <Card gap={16}>
            {rest.map((f) => (
              <Full key={`${f.id}-${f.name}`} f={f} />
            ))}
          </Card>
        </Group>
      ) : null}
      <Keys />
      <Under sub="Old papers, computer helpers, visitors" gap={12} testID="storage-more">
        <Row icon="trash" title="Remove old papers" sub="Of batches that ended over 3 years ago" onPress={() => setOld(true)} testID="old-papers" />
        {use.data ? <Helpers d={use.data} broken={broken.length} /> : null}
        {use.data?.monday ? <Monday m={use.data.monday} /> : null}
      </Under>
      <OldPapers open={old} onClose={() => setOld(false)} />
    </Screen>
  );
}

/** Ten blocks: how full it is can be seen without reading. */
function Full({ f }: { f: Fill }) {
  const tight = f.pct >= 80;
  return (
    <View style={{ gap: 7 }} accessible accessibilityLabel={`${f.name}: ${f.word}${tight ? ", almost full" : ""}`}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 }}>
        <T v="bold" style={{ flexShrink: 1 }}>
          {f.name}
        </T>
        <T tone={tight ? "careful" : "soft"}>{tight ? `${f.word}, almost full` : f.word}</T>
      </View>
      <Blocks kind="points" of={10} done={Math.max(f.pct > 0 ? 1 : 0, Math.min(10, Math.round(f.pct / 10)))} />
    </View>
  );
}

/* ------------------------------------------------------------------- keys */

function Keys() {
  const q = useSystem();
  const [name, setName] = React.useState<string | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [once, setOnce] = React.useState<(NewSupportKey & { label: string }) | null>(null);
  const [on, setOn] = React.useState<SupportKeyView | null>(null);
  const [ask, setAsk] = React.useState<{ k: SupportKeyView; what: "rotate" | "revoke" } | { k: null; what: "legacy" } | null>(null);
  const [all, setAll] = React.useState(false);
  const make = async () => {
    const label = (name ?? "").trim();
    if (!label) {
      setFault("Write who uses it, for example Neha’s laptop.");
      return false;
    }
    try {
      const r = await adminCalls.makeKey(label.slice(0, 60));
      setName(null);
      setFault(null);
      setOnce({ ...r, label });
      changed("settings.change");
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
  };
  const words =
    ask?.what === "rotate"
      ? { t: `Change the key of ${ask.k.label}?`, b: "The old one stops now. A new one is shown once.", y: "Change it" }
      : ask?.what === "revoke"
        ? { t: `Stop the key of ${ask.k.label}?`, b: "It stops at once. Nobody can use it again.", y: "Stop it" }
        : { t: "Stop the old shared key?", b: "Whoever still uses it needs a key of their own.", y: "Stop it" };
  return (
    <Group title="Keys for helpers">
      <T tone="soft">A helper with a key can sign in to a student’s account. Give each helper their own.</T>
      <Load q={q} what="the keys" n={2}>
        {(d) => {
          const live = d.keys.filter((k) => !k.revokedAt);
          return (
            <>
              {!d.ready ? <Notice tone="careful">Keys are not switched on yet. See above.</Notice> : null}
              {live.length ? (
                <Card pad={false} gap={0}>
                  {live.map((k) => (
                    <Row key={k.id} flat icon="key" title={k.label} sub={`Ends in ${k.last4}, ${agoOf(k.lastUsedAt)}`} onPress={() => setOn(k)} testID={`key-${k.id}`} />
                  ))}
                </Card>
              ) : (
                <Empty title="No helper has a key" pose={null}>
                  Make one only when somebody helps students sign in.
                </Empty>
              )}
              {d.legacyKeyOn ? (
                <Notice tone="careful" word="Stop it" onPress={() => setAsk({ k: null, what: "legacy" })} testID="key-legacy">
                  An old key that many share still works
                </Notice>
              ) : null}
              {live.length < d.maxLive ? (
                <Quiet icon="plus" needsNet onPress={() => setName("")} testID="key-make">
                  Make a key
                </Quiet>
              ) : null}
              {d.uses.length ? (
                <Card>
                  <T v="bold">Used last</T>
                  {(all ? d.uses : d.uses.slice(0, 5)).map((u, i) => (
                    <T key={i} v="small">{`${u.email}, ${whenOf(u.at)}`}</T>
                  ))}
                  {!all && d.uses.length > 5 ? <Link onPress={() => setAll(true)}>{`Show all ${d.uses.length}`}</Link> : null}
                </Card>
              ) : null}
            </>
          );
        }}
      </Load>

      <Panel
        open={name !== null}
        onClose={() => setName(null)}
        title="Make a key"
        foot={
          <Button icon="key" onPress={make} needsNet testID="key-create">
            Make the key
          </Button>
        }
      >
        <Field label="Who uses it?" value={name ?? ""} onChange={setName} hint="Neha’s laptop" max={60} error={fault} onDone={() => void make()} testID="key-label" />
      </Panel>
      <Panel open={!!on} onClose={() => setOn(null)} title={on?.label ?? ""}>
        {on ? (
          <>
            <T tone="soft">{`Ends in ${on.last4}. Made ${dayWords(dayOf(on.createdAt))}, ${agoOf(on.lastUsedAt)}.`}</T>
            <Options
              items={[
                { icon: "refresh", title: "Change the key", sub: "The old one stops, you get a new one", onPress: () => (setAsk({ k: on, what: "rotate" }), setOn(null)), testID: "key-rotate" },
                { icon: "lock", title: "Stop this key", sub: "Nobody can use it again", tone: "problem", onPress: () => (setAsk({ k: on, what: "revoke" }), setOn(null)), testID: "key-stop" },
              ]}
            />
          </>
        ) : null}
      </Panel>
      <Confirm
        open={!!ask}
        onClose={() => setAsk(null)}
        title={words.t}
        yes={words.y}
        tone="problem"
        onYes={async () => {
          if (!ask) return false;
          try {
            if (ask.what === "rotate") setOnce({ ...(await adminCalls.rotateKey(ask.k.id)), label: ask.k.label });
            else if (ask.what === "revoke") await adminCalls.revokeKey(ask.k.id);
            else await adminCalls.revokeLegacyKey();
            changed("settings.change");
            if (ask.what !== "rotate") say("Stopped");
            return true;
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        {words.b}
      </Confirm>
      <Panel open={!!once} onClose={() => setOnce(null)} title={once ? `The key of ${once.label}` : ""} testID="key-once" foot={<Button onPress={() => setOnce(null)}>I have saved it</Button>}>
        {once ? (
          <Stack gap={12}>
            <Notice tone="careful">Copy it now. It is never shown again.</Notice>
            <Card>
              <T v="bold" selectable testID="key-plain">
                {once.plain}
              </T>
            </Card>
            <Beside min={7}>
              <Quiet icon="copy" onPress={() => void Clipboard.setStringAsync(once.plain).then(() => say("Copied"))}>
                Copy
              </Quiet>
              <Quiet icon="share" onPress={() => void Share.share({ message: once.plain }).catch(() => undefined)}>
                Share
              </Quiet>
            </Beside>
          </Stack>
        ) : null}
      </Panel>
    </Group>
  );
}

/* --------------------------------------------------------------- old papers */

function OldPapers({ open: on, onClose }: { open: boolean; onClose: () => void }) {
  const batches = useBatchesISee();
  const ended = (batches.data ?? []).filter((b) => b.ended);
  const [picked, setPicked] = React.useState<string | null>(null);
  const id = picked ?? (ended.length === 1 ? ended[0]!.id : null);
  const q = useOldPapers(on ? id : null);
  const d = q.data;
  const [sure, setSure] = React.useState(false);
  const name = ended.find((b) => b.id === id)?.name ?? "this batch";
  return (
    <>
      <Panel
        open={on && !sure}
        onClose={onClose}
        title="Remove old papers"
        foot={
          d?.eligible && d.count ? (
            <Button tone="problem" icon="trash" onPress={() => setSure(true)} testID="old-go">
              {`Remove ${d.count} papers`}
            </Button>
          ) : undefined
        }
      >
        <T tone="soft">Three years after a batch ends, its papers may go. The counts and certificates stay.</T>
        {!ended.length ? (
          <Empty title="No batch has ended" pose={null}>
            Ended batches appear here.
          </Empty>
        ) : ended.length > 1 ? (
          <Picker label="Batch" value={id} options={ended.map((b) => ({ id: b.id, title: b.name }))} onChange={setPicked} />
        ) : null}
        {id ? (
          <Load q={q} what="the papers" skeleton="card">
            {(x) => (
              <Card>
                <T v="h3">{name}</T>
                <T>{x.eligible ? (x.count ? `${x.count} papers, ${Math.max(1, Math.round(x.bytes / 1e6))} MB` : "Nothing left to remove") : x.removableFrom ? `Can go from ${dayWords(x.removableFrom)}` : "This batch still runs"}</T>
              </Card>
            )}
          </Load>
        ) : null}
      </Panel>
      <Confirm
        open={on && sure}
        onClose={() => setSure(false)}
        title={`Remove ${d?.count ?? 0} papers for good?`}
        yes={`Remove ${d?.count ?? 0}`}
        tone="problem"
        onYes={async () => {
          if (!d) return false;
          try {
            const r = await removeOldPapers({ cohortId: d.cohortId, confirmCount: d.count });
            changed("settings.change");
            changed("papers.sendBack");
            say(r.failed ? `${r.removed} are gone, ${r.failed} could not be removed` : `${r.removed} papers are gone`);
            onClose();
            return true;
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        {`The files of ${name} cannot come back. The number of cases each student did stays.`}
      </Confirm>
    </>
  );
}

/* ------------------------------------------------- helpers and the website */

function Helpers({ d, broken }: { d: UseData; broken: number }) {
  const [ai, setAi] = React.useState(false);
  const [web, setWeb] = React.useState(false);
  const top = d.stops[0]?.people ?? 0;
  const lost = d.stops.slice(1).map((s, i) => ({ step: d.stops[i]!.step, kept: d.stops[i]!.people ? s.people / d.stops[i]!.people : 1 })).sort((a, b) => a.kept - b.kept)[0];
  return (
    <Group title="To read">
      <Card pad={false} gap={0}>
        <Row flat icon="brain" title="Computer helpers" sub={broken ? `${broken === 1 ? "One does" : `${broken} do`} not answer just now` : "All answer"} onPress={() => setAi(true)} testID="ai-use" />
        <Row flat icon="eye" title="Visitors of the website" sub={lost ? `Most stop after: ${lost.step.toLowerCase()}` : "No visitors yet"} onPress={() => setWeb(true)} testID="web-stops" />
      </Card>
      <Panel open={ai} onClose={() => setAi(false)} title="Computer helpers">
        <T tone="soft">They play the practice patients and read aloud. They never see a real patient.</T>
        <Card pad={false} gap={0}>
          {d.ai.map((a) => (
            <Row key={a.name} flat title={a.name} sub={`${a.job}. ${a.week} times this week${a.share === null ? "" : `, ${a.share} percent of the free part`}`} more={a.ok ? undefined : <Badge tone="careful">No answer just now</Badge>} />
          ))}
        </Card>
      </Panel>
      <Panel open={web} onClose={() => setWeb(false)} title="Where visitors stop">
        <T tone="soft">The last 30 days, counted without names.</T>
        <Card gap={16}>
          {d.stops.map((s) => (
            <View key={s.step} style={{ gap: 7 }} accessible accessibilityLabel={`${s.step}: ${s.people} people`}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 }}>
                <T v="bold" style={{ flexShrink: 1 }}>
                  {s.step}
                </T>
                <T>{String(s.people)}</T>
              </View>
              <Blocks kind="points" of={20} done={Math.max(1, Math.round((s.people / Math.max(1, top)) * 20))} />
            </View>
          ))}
        </Card>
      </Panel>
    </Group>
  );
}

function Monday({ m }: { m: NonNullable<UseData["monday"]> }) {
  return (
    <Card gap={4}>
      <T v="small">{`Your line of ${dayWords(dayOf(m.at))}`}</T>
      <T v="bold">{m.text}</T>
      <T v="small">One like this comes every Monday at 9.</T>
    </Card>
  );
}
