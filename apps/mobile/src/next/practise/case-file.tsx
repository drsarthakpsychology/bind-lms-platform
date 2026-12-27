import * as React from "react";

import { haptic } from "@/lib/haptics";
import { play, useMove } from "@/practise/api";
import { Button, Card, Choices, Facts, Group, Panel, Row, Stack, T, Ticks, type IconName } from "./kit";
import { Ask, Big, Coming, End, Fault, Known, Play, Say, Stage, Worth } from "./stage";
import { AskAbout } from "./ways";

/** A full case file: the student opens the papers that matter, then names it. The phone holds only what was sent. */
type DocHead = { id: string; kind?: string; title: string; from?: string };
type Doc = DocHead & { lines?: string[] };
type File = { id: string; title: string; patient?: string; setting?: string; opening?: string[]; docs: DocHead[]; moves: number; options: { id: string; label: string }[] };
type Deal = { ok: true; token: string; file: File };
type Claim = { id: string; text: string; doc?: string };
type Result = {
  score: number;
  right: boolean;
  answer: string;
  options?: { id: string; label: string; why?: string }[];
  claims?: (Claim & { ok?: boolean; why?: string; picked?: boolean })[];
  chain?: { doc?: string; finding?: string; meaning?: string }[];
  risk?: string;
  formulation?: string[];
  plan?: string[];
  errors?: string[];
};
const TITLE = "Case file";
const KIND: Record<string, string> = { referral: "Referral", opd: "Patient file", nurse: "Nurse notes", family: "Family call", rx: "Prescription", school: "School report", work: "Work letter", lab: "Lab results", interview: "Interview", scale: "Rating scale", "old-notes": "Old notes", police: "Police memo" };
const SIGN: Record<string, IconName> = { family: "phone", rx: "pill", interview: "message", referral: "mail" };
const MOST = 4;
const LISTED = 3;

export function CaseFile() {
  const mv = useMove();
  const [deal, setDeal] = React.useState<Deal | null>(null);
  const [token, setToken] = React.useState("");
  const [docs, setDocs] = React.useState<Record<string, Doc>>({});
  const [order, setOrder] = React.useState<string[]>([]);
  const [shown, setShown] = React.useState<string | null>(null);
  const [list, setList] = React.useState<string[]>([]);
  const [claims, setClaims] = React.useState<Claim[] | null>(null);
  const [picks, setPicks] = React.useState<string[]>([]);
  const [dx, setDx] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const start = async () => {
    const d = await mv.run(() => play<Deal>("detective", "fileDeal", []));
    if (!d) return;
    setDeal(d);
    setToken(d.token);
    setDocs({});
    setOrder([]);
    setShown(null);
    setList([]);
    setClaims(null);
    setPicks([]);
    setDx(null);
    setResult(null);
  };
  const first = React.useRef(start);
  React.useEffect(() => {
    const t = setTimeout(() => void first.current(), 0);
    return () => clearTimeout(t);
  }, []);
  if (!deal) return <Coming title={TITLE} error={mv.error ? new Error(mv.error) : undefined} onRetry={() => void start()} />;
  const f = deal.file;
  const left = f.moves - order.length;
  const label = (id: string) => f.options.find((o) => o.id === id)?.label ?? id;
  const openDoc = async (id: string) => {
    if (docs[id]) return setShown(id);
    if (left <= 0) return;
    const r = await mv.run(() => play<{ ok: true; token: string; doc: Doc }>("detective", "fileOpen", token, id));
    if (!r) return;
    setToken(r.token);
    setDocs((d) => ({ ...d, [id]: r.doc }));
    setOrder((o) => (o.includes(id) ? o : [...o, id]));
    setShown(id);
  };

  if (result)
    return (
      <End title={result.right ? "Case closed" : "Not this time"} score={String(result.score)} right={result.score} of={100} line={`It is ${label(result.answer)}.`} againWord="Next case file" onAgain={start} busy={mv.pending} error={mv.error}>
        {result.chain?.length ? (
          <Say title="How the papers fit">
            {result.chain.map((c, i) => (
              <Stack key={i} gap={3}>
                <T v="label">{`${i + 1}. ${c.doc ?? ""}`}</T>
                <T v="read">{c.finding ?? ""}</T>
                {c.meaning ? <T tone="word">{c.meaning}</T> : null}
              </Stack>
            ))}
          </Say>
        ) : null}
        {result.claims?.length ? (
          <Say title="Your evidence">
            {result.claims.map((c) => (
              <Row key={c.id} flat icon={c.ok ? "check" : "cross"} title={c.text} sub={[c.ok ? "Supports it" : "Does not support it", c.picked ? "you chose it" : null].filter(Boolean).join(", ")} more={c.why} />
            ))}
          </Say>
        ) : null}
        {result.options?.length ? (
          <Say title="The others">
            {result.options.map((o) => (
              <Stack key={o.id} gap={2}>
                <T v="bold">{`${o.label}${o.id === result.answer ? ", right" : o.id === dx ? ", your answer" : ""}`}</T>
                {o.why ? <T v="small">{o.why}</T> : null}
              </Stack>
            ))}
          </Say>
        ) : null}
        <Say title="Risk" text={result.risk} />
        <Say title="The story of the case" text={result.formulation?.join("\n\n")} />
        {result.plan?.length ? <Say title="The plan"><Known items={result.plan} /></Say> : null}
        <Say title="Common mistakes" text={result.errors?.join("\n\n")} />
        <AskAbout place={{ at: "case", page: "Case files", part: f.title, path: "/practice/detective", q: { key: `casefile:${f.id}`, text: f.title, right: label(result.answer) } }} />
      </End>
    );

  if (claims)
    return (
      <Play
        testID="case-file"
        at="name"
        dock={
          <Button
            off={dx ? false : "Choose what it is"}
            onPress={async () => {
              const r = await mv.run(() => play<Result>("detective", "fileSubmit", token, dx, picks, list));
              if (!r) return false;
              if (r.right) haptic.success();
              else haptic.wrong();
              setResult(r);
            }}
          >
            Close the case
          </Button>
        }
        stage={
          <Stage title={TITLE} low>
            <Big much={0.18}>What is it?</Big>
          </Stage>
        }
      >
        <Fault text={mv.error} />
        <Choices items={f.options.map((o) => o.label)} on={dx ? f.options.findIndex((o) => o.id === dx) : null} onChange={(i) => setDx(f.options[i]!.id)} testID="answer" />
        <Ask>{`Your evidence, up to ${MOST}`}</Ask>
        <Ticks items={claims.map((c) => ({ id: c.id, title: c.text, off: !picks.includes(c.id) && picks.length >= MOST }))} on={picks} onChange={setPicks} testID="claim" />
      </Play>
    );

  const doc = shown ? docs[shown] : null;
  return (
    <Play
      testID="case-file"
      dock={
        <Button
          off={order.length ? false : "Open a paper first"}
          onPress={async () => {
            const r = await mv.run(() => play<{ ok: true; token: string; claims: Claim[] }>("detective", "fileClose", token));
            if (!r) return false;
            setToken(r.token);
            setClaims(r.claims);
          }}
          testID="name-it"
        >
          Name it
        </Button>
      }
      stage={
        <Stage title={TITLE} count={f.setting}>
          <T v="lead">{f.patient ?? f.title}</T>
          <Big>{f.opening?.[0] ?? f.title}</Big>
        </Stage>
      }
    >
      {f.opening && f.opening.length > 1 ? <Say text={f.opening.slice(1).join("\n\n")} /> : null}
      <Worth of={f.moves} left={left} words={`${left} ${left === 1 ? "paper" : "papers"}`} sub="you can still open" />
      <Fault text={mv.error} />
      <Group title="The papers">
        {f.docs.map((d) => (
          <Row key={d.id} icon={docs[d.id] ? "check" : (SIGN[d.kind ?? ""] ?? "paper")} title={d.title} sub={`${KIND[d.kind ?? ""] ?? "File"}${docs[d.id] ? ", read" : left <= 0 ? ", no papers left to open" : ""}`} onPress={docs[d.id] || left > 0 ? () => void openDoc(d.id) : undefined} testID={`doc-${d.id}`} />
        ))}
      </Group>
      <Group title={`What could it be? Up to ${LISTED}`}>
        <Ticks items={f.options.map((o) => ({ id: o.id, title: o.label, off: !list.includes(o.id) && list.length >= LISTED }))} on={list} onChange={setList} testID="idea" />
      </Group>
      <Panel open={!!doc} onClose={() => setShown(null)} title={doc?.title ?? ""}>
        {doc ? (
          <Card>
            <Facts items={[{ icon: SIGN[doc.kind ?? ""] ?? "paper", text: [KIND[doc.kind ?? ""] ?? "File", doc.from].filter(Boolean).join(", ") }]} />
            {(doc.lines ?? []).map((x, i) => (
              <T key={i} v="read">
                {x}
              </T>
            ))}
          </Card>
        ) : null}
      </Panel>
    </Play>
  );
}
