import { RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { requireOptionalNativeModule } from "expo";
import { File } from "expo-file-system";
import { Check, Circle, FileText, Mic, Pause, Play, Square, Upload, X } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Assignment, Submission } from "@/api/contract";
import { submissionView } from "@/api/adapt-core";
import { reasonOf } from "@/api/errors";
import { Button, Field, ProgressLine, Stone, T } from "@/ds";
import { Press, StaggerList, Wait, dur, useSlow } from "@/motion";
import { haptic } from "@/lib/haptics";
import { clock } from "@/lecture/player";
import { fonts, layout, space, useTheme } from "@/theme";
import { checkFile, handInFiles, handInRecording, mimeTypesFor, newHandIn, type HandIn, type Picked } from "./handin";
import { permissions } from "@/lib/permissions";
import { PermissionAsk } from "@/screens/permission-ask";

/* ------------------------------------------------------------ footer slot */

/** The hand-in button, when it lives in the screen's pinned footer instead of the page. */
export type FooterAction = {
  label: string;
  onPress: () => unknown;
  busy?: boolean;
  disabled?: boolean;
  testID?: string;
  /** The done face (a drawn tick and `doneLabel`) for a moment after a send: `useDoneFlash`. */
  done?: boolean;
  doneLabel?: string;
  /** Greyed while offline; a press checks the connection first. */
  needsServer?: boolean;
};

/**
 * The lecture screen provides this: a hand-in part then puts its "Hand in"
 * button in the pinned footer (where the thumb is) instead of the page.
 * Without it (tests, other screens) the button stays in the page.
 */
export const HandInSlot = React.createContext<((a: FooterAction | null, owner: object) => void) | null>(null);

/** Puts `action` in the footer while this part is on screen. Returns true when the footer has it. */
export function useFooterAction(action: FooterAction | null): boolean {
  const slot = React.useContext(HandInSlot);
  const press = React.useRef<() => unknown>(() => undefined);
  const [owner] = React.useState(() => ({}));
  const onPress = action?.onPress;
  React.useEffect(() => {
    if (onPress) press.current = onPress;
  });
  const label = action?.label;
  const busy = action?.busy;
  const disabled = action?.disabled;
  const testID = action?.testID;
  const done = action?.done;
  const doneLabel = action?.doneLabel;
  const needsServer = action?.needsServer;
  React.useEffect(() => {
    if (!slot) return;
    slot(label ? { label, busy, disabled, testID, done, doneLabel, needsServer, onPress: () => press.current() } : null, owner);
  }, [slot, owner, label, busy, disabled, testID, done, doneLabel, needsServer]);
  React.useEffect(() => (slot ? () => slot(null, owner) : undefined), [slot, owner]);
  return !!slot;
}

/* -------------------------------------------------------------- clipboard */

type ClipboardModule = { getStringAsync: (options?: object) => Promise<string>; hasStringAsync?: () => Promise<boolean> };
let clip: ClipboardModule | null | undefined;
/**
 * The phone's clipboard, when this build has the clipboard module
 * (expo-clipboard, in package.json from round 12; its native name is
 * "ExpoClipboard"). Read as an optional module rather than imported, so an
 * older build without it gets null instead of a crash at start: the paste
 * button stays hidden and the field's own long-press Paste still works.
 */
export function clipboard(): ClipboardModule | null {
  if (clip !== undefined) return clip;
  try {
    clip = requireOptionalNativeModule<ClipboardModule>("ExpoClipboard");
  } catch {
    clip = null;
  }
  return clip;
}
/** Tests only. */
export function setClipboardForTest(m: ClipboardModule | null | undefined): void {
  clip = m;
}

/** The text on the clipboard, or "" when there is none or it cannot be read. */
export async function readClipboard(): Promise<string> {
  const m = clipboard();
  if (!m) return "";
  try {
    const s = await m.getStringAsync({});
    return typeof s === "string" ? s : "";
  } catch {
    return "";
  }
}

/** A real bar that moves with the bytes, with the percentage in words. */
export function Sending({ pct, testID }: { pct: number; testID?: string }) {
  return (
    <View style={{ gap: space[2] }} testID={testID}>
      <ProgressLine value={pct} label={`Sending, ${pct}%`} />
      <T v="small" tone="muted" num accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {`Sending, ${pct}%`}
      </T>
    </View>
  );
}

/* ------------------------------------------------------------------ files */

export function FileHandIn({ a, onDone }: { a: Assignment; onDone: (s: Submission | null) => void }) {
  const c = useTheme();
  const [files, setFiles] = React.useState<Picked[]>([]);
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<number | null>(null);
  const room = a.maxFiles - files.length;

  const pick = async () => {
    setError(null);
    try {
      const r = await File.pickFileAsync({ mimeTypes: mimeTypesFor(a.acceptedFormats), multipleFiles: true } as never);
      const res = r as { canceled: boolean; result: File | File[] | null };
      if (res.canceled || !res.result) return;
      const picked = (Array.isArray(res.result) ? res.result : [res.result]).map((f) => ({ uri: f.uri, name: f.name, size: typeof f.size === "number" ? f.size : null }));
      const problems = picked.map((f) => checkFile(f, a)).filter(Boolean);
      const good = picked.filter((f) => !checkFile(f, a)).slice(0, room);
      if (problems.length) setError(problems[0]!);
      else if (picked.length > room) setError(`This assignment takes ${a.maxFiles} file${a.maxFiles === 1 ? "" : "s"} at most.`);
      if (good.length) haptic.select();
      setFiles((fs) => [...fs, ...good]);
    } catch {
      setError("The file picker did not open. Try again.");
    }
  };

  // This hand-in, kept while the screen is open: files that are in stay in, so Try again carries on from the one that failed.
  const job = React.useRef<HandIn>(newHandIn());
  const send = async () => {
    if (!files.length) return setError("Add a file first.");
    setError(null);
    setProgress(0);
    try {
      const r = await handInFiles(a.id, files, note, (done, total) => setProgress(Math.round((done / total) * 100)), job.current);
      job.current = newHandIn();
      haptic.success();
      setFiles([]);
      // The reply is read like every answer (null when it is not a hand-in): the screen then reloads it.
      onDone(submissionView(r.submission));
    } catch (e) {
      haptic.warn();
      setError(reasonOf(e));
    } finally {
      setProgress(null);
    }
  };

  const inFooter = useFooterAction(files.length ? { label: "Hand in", busy: progress !== null, onPress: () => send(), testID: "handin-send" } : null);

  return (
    <View style={{ gap: space[3] }} testID="handin-files">
      {files.length ? (
        <StaggerList style={{ gap: space[2] }}>
          {files.map((f, i) => (
            <Stone key={`${f.uri}${i}`} pad={space[3]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.bg, alignItems: "center", justifyContent: "center" }}>{progress !== null && progress >= 100 ? <Check size={18} color={c.ink} strokeWidth={3} /> : <FileText size={18} color={c.ink} />}</View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="bodyStrong" numberOfLines={2}>
                    {f.name}
                  </T>
                  {f.size ? (
                    <T v="small" tone="muted" num>
                      {(f.size / 1_000_000).toFixed(1)} MB
                    </T>
                  ) : null}
                </View>
                <Press scale={0.92} accessibilityRole="button" accessibilityLabel={`Remove ${f.name}`} disabled={progress !== null} onPress={() => setFiles((fs) => fs.filter((_, j) => j !== i))} hitSlop={8} innerStyle={{ width: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}>
                  <X size={20} color={c.muted} />
                </Press>
              </View>
            </Stone>
          ))}
        </StaggerList>
      ) : null}
      {room > 0 ? (
        <Press testID="handin-pick" accessibilityRole="button" accessibilityLabel={files.length ? "Add another file" : "Choose a file"} disabled={progress !== null} onPress={() => void pick()} scale={0.98} innerStyle={{ borderRadius: 22, borderWidth: 1.5, borderStyle: "dashed", borderColor: c.fieldLine, paddingVertical: files.length ? space[3] : space[5], paddingHorizontal: space[4], alignItems: "center", gap: space[2] }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: "center", justifyContent: "center" }}>
            <Upload size={20} color={c.ink} />
          </View>
          <T v="bodyStrong">{files.length ? "Add another file" : "Choose a file"}</T>
          <T v="small" tone="muted" center>
            {a.acceptedFormats.length ? a.acceptedFormats.map((x) => x.toUpperCase()).join(", ") : "Any file"} · up to {a.maxFiles} file{a.maxFiles === 1 ? "" : "s"}, {a.maxFileMb} MB each
          </T>
        </Press>
      ) : null}
      <Field label="A note for your teacher (optional)" value={note} onChangeText={setNote} area maxLength={2000} />
      {progress !== null ? <Sending pct={progress} testID="handin-progress" /> : null}
      {error ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite" testID="handin-error">
          {error}
        </T>
      ) : null}
      {inFooter ? null : <Button label="Hand in" busy={progress !== null} disabled={!files.length} onPress={() => send()} testID="handin-send" />}
    </View>
  );
}

/* -------------------------------------------------------------- recording */

const MAX_SECONDS = 10 * 60;

export function RecordingHandIn({ a, onDone }: { a: Assignment; onDone: (s: Submission | null) => void }) {
  const c = useTheme();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder, 250);
  const [uri, setUri] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  // How much of the recording is sent, once the phone knows (null before the bytes start).
  const [sentPct, setSentPct] = React.useState<number | null>(null);
  const slow = useSlow(busy && sentPct === null, dur.waitHint);
  const player = useAudioPlayer(uri ? { uri } : null);
  const status = useAudioPlayerStatus(player);

  // This hand-in, kept while the screen is open: a recording that is in is not sent twice by Try again.
  const job = React.useRef<HandIn>(newHandIn());
  const start = async () => {
    setError(null);
    // The first time (or while it is off): why it is needed, before the phone asks.
    if ((await permissions.read("microphone")) !== "granted") return setAsking(true);
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record({ forDuration: MAX_SECONDS } as never);
      // A new recording is a new hand-in, even when the phone gives it the same file name.
      job.current = newHandIn();
      setUri(null);
      haptic.tap();
    } catch {
      setError("Recording could not start. Close other apps that use the microphone and try again.");
    }
  };
  const stop = async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    haptic.select();
    setUri(recorder.uri);
  };
  const send = async () => {
    if (!uri) return;
    setBusy(true);
    setError(null);
    try {
      const r = await handInRecording(a.id, uri, (share) => setSentPct(Math.round(share * 100)), job.current);
      job.current = newHandIn();
      haptic.success();
      // The reply is read like every answer (null when it is not a hand-in): the screen then reloads it.
      onDone(submissionView(r.submission));
    } catch (e) {
      haptic.warn();
      setError(reasonOf(e));
    } finally {
      setBusy(false);
      setSentPct(null);
    }
  };

  const secs = Math.floor((rec.durationMillis ?? 0) / 1000);
  // Nothing in the footer until there is a recording to hand in.
  const inFooter = useFooterAction(uri && !rec.isRecording ? { label: "Hand in the recording", busy, onPress: () => send(), testID: "record-send" } : null);
  return (
    <View style={{ gap: space[4] }} testID="handin-recording">
      <View style={{ alignItems: "center", gap: space[3], paddingVertical: space[5], backgroundColor: c.card, borderRadius: layout.radiusLg }}>
        <T style={{ fontFamily: fonts.big, fontSize: 46, lineHeight: 50, letterSpacing: -1 }} num maxFontSizeMultiplier={1.2} accessibilityLabel={`${secs} seconds recorded`}>
          {clock(rec.isRecording ? secs : uri ? status.duration : 0)}
        </T>
        <Press
          accessibilityRole="button"
          accessibilityLabel={rec.isRecording ? "Stop recording" : uri ? "Record again" : "Start recording"}
          onPress={() => void (rec.isRecording ? stop() : start())}
          squish
          scale={0.92}
          innerStyle={{ width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center", backgroundColor: rec.isRecording ? c.danger : c.ink }}
          testID="record-toggle"
        >
          {rec.isRecording ? <Square size={26} color={c.onDanger} fill={c.onDanger} /> : uri ? <Circle size={26} color={c.bg} fill={c.danger} /> : <Mic size={28} color={c.bg} />}
        </Press>
        <T v="small" tone="muted" center>
          {rec.isRecording ? "Recording. Tap to stop." : uri ? "Listen back, record again, or hand it in." : "Tap to start. Find a quiet place first."}
        </T>
      </View>
      {uri && !rec.isRecording ? (
        <Button kind="quiet" label={status.playing ? "Pause" : "Listen back"} icon={status.playing ? <Pause size={18} color={c.ink} /> : <Play size={18} color={c.ink} />} onPress={() => (status.playing ? player.pause() : (player.seekTo(0), player.play()))} testID="record-play" />
      ) : null}
      {error ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
      {busy && sentPct !== null ? <Sending pct={sentPct} testID="record-progress" /> : slow ? <Wait label="Sending your recording" late={false} testID="record-wait" /> : null}
      {inFooter ? null : <Button label="Hand in the recording" disabled={!uri || rec.isRecording} busy={busy} onPress={() => send()} testID="record-send" />}
      <PermissionAsk
        kind="microphone"
        open={asking}
        onClose={() => setAsking(false)}
        onAllowed={() => {
          setAsking(false);
          void start();
        }}
        why="To record your spoken answer. It listens only while you record."
        ifNo="If you say no, open this lecture on the website and add a recording there."
      />
    </View>
  );
}
