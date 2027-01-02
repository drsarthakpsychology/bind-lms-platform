import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Image, View } from "react-native";

import { useOffline } from "@/api/online";
import { openLink } from "@/lib/open";
import { isGone, todayQuery, useTodayNow, type CardOf } from "@/next/api/today";
import { UNDO_MS } from "@/next/undo";
import { Arrive, Beside, Blocks, Button, Empty, ErrorBox, goBack, leaveTo, Notice, Quiet, Round, Screen, Skeleton, T, useLook, useRoom } from "@/next/kit";
import { radius } from "@/next/kit/tokens";
import { lifted } from "@/next/kit/card";
import { Acts, paperId, readFiles, useDecide } from "./decide";
import { FrontCard } from "./face";
import { usePage, usePdf, type Doc } from "./pdf";
import { firstName, plural, said } from "./words";
import { Zoom } from "./zoom";

const BACK = "/admin/queue";
/** Everything that waits, as a list: where the answer to a paper from a phone notice leads. */
const WAITING = "/admin/waiting";
type File = { path: string; name: string | null; caseNo: number | null };

/**
 * Read the papers: the page fills the screen, then accept or send back. Opened from the queue, from Today, from an
 * OPD day or from a student (`/admin/paper/<id>?name=Riya%20Shah`). Only a paper that waits can be answered here.
 * After an answer the next paper that waits comes by itself. From the page of one student (a name, and no `next=1`)
 * it goes back to that student, and from the list (`one=1`) to the list.
 */
export function Paper() {
  const p = useLocalSearchParams<{ id: string; name?: string; next?: string; one?: string; from?: string }>();
  const [id, setId] = React.useState(String(p.id ?? ""));
  const q = useTodayNow();
  const key = `paper:${id}`;
  const mine = (c: { key: string; kind: string }): c is CardOf<"paper"> => c.key === key && c.kind === "paper";
  const here = q.data?.cards.find(mine);
  // One batch is picked on Today, and this paper is of another one: from then on the list of all batches is read.
  const [wide, setWide] = React.useState(false);
  if (!wide && q.data && q.data.cohortId !== null && !here && !isGone(key)) setWide(true);
  const all = useQuery({ ...todayQuery(null), enabled: wide });
  const found = here ?? (wide && !isGone(key) ? all.data?.cards.find(mine) : undefined);
  const d = here ? q.data : ((wide ? all.data : undefined) ?? q.data);
  // After his answer the card is gone from the list: this page keeps it until it has closed.
  const [kept, setKept] = React.useState<CardOf<"paper"> | null>(null);
  if (found && found !== kept) setKept(found);
  const c = found ?? (isGone(key) ? kept : null);
  const goesOn = p.one !== "1" && p.from !== "notice" && (p.next === "1" || !p.name);
  const left = goesOn && q.data ? q.data.cards.filter((x) => x.kind === "paper" && x.key !== key && !isGone(x.key)) : [];
  // The one he has just answered. As long as Undo is there, taking it back opens it again.
  const [last, setLast] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!last) return;
    const t = setTimeout(() => setLast(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [last]);
  if (last && last !== id && !isGone(`paper:${last}`) && [...(q.data?.cards ?? []), ...((wide && all.data?.cards) || [])].some((x) => x.key === `paper:${last}`)) {
    setId(last);
    setLast(null);
  }
  const answered = () => {
    const n = left[0];
    if (!n) return p.from === "notice" ? leaveTo(WAITING) : goBack(BACK);
    setLast(id);
    setId(paperId(n));
    router.setParams({ id: paperId(n) });
  };
  if (!c && ((!q.data && !q.isError) || (wide && all.isLoading)))
    return (
      <Screen title="Case papers" back={BACK} still>
        <Skeleton kind="card" />
      </Screen>
    );
  if (!c && wide && all.isError)
    return (
      <Screen title="Case papers" back={BACK} still>
        <ErrorBox what="this paper" error={all.error} onRetry={() => all.refetch()} />
      </Screen>
    );
  if (c?.about.noCase && d) return <NoCase key={c.key} c={c} d={d} left={left.length} onAnswered={answered} />;
  if (c && d) return <Waiting key={c.key} c={c} d={d} left={left.length} onAnswered={answered} />;
  return <Reader files={[{ path: `/clinic/admin/opd/papers/${encodeURIComponent(id)}/file`, name: null, caseNo: null }]} who={p.name ? firstName(p.name) : null} />;
}

/** Went and got no case: the words in the place of a PDF, and the same two answers. */
function NoCase({ c, d, left, onAnswered }: { c: CardOf<"paper">; d: NonNullable<ReturnType<typeof useTodayNow>["data"]>; left: number; onAnswered: () => void }) {
  const x = useDecide(c, d, onAnswered);
  return (
    <>
      <Screen title="No case" still back={BACK} testID="no-case" strip={left ? <T v="small" center>{`${left} more after this`}</T> : undefined} dock={<Acts x={x} />}>
        <FrontCard c={c} d={d} />
      </Screen>
      {x.panels}
    </>
  );
}

function Waiting({ c, d, left, onAnswered }: { c: CardOf<"paper">; d: NonNullable<ReturnType<typeof useTodayNow>["data"]>; left: number; onAnswered: () => void }) {
  const x = useDecide(c, d, onAnswered);
  const accept = c.actions.find((a) => a.key === "accept");
  const back = c.actions.find((a) => a.key === "sendBack");
  const again = c.actions.find((a) => a.key === "askAgain");
  const look = said(c, d).facts.filter((f) => f.tone === "careful").map((f) => f.text).join(". ");
  return (
    <>
      <Reader
        files={c.readFirst}
        who={firstName(c.who?.name)}
        note={look || undefined}
        left={left}
        accept={accept ? { word: `Accept ${plural(c.about.cases, "case")}`, press: () => x.press(accept) } : undefined}
        sendBack={back ? () => void x.press(back) : undefined}
        askNew={again ? () => void x.press(again) : undefined}
      />
      {x.panels}
    </>
  );
}

function Reader({ files, who, note, left = 0, accept, sendBack, askNew }: { files: File[]; who: string | null; note?: string; /** How many papers come after this one. */ left?: number; accept?: { word: string; press: () => unknown }; sendBack?: () => void; askNew?: () => void }) {
  const [at, setAt] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [again, setAgain] = React.useState(0);
  const offline = useOffline();
  const f = files[at] ?? null;
  const doc = usePdf(f?.path ?? null, again);
  const l = useLook();
  const pages = doc.phase === "ready" || doc.phase === "sample" ? doc.pages : 0;
  const seen = readFiles.use();
  const open = pages > 0 || doc.phase === "browser";
  const path = f?.path;
  React.useEffect(() => {
    if (open && path) readFiles.add(path);
  }, [open, path]);
  const unread = files.findIndex((x) => !seen.includes(x.path) && x.path !== path);
  const last = at === files.length - 1;
  const go = (i: number) => {
    setAt(i);
    setPage(1);
  };
  const turn = React.useCallback((by: 1 | -1) => setPage((n) => Math.max(1, Math.min(pages || 1, n + by))), [pages]);
  // The same number as on the tabs, and how many there are.
  const noOf = (i: number) => files[i]?.caseNo ?? i + 1;
  const caseWord = files.length > 1 ? `case ${noOf(at)} (${at + 1} of ${files.length})` : "case papers";
  const title = who ? `${who}, ${caseWord}` : caseWord.charAt(0).toUpperCase() + caseWord.slice(1);

  const broken = doc.phase === "broken";
  const main = broken ? (
    askNew ? (
      <Button icon="undo" onPress={askNew} needsNet testID="ask-new">
        Ask for a new one
      </Button>
    ) : null
  ) : !last && files.length > 1 ? (
    <Button icon="next" onPress={() => go(at + 1)} testID="next-case">
      Next case
    </Button>
  ) : accept ? (
    <Button icon="check" onPress={accept.press} needsNet off={!open ? "Opening" : unread >= 0 ? `Read case ${noOf(unread)} first` : false} testID="accept">
      {accept.word}
    </Button>
  ) : null;
  const quiet = sendBack && !broken ? (
    <Quiet onPress={sendBack} needsNet testID="send-back">
      Send back
    </Quiet>
  ) : null;

  return (
    <Screen
      title={title}
      still
      back={BACK}
      scroll={false}
      testID="paper"
      strip={left ? <T v="small" center>{`${left} more after this`}</T> : undefined}
      dock={
        main || quiet ? (
          <Beside min={8} grow={main && quiet ? [2, 3] : undefined}>
            {quiet}
            {main}
          </Beside>
        ) : undefined
      }
    >
      {files.length > 1 ? (
        <Beside tight gap={6}>
          {files.slice(0, l.fit === "wide" ? 6 : 3).map((x, i) => (
            <Quiet key={x.path} icon={i === at ? "eye" : seen.includes(x.path) ? "check" : undefined} onPress={() => go(i)} label={`Case ${noOf(i)}${i === at ? ", open now" : seen.includes(x.path) ? ", read" : ""}`} testID={`file-${i}`}>
              {files.length > 4 || l.fit !== "wide" ? String(noOf(i)) : `Case ${noOf(i)}`}
            </Quiet>
          ))}
        </Beside>
      ) : null}
      {note ? <Notice tone="careful">{`${note}.`}</Notice> : null}
      <View style={{ flex: 1, minHeight: 160 }}>
        {broken ? (
          offline ? (
            <Empty title="This PDF needs internet" button="Try again" onPress={() => setAgain((n) => n + 1)}>
              Your other work is not touched. Put it off with Later if you like.
            </Empty>
          ) : (
            <Empty title="This file cannot be opened" pose={null} button="Try once more" onPress={() => setAgain((n) => n + 1)}>
              {doc.why}
            </Empty>
          )
        ) : doc.phase === "browser" ? (
          <Empty title="Read it in a new window" button="Open the PDF" icon="paper" onPress={() => void openLink(doc.url)}>
            This browser shows the PDF by itself. Come back here to answer.
          </Empty>
        ) : (
          <View style={[{ flex: 1, borderRadius: radius, backgroundColor: "#ffffff", overflow: "hidden" }, lifted(l)]} accessible accessibilityLabel={pages ? `Page ${page} of ${pages}` : "Opening the PDF"} accessibilityRole="image" accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => turn(e.nativeEvent.actionName === "increment" ? 1 : -1)}>
            {pages ? (
              <Zoom id={`${path}|${page}`} turn={turn}>
                <Arrive key={`${path}|${page}`} from={6} style={{ flex: 1 }}>
                  <PageView doc={doc} n={page} />
                </Arrive>
              </Zoom>
            ) : (
              <Opening />
            )}
          </View>
        )}
      </View>
      {pages > 1 && !broken ? <Turn page={page} pages={pages} onPage={setPage} /> : null}
    </Screen>
  );
}

function Opening() {
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={{ flex: 1, padding: 22, gap: 14, justifyContent: "center", alignItems: "center" }}>
      <T style={{ color: "#555b6d" }} accessibilityLiveRegion="polite">
        {slow ? "Still opening the PDF." : "Opening the PDF."}
      </T>
    </View>
  );
}

/** The page numbers as blocks, with an arrow on both sides. Many pages, or large words: only the words. */
function Turn({ page, pages, onPage }: { page: number; pages: number; onPage: (n: number) => void }) {
  const room = useRoom();
  const blocks = pages * 48 <= room - 112;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <Round icon="back" label="Page before" solid off={page <= 1} onPress={() => onPage(page - 1)} testID="page-before" />
      {blocks ? (
        <Blocks kind="pages" of={pages} done={page} onPress={onPage} />
      ) : (
        <T v="bold" accessibilityLiveRegion="polite">{`Page ${page} of ${pages}`}</T>
      )}
      <Round icon="next" label="Next page" solid off={page >= pages} onPress={() => onPage(page + 1)} testID="page-next" />
    </View>
  );
}

function PageView({ doc, n }: { doc: Doc; n: number }) {
  const room = useRoom();
  const p = usePage(doc, n, room);
  if (doc.phase === "sample") return <SamplePage n={n} />;
  if (p === "failed")
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <T style={{ color: "#555b6d" }}>This page cannot be drawn. The others may work.</T>
      </View>
    );
  if (!p) return <Opening />;
  return <Image source={{ uri: p.uri }} style={{ flex: 1 }} resizeMode="contain" />;
}

const PARTS = ["History", "What the patient said", "What I saw", "Tests", "Plan", "What I learned"];
/** The preview has no real papers: a page with lines, clearly a sample. */
function SamplePage({ n }: { n: number }) {
  const line = (w: number, i: number) => <View key={i} style={{ height: 9, width: `${w}%`, borderRadius: 2, backgroundColor: "#e6e8ef" }} />;
  const widths = [92, 86, 95, 61, 89, 94, 78, 40];
  return (
    <View style={{ flex: 1, padding: 22, gap: 13, overflow: "hidden" }}>
      <T v="h3" style={{ color: "#10131f" }}>
        {PARTS[(n - 1) % PARTS.length]}
      </T>
      {widths.map((w, i) => line(((w + n * 7) % 40) + 58, i))}
      <View style={{ height: 6 }} />
      <T v="bold" style={{ color: "#10131f" }}>
        {n % 2 ? "In my words" : "Next time"}
      </T>
      {widths.slice(0, 6).map((w, i) => line(((w + n * 11) % 42) + 55, i + 10))}
      <T v="small" style={{ color: "#555b6d", marginTop: 6 }}>{`Sample page ${n}`}</T>
    </View>
  );
}
