import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { lessonTitleProblem, useCourseCohorts } from "@/admin/ops";
import { sizeWords } from "@/admin/lecture-upload";
import { defaultSummary, useTaskDefault } from "@/admin/task-editor";
import { useSession } from "@/auth";
import { useLectures } from "@/next/api/teaching";
import { AskLeave, Button, Card, Counter, Empty, Field, goBack, Group, Notice, open, Picker, Quiet, Row, say, Screen, T, Toggle, useLook } from "@/next/kit";
import { View } from "react-native";
import { useMay } from "./shared";
import { pickVideo, saveLecture, shareWords, startUpload, stopUpload, titleOf, tryAgain, uploadStore } from "./uploads";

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
  const [soon, setSoon] = React.useState(false);
  const [tried, setTried] = React.useState(false);
  const last = Math.max(1, ...(course?.lessons ?? []).map((l) => l.week ?? 1));
  const options = [...(cohorts.data?.cohorts ?? []).map((c) => ({ id: c.id, title: c.name })), ...(cohorts.data?.all ? [{ id: cohorts.data.all, title: "All running batches" }] : [])];
  const to = share ?? cohorts.data?.choice ?? null;
  const pick = async () => {
    setFault(null);
    const v = await pickVideo();
    if (!v) return;
    if ("error" in v) return setFault(v.error);
    if (id) stopUpload(id);
    if (!title.trim()) setTitle(titleOf(v.name));
    setId(startUpload(course!.id, v));
  };
  const bad = lessonTitleProblem(title);
  const save = async () => {
    setTried(true);
    if (bad || (options.length && !to) || !id) return;
    const sent = !!up?.key;
    await saveLecture(id, { title: title.trim(), description: notes.trim(), week: week ?? last, ...(to ? { shareWith: to } : {}), open: soon });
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
      title={up?.state === "sending" ? `Sending ${name}, ${Math.round(up.share * 100)} percent` : up?.state === "paused" ? "Waiting for internet" : up ? name : "Add a lecture"}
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
          <T tone="soft">Choose it from this phone. It is sent as it is, in full quality.</T>
          <Button icon="video" off={course ? false : "Make a course first"} onPress={pick} testID="lecture-pick">
            Choose the video
          </Button>
          {fault ? <T tone="problem">{fault}</T> : null}
        </Card>
      ) : (
        <Card>
          <T v="bold">{up.video.name}</T>
          <T v="small">{`${sizeWords(up.video.size)}. ${shareWords(up)}`}</T>
          <Bar share={up.share} />
          {up.state === "failed" ? <Notice tone="problem" word="Try again" onPress={() => tryAgain(up.id)}>{up.fault ?? "It stopped."}</Notice> : null}
          <Quiet icon="video" onPress={() => void pick()}>
            Choose another one
          </Quiet>
        </Card>
      )}
      <Field label="Name" value={title} onChange={setTitle} max={200} hint="Bipolar disorder" error={tried ? bad : null} testID="lecture-title" />
      {options.length > 1 ? <Picker label="Who sees it" value={to} options={options} onChange={setShare} error={tried && !to ? "Choose a batch." : null} testID="lecture-share" /> : null}
      <Counter label="Week" value={week ?? last} min={1} max={60} onChange={setWeek} />
      <Row title="Open it when the video is ready" sub={soon ? "Students see it by itself" : "It stays hidden until you open it"} end={<Toggle label="Open it when the video is ready" on={soon} onChange={setSoon} testID="lecture-soon" />} />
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
