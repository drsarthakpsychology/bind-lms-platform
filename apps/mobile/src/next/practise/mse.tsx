import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, useMove } from "@/practise/api";
import { MSE_DOMAINS, termLabel } from "@/practise/data";
import type { MseDeal, MseExcerpt, MseReveal, MseTag } from "@/practise/types";
import { questionKey } from "@/screens/doubts/place";
import { Beside, Button, Card, Choices, Facts, font, Group, Quiet, Row, Stack, T, useLook } from "./kit";
import { Ask, Big, Coming, comesBack, End, Fault, Play, Say, Stage, Told } from "./stage";
import { AskAbout, useWays } from "./ways";

const TITLE = "Mental state exam";
const WHO: Record<string, string> = { D: "Doctor", P: "Patient", R: "Relative" };

/** An interview; one line of it at a time is marked. First the part of the exam it belongs to, then the word for it. */
export function Mse() {
  const mv = useMove();
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  const [run, setRun] = React.useState<{ token: string; ex: MseExcerpt } | null>(null);
  const [f, setF] = React.useState(0);
  const [part, setPart] = React.useState<string | null>(null);
  const [term, setTerm] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<MseReveal | null>(null);
  const [pending, setPending] = React.useState<MseTag | null>(null);
  const [score, setScore] = React.useState(0);
  const [n, setN] = React.useState(0);
  const [results, setResults] = React.useState<{ score: number; quote: string; answer: string }[]>([]);
  const [over, setOver] = React.useState(false);
  const [level, setLevel] = React.useState("all");

  const show = React.useCallback((r: MseDeal) => {
    setRun({ token: r.token, ex: r.excerpt });
    setF(0);
    setPart(null);
    setTerm(null);
    setReveal(null);
    setScore(0);
    setN(0);
    setResults([]);
    setOver(false);
  }, []);
  const start = async (at = level) => {
    const r = await mv.run(() => play<MseDeal>("mse", "deal", Number(at) || null));
    if (!r) return;
    setLevel(at);
    show(r);
  };
  React.useEffect(() => {
    let live = true;
    play<MseDeal>("mse", "deal", null).then(
      (r) => live && show(r),
      (e: unknown) => live && setFailed(e),
    );
    return () => {
      live = false;
    };
  }, [show, tries]);
  React.useEffect(() => () => changed("practise.round"), []);
  const ways = useWays({ game: "mse", at: level, onTopic: (t) => void start(t) });

  if (!run) return <Coming title={TITLE} error={failed} onRetry={() => (setFailed(null), setTries((x) => x + 1))} />;
  if (over) {
    const right = results.filter((x) => x.score >= 1).length;
    const nearly = results.filter((x) => x.score > 0 && x.score < 1).length;
    return (
      <End
        title={TITLE}
        right={right}
        of={Math.max(1, results.length)}
        line={`${n} ${n === 1 ? "interview" : "interviews"} read, ${score} points.${nearly ? ` ${nearly} nearly right.` : ""}`}
        againWord="New interview"
        onAgain={() => start()}
        busy={mv.pending}
        error={mv.error}
        look={results.filter((x) => x.score < 1).map((x) => ({ ask: `“${x.quote}”`, answer: x.answer }))}
      />
    );
  }
  const ex = run.ex;
  const quote = ex.quotes[f] ?? "";
  const options = ex.options[f] ?? [];
  const count = `${f + 1} of ${ex.quotes.length}`;
  const domain = MSE_DOMAINS.find((d) => d.id === part);
  const check = async () => {
    if (!part || term === null || reveal) return;
    const r = await mv.run(() => play<MseTag>("mse", "tag", { token: run.token, domain: part, term: options[term] }));
    if (!r) return false;
    if (r.reveal.score >= 1) haptic.success();
    else haptic.wrong();
    setRun({ ...run, token: r.token });
    setReveal(r.reveal);
    setPending(r);
    setScore((s) => s + Math.round(r.reveal.score * 10));
    setResults((x) => [...x, { score: r.reveal.score, quote, answer: r.reveal.answer }]);
  };
  const next = () => {
    const p = pending;
    setReveal(null);
    setPart(null);
    setTerm(null);
    setPending(null);
    if (f + 1 < ex.quotes.length) return setF(f + 1);
    setN((x) => x + 1);
    if (p?.next) {
      setRun({ token: run.token, ex: p.next });
      setF(0);
    } else setOver(true);
  };
  const talk = <Interview ex={ex} quote={quote} />;

  if (reveal) {
    const right = reveal.score >= 1;
    const where = MSE_DOMAINS.find((d) => d.id === reveal.answerDomain)?.label;
    return (
      <Play
        testID="mse"
        at={`${n}-${f}-told`}
        dock={
          <Button icon="next" onPress={next} testID="next">
            {f + 1 < ex.quotes.length ? "Next line" : pending?.next ? "Next interview" : "See how you did"}
          </Button>
        }
        stage={<Told right={right} near={reveal.score > 0 && !right} big={`+${Math.round(reveal.score * 10)}`} count={count} lead={right ? `${where ?? "It"}. The word is` : reveal.score > 0 ? `${Math.round(reveal.score * 10)} of 10 points. The word is` : "The word is"} answer={reveal.answer} fire={n * 20 + f} />}
      >
        {right ? null : <Row icon="cross" title={reveal.termOk ? `Right word, but not ${domain?.label ?? "that part"}` : `You chose ${term === null ? "" : termLabel(options[term] ?? "")}`} sub={reveal.domainOk ? (reveal.whyNot ?? undefined) : `It belongs to ${where ?? "another part"}.${reveal.whyNot ? ` ${reveal.whyNot}` : ""}`} />}
        <Say title={`“${quote}”`} text={reveal.why} testID="why" />
        {right ? null : <Facts items={comesBack} />}
        <AskAbout place={{ at: "case", page: TITLE, part: ex.who, path: "/games/mse", ...(quote ? { q: { key: questionKey("mse", quote), text: quote, right: reveal.answer } } : {}) }} />
      </Play>
    );
  }

  const pairs: (typeof MSE_DOMAINS)[] = [];
  for (let i = 0; i < MSE_DOMAINS.length; i += 2) pairs.push(MSE_DOMAINS.slice(i, i + 2));
  return (
    <Play
      testID="mse"
      at={`${n}-${f}-${part ? "word" : "part"}`}
      dock={
        part ? (
          <Button off={term === null ? "Choose the word" : false} onPress={check} testID="check">
            Check answer
          </Button>
        ) : undefined
      }
      stage={
        <Stage title={TITLE} count={count} more={ways.button}>
          <T v="lead">{`${ex.who}. ${ex.place}`}</T>
          <Big testID="quote">{`“${quote}”`}</Big>
        </Stage>
      }
    >
      <Fault text={mv.error} />
      {part ? (
        <Stack gap={8}>
          <Row icon="check" title={domain?.label ?? ""} sub="The part you chose" end={<Quiet onPress={() => (setPart(null), setTerm(null))} testID="change-part">Change</Quiet>} />
          <Ask>What is the word for it?</Ask>
          <Choices items={options.map(termLabel)} on={term} onChange={setTerm} testID="answer" />
        </Stack>
      ) : (
        <Stack gap={8}>
          <Ask>Which part is this?</Ask>
          {pairs.map((p) => (
            <Beside key={p[0]!.id} min={7.6}>
              {p.map((d) => (
                <Quiet
                  key={d.id}
                  label={d.label}
                  testID={`part-${d.id}`}
                  onPress={() => {
                    haptic.select();
                    setPart(d.id);
                    setTerm(null);
                  }}
                >
                  {d.short}
                </Quiet>
              ))}
              {p.length < 2 ? <View /> : null}
            </Beside>
          ))}
        </Stack>
      )}
      <Group title="The interview">{talk}</Group>
      {ways.panel}
    </Play>
  );
}

/** Who said what, and what was seen, with the line in question under the highlighter. */
function Interview({ ex, quote }: { ex: MseExcerpt; quote: string }) {
  const { c, fit } = useLook();
  const marked = (text: string) => {
    const at = quote ? text.indexOf(quote) : -1;
    if (at < 0) return text;
    return (
      <>
        {text.slice(0, at)}
        <T v="read" style={{ backgroundColor: c.hi, fontFamily: font.readBold, color: c.ink }}>
          {quote}
        </T>
        {text.slice(at + quote.length)}
      </>
    );
  };
  return (
    <Card gap={12} testID="interview">
      {ex.lines.map(([w, t], i) => (
        <View key={i} style={{ flexDirection: fit === "wide" ? "row" : "column", gap: fit === "wide" ? 10 : 0 }}>
          <T v="label" style={fit === "wide" ? { width: 64, paddingTop: 5 } : null}>
            {WHO[w] ?? w}
          </T>
          <T v="read" style={fit === "wide" ? { flex: 1 } : null}>
            {marked(t)}
          </T>
        </View>
      ))}
      <View style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10 }}>
        <T v="label">What you see</T>
        <T v="read">{marked(ex.note)}</T>
      </View>
    </Card>
  );
}
