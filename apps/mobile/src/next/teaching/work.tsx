import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { adminCalls, getLectureReview } from "@/admin/api";
import { shareCsvFile } from "@/clinic/admin/csv-share";
import { useLabList, useLectures, useWork, workId, type Work } from "@/next/api/teaching";
import { Avatar, Badge, Beside, Button, Confirm, confirmed, Empty, FilterButton, Load, open, Options, Panel, Picker, Quiet, Round, Row, Rows, say, Screen, Search, Showing, Skeleton, Stack, SwipeRow, T, Tabs, type BadgeTone } from "@/next/kit";
import { laterHeld } from "@/next/held";
import { attempt, patch, useMay } from "./shared";
import { agoWords, plural, startOf } from "./words";

const WORK_KEY = ["next", "work", "list"] as const;
type Tab = "check" | "redo" | "done" | "notsent" | "lab";
export const WORD: Record<Work["state"], { word: string; tone: BadgeTone }> = {
  sent: { word: "To check", tone: "word" },
  redo: { word: "Do it again", tone: "careful" },
  accepted: { word: "Accepted", tone: "good" },
  rejected: { word: "Not accepted", tone: "problem" },
  returned: { word: "Given back", tone: "plain" },
  marked: { word: "Marked", tone: "good" },
  read: { word: "Read", tone: "plain" },
};
/** A decision seen at once in the queue; gives back how to undo exactly that. */
export const showWork = (ids: string[], state: Work["state"]) => patch<Work[]>(WORK_KEY, (l) => l.map((w) => (ids.includes(w.id) ? { ...w, state } : w)));
const rawId = (w: Work) => w.id.split("~")[2] ?? "";

/** One has Undo. Many are asked first. */
export function acceptWork(list: Work[]): Promise<boolean> {
  const one = list.length === 1 ? list[0]! : null;
  if (one) {
    let back = () => {};
    laterHeld({
      policy: "work.decide",
      word: `Accepted, ${one.name}`,
      note: "They are told",
      show: () => {
        back = showWork([one.id], "accepted");
      },
      back: () => back(),
      changes: "work.answer",
    }, { door: "task", id: rawId(one), decision: "accept" });
    return Promise.resolve(true);
  }
  return confirmed({
    policy: "work.acceptMany",
    ask: { title: `Accept ${plural(list.length, "piece")}?`, body: "All of them are told.", yes: `Accept ${list.length}` },
    word: `${plural(list.length, "piece")} accepted`,
    run: () => adminCalls.acceptMany(list.map(rawId)),
    changes: "work.answer",
    then: (r) => {
      const changed = (r as { changed?: number } | undefined)?.changed;
      if (changed) say(`${changed} of ${list.length} changed in the meantime and ${changed === 1 ? "was" : "were"} not accepted. Look at ${changed === 1 ? "it" : "them"} again.`, 6000);
    },
  });
}

/** T12. Every kind of work in one queue, oldest first. */
export function WorkList() {
  const p = useLocalSearchParams<{ lecture?: string }>();
  const q = useWork();
  const lectures = useLectures();
  const { may, line } = useMay();
  const [tab, setTab] = React.useState<Tab>("check");
  const [lecture, setLecture] = React.useState<string | null>(p.lecture ? String(p.lecture) : null);
  const [kind, setKind] = React.useState<"task" | "written" | null>(null);
  const [panel, setPanel] = React.useState<null | "filter" | "more" | "remind">(null);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [find, setFind] = React.useState("");
  const review = useQuery({ queryKey: ["admin", "task-review12", lecture ?? ""], enabled: !!lecture, queryFn: () => getLectureReview(lecture!) });
  const lab = useLabList(tab === "lab");
  const all = q.data ?? [];
  const needle = find.trim().toLowerCase();
  const fits = (w: Work) => (!needle || w.name.toLowerCase().includes(needle)) && (!lecture || w.lessonId === lecture) && (!kind || w.kind === kind);
  const wait = all.filter((w) => w.state === "sent" && fits(w));
  const notSent = (review.data?.items ?? []).filter((r) => r.state === "not_done" && r.onRoster && (!needle || r.name.toLowerCase().includes(needle)));
  const list = tab === "check" ? wait : tab === "redo" ? all.filter((w) => w.state === "redo" && fits(w)).reverse() : tab === "done" ? all.filter((w) => w.state !== "sent" && w.state !== "redo" && fits(w)).reverse() : [];
  const names = new Map((lectures.data?.courses ?? []).flatMap((c) => c.lessons.filter((l) => l.task).map((l) => [l.id, l.title] as const)));
  const on = Number(!!lecture) + Number(!!kind);
  const first = wait[0];
  const pickedWork = wait.filter((w) => picked.includes(w.id));
  const flip = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const labRows = lab.data?.status === "ok" ? lab.data.rows : [];
  const share = async () => {
    const r = review.data!;
    const cell = (x: unknown) => `"${String(x ?? "").replace(/"/g, '""')}"`;
    await shareCsvFile({ filename: `${r.lecture.title}.csv`, csv: [["Student", "Roll", "State", "Sent", "Late", "Marks"].map(cell).join(","), ...r.items.map((x) => [x.name, x.rollNumber, x.state === "not_done" ? "Not sent" : x.state === "unknown" ? "" : (WORD[x.state as Work["state"]]?.word ?? x.state), x.sentAt?.slice(0, 10), x.late ? "Yes" : "", x.score].map(cell).join(","))].join("\n") });
  };
  type Item = { key: string; w?: Work; s?: { id: string; name: string }; lab?: (typeof labRows)[number] };
  const data: Item[] = tab === "notsent" ? notSent.map((r) => ({ key: r.studentId, s: { id: r.studentId, name: r.name } })) : tab === "lab" ? labRows.map((r) => ({ key: `${r.userId}~${r.exp}`, lab: r })) : list.map((w) => ({ key: w.id, w }));
  const news = !q.data ? undefined : wait.length ? `${wait.length} to check` : "Nothing to check";
  return (
    <>
      <Screen
        title="Work to check"
        under={news}
        over={lecture ? names.get(lecture) : undefined}
        back="/admin/teaching"
        testID="work"
        side={lecture && review.data ? <Round icon="more" label="More" onPress={() => setPanel("more")} testID="work-more" /> : undefined}
        onRefresh={() => Promise.all([q.refetch(), lecture ? review.refetch() : undefined])}
        dock={
          !may ? undefined : picked.length ? (
            <Beside min={8}>
              <Button icon="check" onPress={() => void acceptWork(pickedWork).then((ok) => ok && setPicked([]))} testID="accept-many">{`Accept ${picked.length}`}</Button>
              <Quiet onPress={() => setPicked([])}>Stop picking</Quiet>
            </Beside>
          ) : tab === "notsent" && notSent.length ? (
            <Button icon="bell" needsNet onPress={() => setPanel("remind")} testID="remind">
              Remind them
            </Button>
          ) : tab === "check" && first ? (
            <Button icon="play" onPress={() => open(`/admin/work/${first.id}${lecture ? `?lecture=${lecture}` : ""}`)} testID="work-start">
              Start checking
            </Button>
          ) : undefined
        }
        list={
          <Rows
            data={q.data || tab === "lab" ? data : []}
            keyOf={(x) => x.key}
            head={
              <Stack gap={12}>
                {line}
                  <Tabs
                    items={[
                      { id: "check", title: "To check", count: tab === "check" ? undefined : wait.length || undefined },
                      ...(lecture ? [{ id: "notsent", title: "Not sent", count: notSent.length || undefined }] : []),
                      { id: "redo", title: "Do it again" },
                      { id: "done", title: "Done" },
                      { id: "lab", title: "Lab" },
                    ]}
                    on={tab}
                    onChange={(t) => (setTab(t as Tab), setPicked([]))}
                    testID="work-tabs"
                  />
                {tab !== "lab" ? (
                  <Stack gap={4}>
                    <Search value={find} onChange={setFind} side={<FilterButton on={on} onPress={() => setPanel("filter")} />} />
                    {lecture && review.data ? <T tone="soft">{`${review.data.stats.sent} of ${review.data.stats.roster} sent it`}</T> : null}
                    {on ? <Showing onClear={() => (setLecture(null), setKind(null), tab === "notsent" && setTab("check"))}>{`Showing ${[lecture ? names.get(lecture) : "", kind === "task" ? "tasks" : kind === "written" ? "written answers" : ""].filter(Boolean).join(", ")}`}</Showing> : null}
                  </Stack>
                ) : (
                  <T tone="soft">Lab work is only to read. Nothing waits for a yes.</T>
                )}
                {tab !== "lab" && !q.data ? <Load q={q} skeleton={<Skeleton kind="rows" n={5} />} what="the work">{() => null}</Load> : null}
                {tab === "lab" && !lab.data ? <Load q={lab} skeleton="rows" what="the lab work">{() => null}</Load> : null}
              </Stack>
            }
            empty={(tab === "lab" ? lab.data : q.data) ? <Empty title={needle ? "Nobody with this name" : tab === "check" ? "Nothing to check" : tab === "notsent" ? "Everybody sent it" : "Nothing here"} pose={tab === "check" ? "win" : "rest"}>{tab === "check" ? "New work lands here." : undefined}</Empty> : null}
            row={(x) => {
              if (x.s) return <Row lead={<Avatar name={x.s.name} size={40} />} title={x.s.name} sub="Has not sent it" to={`/admin/student/${x.s.id}`} />;
              if (x.lab) return <Row lead={<Avatar name={x.lab.name} size={40} />} title={x.lab.name} sub={`${x.lab.expTitle}${x.lab.key ? `. ${x.lab.key}` : ""}`} more={x.lab.report ? <Badge tone={x.lab.report.met === x.lab.report.total ? "good" : "careful"}>{`Report, ${x.lab.report.met} of ${x.lab.report.total}`}</Badge> : <Badge>No report</Badge>} to={`/admin/work/${workId.lab(x.lab.userId, x.lab.exp)}`} testID={`lab-${x.key}`} />;
              const w = x.w!;
              const b = WORD[w.state];
              const task = w.kind === "task" && w.state === "sent" && may;
              const row = (
                <Row
                  lead={<Avatar name={w.name} size={40} />}
                  title={w.name}
                  sub={`${w.what}. ${startOf(w.lesson)}`}
                  more={w.state === "sent" ? (w.late ? <Badge tone="careful">Late</Badge> : `Waits ${agoWords(w.at)}`) : <Badge tone={b.tone}>{b.word}</Badge>}
                  picked={picked.length ? picked.includes(w.id) : undefined}
                  onHold={task ? () => flip(w.id) : undefined}
                  {...(picked.length ? { onPress: () => (task ? flip(w.id) : undefined) } : { to: `/admin/work/${w.id}?one=1` })}
                  testID={`work-${w.id}`}
                />
              );
              return task && !picked.length ? <SwipeRow yes={{ word: "Accept", run: () => void acceptWork([w]) }}>{row}</SwipeRow> : row;
            }}
          />
        }
      />
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only" foot={<Button onPress={() => setPanel(null)}>Show</Button>}>
        <Picker label="Lecture" value={lecture} empty="All lectures" options={[...names].map(([id, t]) => ({ id, title: t }))} onChange={setLecture} testID="work-lecture" />
        <Row title="Tasks" picked={kind === "task"} onPress={() => setKind(kind === "task" ? null : "task")} />
        <Row title="Written answers" sub="From exam practice. They need marks" picked={kind === "written"} onPress={() => setKind(kind === "written" ? null : "written")} />
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title={names.get(lecture ?? "") ?? "This lecture"}>
        <Options
          items={[
            { icon: "share", title: "Share the results", sub: "As a file, every student", onPress: () => (setPanel(null), void attempt(share).catch(() => undefined)) },
            { icon: "play", title: "Open the lecture", onPress: () => (setPanel(null), open(`/admin/lecture/${lecture}`)) },
          ]}
        />
      </Panel>
      <Confirm
        open={panel === "remind"}
        onClose={() => setPanel(null)}
        title={`Remind ${plural(notSent.length, "student")}?`}
        yes="Remind them"
        onYes={() =>
          attempt(async () => {
            const r = await adminCalls.remindNotSent(lecture!);
            if (r.already) throw new Error("They were reminded today already. Tomorrow you can do it again.");
            return r;
          }, "work.answer", "Reminded").then(() => setPanel(null))
        }
      >
        They get one notice. Once a day at most.
      </Confirm>
    </>
  );
}
