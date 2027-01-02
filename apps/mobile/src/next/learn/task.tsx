import { useQueryClient } from "@tanstack/react-query";
import { RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { File } from "expo-file-system";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { submissionView } from "@/api/adapt-core";
import type { Assignment, LectureDetail, Submission } from "@/api/contract";
import { ApiFailure, reasonOf } from "@/api/errors";
import { keys, useLecture } from "@/api/queries";
import { api } from "@/auth";
import { patientOf } from "@/forms/patient-of";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import type { PatientDetail } from "@/lib/patient-details";
import { permissions } from "@/lib/permissions";
import { clipboard, readClipboard } from "@/lecture/clipboard";
import { checkFile, handInFiles, handInRecording, mimeTypesFor, newHandIn, type HandIn, type Picked } from "@/lecture/handin";
import { checkPostLink } from "@/lecture/post-link";
import { clock } from "@/lecture/stream";
import { dueText, marksText, mayChange, modesOf, sentLink, statusPill, taskState, wordLine, type Mode } from "@/lecture/task-rules";
import { countWords, wordProblem } from "@/lecture/words";
import { changed } from "@/next/connections";
import { AskLeave, Badge, Button, Card, Choices, Confirm, Empty, Field, forgetField, Group, Huge, Icon, Lines, Link, Load, Mark, PhotoPicker, Quiet, Row, say, Screen, Segmented, Stamp, T, useLook } from "@/next/kit";
import { optionOrder } from "@/study/option-order";
import { EarlierDecisions } from "@/next/clinic/earlier";
import { Question } from "./answers";
import { PatientFound } from "./ask-here";
import { ago, enc } from "./words";

/**
 * A task of a lecture: what to do, where it stands, and the way to send it: words, a link, a file, a photo of a
 * written page, a recording, or a few questions. The rules are src/lecture/task-rules.ts and handin.ts, as before.
 */
type Way = Mode | "voice";
const WAY: Record<Way, string> = { text: "Write", link: "Link", file: "File or photo", quiz: "Questions", voice: "Record" };
const waysOf = (a: Assignment): Way[] => (a.kind ? modesOf(a) : a.submissionType === "text" ? ["text"] : a.submissionType === "audio" ? ["voice"] : ["file"]);

export function Task() {
  const { lessonId = "" } = useLocalSearchParams<{ lessonId: string }>();
  const q = useLecture(String(lessonId));
  const a = q.data?.assignment;
  if (!q.data || !a)
    return (
      <Screen title="Your task" back={`/lecture/${enc(String(lessonId))}`} testID="task">
        <Load q={q} skeleton="text" what="this task">
          {() => <Empty title="Nothing to send here">This lecture has no task.</Empty>}
        </Load>
      </Screen>
    );
  return <Answer key={a.id} l={q.data} a={a} />;
}

function Answer({ l, a }: { l: LectureDetail; a: Assignment }) {
  const qc = useQueryClient();
  const [now] = React.useState(() => Date.now());
  const state = taskState(a);
  const legacy = !a.kind;
  const may = legacy ? !a.submission || (a.submission.editable && a.submissionType === "text") : mayChange(a, now);
  const ways = waysOf(a);
  const [way, setWay] = React.useState<Way>(ways[0]!);
  const [again, setAgain] = React.useState(false);
  const [fresh, setFresh] = React.useState(false);
  const writing = may && (state === "not_done" || state === "redo" || again);
  const id = enc(a.id);
  const back = `/lecture/${enc(l.id)}`;

  const took = (raw: unknown): boolean => {
    const s = submissionView(raw);
    if (s) qc.setQueryData<LectureDetail>(keys.lecture(l.id), (o) => (o?.assignment ? { ...o, assignment: { ...o.assignment, submission: s } } : o));
    setAgain(false);
    setFresh(true);
    changed("task.send");
    return true;
  };

  /* words */
  const keep = `task:${a.id}`;
  const [text, setText] = React.useState(() => (a.kind === "quiz" || sentLink(a.submission) ? "" : (a.submission?.text ?? "")));
  const [link, setLink] = React.useState(() => (state === "redo" ? "" : (sentLink(a.submission) ?? "")));
  const [picks, setPicks] = React.useState<(number | null)[]>(() => (a.quiz ?? []).map(() => null));
  const [files, setFiles] = React.useState<Picked[]>([]);
  const [voice, setVoice] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [pct, setPct] = React.useState<number | null>(null);
  // Files that are in stay in: Try again goes on from the one that failed.
  const job = React.useRef<HandIn>(newHandIn());
  const clean = () => {
    setError(null);
    setPatient(null);
  };
  const here = React.useRef(true);
  React.useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  const run = async (call: () => Promise<unknown>): Promise<boolean> => {
    clean();
    try {
      return took(await call());
    } catch (e) {
      haptic.warn();
      const p = patientOf(e);
      // He went on to another page while it was sending: the no has to find him there.
      if (!here.current) say(`${a.title} was not sent. ${p ? "Open it and look again." : reasonOf(e)}`, 7000);
      else if (p) setPatient(p);
      else setError(reasonOf(e));
      return false;
    } finally {
      setPct(null);
    }
  };
  const stop = (why: string): false => {
    haptic.warn();
    setError(why);
    return false;
  };
  const sendText = (falseAlarm = false) => {
    const t = text.trim();
    if (!t) return stop("Write your answer first.");
    const problem = wordProblem(t, a);
    if (problem) return stop(problem);
    return run(async () => {
      const r = await api.post<{ submission?: unknown }>(`/assignments/${id}/text`, { text: t, ...(falseAlarm ? { falseAlarm: true } : {}) });
      forgetField(keep);
      return r?.submission;
    });
  };
  const sendLink = () => {
    const r = checkPostLink(link, a.kind === "linkedin" ? "linkedin" : "link");
    if (!r.ok) return stop(r.message);
    const went = run(async () => {
      try {
        return (await api.post<{ submission?: unknown }>(`/assignments/${id}/link`, { link: r.url }))?.submission;
      } catch (e) {
        // A server from before the link route takes it as text.
        if (e instanceof ApiFailure && (e.status === 404 || e.status === 405)) return (await api.post<{ submission?: unknown }>(`/assignments/${id}/text`, { text: r.url }))?.submission;
        throw e;
      }
    });
    return went.then((ok) => {
      if (ok) forgetField(`${keep}:link`);
      return ok;
    });
  };
  const sendFiles = () => {
    if (!files.length) return stop("Add a file first.");
    return run(async () => {
      const r = await handInFiles(a.id, files, "", (n, all) => setPct(Math.round((n / all) * 100)), job.current);
      job.current = newHandIn();
      setFiles([]);
      return r.submission;
    });
  };
  const sendVoice = () => {
    if (!voice) return stop("Record your answer first.");
    return run(async () => {
      const r = await handInRecording(a.id, voice, (s) => setPct(Math.round(s * 100)), job.current);
      job.current = newHandIn();
      setVoice(null);
      return r.submission;
    });
  };
  const sendQuiz = () => (picks.some((p) => p === null) ? stop("Answer every question first.") : run(async () => (await api.post<{ submission?: unknown } | null>(`/assignments/${id}/quiz`, { answers: picks }))?.submission));
  const send = { text: () => sendText(), link: sendLink, file: sendFiles, voice: sendVoice, quiz: sendQuiz }[way];
  const photos = !a.acceptedFormats.length || a.acceptedFormats.some((f) => ["image", "jpg", "jpeg", "png"].includes(f.toLowerCase()));
  /* Take it back: as long as Kavya has not answered, and only where the task lets it be sent again freely. */
  const [asking, setAsking] = React.useState(false);
  const mayBack = state === "sent" && may && !!a.kind && a.kind !== "quiz" && (a.resubmit ?? "until_accepted") === "until_accepted";
  const takeBack = async () => {
    try {
      await api.del(`/assignments/${id}/submission`);
    } catch (e) {
      say(reasonOf(e), 6000);
      throw e;
    }
    // A second try goes back to "Do it again", with his note: the server has the whole of it.
    if (!a.submission?.redoCount) qc.setQueryData<LectureDetail>(keys.lecture(l.id), (o) => (o?.assignment ? { ...o, assignment: { ...o.assignment, submission: null } } : o));
    setAsking(false);
    setAgain(false);
    setFresh(false);
    changed("task.send");
    say("Taken back. You can send it again.");
  };
  // What is sent already counts for the most files, when more are added to it.
  const room = a.maxFiles - (again && way === "file" ? (a.submission?.files.length ?? 0) : 0);
  const empty = { text: !text.trim() && "Write your answer", link: !link.trim() && "Add your link", file: !files.length && (photos ? "Add a file or a photo" : "Add a file"), voice: !voice && "Record your answer", quiz: picks.some((p) => p === null) && "Answer every question" }[way];

  const addFiles = async () => {
    clean();
    try {
      const r = (await File.pickFileAsync({ mimeTypes: mimeTypesFor(a.acceptedFormats), multipleFiles: true } as never)) as unknown as { canceled: boolean; result: File | File[] | null };
      if (r.canceled || !r.result) return;
      add((Array.isArray(r.result) ? r.result : [r.result]).map((f) => ({ uri: f.uri, name: f.name, size: typeof f.size === "number" ? f.size : null })));
    } catch {
      setError("The files of your phone did not open. Try again.");
    }
  };
  const add = (list: Picked[]) => {
    const wrong = list.map((f) => checkFile(f, a)).find(Boolean);
    const good = list.filter((f) => !checkFile(f, a)).slice(0, Math.max(0, room - files.length));
    if (wrong) setError(wrong);
    else if (list.length > good.length) setError(`${a.maxFiles === 1 ? "One file" : `${a.maxFiles} files`} at most.`);
    setFiles((f) => [...f, ...good]);
  };
  const words = countWords(text);

  const due = state === "not_done" || state === "redo" ? dueText(a.dueAt, now) : null;
  const how = [a.maxFiles > 1 ? `Up to ${a.maxFiles} files` : "One file", `${a.maxFileMb} MB at most`, a.acceptedFormats.length ? a.acceptedFormats.map((f) => (f === "image" ? "photo" : f.toUpperCase())).join(", ") : null].filter(Boolean).join(", ");
  return (
    <Screen
      title={a.title}
      over={l.number ? `Lecture ${l.number}` : undefined}
      back={back}
      testID="task"
      dock={
        writing ? (
          <Button icon="send" onPress={send} off={empty || false} needsNet done="Sent" testID="task-send">
            {state === "redo" || again ? "Send again" : way === "quiz" ? "Send answers" : "Send"}
          </Button>
        ) : undefined
      }
    >
      {due ? <Mark name={`due-${a.id}`}>{due}</Mark> : null}
      <Standing a={a} now={now} fresh={fresh} />
      <What a={a} />
      {writing ? (
        <Group title={ways.length > 1 ? "How do you want to send it?" : way === "quiz" ? "Your answers" : "Your answer"} gap={12}>
          {ways.length > 1 ? <Segmented label="How to send it" items={ways.map((w) => WAY[w])} on={ways.indexOf(way)} onChange={(i) => { clean(); setWay(ways[i]!); }} /> : null}
          {way === "text" ? (
            <>
              <Field label="Write here" value={text} onChange={(v) => { clean(); setText(v); }} lines={8} keep={keep} error={error} max={50_000} help={wordLine(words, a.minWords, a.maxWords).replace(" · ", ", ")} testID="task-text" />
              {patient ? <PatientFound found={patient} onSend={() => sendText(true)} /> : null}
            </>
          ) : null}
          {way === "link" ? (
            <>
              <Field label={a.kind === "linkedin" ? "Link to your LinkedIn post" : "Link"} hint="https://" value={link} keep={`${keep}:link`} onChange={(v) => { clean(); setLink(v); }} error={error} max={2000} testID="task-link" />
              {clipboard() ? (
                <Quiet icon="copy" onPress={() => void readClipboard().then((v) => (v.trim() ? setLink(v.trim()) : say("Nothing to paste. Copy the link first.")))}>
                  Paste
                </Quiet>
              ) : null}
            </>
          ) : null}
          {way === "file" ? (
            <>
              {files.map((f, i) => (
                <Row key={`${f.uri}${i}`} icon={/\.(jpe?g|png|webp|heic)$/i.test(f.name) ? "photo" : "paper"} title={f.name} sub={f.size ? `${(f.size / 1_000_000).toFixed(1)} MB` : undefined} end={pct === null ? <Quiet icon="cross" label={`Take out ${f.name}`} onPress={() => setFiles((x) => x.filter((_, k) => k !== i))}>Take out</Quiet> : undefined} />
              ))}
              {pct !== null ? <Sending pct={pct} /> : null}
              {room <= 0 ? <T tone="soft">You have sent as many files as this task takes. Take it back to change them.</T> : null}
              {files.length < room && pct === null ? (
                <>
                  {photos ? <PhotoPicker wide label={files.length ? "Photo of the next page" : "Photo of your written answer"} why="Lay the page flat, in good light. No patient’s name on it." onPick={(p) => add([{ uri: p.uri, name: `page-${files.length + 1}.${p.mimeType.includes("png") ? "png" : "jpg"}`, size: null }])} testID="task-photo" /> : null}
                  <Row icon="paper" title={files.length ? "Add another file" : "Choose a file"} sub={how} onPress={() => void addFiles()} testID="task-file" />
                </>
              ) : null}
              <Fault text={error} />
            </>
          ) : null}
          {way === "voice" ? (
            <>
              <Voice uri={voice} onDone={(u) => { clean(); job.current = newHandIn(); setVoice(u); }} />
              {pct !== null ? <Sending pct={pct} /> : null}
              <Fault text={error} />
            </>
          ) : null}
          {way === "quiz" ? <Quiz a={a} picks={picks} onPick={(i, p) => { clean(); setPicks((x) => x.map((o, k) => (k === i ? p : o))); }} error={error} /> : null}
          {again ? (
            <Quiet onPress={() => { clean(); setAgain(false); }}>Keep what I sent</Quiet>
          ) : null}
        </Group>
      ) : may ? (
        <Quiet icon="pen" onPress={() => { setFresh(false); if (a.kind === "quiz") setPicks((a.quiz ?? []).map(() => null)); setAgain(true); }} testID="task-change">
          {a.kind === "quiz" ? "Try again" : ways[0] === "file" && ways.length === 1 ? "Add a file" : "Send something else"}
        </Quiet>
      ) : null}
      {mayBack && !again ? (
        <Quiet icon="undo" needsNet onPress={() => setAsking(true)} testID="task-take-back">
          Take it back
        </Quiet>
      ) : null}
      <Confirm open={asking} onClose={() => setAsking(false)} title="Take it back?" yes="Take it back" no="Leave it" onYes={takeBack}>
        <T>Kavya does not see it any more, and you send it again when it is ready.</T>
      </Confirm>
      {/* Words and links are kept while they are typed; these are not. */}
      <AskLeave on={writing && (files.length > 0 || !!voice || picks.some((x) => x !== null))} home={back}>
        {pct !== null ? "It is still being sent. Stay until it says Sent." : "It is not sent yet, and what you chose here is not kept."}
      </AskLeave>
    </Screen>
  );
}

const Fault = ({ text }: { text: string | null }) =>
  text ? (
    <T tone="problem" accessibilityLiveRegion="polite">
      {text}
    </T>
  ) : null;

/** The bytes that are out, with the number in words. */
function Sending({ pct }: { pct: number }) {
  const { c } = useLook();
  return (
    <View style={{ gap: 6 }} accessible accessibilityRole="progressbar" accessibilityValue={{ now: pct, min: 0, max: 100 }} accessibilityLabel="Sending">
      <View style={{ height: 10, borderRadius: 3, backgroundColor: c.rest }}>
        <View style={{ height: 10, borderRadius: 3, width: `${pct}%`, backgroundColor: c.word }} />
      </View>
      <T v="small">{`Sending, ${pct} percent. Keep the app open.`}</T>
    </View>
  );
}

/** Where it stands: sent, accepted, to do again. With what Kavya wrote. */
function Standing({ a, now, fresh }: { a: Assignment; now: number; fresh: boolean }) {
  const s = a.submission;
  const state = taskState(a);
  const pill = statusPill(a, now);
  if (!s) return pill.label === "Not done" ? null : <Card tone="careful"><T v="bold">{pill.label}</T><T>Message Kavya if you still want to send it.</T></Card>;
  const marks = state === "accepted" || state === "returned" ? marksText(s.score, a.maxMarks) : null;
  const link = sentLink(s);
  return (
    <Card tone={state === "redo" || state === "rejected" ? "careful" : state === "accepted" ? "good" : undefined} gap={10} testID="task-standing">
      {fresh ? <Stamp>Sent</Stamp> : <Badge tone={state === "accepted" ? "good" : state === "redo" || state === "rejected" ? "careful" : "word"} icon={state === "sent" ? "clock" : undefined}>{pill.label}</Badge>}
      {state === "sent" ? <T>{`Kavya reads it.${s.submittedAt ? ` Sent ${ago(s.submittedAt).toLowerCase()}.` : ""}`}</T> : null}
      {marks ? <T v="h2">{marks}</T> : null}
      {s.quiz?.total ? <T v="h3">{`${s.quiz.right} of ${s.quiz.total} right`}</T> : null}
      {s.feedback && state !== "sent" ? <Said by="VIBHA wrote"><T v="read">{s.feedback}</T></Said> : null}
      {link ? <Link onPress={() => void openLink(link)}>Open what you sent</Link> : null}
      {!link && s.text && a.kind !== "quiz" ? <Said by="You sent"><SentText text={s.text} /></Said> : null}
      {s.files.map((f) => (
        <View key={f.id} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Icon name="paper" size="small" tone="soft" />
          <T flex>{f.name}</T>
        </View>
      ))}
      {s.hasAudio && !s.files.length ? <T>Your recording</T> : null}
      {s.earlierFiles?.length ? <EarlierTry files={s.earlierFiles} /> : null}
      <EarlierDecisions list={s.earlier} testID="task-earlier" />
      <Review s={s} a={a} now={now} />
    </Card>
  );
}

/** Files from before "Do it again", folded. They stay, and are not part of what is read now. */
function EarlierTry({ files }: { files: Submission["files"] }) {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Link onPress={() => setOpen(!open)} testID="task-earlier-try">
        {open ? "Hide the earlier try" : `Earlier try, ${files.length === 1 ? "1 file" : `${files.length} files`}`}
      </Link>
      {open
        ? files.map((f) => (
            <View key={f.id} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Icon name="paper" size="small" tone="soft" />
              <T flex tone="soft">{f.name}</T>
            </View>
          ))
        : null}
    </View>
  );
}

/** Whose words these are: his answer and the student's own text stand in one card. */
function Said({ by, children }: { by: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 2 }}>
      <T v="small">{by}</T>
      {children}
    </View>
  );
}

/** A long answer shows its beginning; one press shows it all. */
function SentText({ text }: { text: string }) {
  const [all, setAll] = React.useState(text.length < 320);
  return (
    <View style={{ gap: 8 }}>
      <T v="read">{all ? text : `${text.slice(0, 300).replace(/\s+\S*$/, "")} ...`}</T>
      {all ? null : <Link onPress={() => setAll(true)}>Read all of it</Link>}
    </View>
  );
}

/** Right answers only once no try is left (also when a server sends them too early). */
function Review({ s, a, now }: { s: Submission; a: Assignment; now: number }) {
  const list = s.quiz?.review;
  if (!list || !a.quiz?.length || mayChange(a, now)) return null;
  return (
    <View style={{ gap: 22, paddingTop: 8 }}>
      {a.quiz.map((x, i) => {
        const r = list.find((y) => y.id === x.id) ?? list[i];
        return r ? <Question key={x.id} small q={`${i + 1}. ${x.q}`} options={x.options} answer={r.answer} why={r.why} pick={r.picked ?? -1} onPick={() => undefined} seed={x.id} /> : null;
      })}
    </View>
  );
}

function Quiz({ a, picks, onPick, error }: { a: Assignment; picks: (number | null)[]; onPick: (i: number, p: number) => void; error: string | null }) {
  if (!a.quiz?.length) return <T tone="soft">These questions are not ready yet. You get a notice.</T>;
  return (
    <View style={{ gap: 26 }}>
      {a.quiz.map((q, i) => (
        <Open key={q.id} n={i + 1} q={q.q} options={q.options} seed={q.id} on={picks[i] ?? null} onPick={(p) => onPick(i, p)} />
      ))}
      <Fault text={error} />
    </View>
  );
}

/** A question that is only checked at the end. */
function Open({ n, q, options, seed, on, onPick }: { n: number; q: string; options: string[]; seed: string; on: number | null; onPick: (i: number) => void }) {
  const order = optionOrder(options, "none", seed);
  return (
    <View style={{ gap: 10 }}>
      <T v="bold">{`${n}. ${q}`}</T>
      <Choices items={order.map((i) => options[i]!)} on={on === null ? null : order.indexOf(on)} onChange={(at) => onPick(order[at]!)} label={q} />
    </View>
  );
}

/** What to do and how it is judged. */
function What({ a }: { a: Assignment }) {
  const prompts = (a.prompts ?? []).filter(Boolean);
  const part = (title: string, text: string | null | undefined) =>
    text ? (
      <View style={{ gap: 4 }}>
        <T v="label">{title}</T>
        <T v="read">{text}</T>
      </View>
    ) : null;
  if (!a.instructions && !a.objectives && !prompts.length && !a.guidelines && !a.rubric && !a.maxMarks) return null;
  return (
    <View style={{ gap: 16 }}>
      {part("What to do", a.instructions)}
      {part("What it is for", a.objectives)}
      {prompts.length ? (
        <View>
          <T v="label">Ideas to write about</T>
          <Lines items={prompts} icon="pen" />
        </View>
      ) : null}
      {part("Good to know", a.guidelines)}
      {part("How it is marked", a.rubric)}
      {a.maxMarks ? <T v="small">{`Out of ${a.maxMarks} marks`}</T> : null}
    </View>
  );
}

const LONGEST = 10 * 60;
/** We stop it ourselves just before the phone does: only our own stop keeps the recording. */
const STOP_AT_MS = (LONGEST - 1) * 1000;
/** A spoken answer. Our own page says why before the phone asks for the microphone. */
function Voice({ uri, onDone }: { uri: string | null; onDone: (uri: string | null) => void }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder, 250);
  const player = useAudioPlayer(uri ? { uri } : null);
  const heard = useAudioPlayerStatus(player);
  const [asking, setAsking] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const start = async (asked = false) => {
    setFault(null);
    if ((await permissions.read("microphone")) !== "granted") {
      if (!asked) return setAsking(true);
      if ((await permissions.request("microphone")) !== "granted") return setFault("The microphone is not allowed yet. Allow it in your phone’s settings.");
    }
    setAsking(false);
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record({ forDuration: LONGEST } as never);
      onDone(null);
    } catch {
      setFault("Recording could not start. Close other apps that use the microphone and try again.");
    }
  };
  const stop = async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    onDone(recorder.uri);
  };
  const full = rec.isRecording && (rec.durationMillis ?? 0) >= STOP_AT_MS;
  const stopNow = React.useRef(stop);
  React.useEffect(() => {
    stopNow.current = stop;
  });
  React.useEffect(() => {
    if (full) void stopNow.current();
  }, [full]);
  const secs = Math.floor((rec.durationMillis ?? 0) / 1000);
  return (
    <Card gap={14}>
      {asking ? (
        <>
          <T v="bold">May the app use your microphone?</T>
          <T>It listens only while you record this answer.</T>
          <Quiet icon="mic" onPress={() => void start(true)}>
            Yes, record
          </Quiet>
        </>
      ) : (
        <>
          <Huge>{clock(rec.isRecording ? secs : uri ? heard.duration : 0)}</Huge>
          <Quiet icon={rec.isRecording ? "pause" : "mic"} onPress={() => void (rec.isRecording ? stop() : start())} testID="record">
            {rec.isRecording ? "Stop" : uri ? "Record again" : "Record"}
          </Quiet>
          {uri && !rec.isRecording ? null : <T v="small">Up to 10 minutes</T>}
          {uri && !rec.isRecording ? (
            <Quiet icon={heard.playing ? "pause" : "play"} onPress={() => (heard.playing ? player.pause() : void player.seekTo(0).then(() => player.play()))}>
              {heard.playing ? "Pause" : "Listen to it"}
            </Quiet>
          ) : null}
        </>
      )}
      <Fault text={fault} />
    </Card>
  );
}
