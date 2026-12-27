/**
 * Pick a lecture video on the phone and send it, full quality, straight to
 * video storage (src/admin/lecture-upload.ts). Shows how much is sent, can be
 * cancelled, and "Try again" carries on from where it stopped. Calls
 * `onUploaded` with the storage key once every byte is in.
 */
import { Film } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { Meter, Notice, SmallButton } from "./kit";
import { cancelUpload, checkPicked, newUploadJob, phoneIo, pickLectureVideo, sizeWords, uploadLecture, wasCancelled, type PickedVideo, type UploadIo, type UploadJob } from "./lecture-upload";
import { opsCalls } from "./ops";

type Phase = { at: "idle" } | { at: "sending"; share: number } | { at: "failed"; line: string } | { at: "done"; key: string };

export function LectureUploader({
  courseId,
  onUploaded,
  label = "Pick the lecture video",
  io = phoneIo,
  pick = pickLectureVideo,
  testID = "lecture-upload",
}: {
  courseId: string;
  onUploaded: (key: string, video: PickedVideo) => void;
  label?: string;
  /** Tests swap these. */
  io?: UploadIo;
  pick?: typeof pickLectureVideo;
  testID?: string;
}) {
  const c = useTheme();
  const [video, setVideo] = React.useState<PickedVideo | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [phase, setPhase] = React.useState<Phase>({ at: "idle" });
  const job = React.useRef<UploadJob | null>(null);
  /** A started upload that Try again can carry on (kept in state so the screen can draw it). */
  const [resumable, setResumable] = React.useState(false);
  const server = React.useCallback((body: Parameters<typeof opsCalls.uploadStep>[1]) => opsCalls.uploadStep(courseId, body), [courseId]);

  // Leaving the screen mid-upload stops it and lets storage drop the unfinished parts.
  React.useEffect(
    () => () => {
      const j = job.current;
      if (j && !j.finished) void cancelUpload(server, j);
    },
    [server],
  );

  const go = async (j: UploadJob) => {
    setPhase({ at: "sending", share: 0 });
    try {
      const key = await uploadLecture(server, io, j, (share) => setPhase({ at: "sending", share }));
      haptic.success();
      setPhase({ at: "done", key });
      onUploaded(key, j.video);
    } catch (e) {
      if (wasCancelled(e)) {
        setPhase({ at: "idle" });
        return;
      }
      haptic.warn();
      setPhase({ at: "failed", line: e instanceof Error && e.message ? e.message : "The upload stopped. Press Try again." });
    }
  };

  const choose = async () => {
    const r = await pick();
    if (!r) return;
    if ("error" in r) return setPhase({ at: "failed", line: r.error });
    // One that can never play is not sent; one that some phones cannot play goes up with a line about it.
    const found = await checkPicked(io, r);
    if (found.verdict === "refuse") return setPhase({ at: "failed", line: found.words ?? "This video cannot be used." });
    setNote(found.words);
    setVideo(r);
    const j = newUploadJob(r);
    job.current = j;
    setResumable(true);
    await go(j);
  };

  /** After a failure: drop this upload and pick a video again (the form keeps what was typed). */
  const again = async () => {
    const j = job.current;
    if (j && !j.finished) await cancelUpload(server, j);
    job.current = null;
    setResumable(false);
    setVideo(null);
    setPhase({ at: "idle" });
    await choose();
  };

  const cancel = async () => {
    const j = job.current;
    if (!j) return;
    await cancelUpload(server, j);
    job.current = null;
    setResumable(false);
    setVideo(null);
    setPhase({ at: "idle" });
  };

  return (
    <View style={{ gap: space[3] }} testID={testID}>
      {video ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <Film size={18} color={c.muted} />
          <T v="small" tone="muted" style={{ flex: 1 }} numberOfLines={1}>
            {`${video.name} · ${sizeWords(video.size)}`}
          </T>
        </View>
      ) : null}
      {video && note ? (
        <T v="small" tone="muted">
          {note}
        </T>
      ) : null}
      {phase.at === "sending" ? (
        <View style={{ gap: space[2] }}>
          <Meter pct={phase.share * 100} label={`Sending ${Math.round(phase.share * 100)}%`} />
          <T v="small" tone="muted">
            Keep the app open if you can. It carries on from where it stopped if the internet drops.
          </T>
          <SmallButton label="Cancel upload" danger onPress={cancel} testID={`${testID}-cancel`} />
        </View>
      ) : null}
      {phase.at === "failed" ? (
        <Notice tone="warn" testID={`${testID}-failed`} action={resumable ? <Button kind="text" label="Try again" onPress={() => (job.current ? void go(job.current) : undefined)} testID={`${testID}-retry`} /> : undefined}>
          {phase.line}
        </Notice>
      ) : null}
      {phase.at === "failed" && resumable ? <Button kind="quiet" label="Pick the video again" onPress={() => void again()} testID={`${testID}-pick-again`} /> : null}
      {phase.at === "done" ? (
        <T v="small" tone="muted" testID={`${testID}-done`}>
          Video sent. It plays now; the sharper copies are made after you save.
        </T>
      ) : null}
      {phase.at === "idle" || (phase.at === "failed" && !resumable) ? <Button kind="quiet" label={label} onPress={() => void choose()} testID={`${testID}-pick`} /> : null}
    </View>
  );
}
