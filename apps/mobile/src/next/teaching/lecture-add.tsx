import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { lessonTitleProblem, useCourseCohorts } from "@/admin/ops";
import { sizeWords } from "@/admin/lecture-upload";
import { defaultSummary, useTaskDefault } from "@/admin/task-editor";
import { useSession } from "@/auth";
import { useLectures } from "@/next/api/teaching";
import { AskLeave, Beside, Button, Card, Counter, DateField, Empty, Field, goBack, Group, Notice, open, Picker, Quiet, Row, say, Screen, T, TimeField, todayIn, useLook } from "@/next/kit";
import { View } from "react-native";
import { useMay } from "./shared";
import { opensAtOf, opensAtProblem, pauseSending, pickVideo, saveLecture, shareWords, startUpload, stopUpload, titleOf, tryAgain, uploadStore } from "./uploads";

const OPENS = [
  { id: "hidden", title: "Not yet", sub: "Hidden until you open it" },
  { id: "now", title: "When the video is ready", sub: "Some hours after it is up, by itself" },
  { id: "at", title: "At a day and time", sub: "Hidden until then. It opens by itself, once the video is ready" },
  { id: "soon", title: "Coming soon", sub: "Students see the name with a lock" },
] as const;

/** T9. Gets a video in. It can be saved while the video still goes up, and Kavya can leave the page. */
export function LectureAdd() {
  const p = useLocalSearchParams<{ course?: string; upload?: string }>();
  const { may, line } = useMay();
  const testing = useSession((s) => !!s.me?.testMode);
  const lectures = useLectures();
  const courses = lectures.data?.courses ?? [];
  const course = courses.find((c) => c.id === p.course) ?? courses[0];
  const cohorts = useCourseCohorts(course?.id ?? null);
  const usual = useTaskDefault();
  const [id, setId] = React.useState<string | null>(p.upload ? String(p.upload) : null);
  const up = uploadStore.use((s) => s.list.find((u) => u.id === id) ?? null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState(up ? titleOf(up.video.name) : "");
  const [notes, setNotes] = React.useState("");
  const [week, setWeek] = React.useState<number | null>(null);
  const [share, setShare] = React.useState<string | null>(null);
  const [opens, setOpens] = React.useState<(typeof OPENS)[number]["id"]>("hidden");
  const [day, setDay] = React.useState<string | null>(null);
  const [time, setTime] = React.useState<string | null>("18:00");
  const [looking, setLooking] = React.useState(false);
  const [tried, setTried] = React.useState(false);
  const last = Math.max(1, ...(course?.lessons ?? []).map((l) => l.week ?? 1));
  const options = [...(cohorts.data?.cohorts ?? []).map((c) => ({ id: c.id, title: c.name })), ...(cohorts.data?.all ? [{ id: cohorts.data.all, title: "All running batches" }] : [])];
  const to = share ?? cohorts.data?.choice ?? null;
  const pick = async (from: "gallery" | "files" = "gallery") => {
    setFault(null);
    const v = await pickVideo(from);
    if (!v) return;
    if ("error" in v) return setFault(v.error);
    setLooking(true);
    const r = await startUpload(course!.id, v);
    setLooking(false);
    // The one on its way stays when the new file cannot be used.
    if ("error" in r) return setFault(r.error);
    if (id && id !== r.id) stopUpload(id);
    if (!title.trim()) setTitle(titleOf(v.name));
    setId(r.id);
  };
  const at = opens === "at" ? opensAtOf(day, time) : null;
  const badTime = opens === "at" ? opensAtProblem(at) : null;
  const bad = lessonTitleProblem(title);
  const save = async () => {
    setTried(true);
    if (bad || badTime || (options.length && !to) || !id) return;
    const sent = !!up?.key;
    await saveLecture(id, { title: title.trim(), description: notes.trim(), week: week ?? last, ...(to ? { shareWith: to } : {}), opens, ...(at ? { opensAt: at } : {}) });
    if (!sent) say("Saved. The video goes on by itself");
    goBack("/admin/lectures");
  };
  if (testing)
    return (
      <Screen title="Add a lecture" back="/admin/lectures">
        <Empty title="Not in test mode" button="Turn it off" onPress={() => open("/admin/as-student")}>
          Lectures cannot be added while test mode is on.
        </Empty>
      </Screen>
    );
  const name = title.trim() || "the lecture";
  return (
    <Screen
      title={up?.state === "sending" ? `Sending ${name}, ${Math.round(up.share * 100)} percent` : up?.state === "paused" ? "Waiting for internet" : up?.state === "held" ? "Paused" : up ? name : "Add a lecture"}
      over={course?.title}
      back="/admin/lectures"
      testID="lecture-add"
      dock={
        may && up ? (
          <Button icon="check" onPress={save} testID="lecture-save">
            Save lecture
          </Button>
        ) : undefined
      }
    >
      {line}
      {!up ? (
        <Card>
          <T v="h2">First the video</T>
          <T tone="soft">MP4 or MOV. It is sent as it is, in full quality.</T>
          <Button icon="video" off={!course ? "Make a course first" : looking ? "Looking at the video" : false} onPress={() => void pick()} testID="lecture-pick">
            Upload a video file
          </Button>
          <Quiet icon="paper" onPress={() => void pick("files")} testID="lecture-pick-files">
            Take it from Files
          </Quiet>
          {fault ? <T tone="problem">{fault}</T> : null}
        </Card>
      ) : (
        <Card>
          <T v="bold">{up.video.name}</T>
          <T v="small">{`${sizeWords(up.video.size)}. ${shareWords(up)}`}</T>
          <Bar share={up.share} />
          {up.note ? <T v="small">{up.note}</T> : null}
          {fault ? <T tone="problem">{fault}</T> : null}
          {up.state === "sending" || up.state === "paused" ? (
            <Quiet icon="pause" onPress={() => pauseSending(up.id)} testID="lecture-pause">
              Pause
            </Quiet>
          ) : up.state === "held" ? (
            <Quiet icon="play" onPress={() => tryAgain(up.id)} testID="lecture-goon">
              Go on
            </Quiet>
          ) : null}
          {up.state === "failed" ? <Notice tone="problem" word="Try again" onPress={() => tryAgain(up.id)}>{up.fault ?? "It stopped."}</Notice> : null}
          <Beside min={8}>
            <Quiet icon="video" onPress={() => void pick()}>
              {up.state === "lost" ? "Choose it again" : "Choose another one"}
            </Quiet>
            <Quiet icon="cross" onPress={() => (stopUpload(up.id), setId(null))} testID="lecture-stop">
              Cancel upload
            </Quiet>
          </Beside>
        </Card>
      )}
      <Field label="Name" value={title} onChange={setTitle} max={200} hint="Bipolar disorder" error={tried ? bad : null} testID="lecture-title" />
      {options.length > 1 ? <Picker label="Who sees it" value={to} options={options} onChange={setShare} error={tried && !to ? "Choose a batch." : null} testID="lecture-share" /> : null}
      <Counter label="Week" value={week ?? last} min={1} max={60} onChange={setWeek} />
      <Picker label="When can students watch it" value={opens} options={[...OPENS]} onChange={(v) => setOpens(v as typeof opens)} testID="lecture-opens" />
      {opens === "at" ? (
        <Beside min={9}>
          <DateField label="Day" value={day} from={todayIn()} onChange={setDay} error={tried && !day ? badTime : null} testID="lecture-day" />
          <TimeField label="Time" value={time} from={6} to={23} onChange={setTime} error={tried && day ? badTime : null} testID="lecture-time" />
        </Beside>
      ) : null}
      <Group title="Also">
        <Field label="Notes" value={notes} onChange={setNotes} lines={3} hint="What it is about, pages to read" keep="lecture-new-notes" />
        {usual.data ? <Row icon="paper" title="The task" sub={defaultSummary(usual.data.value)} end={<Quiet onPress={() => open("/admin/lecture/usual/task")}>Change</Quiet>} /> : null}
      </Group>
      <AskLeave on={!!notes.trim() || (!!title.trim() && (!up || title !== titleOf(up.video.name)))} home="/admin/lectures" />
    </Screen>
  );
}
function Bar({ share }: { share: number }) {
  const { c } = useLook();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }} style={{ height: 12, borderRadius: 4, backgroundColor: c.rest, overflow: "hidden" }}>
      <View style={{ height: 12, width: `${Math.round(share * 100)}%`, backgroundColor: c.word, borderRadius: 4 }} />
    </View>
  );
}
