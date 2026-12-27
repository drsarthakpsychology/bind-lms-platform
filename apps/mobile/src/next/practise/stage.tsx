import * as React from "react";
import { View, type ScrollView } from "react-native";

import { say as speak } from "@/practise/say";
import { Arrive, Blocks, Burst, Button, Card, Facts, font, goBack, Grain, gutter, Huge, lifted, Notice, OnGround, Pop, Quiet, radius, Room, Round, Screen, Skeleton, Soch, Stack, T, useLook, useRoom, type IconName, type Look, type Pose } from "./kit";
import { Rich } from "./rich";

export const PRACTISE = "/practise";

/* ------------------------------------------------------------ large words */

/**
 * A clue, a question or what a patient says, as large as its place allows. A few words fill the block,
 * a long sentence gets smaller, a whole paragraph becomes reading. Never cut, never wider than the block.
 */
export function wordSize(text: string, l: Pick<Look, "grow" | "rem" | "height" | "tablet">, room: number, much = 0.27): number {
  const longest = Math.max(7, ...text.split(/\s+/).map((w) => w.length));
  const box = room * Math.min(l.tablet ? 330 : 236, l.height * much);
  const even = Math.sqrt(box / (0.56 * Math.max(8, text.length)));
  return Math.round(Math.max(l.grow(9, 0.68), Math.min(l.grow(20, 2.3), (room * 1.62) / longest, l.height * 0.086, even)));
}
export function Big({ children, much, testID }: { children: string; much?: number; testID?: string }) {
  const l = useLook();
  const room = useRoom();
  const text = children.replace(/\*\*|`/g, "");
  if (text.length > 210) return <Rich text={children} v="read" testID={testID} />;
  const size = wordSize(text, l, room, much);
  const small = size < l.grow(14, 1.1);
  return (
    <T v="display" testID={testID} accessibilityRole="header" style={{ fontSize: size, lineHeight: Math.round(size * (small ? 1.18 : 1.01)), letterSpacing: size * (small ? -0.015 : -0.042), fontFamily: small ? font.title : font.display }}>
      {text}
    </T>
  );
}

/* ------------------------------------------------------------- the block */

export type StageProps = { title: string; count?: string; children?: React.ReactNode; /** White and quiet: a wrong answer. */ calm?: boolean; onBack?: () => void; more?: { icon: IconName; label: string; onPress: () => void; dot?: boolean }; top?: React.ReactNode; low?: boolean; testID?: string };
/** The blue block of every round: where you are in one line, then the one thing to look at. */
export function Stage({ title, count, children, calm, onBack, more, top, low, testID }: StageProps) {
  const l = useLook();
  const { c, fit, tablet } = l;
  const room = useRoom();
  const wide = tablet ? 0 : 8;
  const min = low ? 0 : fit === "tight" ? 0 : Math.min(tablet ? 460 : 300, l.height * (tablet ? 0.56 : 0.32));
  return (
    <View testID={testID} style={[{ marginHorizontal: -wide, marginTop: -4, borderRadius: radius, backgroundColor: calm ? c.card : c.blue }, lifted(l, !calm)]}>
      {calm ? null : (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }}>
          <Grain />
        </View>
      )}
      <OnGround value={calm ? "page" : "blue"}>
        <Room width={room + 2 * wide - 2 * gutter}>
          <View style={{ minHeight: min, padding: gutter, paddingTop: 4, paddingBottom: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 50, marginLeft: -12, marginRight: more ? -10 : 0 }}>
              <Round icon="back" label="Back" onPress={onBack ?? (() => goBack(PRACTISE))} testID="back" />
              <T v="h2" flex testID="title" accessibilityRole="header" style={{ fontSize: Math.min(l.grow(10, 0.72), room * 0.062), lineHeight: Math.min(l.grow(10, 0.72), room * 0.062) * 1.1 }}>
                {title}
              </T>
              {count ? <T v="bold">{count}</T> : null}
              {more ? <Round icon={more.icon} label={more.label} dot={more.dot} onPress={more.onPress} testID="more-ways" /> : null}
            </View>
            {top}
            <View style={{ marginTop: "auto", gap: 7, paddingTop: 10 }}>{children}</View>
          </View>
        </Room>
      </OnGround>
    </View>
  );
}

type Any = React.ReactElement<{ children?: React.ReactNode; text?: string | null; items?: unknown[]; title?: string }>;
/** The parts one by one, also those inside a fragment, without the ones that have nothing to say: so every gap is the same. */
function flat(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((x) => {
    if (!React.isValidElement(x)) return x ? [x] : [];
    const e = x as Any;
    if (e.type === React.Fragment) return flat(e.props.children);
    if (e.type === Fault && !e.props.text) return [];
    if (e.type === Say && !e.props.text && !e.props.children) return [];
    if (e.type === Known && !e.props.items?.length) return [];
    return [e];
  });
}

/** One page of a round: the block, what is under it, and the button that stays. On a tablet they stand side by side. */
export function Play({ stage, children, dock, at, told, testID, gap = 12 }: { /** The answer is told on this same page: go down to the reason. */ told?: boolean; stage: React.ReactNode; children?: React.ReactNode; dock?: React.ReactNode; /** Changes with every question: the page goes back to its top. */ at?: string | number; testID?: string; gap?: number }) {
  const { calm } = useLook();
  const page = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useEffect(() => {
    page.current?.scrollTo({ y: 0, animated: false });
  }, [at]);
  // The reason under an answer comes into view by itself; nobody has to find it.
  React.useEffect(() => {
    if (!told) return;
    const t = setTimeout(() => page.current?.scrollToEnd({ animated: !calm }), 320);
    return () => clearTimeout(t);
  }, [told, calm]);
  const parts = flat(children);
  return (
    <Screen
      bare
      title=""
      testID={testID}
      scrollRef={page}
      dock={dock}
      gap={gap}
      aside={
        parts.length ? (
          <View style={{ gap }}>
            {parts.map((p, i) => (
              <Arrive key={`${at ?? ""}-${(p as { key?: string }).key ?? i}`} i={i + 1} from={14}>
                {p}
              </Arrive>
            ))}
          </View>
        ) : undefined
      }
    >
      <Pop on={at ?? 0} key="stage">
        {stage}
      </Pop>
    </Screen>
  );
}

/* ----------------------------------------------------------- what is left */

/** The points as blocks, with the same in words beside them. */
export function Worth({ of, left, words, sub, testID }: { of: number; left: number; words: string; sub?: string; testID?: string }) {
  const l = useLook();
  const room = useRoom();
  const under = l.fit === "tight" || room < 17 * l.rem;
  return (
    <View testID={testID} accessible accessibilityLabel={`${words} ${sub ?? ""}`} style={{ flexDirection: under ? "column" : "row", alignItems: under ? "stretch" : "center", gap: under ? 6 : 12, paddingHorizontal: 2 }}>
      <View style={under ? { flexDirection: "row" } : { width: Math.min(120, room * 0.3), flexDirection: "row" }}>
        <Blocks kind="points" of={of} done={left} />
      </View>
      <T style={under ? null : { flex: 1 }}>
        <T v="bold">{words}</T>
        {sub ? ` ${sub}` : ""}
      </T>
    </View>
  );
}

/** The numbered things known so far: clues, findings. */
export function Known({ items, from = 1 }: { items: string[]; from?: number }) {
  const { c } = useLook();
  if (!items.length) return null;
  return (
    <View style={{ gap: 8 }}>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 11, alignItems: "flex-start" }}>
          <View style={{ width: 28, height: 28, borderRadius: 5, backgroundColor: c.rest, alignItems: "center", justifyContent: "center" }}>
            <T v="bold" tone="soft">
              {String(i + from)}
            </T>
          </View>
          <T flex style={{ paddingTop: 3 }}>
            {x}
          </T>
        </View>
      ))}
    </View>
  );
}

/** A title over the answers. */
export const Ask = ({ children }: { children: string }) => (
  <T v="h3" style={{ marginTop: 4, marginHorizontal: 2 }}>
    {children}
  </T>
);

/** White card with a title and reading. */
export function Say({ title, text, children, icon, testID }: { title?: string; text?: string | null; children?: React.ReactNode; icon?: IconName; testID?: string }) {
  if (!text && !children) return null;
  return (
    <Card testID={testID}>
      {title ? icon ? <Facts items={[{ icon, text: title }]} /> : <T v="h3">{title}</T> : null}
      {text ? text.split("\n\n").map((p, i) => <Rich key={i} text={p} v="read" />) : null}
      {children}
    </Card>
  );
}

export const comesBack = [{ icon: "refresh" as const, text: "This one comes back later" }];

/* ----------------------------------------------------------- the feedback */

/**
 * The block after an answer. Right is alive: huge points, Soch, pieces of paper. Wrong is calm: a white block
 * with the answer. Both say what it was.
 */
export function Told({ right, near, title, big, lead, answer, count, onBack, fire }: { right: boolean; /** Good, not the best. */ near?: boolean; title?: string; big?: string; lead?: string; answer?: string; count?: string; onBack?: () => void; fire?: number }) {
  const l = useLook();
  const { fit } = l;
  const [go, setGo] = React.useState(0);
  React.useEffect(() => {
    if (!right) return;
    const t = setTimeout(() => setGo((fire ?? 0) + 1), 200);
    return () => clearTimeout(t);
  }, [right, fire]);
  const pose: Pose = right ? "win" : "think";
  const word = title ?? (right ? "Right" : near ? "Nearly" : "Not this time");
  React.useEffect(() => {
    speak([word, lead, answer].filter(Boolean).join(". "));
  }, [word, lead, answer]);
  return (
    <Stage title={word} count={count} calm={!right} onBack={onBack} testID={right ? "told-right" : "told-wrong"} low={!right}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {right && big ? (
            <Room width={fit === "tight" ? 190 : 200}>
              <Huge>{big}</Huge>
            </Room>
          ) : null}
          <Burst fire={go} />
        </View>
        {fit === "tight" || (!right && !answer) ? null : <Soch pose={pose} width={right ? 138 : 84} />}
      </View>
      {lead ? <T v="lead">{lead}</T> : null}
      {answer ? <Big much={right ? 0.2 : 0.17}>{answer}</Big> : null}
    </Stage>
  );
}

/* ---------------------------------------------------------------- the end */

export type Again = { ask: string; answer: string; why?: string };
/** A round's end: the score huge, what to look at again, and one more. */
export function End({ title, right, of, score, line, again, againWord = "Play again", onAgain, busy, error, children, look, rest, testID = "round-end", onDone }: { title: string; right?: number; of?: number; score?: string; line?: string; again?: boolean; againWord?: string; onAgain?: () => unknown; busy?: boolean; error?: string | null; children?: React.ReactNode; look?: Again[]; rest?: React.ReactNode; testID?: string; onDone?: () => void }) {
  const good = right === undefined || of === undefined ? true : right / Math.max(1, of) >= 0.6;
  const { fit } = useLook();
  const [fire, setFire] = React.useState(0);
  React.useEffect(() => {
    if (!good) return;
    const t = setTimeout(() => setFire(1), 380);
    return () => clearTimeout(t);
  }, [good]);
  const words = line ?? (of && right === of ? "Every one right." : good ? "Well done. The rest comes back later." : "Now you know what to look at. They come back later.");
  return (
    <Play
      testID={testID}
      at="end"
      dock={
        again === false ? (
          <Button onPress={onDone ?? (() => goBack(PRACTISE))}>Done</Button>
        ) : (
          <Button icon="game" onPress={onAgain} busy={busy} testID="again">
            {againWord}
          </Button>
        )
      }
      stage={
        <Stage title={title} onBack={onDone}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Huge testID="score">{score ?? `${right ?? 0}`}</Huge>
              <Burst fire={fire} n={30} />
            </View>
            {fit === "tight" ? null : <Soch pose={good ? "win" : "think"} width={132} />}
          </View>
          {of !== undefined && score === undefined ? (
            <View style={{ gap: 10, marginTop: 8 }}>
              <T v="h2">{`of ${of} right`}</T>
              <Blocks kind="points" of={of} done={right ?? 0} />
            </View>
          ) : null}
          <T v="lead">{words}</T>
        </Stage>
      }
    >
      {error ? <Notice tone="careful">{error}</Notice> : null}
      {children}
      {look?.length ? (
        <Stack gap={8}>
          <T v="label">Look at these again</T>
          {look.map((m, i) => (
            <Card key={i} testID={`look-${i}`}>
              <Rich text={m.ask} v="small" />
              <Rich text={m.answer} v="bold" />
              {m.why ? <Rich text={m.why} /> : null}
            </Card>
          ))}
        </Stack>
      ) : null}
      {rest}
      {again === false ? null : (
        <Quiet onPress={onDone ?? (() => goBack(PRACTISE))} testID="done">
          Done
        </Quiet>
      )}
    </Play>
  );
}

/* ---------------------------------------------------------- before it is here */

/** The first question is on its way: the block already stands, so nothing jumps. */
export function Coming({ title, error, onRetry, onBack }: { title: string; error?: unknown; onRetry?: () => void; onBack?: () => void }) {
  const [late, setLate] = React.useState(false);
  React.useEffect(() => {
    if (error) return;
    const t = setTimeout(() => setLate(true), 3000);
    return () => clearTimeout(t);
  }, [error]);
  if (error)
    return (
      <Play testID="round-error" stage={<Stage title={title} calm low onBack={onBack}><T v="h2">This did not open</T><T tone="soft">{lineOf(error)}</T></Stage>} dock={onRetry ? <Button icon="refresh" onPress={onRetry} testID="retry">Try again</Button> : undefined} />
    );
  return (
    <Play testID="round-coming" stage={<Stage title={title} onBack={onBack}>{late ? <T v="lead">Still loading.</T> : null}</Stage>}>
      <Skeleton kind="rows" n={4} />
    </Play>
  );
}
function lineOf(e: unknown): string {
  const f = e as { code?: string; message?: string };
  if (f?.code === "network") return "No internet. Nothing is lost.";
  if (f?.code === "not_found") return "This comes with the next update.";
  return f?.message && f.code ? f.message : "Nothing is lost.";
}

/** Something that did not reach the server, above the answers. */
export const Fault = ({ text }: { text: string | null }) => (text ? <Notice tone="careful" testID="fault">{text}</Notice> : null);
