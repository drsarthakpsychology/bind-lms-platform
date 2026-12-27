import { router, useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { ShieldAlert, Sparkles } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { DoubtPlace, DoubtRow } from "@/api/contract";
import { pathFromLink } from "@/nav/targets";
import { placeLine } from "@/screens/doubts/place";
import { messageOf } from "@/api/errors";
import { toast } from "@/ds/toast";
import { adminDetailsLine, findPatientDetailsBy } from "@/lib/patient-details";
import { haptic } from "@/lib/haptics";
import { Button, Field, Row, RowList, RowsSkeleton, T } from "@/ds";
import { EmptyState, Locked, Pinned, Screen } from "../ui";
import { ListFinder, useListFind } from "../finder";
import { layout, space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useAdminDoubt, useAdminDoubts, useRefreshAdmin } from "../api";
import { ago, type Tone } from "../format";
import { ConfirmSheet, Loaded, MoreMenu, Quiet, ScrollTabs, SmallButton, Status, Tag } from "../kit";
import { useAdminRole } from "../role";
import { WallReports } from "./queues";

export function doubtState(d: Pick<DoubtRow, "status" | "replies" | "lastReplyBy">): { tone: Tone; label: string } {
  if (d.status === "hidden") return { tone: "quiet", label: "Hidden" };
  if (d.status === "solved") return { tone: "ok", label: "Solved" };
  if (!d.replies) return { tone: "warn", label: "No answer yet" };
  if (d.lastReplyBy === "faculty") return { tone: "quiet", label: "Answered" };
  if (d.lastReplyBy === "student") return { tone: "warn", label: "Student replied" };
  return { tone: "quiet", label: "Open" };
}

/** Waiting for the team: open, and the last word is not already the team's (older servers do not say: every open one waits). */
export function isWaiting(d: Pick<DoubtRow, "status" | "lastReplyBy">): boolean {
  return d.status === "open" && d.lastReplyBy !== "faculty";
}

/** What waits for an answer, private concerns at the top. */
export const waitingFirst = (items: readonly DoubtRow[]): DoubtRow[] => {
  const list = items.filter(isWaiting);
  return [...list.filter((d) => d.kind === "complaint"), ...list.filter((d) => d.kind !== "complaint")];
};

const VIEWS = [
  { id: "waiting" as const, name: "Waiting" },
  { id: "all" as const, name: "All" },
  { id: "complaint" as const, name: "Concerns" },
  { id: "reported" as const, name: "Reported" },
  { id: "wrong" as const, name: "Answer looks wrong" },
];
type V = (typeof VIEWS)[number]["id"];

/** Doubts and concerns: what is waiting first. A row opens the doubt to answer it. */
/** The mark when a post may name a patient. */
const look = (author: string, text: string, at: string) => {
  const line = adminDetailsLine(findPatientDetailsBy(author, text), at);
  return line ? <Status tone="alert">{line}</Status> : null;
};

export function AdminDoubtsScreen() {
  const params = useLocalSearchParams<{ view?: string }>();
  const [view, setView] = React.useState<V>(VIEWS.some((v) => v.id === params.view) ? (params.view as V) : "waiting");
  const q = useAdminDoubts(view === "complaint" ? "complaint" : "");
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen title="Doubts and concerns" lead="Private concerns are seen only by the student and the VIBHA team." testID="admin-doubts" gap={space[5]} onRefresh={refresh} refreshing={refreshing}>
      <ScrollTabs tabs={VIEWS} value={view} onChange={setView} />
      {view === "reported" ? <WallReports /> : (
      <Loaded q={q} soon what="doubts" skeleton={<RowsSkeleton rows={5} />}>
        {(d) => <DoubtList items={view === "waiting" ? waitingFirst(d.items) : view === "wrong" ? d.items.filter((x) => x.place?.wrong && x.status === "open") : d.items} view={view} />}
      </Loaded>
      )}
    </Screen>
  );
}

// Found by the student's name or by a word of the question.
const doubtPerson = (x: DoubtRow) => ({ name: `${x.author} ${x.title}` });
const DOUBT_NOUN = { one: "doubt", many: "doubts" };

function DoubtList({ items, view }: { items: DoubtRow[]; view: V }) {
  const c = useTheme();
  const find = useListFind({ items, person: doubtPerson });
  if (!items.length) return <EmptyState mood={view === "waiting" ? "clear" : "empty"} title={view === "waiting" ? "Nothing waiting" : "No doubts yet"} body={view === "waiting" ? "Every doubt has an answer." : "Doubts students ask show here."} />;
  return (
    <>
      <Pinned>
        <ListFinder find={find} placeholder="Find by student or question" noun={DOUBT_NOUN} testID="doubt-find" />
      </Pinned>
      {find.rows.length ? (
        <RowList still>
          {find.rows.map((x) => {
            const st = doubtState(x);
            return <Row key={x.id} testID={`doubt-${x.id}`} icon={x.kind === "complaint" ? <ShieldAlert size={18} color={c.alertFg} accessibilityLabel="Private concern" /> : undefined} title={x.title} meta={`${x.place ? `${placeLine(x.place)} · ` : ""}${x.author} · ${ago(x.createdAt)}${x.replies ? ` · ${x.replies} ${x.replies === 1 ? "reply" : "replies"}` : ""}`} trailing={<Status tone={st.tone}>{st.label}</Status>} onPress={() => pushOnce(`/admin/doubt/${x.id}`)} />;
          })}
        </RowList>
      ) : (
        <Quiet>No doubt matches. Try the student's name or one word of the question.</Quiet>
      )}
    </>
  );
}

/** One doubt: the question, the answers, and the box to answer as the VIBHA team. */
export function AdminDoubtScreen() {
  const c = useTheme();
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useAdminDoubt(String(id));
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const all = useAdminDoubts("");
  // The next one still waiting, in the list's own order.
  const next = waitingFirst(all.data?.items ?? []).find((x) => x.id !== String(id));
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [drafting, setDrafting] = React.useState(false);
  const [hiding, setHiding] = React.useState(false);
  /** The website's AI draft for the reply box. Never posted until the admin presses Send. */
  const draft = async () => {
    setDrafting(true);
    try {
      const t = await adminCalls.draftDoubt(String(id));
      if (t.trim()) {
        haptic.select();
        setText((cur) => (cur.trim() ? `${cur.trim()}\n\n${t.trim()}` : t.trim()));
      }
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setDrafting(false);
    }
  };
  const answer = async () => {
    if (!text.trim()) return setError("Write an answer first.");
    setError(null);
    const r = await run("answer-doubt", () => adminCalls.answerDoubt(String(id), text.trim()), { done: "Sent. The student gets a notice." });
    if (!r) return;
    setText("");
    if (next) router.replace(`/admin/doubt/${next.id}`);
  };
  return (
    <Screen title="Doubt" testID="admin-doubt" right={q.data && canWrite ? <MoreMenu title="More for this doubt" testID="doubt-more" items={[q.data.status === "hidden" ? { label: "Show it to students again", onPress: () => run("hide-doubt", () => adminCalls.hideDoubt(q.data!.id, false), { done: "Shown again" }), testID: "doubt-hide" } : { label: "Hide from students", meta: "You can show it again", danger: true, onPress: () => setHiding(true), testID: "doubt-hide" }]} /> : undefined} gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} footer={q.data && q.data.status !== "hidden" ? <Locked><Button label={next ? "Send and next" : "Send"} busy={busy === "answer-doubt"} onPress={() => answer()} testID="doubt-answer" /></Locked> : undefined}>
      <Loaded q={q} soon what="this doubt" skeleton={<RowsSkeleton rows={4} />}>
        {(d) => {
          const st = doubtState({ status: d.status, replies: d.replies.length });
          return (
            <>
              <View style={{ gap: space[2] }}>
                {d.kind === "complaint" ? <Tag tone="alert">Private concern</Tag> : d.topic ? <Tag>{d.topic}</Tag> : null}
                <T v="h2">{d.title}</T>
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[3], rowGap: space[1] }}>
                  <Status tone={st.tone}>{st.label}</Status>
                  <T v="small" tone="muted">
                    {d.author} · {ago(d.createdAt)}
                  </T>
                </View>
              </View>
              {look(d.author, d.kind === "complaint" || d.mine ? "" : `${d.title}\n${d.body}`, d.createdAt)}
              {d.body ? <T style={{ maxWidth: 620 }}>{d.body}</T> : null}
              {d.place ? <AskedAt place={d.place} /> : null}
              {d.numberAsk && canWrite ? (
                <View style={{ gap: space[2] }} testID="number-decision">
                  <T v="small">The number is hidden from the team now. The team reads: Ask Kavya.</T>
                  <Button kind="quiet" label="Keep hidden" busy={busy === "number-keep"} onPress={() => run("answer-doubt", () => adminCalls.decideNumber(d.id, true), { tag: "number-keep", done: "It stays hidden from the team" })} testID="number-keep" />
                  <Button kind="quiet" label={`Show it, after talking with ${d.author.split(/\s+/)[0]}`} busy={busy === "number-show"} onPress={() => run("answer-doubt", () => adminCalls.decideNumber(d.id, false), { tag: "number-show", done: "They see the page about it first, then the team sees it" })} testID="number-show" />
                </View>
              ) : null}
              <View style={{ gap: space[4] }}>
                <T v="h3">{d.replies.length ? `Answers ${d.replies.length}` : "No answers yet"}</T>
                {d.replies.map((r) => (
                  <View key={r.id} style={{ gap: space[1], paddingLeft: space[3], borderLeftWidth: 2, borderColor: r.isSolution ? c.link : c.hairline }}>
                    <View style={{ flexDirection: "row", gap: space[2], alignItems: "baseline", flexWrap: "wrap" }}>
                      <T v="bodyStrong">{r.mine ? "You" : r.author}</T>
                      <T v="caption" tone="muted">
                        {ago(r.createdAt)}
                        {r.isSolution ? " · Marked as the answer" : ""}
                      </T>
                    </View>
                    {look(r.author, d.kind === "complaint" || r.mine ? "" : r.body, r.createdAt)}
                    <T>{r.body}</T>
                  </View>
                ))}
              </View>
              <Locked><>
                  {d.status !== "hidden" ? (
                    <View style={{ gap: space[2] }}>
                      <Field label="Answer as the VIBHA team" value={text} onChangeText={setText} area error={error} maxLength={4000} testID="doubt-text" />
                      <View style={{ flexDirection: "row" }}>
                        <SmallButton label="Draft an answer" icon={<Sparkles size={16} color={c.ink} />} busy={drafting} onPress={() => draft()} testID="doubt-draft" />
                      </View>
                    </View>
                  ) : null}
                  <ConfirmSheet open={hiding} onClose={() => setHiding(false)} title="Hide this doubt?" body="Students stop seeing it and its answers. You can show it again from the three dots." confirm="Hide from students" danger busy={busy === "hide-doubt"} onConfirm={() => void run("hide-doubt", () => adminCalls.hideDoubt(d.id, true), { done: "Hidden from students" }).then((r) => r !== undefined && setHiding(false))} testID="confirm-hide" />
                </></Locked>
            </>
          );
        }}
      </Loaded>
    </Screen>
  );
}

/** Where the student was: the page to open, and the question with its right answer and their pick. */
function AskedAt({ place }: { place: DoubtPlace }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2], backgroundColor: c.card, borderRadius: layout.radius, padding: space[4] }} testID="doubt-place">
      {place.wrong ? <Tag tone="alert">Answer looks wrong</Tag> : null}
      <T v="small" tone="muted">
        {[place.page, place.part].filter(Boolean).join(" · ")}
      </T>
      {place.q ? (
        <>
          <T v="bodyStrong">{place.q.text}</T>
          {place.q.right ? <T v="small">{`Right answer: ${place.q.right}`}</T> : null}
          <T v="small">{`Student picked: ${place.q.pick ?? "Nothing"}`}</T>
        </>
      ) : null}
      <SmallButton label="Open the page" onPress={() => pushOnce(pathFromLink(place.path))} testID="doubt-place-open" />
    </View>
  );
}
