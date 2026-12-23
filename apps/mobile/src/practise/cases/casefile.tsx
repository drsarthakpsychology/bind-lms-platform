import { AskHere } from "@/screens/doubts/ask-here";
import * as React from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { Button, Label, QuietEmpty, T } from "@/ds";
import { presets } from "@/motion";
import { space } from "@/theme";
import { play, useMove } from "../api";
import { EndPanel, FrameLoading, GameFrame, HudLine, MoveError } from "../frame";
import { Story, Tile, useTileInk } from "../parts";
import { useReactions } from "../reactions";

/**
 * Clinic detective, case files, on the phone: the same server moves as the
 * website (detective.fileDeal, fileOpen, fileClose, fileSubmit). The phone
 * holds only what the server has sent; every field read here is optional
 * so a newer server can add more without breaking this build.
 */

type DocHead = { id: string; kind?: string; title: string; from?: string };
type Doc = DocHead & { lines?: string[] };
type View_ = { id: string; title: string; patient?: string; setting?: string; opening?: string[]; docs: DocHead[]; moves: number; options: { id: string; label: string }[] };
type Deal = { ok: true; token: string; file: View_; mark?: string; recycled?: boolean };
type Claim = { id: string; text: string; doc?: string };
type Result = {
  ok: true;
  score: number;
  /** Newer servers: XP paid for this case (once per case). */
  xp?: number;
  right: boolean;
  answer: string;
  parts?: { diagnosis?: number; evidence?: number; files?: number };
  options?: { id: string; label: string; why?: string }[];
  claims?: (Claim & { ok?: boolean; why?: string; picked?: boolean })[];
  chain?: { doc?: string; finding?: string; meaning?: string }[];
  risk?: string;
  formulation?: string[];
  plan?: string[];
  errors?: string[];
};

const KIND: Record<string, string> = { referral: "Referral", opd: "Patient file", nurse: "Nurse notes", family: "Family call", rx: "Prescription slip", school: "School report", work: "Work letter", lab: "Lab results", interview: "Interview", scale: "Rating scale", "old-notes": "Old notes", police: "Police memo" };
const MAX_CLAIMS = 4;
const MAX_HYPS = 3;
const MAX_SCORE = 100;
export const CASEFILE_HOW = ["Read the referral first.", "Open the documents you think matter. Moves are limited.", "Keep a working list of what it could be.", "Then name the diagnosis and pick the evidence that supports it."];

/** The two lines on a document's row. They take the row's ink, so they stay readable when the row turns ink. */
function FileKicker({ text }: { text: string }) {
  const ink = useTileInk();
  return (
    <T v="small" style={ink ? { color: ink, opacity: 0.8 } : undefined}>
      {text}
    </T>
  );
}
function FileTitle({ text }: { text: string }) {
  const ink = useTileInk();
  return (
    <T v="bodyStrong" style={ink ? { color: ink } : undefined}>
      {text}
    </T>
  );
}

export function CaseFileCase({ onExit }: { onExit: () => void }) {
  const reduce = useReducedMotion();
  const mv = useMove();
  const react = useReactions();
  const [deal, setDeal] = React.useState<Deal | null>(null);
  const [token, setToken] = React.useState("");
  const [docs, setDocs] = React.useState<Record<string, Doc>>({});
  const [order, setOrder] = React.useState<string[]>([]);
  const [shown, setShown] = React.useState<string | null>(null);
  const [hyps, setHyps] = React.useState<string[]>([]);
  const [claims, setClaims] = React.useState<Claim[] | null>(null);
  const [picks, setPicks] = React.useState<string[]>([]);
  const [dx, setDx] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);

  const start = React.useCallback(async () => {
    mv.reset();
    react.reset();
    const d = await mv.run(() => play<Deal>("detective", "fileDeal", []));
    if (!d) return;
    setDeal(d);
    setToken(d.token);
    setDocs({});
    setOrder([]);
    setShown(null);
    setHyps([]);
    setClaims(null);
    setPicks([]);
    setDx(null);
    setResult(null);
  }, [mv, react]);

  // Deal once when the screen opens, after the first paint.
  const startRef = React.useRef(start);
  React.useEffect(() => {
    const id = setTimeout(() => void startRef.current(), 0);
    return () => clearTimeout(id);
  }, []);

  if (!deal) {
    // The same wait as every other round (skeleton, then the pixel loader if it is slow); a failed deal says why and offers the way on.
    if (!mv.error) return <FrameLoading title="Case files" />;
    return (
      <GameFrame testID="case-files" title="Case files" howTo={CASEFILE_HOW}>
        <QuietEmpty title="The case file didn't open" body={mv.error} action={{ label: "Try again", onPress: () => void start() }} testID="casefile-retry-box" />
        <Button kind="text" label="Back to case types" onPress={onExit} testID="casefile-back" />
      </GameFrame>
    );
  }

  const f = deal.file;
  const left = f.moves - order.length;
  const label = (id: string) => f.options.find((o) => o.id === id)?.label ?? id;

  const open = async (id: string) => {
    if (docs[id]) return setShown(id);
    if (left <= 0 || claims) return;
    const r = await mv.run(() => play<{ ok: true; token: string; doc: Doc }>("detective", "fileOpen", token, id));
    if (!r) return;
    setToken(r.token);
    setDocs((d) => ({ ...d, [id]: r.doc }));
    setOrder((o) => (o.includes(id) ? o : [...o, id]));
    setShown(id);
  };
  const close = async () => {
    const r = await mv.run(() => play<{ ok: true; token: string; claims: Claim[] }>("detective", "fileClose", token));
    if (!r) return;
    setToken(r.token);
    setClaims(r.claims);
  };
  const submit = async () => {
    if (!dx) return;
    const r = await mv.run(() => play<Result>("detective", "fileSubmit", token, dx, picks, hyps));
    if (!r) return;
    react.answer(r.right);
    setResult(r);
  };

  const head = (
    <Story kicker={f.setting}>
      <T v="bodyStrong">{f.patient ?? f.title}</T>
      {(f.opening ?? []).map((l, i) => (
        <T key={i} v="reading">
          {l}
        </T>
      ))}
    </Story>
  );

  if (result) {
    return (
      <GameFrame testID="case-files" title={f.title} score={String(result.score)} scrollKey="result" thumb={<View style={{ gap: space[2] }}><Button label="Next case file" onPress={() => void start()} testID="casefile-next" /><Button kind="text" label="Back to case types" onPress={onExit} /></View>}>
        <EndPanel kicker={result.right ? "Case solved" : "Not this time"} quiet score={String(result.score)} scoreOf={String(MAX_SCORE)} line={label(result.answer)} stats={[{ label: "Diagnosis", value: String(result.parts?.diagnosis ?? 0) }, { label: "Evidence", value: String(result.parts?.evidence ?? 0) }, { label: "Key files", value: String(result.parts?.files ?? 0) }]} />
        <AskHere place={{ at: "case", page: "Case files", part: f.title, path: "/practice/detective", q: { key: `casefile:${f.id}`, text: f.title, right: label(result.answer) } }} />
        {result.chain?.length ? (
          <Story kicker="The evidence chain">
            {result.chain.map((c, i) => (
              <View key={i} style={{ gap: space[1] }}>
                <T v="label" tone="muted">{`${i + 1}. ${c.doc ?? ""}`}</T>
                <T v="reading">{c.finding ?? ""}</T>
                <T v="small" tone="link">{c.meaning ?? ""}</T>
              </View>
            ))}
          </Story>
        ) : null}
        {result.claims?.length ? (
          <Story kicker="Your evidence">
            {result.claims.map((c) => (
              <View key={c.id} style={{ gap: space[1] }}>
                <T v="bodyStrong">{`${c.ok ? "Supports" : "Does not support"}${c.picked ? " · you chose" : ""}`}</T>
                <T v="reading">{c.text}</T>
                {c.why ? <T v="small" tone="muted">{c.why}</T> : null}
              </View>
            ))}
          </Story>
        ) : null}
        {result.options?.length ? (
          <Story kicker="The choices">
            {result.options.map((o) => (
              <View key={o.id} style={{ gap: space[1] }}>
                <T v="bodyStrong">{`${o.label}${o.id === result.answer ? " · right" : o.id === dx ? " · your answer" : ""}`}</T>
                {o.why ? <T v="small" tone="muted">{o.why}</T> : null}
              </View>
            ))}
          </Story>
        ) : null}
        {result.risk ? (
          <Story kicker="Risk">
            <T v="reading">{result.risk}</T>
          </Story>
        ) : null}
        {result.formulation?.length ? (
          <Story kicker="Formulation">
            {result.formulation.map((l, i) => (
              <T key={i} v="reading">{l}</T>
            ))}
          </Story>
        ) : null}
        {result.plan?.length ? (
          <Story kicker="Your plan as the psychologist">
            {result.plan.map((l, i) => (
              <T key={i} v="reading">{`${i + 1}. ${l}`}</T>
            ))}
          </Story>
        ) : null}
        {result.errors?.length ? (
          <Story kicker="Common errors">
            {result.errors.map((l, i) => (
              <T key={i} v="reading">{l}</T>
            ))}
          </Story>
        ) : null}
      </GameFrame>
    );
  }

  if (claims) {
    return (
      <GameFrame testID="case-files" title={f.title} confirmLeave scrollKey="claims" thumb={<Button label={dx ? "Close the case" : "Choose a diagnosis"} onPress={() => submit()} disabled={!dx || mv.pending} busy={mv.pending} testID="casefile-submit" />}>
        <View style={{ gap: space[2] }}>
        <Label>Your diagnosis</Label>
        <View style={{ gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel="Your diagnosis">
          {f.options.map((o) => (
            <Tile key={o.id} text={o.label} state={dx === o.id ? "on" : "idle"} onPress={() => setDx(o.id)} testID={`casefile-dx-${o.id}`} />
          ))}
        </View>
      </View>
        <View style={{ gap: space[2] }}>
        <Label>{`The evidence that supports it, up to ${MAX_CLAIMS}`}</Label>
        <View style={{ gap: space[2] }}>
          {claims.map((c) => {
            const on = picks.includes(c.id);
            return (
              <Tile key={c.id} text={c.text} accessibilityLabel={c.text} state={on ? "on" : "idle"} disabled={!on && picks.length >= MAX_CLAIMS} onPress={() => setPicks((p) => (on ? p.filter((x) => x !== c.id) : [...p, c.id]))} testID={`casefile-claim-${c.id}`} />
            );
          })}
        </View>
      </View>
        <MoveError text={mv.error} />
      </GameFrame>
    );
  }

  const doc = shown ? docs[shown] : null;
  return (
    <GameFrame testID="case-files" title={f.title} howTo={CASEFILE_HOW} confirmLeave hud={<HudLine left={`${order.length} of ${f.moves} documents open`} right={`${left} left`} />} scrollKey="file" thumb={<Button label="Name the diagnosis" onPress={() => close()} disabled={!order.length || mv.pending} busy={mv.pending} testID="casefile-close" />}>
      {head}
      <View style={{ gap: space[2] }}>
        <Label>{`Your working list, up to ${MAX_HYPS}`}</Label>
      <View style={{ gap: space[2] }}>
        {f.options.map((o) => {
          const on = hyps.includes(o.id);
          return <Tile key={o.id} text={o.label} state={on ? "on" : "idle"} disabled={!on && hyps.length >= MAX_HYPS} onPress={() => setHyps((h) => (on ? h.filter((x) => x !== o.id) : [...h, o.id]))} testID={`casefile-hyp-${o.id}`} />;
        })}
      </View>
      </View>
      <View style={{ gap: space[2] }}>
        <Label>The file</Label>
      <View style={{ gap: space[2] }}>
        {f.docs.map((d) => {
          const kind = KIND[d.kind ?? ""] ?? "File";
          const has = !!docs[d.id];
          const shut = !has && left <= 0;
          return (
            <React.Fragment key={d.id}>
              <Tile state={shown === d.id ? "on" : shut ? "dim" : "idle"} disabled={mv.pending || shut} onPress={() => void open(d.id)} accessibilityLabel={`${kind}: ${d.title}${has ? (shown === d.id ? ", open below" : ", read") : shut ? ", no moves left" : ""}`} testID={`casefile-doc-${d.id}`}>
                <FileKicker text={`${kind}${has ? " · read" : ""}`} />
                <FileTitle text={d.title} />
              </Tile>
              {/* The document opens right under its own row, where the thumb is, not at the far end of the list. */}
              {doc && shown === d.id ? (
                <Animated.View entering={reduce ? undefined : presets.fadeState()} testID="casefile-open-doc">
                  <Story kicker={[kind, doc.from].filter(Boolean).join(" · ")}>
                    <T v="bodyStrong">{doc.title}</T>
                    {(doc.lines ?? []).map((l, i) => (
                      <T key={i} v="reading">
                        {l}
                      </T>
                    ))}
                  </Story>
                </Animated.View>
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
      </View>
      {left <= 0 ? (
        <T v="small" tone="muted" accessibilityLiveRegion="polite" testID="casefile-out">
          No moves left. Read what you have opened, then name the diagnosis.
        </T>
      ) : null}
      <MoveError text={mv.error} />
    </GameFrame>
  );
}
