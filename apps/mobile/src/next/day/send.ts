import { Directory, File, Paths } from "expo-file-system";
import { AppState, Platform } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api, onSignedOut, session } from "@/auth";
import { checkPdf, newPaperJob, type PaperJob } from "@/clinic/papers";
import { pickPdf } from "@/clinic/pick-pdf";
import { readMyVisits } from "@/clinic/requests";
import { caseNoOf, sendVisit, visitKeys, type CasePdf } from "@/clinic/visit-upload";
import { haptic } from "@/lib/haptics";
import type { PatientDetail } from "@/lib/patient-details";
import { patientOf } from "@/lib/patient-of";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { changed } from "@/next/connections";

/**
 * Case papers that can not get lost. The sending itself is today's (`sendVisit`, src/clinic/visit-upload.ts): one PDF
 * for each case, a finished file is never sent twice, a second try never makes a second paper. This file only keeps
 * things around it:
 *  - a chosen PDF is copied into the app at once, so it is still there after a restart;
 *  - without internet it waits here and goes by itself when the internet is back, the app is opened again or a
 *    minute has passed;
 *  - it goes on while the student opens other pages.
 * A file leaves this phone's store only when the server has said yes, the student takes it out, or logs out after a
 * warning (`forgetPapers`). When the account is signed out for another reason (opened on another phone, five wrong
 * PINs, the sign-in ran out) they stay here under that student's id: the same student finds them again, and the next
 * person on this phone never sees them, they are wiped then.
 */
export type PaperFile = { key: string; name: string; size: number | null; /** Our own copy, by its name: the folder of an iPhone app moves with every update. */ kept: string | null; uri: string; job: PaperJob } | { key: string; name: string; paperId: string };
export type Pack = {
  id: string;
  date: string;
  files: PaperFile[];
  /** draft: chosen, not sent. wait: no internet. stopped: the server said no, the student has to look. */
  state: "draft" | "wait" | "sending" | "stopped";
  /** 0 to 1. */
  share: number;
  error: string | null;
  /** Details of a patient that the server found, and in which case. */
  found: { what: PatientDetail[]; caseNo: number | null } | null;
  falseAlarm: boolean;
  /** The papers of this day that this phone knows Kavya has. Another one there was sent from another phone or the website. */
  had?: string[];
};
export const MAX_CASES = 20;
/** Not a "vibha.next." name: those are wiped at every sign-out (src/lib/sign-out-clean.ts). */
const KEY = "vibha.papers.v2";
type Saved = { user: string; packs: Record<string, Pack> };
type State = { packs: Record<string, Pack>; loaded: boolean; /** The last one that arrived: the full page after it. */ arrived: { id: string; cases: number } | null };
export const paperStore = createStore<State>({ packs: {}, loaded: false, arrived: null });

const folder = () => new Directory(Paths.document, "papers");
const uriOf = (f: Extract<PaperFile, { uri: string }>): string => (f.kept ? new File(folder(), f.kept).uri : f.uri);
const user = (): string | null => session.store.get().me?.id ?? null;
function keep(): void {
  const mine = user();
  // Before the saved ones are read nothing is written over them.
  if (mine && paperStore.get().loaded) void prefs.set(KEY, JSON.stringify({ user: mine, packs: paperStore.get().packs } satisfies Saved)).catch(() => undefined);
}
function put(id: string, patch: Partial<Pack>, save = true): void {
  const had = paperStore.get().packs[id];
  if (!had) return;
  paperStore.set((s) => ({ packs: { ...s.packs, [id]: { ...had, ...patch } } }));
  if (save) keep();
}
function forgetFile(f: PaperFile): void {
  if (!("uri" in f) || !f.kept) return;
  try {
    const x = new File(folder(), f.kept);
    if (x.exists) x.delete();
  } catch {
    /* gone already */
  }
}
export function dropPack(id: string): void {
  paperStore.get().packs[id]?.files.forEach(forgetFile);
  paperStore.set((s) => ({ packs: Object.fromEntries(Object.entries(s.packs).filter(([k]) => k !== id)) }));
  keep();
}

let reading: Promise<void> | null = null;
export function loadPapers(): Promise<void> {
  const mine = user();
  // Nobody is signed in yet: whose papers they are is not known.
  if (!mine) return Promise.resolve();
  reading ??= prefs
    .get(KEY)
    .then((raw) => {
      const had = raw ? (JSON.parse(raw) as Saved) : null;
      if (had && had.user !== mine) {
        Object.values(had.packs ?? {}).forEach((p) => p.files.forEach(forgetFile));
        void prefs.remove(KEY).catch(() => undefined);
      }
      const saved = had?.user === mine ? (had.packs ?? {}) : {};
      // The app was closed in the middle of it: it waits, and goes on where it stopped.
      for (const p of Object.values(saved)) if (p.state === "sending") p.state = "wait";
      paperStore.set((s) => ({ packs: { ...saved, ...s.packs }, loaded: true }));
    })
    .catch(() => paperStore.set({ loaded: true }));
  return reading;
}

/** Starts a pack for a day. `keepSent`: the files Kavya has already, when one of them is replaced. */
export function openPack(v: Pick<W.ClinicVisitCase, "assignmentId" | "date" | "files" | "state">, keepSent = false): void {
  if (!paperStore.get().loaded) return void loadPapers().then(() => (paperStore.get().loaded ? openPack(v, keepSent) : undefined));
  if (paperStore.get().packs[v.assignmentId]) return;
  const files: PaperFile[] = keepSent ? (v.files ?? []).map((f, i) => ({ key: f.paperId, name: f.name ?? `Case ${i + 1}.pdf`, paperId: f.paperId })) : [];
  paperStore.set((s) => ({ packs: { ...s.packs, [v.assignmentId]: { id: v.assignmentId, date: v.date, files, state: "draft", share: 0, error: null, found: null, falseAlarm: false, had: idsOf(v) } } }));
}
const idsOf = (v: Pick<W.ClinicVisitCase, "files"> | undefined): string[] => (v?.files ?? []).map((f) => f.paperId);
/**
 * The day changed at Kavya's while files stand here: papers of his list that are gone (he asked for new ones, or another
 * phone sent one) can not be sent again, so the one he has now takes its place, or the line goes. Own files stay.
 */
export function freshen(v: Pick<W.ClinicVisitCase, "assignmentId" | "files" | "state">): void {
  const p = paperStore.get().packs[v.assignmentId];
  if (!p || (p.state !== "draft" && p.state !== "stopped") || running.has(p.id)) return;
  const now = v.files ?? [];
  const own = p.files.some((f) => "uri" in f);
  if (!own && p.files.length && (v.state === "accepted" || v.state === "to_send")) return dropPack(p.id);
  const ids = new Set(now.map((f) => f.paperId));
  if (p.files.every((f) => "uri" in f || ids.has(f.paperId))) return;
  const files = p.files.flatMap((f, i): PaperFile[] => {
    if ("uri" in f || ids.has(f.paperId)) return [f];
    const is = now[i];
    return is && !p.files.some((x) => "paperId" in x && x.paperId === is.paperId) ? [{ key: is.paperId, name: is.name ?? `Case ${i + 1}.pdf`, paperId: is.paperId }] : [];
  });
  if (!files.length) return dropPack(p.id);
  put(p.id, { files: files.map((f, i) => (f === p.files[i] ? f : renamed(f))) });
}
/** An upload belongs to one case. A file that moves to another case gets a new name, or the server refuses it for good. */
const renamed = (f: PaperFile): PaperFile => {
  if (!("uri" in f)) return f;
  const job = newPaperJob();
  return { ...f, key: job.clientId, job };
};

/** Opens the phone's files and adds the PDF, or puts it in the place of `at`. Answers what is wrong, or null. */
export async function choosePdf(id: string, maxBytes: number, at?: number): Promise<string | null> {
  let f: Awaited<ReturnType<typeof pickPdf>>;
  try {
    // The web preview has no file chooser of a phone: it takes an invented PDF.
    f = Platform.OS === "web" && process.env.EXPO_PUBLIC_API_MODE === "mock" ? { uri: "mock://case.pdf", name: `Case papers ${1 + (paperStore.get().packs[id]?.files.length ?? 0)}.pdf`, size: 1_840_000, mimeType: "application/pdf" } : await pickPdf();
  } catch {
    return "Your files did not open. Try again.";
  }
  if (!f) return null;
  const bad = checkPdf(f, maxBytes);
  if (bad) return bad;
  const p = paperStore.get().packs[id];
  if (!p) return null;
  const twin = p.files.findIndex((x, i) => i !== at && "uri" in x && x.name === f.name && x.size === f.size);
  if (twin >= 0) return "You added this PDF already. Choose one PDF for each case.";
  const job = newPaperJob();
  let kept: string | null = null;
  try {
    if (Platform.OS !== "web") {
      folder().create({ intermediates: true, idempotent: true });
      const name = `${job.clientId.replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
      const copy = new File(folder(), name);
      await new File(f.uri).copy(copy);
      kept = copy.exists ? name : null;
    }
  } catch {
    // No room for a copy: the original is used, which works as long as the app stays open.
    kept = null;
  }
  const file: PaperFile = { key: job.clientId, name: f.name, size: f.size, kept, uri: f.uri, job };
  const now = paperStore.get().packs[id];
  if (!now) return null;
  const files = [...now.files];
  if (at !== undefined && files[at]) {
    forgetFile(files[at]);
    files[at] = file;
  } else files.push(file);
  put(id, { files, state: "draft", error: null, found: null, falseAlarm: false });
  haptic.select();
  return null;
}
export function takeOut(id: string, at: number): void {
  const p = paperStore.get().packs[id];
  if (!p || p.state === "sending") return;
  const f = p.files[at];
  // The last one out: nothing is chosen any more, and the page shows again what Kavya has.
  if (p.files.length <= 1) return dropPack(id);
  // The PDFs after it that Kavya has already belong to their own case and can not move up.
  if (p.files.some((x, i) => i > at && !("uri" in x))) return put(id, { error: "Take out the last case first, then choose the right PDF for each case that is left." });
  if (f) forgetFile(f);
  put(id, { files: p.files.flatMap((x, i) => (i === at ? [] : [i > at ? renamed(x) : x])), state: "draft", error: null, found: null });
}

const running = new Set<string>();
const again = new Map<string, { n: number; t: ReturnType<typeof setTimeout> | null }>();
/** The connection, or our server stumbling: it is tried again by itself. A plain no is not. */
const passing = (e: unknown) => !(e instanceof ApiFailure) || e.code === "network" || e.code === "server_error" || e.code === "unavailable" || e.code === "rate_limited" || e.status >= 500;

/** The account can not send at this moment (signed out, paused, an update): it waits and goes on once it is open again. */
const SHUT: readonly string[] = ["unauthenticated", "token_expired", "device_replaced", "device_required", "account_blocked", "account_expired", "upgrade_required", "photo_needed", "number_needed"];
const arrivedOf = (p: Pack | undefined): number => p?.files.filter((f) => "uri" in f && f.job.sent).length ?? 0;

/**
 * Papers that waited here must not take the place of papers sent since from another phone or the website: that is asked
 * first. Pressing Send again after it says that these are the right ones.
 */
async function notOverNewer(id: string): Promise<void> {
  const p = paperStore.get().packs[id];
  if (!p?.had) return;
  const v = readMyVisits(await api.get<unknown>("/clinic/opd/visits")).visits.find((x) => x.assignmentId === id);
  const known = new Set([...p.had, ...p.files.map((f) => ("uri" in f ? f.job.paperId : f.paperId))]);
  if (!v || idsOf(v).every((x) => known.has(x))) return;
  put(id, { had: idsOf(v) });
  throw new ApiFailure("conflict", "Papers for this day were already sent from another phone or the website. Send again only if these are the right ones.", 0);
}

async function run(id: string): Promise<void> {
  const p = paperStore.get().packs[id];
  if (!p || p.state === "draft" || p.state === "stopped" || running.has(id) || !p.files.length || !session.hasTokens()) return;
  if (netStore.get().offline) return put(id, { state: "wait" });
  if (Platform.OS !== "web" && p.files.some((f) => "uri" in f && !f.job.sent && !new File(uriOf(f)).exists)) return put(id, { state: "stopped", error: "A PDF is no longer on this phone. Take it out and choose it again." });
  running.add(id);
  put(id, { state: "sending", share: 0, error: null });
  let shown = 0;
  let there = arrivedOf(p);
  try {
    await notOverNewer(id);
    const pdfs = p.files.map((f): CasePdf => ("uri" in f ? { file: { uri: uriOf(f), name: f.name, size: f.size }, job: f.job } : { paperId: f.paperId }));
    const done = await sendVisit(
      id,
      pdfs,
      (share) => {
        const sent = arrivedOf(p);
        if (share - shown < 0.02 && share < 1 && sent === there) return;
        shown = share;
        there = sent;
        // `job.sent` of a finished file is saved too: after a restart it is not sent again.
        put(id, { share });
      },
      p.falseAlarm,
    );
    again.delete(id);
    dropPack(id);
    queryClient.setQueryData<W.ClinicMyVisitCases>(visitKeys.mine, (old) => (old ? { ...old, visits: old.visits.map((v) => (v.assignmentId === id ? done : v)) } : old));
    paperStore.set({ arrived: { id, cases: p.files.length } });
    haptic.success();
    changed("papers.send");
  } catch (e) {
    const found = patientOf(e);
    if (found) put(id, { state: "stopped", found: { what: found, caseNo: caseNoOf(e) }, error: null });
    else if (e instanceof ApiFailure && SHUT.includes(e.code)) put(id, { state: "wait" });
    else if (passing(e)) {
      put(id, { state: "wait" });
      const a = again.get(id) ?? { n: 0, t: null };
      if (a.t) clearTimeout(a.t);
      again.set(id, { n: a.n + 1, t: setTimeout(() => void run(id), Math.min(60_000, 4_000 * 2 ** a.n)) });
    } else {
      haptic.warn();
      put(id, { state: "stopped", error: messageOf(e) });
      // What Kavya has now, so the page can put it right (`freshen`).
      void queryClient.invalidateQueries({ queryKey: visitKeys.mine });
    }
  } finally {
    running.delete(id);
  }
}

/**
 * Send. Above the button stands: hide the patient's name, phone and address on every page. Pressing it says that this
 * was done, which is what the server asks for (`detailsRemoved`).
 */
export function sendPack(id: string, falseAlarm = false): void {
  const p = paperStore.get().packs[id];
  if (!p?.files.length) return;
  put(id, { state: "wait", falseAlarm: falseAlarm || p.falseAlarm, found: null, error: null });
  void run(id);
}
/** Stops waiting, so files can be changed. */
export function holdPack(id: string): void {
  const p = paperStore.get().packs[id];
  if (p && p.state === "wait" && !running.has(id)) put(id, { state: "draft" });
}
export const seenArrived = () => paperStore.set({ arrived: null });
/** Papers still on this phone that the student has already sent. */
export const waitingPapers = (): Pack[] => Object.values(paperStore.get().packs).filter((p) => p.state === "wait" || p.state === "sending");

async function goOn(): Promise<void> {
  await loadPapers();
  for (const p of waitingPapers()) void run(p.id);
}
// Once, when the app starts: by itself after the internet is back, the app is opened, or somebody signed in.
let wasOffline = netStore.get().offline;
netStore.subscribe(() => {
  const off = netStore.get().offline;
  if (wasOffline && !off) void goOn();
  wasOffline = off;
});
AppState.addEventListener("change", (s) => (s === "active" ? void goOn() : undefined));
let phase = session.store.get().phase;
session.store.subscribe(() => {
  const now = session.store.get().phase;
  if (now !== phase && now === "ready") void goOn();
  phase = now;
});
function reset(): void {
  for (const a of again.values()) if (a.t) clearTimeout(a.t);
  again.clear();
  reading = null;
  paperStore.set({ packs: {}, loaded: false, arrived: null });
}
/** PDFs on this phone that Kavya does not have yet, also those only chosen. Read before logging out. */
export async function unsentPapers(): Promise<number> {
  await loadPapers();
  return Object.values(paperStore.get().packs).reduce((n, p) => n + p.files.filter((f) => "uri" in f).length, 0);
}
/** Logging out on purpose, after the warning: nothing of the papers stays on this phone. */
export function forgetPapers(): void {
  Object.values(paperStore.get().packs).forEach((p) => p.files.forEach(forgetFile));
  void prefs.remove(KEY).catch(() => undefined);
  reset();
}
onSignedOut(reset);
