import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { View } from "react-native";

import { openCourseFile } from "@/course-end/api";
import { messageOf } from "@/api/errors";
import type * as S from "../api/students";
import { studentsApi, useCanWrite, useGiven, useStudent } from "../api/students";
import { Badge, Button, Card, confirmed, dayWords, Empty, FilterButton, Group, Load, Notice, open, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Showing, T, type BadgeTone, type IconName } from "../kit";
import { firstOf, many, matches } from "./logic";
import { ChoiceWrap } from "./list";
import { web } from "./open";
import { act, LookOnly, MenuPanel, ReasonPanel, studentAt, useParam } from "./parts";

type Show = "all" | "asked" | "making" | "certificate" | "badge" | "letter" | "draft" | "cancelled";
const SHOWS: { id: Show; title: string }[] = [{ id: "all", title: "Everything" }, { id: "asked", title: "Asked" }, { id: "making", title: "Being made" }, { id: "certificate", title: "Certificates" }, { id: "badge", title: "Badges" }, { id: "letter", title: "Letters" }, { id: "draft", title: "Drafts" }, { id: "cancelled", title: "Cancelled" }];
const STAGE: Record<S.Asked["stage"], [string, BadgeTone]> = { asked: ["Asked", "careful"], writing: ["Being written", "word"], printed: ["Printed", "word"], posted: ["Posted", "good"], collected: ["Collected", "good"], ready: ["Ready", "good"] };
const ICON: Record<S.Given["type"], IconName> = { certificate: "certificate", badge: "trophy", letter: "mail" };
const TONE: Record<S.Given["state"], BadgeTone> = { valid: "good", runs: "careful", over: "careful", cancelled: "problem", draft: "plain" };
/** The next stage, by one tap. */
const NEXT = (a: S.Asked): { to: S.Asked["stage"]; word: string; icon: IconName } | null =>
  a.kind === "letter"
    ? null
    : a.kind === "data"
      ? { to: "ready", word: "Make the copy ready", icon: "download" }
      : a.stage === "asked" || a.stage === "writing"
        ? { to: "printed", word: "It is printed", icon: "check" }
        : a.stage === "printed"
          ? a.delivery === "post"
            ? { to: "posted", word: "It is posted", icon: "send" }
            : { to: "collected", word: "It was collected", icon: "check" }
          : null;

export async function openPdf(id: string, of: "certificate" | "letter" | "record"): Promise<void> {
  try {
    const f = await studentsApi.pdf(id, of);
    if (f.base64) await openCourseFile(async () => ({ base64: f.base64!, fileName: f.name, mimeType: "application/pdf" }));
    else if (f.url) web(f.url);
  } catch (e) {
    say(messageOf(e));
  }
}

/** S11. What is asked, being made, and given. */
export default function CertificatesPage() {
  const q = useGiven();
  const may = useCanWrite();
  const student = useParam("student");
  const who = useStudent(student ?? "").data;
  const [show, setShow] = React.useState<Show>("all");
  const [find, setFind] = React.useState("");
  const [panel, setPanel] = React.useState<"filter" | "dots" | null>(null);
  const [ask, setAsk] = React.useState<S.Asked | null>(null);
  const [one, setOne] = React.useState<S.Given | null>(null);
  const d = q.data;
  const asked = (d?.asked ?? []).filter((a) => (!student || a.studentId === student) && (show === "all" || (show === "asked" ? a.stage === "asked" : show === "making" ? a.stage !== "asked" : false)) && (!find || matches({ name: a.name }, find)));
  const given = (d?.given ?? []).filter((g) => {
    if (student && g.studentId !== student) return false;
    if (find && !matches({ name: g.name, roll: g.id, email: g.title }, find)) return false;
    if (show === "all") return true;
    if (show === "draft") return g.state === "draft";
    if (show === "cancelled") return g.state === "cancelled";
    return g.type === show && g.state !== "cancelled";
  });
  const letters = (d?.asked ?? []).filter((a) => a.kind === "letter" && (!student || a.studentId === student)).length;
  const open2 = (d?.asked ?? []).filter((a) => !student || a.studentId === student).length;
  const valid = given.filter((g) => g.state !== "cancelled" && g.state !== "draft").length;
  const news = !d ? undefined : letters ? `${many(letters, "letter")} to write` : open2 ? `${many(open2, "request")} to finish` : `${valid} given`;
  const head = d ? (
    <View style={{ gap: 12 }}>
      <LookOnly />
      <Search value={find} onChange={setFind} hint="Name or number" side={<FilterButton on={show === "all" ? 0 : 1} onPress={() => setPanel("filter")} />} />
      {show !== "all" ? <Showing onClear={() => setShow("all")}>{`Showing ${SHOWS.find((s) => s.id === show)!.title.toLowerCase()}`}</Showing> : null}
      {student && who ? <Row icon="paper" title={`Course record of ${firstOf(who.name)}`} sub="One page with cases, sessions and tests, as a PDF" onPress={() => void openPdf(student, "record")} testID="record" /> : null}
      {d.emailsWait && !student ? <Notice tone="careful" icon="mail" onPress={() => open("/admin/emails")} word="See them">{`${many(d.emailsWait, "certificate email")} ${d.emailsWait === 1 ? "waits" : "wait"} for tomorrow.`}</Notice> : null}
      {asked.length ? (
        <Group title="Asked and being made">
          {asked.map((a) => (
            <Row
              key={a.id}
              icon={a.kind === "letter" ? "mail" : a.kind === "data" ? "download" : "certificate"}
              title={a.name}
              sub={`${a.title}. ${a.words}`}
              // "Asked" is what every one of them is, until he begins.
              more={a.stage === "asked" ? undefined : <Badge tone={STAGE[a.stage][1]}>{STAGE[a.stage][0]}</Badge>}
              onPress={a.kind === "letter" ? undefined : () => setAsk(a)}
              to={a.kind === "letter" ? `/admin/certificates/letter/${encodeURIComponent(a.id)}` : undefined}
              testID={`ask-${a.id}`}
            />
          ))}
        </Group>
      ) : null}
      {given.length ? <T v="label" style={{ marginTop: 8, marginHorizontal: 2 }}>{show === "draft" ? "Drafts" : "Given, newest first"}</T> : null}
    </View>
  ) : null;
  const props = {
    title: "Certificates and letters",
    under: news,
    over: who?.name,
    back: student ? studentAt(student) : "/admin/more",
    side: d && may ? <Round icon="more" label="More" onPress={() => setPanel("dots")} testID="cert-dots" /> : undefined,
    onRefresh: q.refetch,
    dock: may ? <Button icon="certificate" onPress={() => open(`/admin/certificates/give${student ? `?who=${student}` : ""}`)} testID="give">Give</Button> : undefined,
    testID: "certificates",
  };
  return (
    <>
      {d ? (
        <Screen
          {...props}
          list={
            <Rows
              data={given}
              keyOf={(g) => g.id}
              head={head}
              empty={asked.length ? null : find || show !== "all" ? <Empty title="Nothing fits" button="Show everything" onPress={() => (setShow("all"), setFind(""))} pose={null} /> : <Empty title="Nothing given yet." pose="hello">The first one is always special.</Empty>}
              row={(g) => (
                <Row
                  icon={ICON[g.type]}
                  tone={g.state === "cancelled" || g.state === "draft" ? "soft" : undefined}
                  title={g.name}
                  sub={`${g.title}${g.day ? `, ${dayWords(g.day, true)}` : ""}`}
                  more={g.state === "cancelled" ? <Badge tone="problem">Cancelled</Badge> : g.emailBad ? <Badge tone="problem" icon="mail">Email did not arrive</Badge> : g.state === "draft" ? <Badge icon="pen">Draft</Badge> : g.state === "runs" ? <Badge tone="careful">{g.stateWords}</Badge> : undefined}
                  onPress={() => setOne(g)}
                  testID={`given-${g.id}`}
                />
              )}
            />
          }
        />
      ) : (
        <Screen {...props}>
          <Load q={q} n={7} what="the certificates">
            {() => null}
          </Load>
        </Screen>
      )}
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show">
        <ChoiceWrap items={SHOWS} on={show} onPick={(s) => (setShow(s as Show), setPanel(null))} />
      </Panel>
      <MenuPanel open={panel === "dots"} onClose={() => setPanel(null)} title="Certificates and letters" items={[{ icon: "settings", title: "Kinds and signatures", sub: "What can be given, and who signs", run: () => open("/admin/certificates/setup") }]} />
      <AskPanel a={ask} given={d?.given ?? []} may={may} onClose={() => setAsk(null)} />
      <GivenPanel g={one} may={may} onClose={() => setOne(null)} />
    </>
  );
}

function AskPanel({ a, given, may, onClose }: { a: S.Asked | null; given: S.Given[]; may: boolean; onClose: () => void }) {
  const [last, setLast] = React.useState<S.Asked | null>(null);
  const [no, setNo] = React.useState(false);
  if (a && a !== last) setLast(a);
  const x = a ?? last;
  if (!x) return null;
  const next = NEXT(x);
  // Nothing to print before it is given. One given to nobody's account but under this name may be theirs: the server looks.
  const give = next?.to === "printed" && !given.some((g) => g.type === "certificate" && g.state !== "draft" && g.state !== "cancelled" && (g.studentId === x.studentId || (!g.studentId && g.name === x.name)));
  const first = firstOf(x.name);
  const go = (to: S.Asked["stage"], word: string) => {
    onClose();
    void confirmed({ policy: "certificate.step", ask: { title: `${word}?`, body: `${first} is told at once.`, yes: word }, word, note: `${first} is told`, run: () => studentsApi.answerAsk(x.id, to), changes: "letter.answer" });
  };
  return (
    <>
      <Panel open={!!a} onClose={onClose} title={x.name} foot={may && give ? <Button icon="certificate" onPress={() => (onClose(), open(`/admin/certificates/give?who=${encodeURIComponent(x.studentId)}`))} testID="ask-give">Give the certificate</Button> : may && next ? <Button icon={next.icon} onPress={() => go(next.to, next.word)} testID="ask-next">{next.word}</Button> : undefined}>
        <T v="lead" tone="soft">{`${x.title}. Asked on ${dayWords(x.day)}.`}</T>
        {x.standing ? <Row icon="clinic" title={x.standing} sub="So far" /> : null}
        {x.address ? <Row icon="map" title="Send it to" sub={x.address} end={<Quiet icon="copy" onPress={() => void Clipboard.setStringAsync(`${x.name}\n${x.address}`).then(() => say("Copied"))}>Copy</Quiet>} /> : null}
        {x.kind === "data" ? <T>{`${first} can download everything VIBHA keeps about them, for 7 days.`}</T> : null}
        <Row icon="me" title={`Open ${first}`} to={studentAt(x.studentId)} onPress={onClose} />
        {may ? (
          <Quiet tone="problem" icon="cross" onPress={() => setNo(true)}>
            Say no
          </Quiet>
        ) : null}
      </Panel>
      <ReasonPanel open={no} onClose={() => setNo(false)} title={`Say no to ${first}?`} label="Why" help={`${first} reads this.`} yes="Say no" tone="problem" onYes={async (w) => {
        const ok = await act(() => studentsApi.answerAsk(x.id, "no", w), { done: `${first} is told`, changes: "letter.answer" });
        if (ok) onClose();
        return ok;
      }} />
    </>
  );
}

function GivenPanel({ g, may, onClose }: { g: S.Given | null; may: boolean; onClose: () => void }) {
  const [last, setLast] = React.useState<S.Given | null>(null);
  const [off, setOff] = React.useState(false);
  if (g && g !== last) setLast(g);
  const x = g ?? last;
  if (!x) return null;
  const items = [
    x.hasPdf ? { icon: "paper" as const, title: "Open the PDF", sub: "To print or send it", onPress: () => (onClose(), void openPdf(x.id, x.type === "letter" ? "letter" : "certificate")), testID: "given-pdf" } : null,
    x.page ? { icon: "link" as const, title: "Open its public page", sub: "Where others check that it is real", onPress: () => web(x.page!) } : null,
    may && x.state !== "cancelled" && x.type !== "letter" ? { icon: "mail" as const, title: x.emailBad ? "Send again" : "Send the email again", sub: x.email, onPress: () => (onClose(), void act(() => studentsApi.sendAgain(x.id), { done: "Sent again", changes: "certificate.give" })) } : null,
    may && x.canCorrect ? { icon: "pen" as const, title: "Correct it and send a new one", sub: "The old one is cancelled by itself", onPress: () => (onClose(), open(`/admin/certificates/give?correct=${encodeURIComponent(x.id)}`)) } : null,
    x.studentId ? { icon: "me" as const, title: `Open ${firstOf(x.name)}`, onPress: () => (onClose(), open(studentAt(x.studentId!))) } : null,
    may && x.state !== "cancelled" && x.type !== "letter" ? { icon: "cross" as const, tone: "problem" as const, title: "Cancel it", sub: "Its public page will say so", onPress: () => setOff(true), testID: "given-cancel" } : null,
  ].filter((i) => !!i);
  return (
    <>
      <Panel open={!!g} onClose={onClose} title={x.name} testID="given-panel">
        <Card gap={6}>
          <T v="bold">{x.title}</T>
          <T tone="soft">{[x.kind, x.day ? `given ${dayWords(x.day)}` : "", x.id].filter(Boolean).join(", ")}</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <Badge tone={TONE[x.state]}>{x.stateWords}</Badge>
            {x.emailWords ? <Badge tone={x.emailBad ? "problem" : "plain"} icon="mail">{x.emailWords}</Badge> : null}
          </View>
        </Card>
        <Options items={items} />
      </Panel>
      <ReasonPanel open={off} onClose={() => setOff(false)} title="Cancel it?" label="Why" help="It stands on the public page." yes="Cancel it" tone="problem" onYes={async (w) => {
        const ok = await act(() => studentsApi.cancelCertificate(x.id, w), { done: "Cancelled", changes: "certificate.takeBack" });
        if (ok) onClose();
        return ok;
      }}>
        <T>Its public page will say it was cancelled. This cannot be undone. You can give a new one.</T>
      </ReasonPanel>
    </>
  );
}
