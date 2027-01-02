"use client";

import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { byName } from "@/lib/admin/find";
import { PATIENT_DETAILS, cases, dayShort } from "@/components/clinic/format";
import { WhichCases, wrongOf } from "./which-cases";
import type { ClinicAdminDayReachedBody, ClinicAdminDayTaps, ClinicAdminDayUndoResult, ClinicBulkUndoBody, ClinicCaseFile, ClinicOpdFileLink, ClinicVisitDecideBody, ClinicVisitDecideResult } from "@/lib/app-api/contract";
import type { ClinicAttendanceCsv, ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicLiveAttendance } from "@/lib/clinic/types";
import { localDate } from "@/lib/clinic/time";
import { goneStand, opdStand, tapLine } from "@/lib/clinic/opd-stand";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Ask } from "../../_v2/ask";
import { Empty, Field, Notice, Status, btn, control, link as linkClass, rowList } from "../../_v2/kit";
import { AGAIN_REASONS } from "@/lib/admin/decision-words";
import { PaperReasons } from "./paper-reasons";
import { NoCaseLines } from "./no-case-lines";
import { NO_CASE_WORDS } from "@/lib/clinic/opd-day";
import { MoreMenu } from "../../_v2/more-menu";
import { STAND_TONE, StandWord } from "./opd-stand";
import { useNowMinute, usePress } from "./attendance-tools";
import { PdfDesk, filesOf, nextWaiting, sentWords, stepFrom, useDeskKeys, useDeskWide } from "./opd-pdf-desk";
import { clock12 } from "./teams-logic";
import { cn } from "@/lib/utils";
import { useFresh } from "@/components/live/use-fresh";
import { openFile } from "@/lib/open-file";

/**
 * One OPD session, one place (owner, 23 Dec 2026). A student sends the day's
 * cases as one PDF, and that asks for attendance. A row opens to read them,
 * the first that waits by itself. Accept makes them present and counts the
 * cases; Accept all is under the three dots. Send back asks what to fix. Marking by hand (Present without a PDF, Absent,
 * Everyone came) is the backup, on this same page. Nobody is absent by silence.
 */

/** The open row was pressed shut. */
const SHUT = "-";
/** A row that opened by itself takes no Accept for this long: a quick second tap was meant for the one before. */
const JUST_OPENED_MS = 800;
/** Read only in taps and effects, never while drawing. */
const clockNow = (): number => Date.now();
type Mark = "present" | "absent" | "none";
export const markOfRow = (r: Pick<ClinicAttendanceRow, "inAt" | "markedAbsent">): Mark => (r.inAt ? "present" : r.markedAbsent ? "absent" : "none");

/** On approved leave or an approved day off. */
const leave = (r: ClinicAttendanceRow) => r.status === "on_leave" && !r.missedOpd;
/** On leave and not marked: left as they are unless the admin chooses to mark that one student anyway. */
const away = (r: ClinicAttendanceRow) => leave(r) && markOfRow(r) === "none" && r.visit?.state !== "waiting";
const waits = (r: ClinicAttendanceRow) => r.visit?.state === "waiting" && Boolean(r.visit.paperId);
/** Cases the admin approved, that count now. */
const approved = (r: ClinicAttendanceRow) => r.visit?.state === "accepted" && Boolean(r.visit.cases || r.visit.noCase);

/** "3 of 4 present. 1 to check. 1 not sent yet." */
export function cameLine(rows: readonly ClinicAttendanceRow[]): string {
  const due = rows.filter((r) => !away(r));
  const n = (f: (r: ClinicAttendanceRow) => boolean) => due.filter(f).length;
  const ask = n(waits);
  const left = n((r) => markOfRow(r) === "none" && !waits(r) && !approved(r));
  return `${n((r) => markOfRow(r) === "present")} of ${due.length} present.${ask ? ` ${ask} to check.` : ""}${left ? ` ${left} not sent yet.` : ""}`;
}

/** " 1 on approved leave was left as it is." */
export const leaveLine = (n: number) => (n ? ` ${n} on approved leave ${n === 1 ? "was" : "were"} left as ${n === 1 ? "it is" : "they are"}.` : "");

type Day = { /** The OPD has ended. */ over: boolean; cancelled?: boolean; taps?: ClinicAdminDayTaps | null };
/** What a row says, in one or two words: a PDF that waits for the admin first, else where the student stands (opd-stand.ts). */
export function standOf(r: ClinicAttendanceRow, day: Day): { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" } {
  if (waits(r)) return { text: r.visit?.noCase ? "No case" : "Cases sent", tone: "info" };
  const m = markOfRow(r);
  if (m === "none" && !away(r) && !day.cancelled) {
    if (r.visit?.state === "sent_back") return { text: "Sent back", tone: "warn" };
    if (approved(r)) return { text: "Counted, not marked", tone: "warn" };
  }
  const s = opdStand({ ...day, came: m === "present", leave: away(r), absent: m === "absent" || r.status === "absent" });
  return { text: s.word, tone: STAND_TONE[s.kind] };
}

type Props = {
  first: ClinicLiveAttendance;
  sessionId: string;
  canWrite: boolean;
  /** May approve cases: the Super Admin, and staff with that permission. */
  canApprove?: boolean;
  bulk: (sessionId: string, body: ClinicBulkMarkBody | ClinicBulkUndoBody) => Promise<Res<ClinicBulkMarkResult>>;
  csv: (sessionId: string) => Promise<Res<ClinicAttendanceCsv>>;
  load?: (sessionId: string) => Promise<Res<ClinicLiveAttendance>>;
  /** Marks "has reached" for a student today (`back`: takes it back). Information only, never attendance. */
  reached?: (body: ClinicAdminDayReachedBody, back: boolean) => Promise<Res<ClinicAdminDayUndoResult>>;
  decide?: (paperId: string, body: ClinicVisitDecideBody) => Promise<Res<ClinicVisitDecideResult>>;
  link?: (paperId: string) => Promise<Res<ClinicOpdFileLink>>;
  otherHref?: string;
};
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
type Asking = { title: string; body: string; confirm: string; go: () => void };

export function OpdAttendance({ first, sessionId, canWrite, canApprove = canWrite, bulk, csv, load, reached, decide, link, otherHref }: Props) {
  const [d, setD] = useFresh(first);
  const { busy, press } = usePress();
  const clock = useNowMinute();
  const today = localDate(clock);
  const s = d.session;
  const rows = [...d.rows].sort((a, b) => Number(waits(b)) - Number(waits(a)) || byName(a, b));
  // The list as it stands now, for a decision that comes back after others were saved.
  const latest = React.useRef(rows);
  React.useEffect(() => {
    latest.current = rows;
  });
  const cancelled = s.status === "cancelled";
  const early = s.date > today;
  const write = canWrite && !cancelled && !early;
  const over = s.date < today;
  const ended = Date.parse(`${s.date}T${s.end.slice(0, 5)}:00+05:30`) <= clock;
  const tapsOf = (r: ClinicAttendanceRow) => d.life?.people[r.userId]?.day ?? null;
  const dayOf = (r: ClinicAttendanceRow): Day => ({ over: ended, cancelled, taps: tapsOf(r) });
  const [ask, setAsk] = React.useState<Asking | null>(null);
  /** An approved student is marked Absent: what happens to the cases. */
  const [cut, setCut] = React.useState<ClinicAttendanceRow | null>(null);
  const [back, setBack] = React.useState<string | null>(null);
  /** Remove and ask again: whose PDFs. */
  const [again, setAgain] = React.useState<ClinicAttendanceRow | null>(null);
  // 1280px and up: the chosen student's PDF sits beside the names.
  const wide = useDeskWide() && Boolean(link);
  const [chosen, setChosen] = React.useState<string | null>(null);
  /** The row the admin opened with a tap or a key, until it is open. */
  const byTap = React.useRef<string | null>(null);
  const choose = (id: string) => {
    byTap.current = id;
    setChosen(id);
  };
  /** The row that opened by itself, and since when it stands still. */
  const alone = React.useRef<{ id: string; at: number } | null>(null);
  /** Students whose decision is being saved. On a computer only those rows lock. */
  const [saving, setSaving] = React.useState<ReadonlyMap<string, ClinicVisitDecideBody["decision"]>>(new Map());
  const savingNow = React.useRef(new Map<string, ClinicVisitDecideBody["decision"]>());
  const locked = busy !== null || (!wide && saving.size > 0);
  const rowLocked = (id: string) => locked || saving.has(id);
  const sessionLocked = busy !== null || saving.size > 0;

  /* ------------------------------------------------ approve, send back */

  // Two rows can be saved at once: an older answer never lands over a newer one.
  const turn = React.useRef(0);
  const reload = async () => {
    const mine = ++turn.current;
    const r = load ? await load(sessionId).catch(() => LOST) : LOST;
    if (r.ok && mine === turn.current) setD(r.data);
  };
  const one = (r: ClinicAttendanceRow, body: ClinicVisitDecideBody) => (decide && r.visit?.paperId ? decide(r.visit.paperId, body).catch(() => LOST) : Promise.resolve(LOST));
  const approveBody = (r: ClinicAttendanceRow): ClinicVisitDecideBody => ({ decision: "accept", ...(r.visit?.cases == null ? {} : { cases: r.visit.cases }), ...(r.visit?.files.length ? { papers: r.visit.files.map((f) => f.paperId) } : {}), ...(canWrite && markOfRow(r) === "absent" ? { present: true as const } : {}) });
  const act = (r: ClinicAttendanceRow, body: ClinicVisitDecideBody, undo = true) => void decideOne(r, body, undo);
  async function decideOne(r: ClinicAttendanceRow, body: ClinicVisitDecideBody, undo: boolean) {
    const now = savingNow.current;
    if (busy !== null || now.has(r.userId) || (!wide && now.size)) return;
    now.set(r.userId, body.decision);
    byTap.current = null;
    setSaving(new Map(now));
    try {
      const x = await one(r, body);
      if (!x.ok) return void toast.error(wide ? `${r.name ?? "Student"}: ${x.error}` : x.error);
      setBack((b) => (b === r.userId || !wide ? null : b));
      // The next one opens by itself, unless the admin has moved on already.
      if (body.decision === "accept" || body.decision === "send_back") setChosen((c) => ((c ?? currentId) === r.userId ? nextWaiting(latest.current, r.userId, now) : c));
      await reload();
      toast.success(`${r.name ?? "Student"}: ${x.data.message}`, undo ? { duration: 8000, action: { label: "Take it back", onClick: () => act(r, { decision: "take_back" }, false) } } : undefined);
    } finally {
      now.delete(r.userId);
      // On a phone the rows have just moved under the finger.
      if (!wide && alone.current) alone.current.at = clockNow();
      setSaving(new Map(now));
    }
  }
  const approve = (r: ClinicAttendanceRow) => {
    if (alone.current?.id === r.userId && clockNow() - alone.current.at < JUST_OPENED_MS) return;
    if (markOfRow(r) === "absent")
      setAsk({ title: `You marked ${r.name ?? "this student"} absent`, body: canWrite ? "Accept makes them present and counts the cases." : "Accept counts the cases. The Absent stays: only the Super Admin changes it.", confirm: "Accept", go: () => act(r, approveBody(r)) });
    else act(r, approveBody(r));
  };
  const toApprove = rows.filter((r) => waits(r) && markOfRow(r) !== "absent");
  const several = async (list: ClinicAttendanceRow[], body: (r: ClinicAttendanceRow) => ClinicVisitDecideBody) => {
    const done: ClinicAttendanceRow[] = [];
    const failed: string[] = [];
    for (const r of list) {
      const x = await one(r, body(r));
      if (x.ok) done.push(r);
      else failed.push(`${r.name ?? "Student"}: ${x.error}`);
    }
    await reload();
    return { done, failed };
  };
  const approveAll = () =>
    void press("approve-all", async () => {
      const { done, failed } = await several(toApprove, approveBody);
      if (done.length)
        toast.success(`${done.length} accepted. They are present and their cases count.`, {
          duration: 8000,
          action: {
            label: "Undo",
            onClick: () =>
              void press("undo", async () => {
                const u = await several(done, () => ({ decision: "take_back" }));
                toast(u.failed.length ? u.failed.join(" ") : "Undone. They wait for you again.");
              }),
          },
        });
      if (failed.length) toast.error(failed.join(" "));
    });
  /** The student on the right: the one chosen, else the first who waits. */
  const current = wide ? (rows.find((r) => r.userId === chosen && filesOf(r).length) ?? rows.find((r) => waits(r) && filesOf(r).length) ?? null) : null;
  const currentId = current?.userId ?? null;
  const late = (r: ClinicAttendanceRow) => write && over && !waits(r) && markOfRow(r) === "none" && !approved(r) && !away(r);
  /** The one open row: the one pressed, else the first who waits. */
  const openId = wide ? currentId : chosen === SHUT ? null : (rows.find((r) => r.userId === chosen && (waits(r) || late(r))) ?? rows.find(waits))?.userId ?? null;
  const wasOpen = React.useRef(openId);
  React.useLayoutEffect(() => {
    if (openId === wasOpen.current) return;
    wasOpen.current = openId;
    alone.current = openId && byTap.current !== openId ? { id: openId, at: clockNow() } : null;
    byTap.current = null;
  }, [openId]);
  useDeskKeys(wide, (dir) => {
    const to = stepFrom(rows, currentId, dir);
    if (to) choose(to);
  });
  const open = async (paperId: string | null | undefined) => {
    if (!paperId || !link) return;
    await openFile(async () => {
      const r = await link(paperId).catch(() => LOST);
      if (r.ok) return r.data.url;
      toast.error(r.error);
      return null;
    });
  };

  /* --------------------------------------------- by hand, the backup */

  const call = async (body: ClinicBulkMarkBody | ClinicBulkUndoBody) => {
    const r = await bulk(sessionId, body).catch(() => LOST);
    if (!r.ok) {
      toast.error(r.error);
      return null;
    }
    turn.current++;
    // What the students said is not part of this answer: it stays as it is.
    setD((had) => ({ ...r.data.live, life: r.data.live.life ?? had.life }));
    return r.data;
  };
  /** The server puts back exactly what that press replaced; a mark made or changed since stays. */
  const undo = (undoId: string) =>
    void press("undo", async () => {
      const r = await call({ action: "undo", undoId });
      if (r) toast.success(r.changed ? "Undone." : "Nothing to undo. The marks have changed since.");
    });
  const mark = (list: ClinicAttendanceRow[], to: "present" | "absent", key: string, said: string, overrideLeave = false) =>
    void press(key, async () => {
      const r = await call({ userIds: list.map((x) => x.userId), action: to, ...(overrideLeave ? { overrideLeave: true } : {}) });
      if (!r) return;
      const id = r.undoId;
      if (id) toast.success(`${said}${leaveLine(r.onLeave?.length ?? 0)}`, { duration: 8000, action: { label: "Undo", onClick: () => undo(id) } });
      else toast(`Nothing changed.${leaveLine(r.onLeave?.length ?? 0)}`);
    });
  const clear = (r: ClinicAttendanceRow) =>
    void press(`${r.userId}:clear`, async () => {
      const x = await call({ userIds: [r.userId], action: "clear" });
      if (x) toast(x.changed ? `${r.name ?? "The student"} is not marked now.` : "Nothing changed. The mark was already different.");
    });
  // Before the start time every mark asks once. At normal times nothing asks.
  const mayAsk = (go: () => void) => (Date.parse(`${s.date}T${s.start.slice(0, 5)}:00+05:30`) > clock ? setAsk({ title: `It starts at ${clock12(s.start)}. Mark now?`, body: "This OPD has not started yet. You can also mark it later.", confirm: "Mark now", go }) : go());
  const byHand = (r: ClinicAttendanceRow, to: "present" | "absent") => {
    const name = r.name ?? "Student";
    // Accepted without a case: there are no cases to ask about, only the day to take back.
    if (to === "absent" && approved(r) && r.visit?.noCase && canApprove) return act(r, { decision: "absent" }, false);
    if (to === "absent" && approved(r)) return setCut(r);
    mayAsk(() => mark([r], to, `${r.userId}:${to}`, `${name} is marked ${to}.`, leave(r)));
  };
  const cohortId = s.cohortIds?.[0];
  /** In the list at once, from the server's own answer. */
  const reach = (r: ClinicAttendanceRow, back: boolean) =>
    void press(`${r.userId}:reached`, async () => {
      if (!reached || !cohortId) return;
      const x = await reached({ cohortId, userId: r.userId, date: s.date }, back).catch(() => LOST);
      if (!x.ok) return void toast.error(x.error);
      setD((had) => (had.life ? { ...had, life: { ...had.life, people: { ...had.life.people, [r.userId]: { ...had.life.people[r.userId], day: x.data.day } } } } : had));
      toast.success(back ? `Reached is taken back for ${r.name ?? "the student"}.` : `${r.name ?? "The student"} has reached.`, back ? undefined : { duration: 8000, action: { label: "Undo", onClick: () => reach(r, true) } });
    });
  const mayReach = (r: ClinicAttendanceRow) => write && Boolean(reached && cohortId && d.life?.dayReady) && s.date === today && !away(r);
  const unmarked = rows.filter((r) => !leave(r) && markOfRow(r) !== "present" && !waits(r));
  const download = () =>
    void press("csv", async () => {
      const r = await csv(sessionId).catch(() => LOST);
      if (!r.ok) return void toast.error(r.error);
      const url = URL.createObjectURL(new Blob([r.data.csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = r.data.filename;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

  return (
    <section aria-label="OPD attendance" className="flex min-w-0 flex-col gap-4">
      {cancelled ? <Notice>This OPD was cancelled.</Notice> : null}
      {early ? <Notice>You can mark this OPD on {dayShort(s.date)}.</Notice> : null}
      <div className="flex min-w-0 items-start justify-between gap-3">
        <p role="status" className="min-w-0 flex-1 py-2 type-h3 type-num">
          {cameLine(rows)}
        </p>
        <span className="shrink-0">
          <MoreMenu
            label="More for this session"
            disabled={sessionLocked}
            items={[
              canApprove && toApprove.length > 1 && { label: `Accept all ${toApprove.length}`, meta: "They are present and their cases count", onSelect: approveAll },
              write && unmarked.length > 0 && {
                label: `Everyone came${s.kind === "opd_morning" ? ", morning" : s.kind === "opd_evening" ? ", evening" : ""}`,
                meta: "Marks the rest present without a PDF",
                onSelect: () => mayAsk(() => mark(unmarked, "present", "all", "Everyone is marked present.")),
              },
              { label: "Download the list", onSelect: download },
            ]}
          />
        </span>
      </div>
      {rows.some((r) => waits(r) && !r.visit?.noCase) ? <p className="type-small text-muted-foreground">{PATIENT_DETAILS.check}</p> : null}
      <div className={cn("min-w-0", current && "xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] xl:items-start xl:gap-8")}>
      {rows.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {rows.map((r) => {
            const now = markOfRow(r);
            const name = r.name ?? "Student";
            const v = r.visit;
            const stand = standOf(r, dayOf(r));
            const said = tapLine(tapsOf(r));
            const files = filesOf(r);
            const lock = rowLocked(r.userId);
            const here = r.userId === currentId;
            const canCut = write && now !== "absent";
            const opens = wide ? files.length > 0 || late(r) : waits(r) || late(r);
            const isOpen = (wide && late(r) ? chosen : openId) === r.userId;
            return (
              <li key={r.userId} aria-current={here ? "true" : undefined} className={cn("flex min-w-0 flex-col gap-3 py-3", wide && "px-3", here && "bg-[var(--ds-tint)] shadow-[inset_3px_0_0_var(--link)]")}>
                <div className="flex min-h-11 min-w-0 items-center justify-between gap-3">
                  <RowName opens={opens} open={isOpen} onPress={() => choose(isOpen && !wide ? SHUT : r.userId)}>
                    <span className="type-body font-semibold [overflow-wrap:anywhere]">{name}</span>
                    <span className="type-small text-muted-foreground type-num">{[r.roll, v?.noCase ? (r.roll ? NO_CASE_WORDS.admin.toLowerCase() : NO_CASE_WORDS.admin) : v?.cases ? sentWords(v.cases, files.length) : now === "present" && v?.state === "to_send" ? "Cases not sent" : null].filter(Boolean).join(", ")}</span>
                    {said && said !== stand.text ? <span className="type-small text-muted-foreground type-num">{said}</span> : null}
                  </RowName>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="flex flex-col items-end">
                      <Status tone={stand.tone}>{stand.text}</Status>
                      {waits(r) && now === "absent" ? <Status tone="alert">Marked absent</Status> : null}
                    </span>
                    <MoreMenu
                      label={`More for ${name}`}
                      disabled={lock}
                      items={[
                        ...(waits(r) ? [] : files.map((f, i) => ({ label: files.length > 1 ? `Case ${f.caseNo ?? i + 1}` : "Open PDF", onSelect: () => (wide ? choose(r.userId) : open(f.paperId)) })).slice(0, wide ? 1 : files.length)),
                        canApprove && v?.paperId && approved(r) && { label: "Take it back", meta: "It waits for you again", onSelect: () => act(r, { decision: "take_back" }, false) },
                        canApprove && v?.paperId && v.state === "sent_back" && { label: "Take back", meta: "It waits for you again", onSelect: () => act(r, { decision: "take_back" }, false) },
                        canApprove && Boolean(v?.paperId) && !v?.noCase && { label: "Remove PDFs, ask again", meta: "The student is told, also by email", onSelect: () => setAgain(r) },
                        mayReach(r) && !d.life?.reachedOff && !tapsOf(r)?.reached && { label: "Has reached", meta: "Only information, never attendance", onSelect: () => reach(r, false) },
                        mayReach(r) && Boolean(tapsOf(r)?.reached) && { label: "Take back reached", onSelect: () => reach(r, true) },
                        write && now !== "present" && { label: "Present without a PDF", onSelect: () => byHand(r, "present") },
                        write && now !== "none" && !approved(r) && { label: "Take the mark away", onSelect: () => clear(r) },
                        canCut && { label: "Absent", danger: true, onSelect: () => byHand(r, "absent") },
                      ]}
                    />
                  </span>
                </div>
                {v?.same ? <Status tone="warn">{v.same}</Status> : null}
                {v?.noCase && v.state !== "accepted" ? <NoCaseLines note={v.noCase.note} reachedAt={d.life?.dayReady && !tapsOf(r)?.reached ? null : undefined} /> : null}
                {v?.state === "sent_back" && v.note ? <p className="type-small [overflow-wrap:anywhere]">To fix: {v.note}</p> : null}
                {!isOpen && !(waits(r) && v?.noCase) ? null : waits(r) && (!wide || v?.noCase) ? (
                  back === r.userId ? (
                    <SendBack plain={Boolean(v?.noCase)} date={s.date} files={files} busy={lock} onCancel={() => setBack(null)} onSend={(note, wrong) => act(r, { decision: "send_back", note, ...wrongOf(wrong) })} />
                  ) : (
                    <span className="flex flex-wrap gap-2">
                      {files.map((f, i) => (
                        <button key={f.paperId} type="button" className={btn.quiet} title={f.name ?? undefined} aria-label={`Open the PDF of ${name}`} onClick={() => void open(f.paperId)}>
                          {files.length > 1 ? `Case ${f.caseNo ?? i + 1}` : "Open PDF"}
                        </button>
                      ))}
                      {canApprove ? (
                        <>
                          <button type="button" className={btn.primary} disabled={lock} aria-busy={saving.get(r.userId) === "accept"} aria-label={`Accept ${name}`} onClick={() => approve(r)}>
                            {saving.get(r.userId) === "accept" ? "Accepting" : "Accept"}
                          </button>
                          <button type="button" className={btn.ghost} disabled={lock} aria-label={`Send back to ${name}`} onClick={() => { choose(r.userId); setBack(r.userId); }}>
                            Send back
                          </button>
                        </>
                      ) : null}
                    </span>
                  )
                ) : late(r) ? (
                  <span role="group" aria-label={`Mark ${name}`} className="flex flex-wrap gap-2">
                    <button type="button" className={btn.quiet} disabled={sessionLocked} onClick={() => byHand(r, "present")}>
                      Present without a PDF
                    </button>
                    <button type="button" className={btn.quiet} disabled={sessionLocked} onClick={() => byHand(r, "absent")}>
                      Absent
                    </button>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No students have this OPD day.</Empty>
      )}
      {current && link ? (
        <PdfDesk
          key={current.userId}
          name={current.name ?? "Student"}
          detail={[current.roll, current.visit?.cases ? sentWords(current.visit.cases, filesOf(current).length) : null, standOf(current, dayOf(current)).text].filter(Boolean).join(", ")}
          files={filesOf(current)}
          link={link}
          onNewTab={(id) => void open(id)}
        >
          {!canApprove || !waits(current) ? null : back === current.userId ? (
            <SendBack date={s.date} files={filesOf(current)} busy={rowLocked(current.userId)} onCancel={() => setBack(null)} onSend={(note, wrong) => act(current, { decision: "send_back", note, ...wrongOf(wrong) })} />
          ) : (
            <span className="flex flex-wrap gap-2">
              <button type="button" className={btn.primary} disabled={rowLocked(current.userId)} aria-busy={saving.get(current.userId) === "accept"} onClick={() => approve(current)}>
                {saving.get(current.userId) === "accept" ? "Accepting" : "Accept"}
              </button>
              <button type="button" className={btn.quiet} disabled={rowLocked(current.userId)} onClick={() => { choose(current.userId); setBack(current.userId); }}>
                Send back
              </button>
            </span>
          )}
        </PdfDesk>
      ) : null}
      </div>
      {d.life?.gone?.length ? (
        <section aria-labelledby="opd-gone" className="flex min-w-0 flex-col gap-1">
          <h2 id="opd-gone" className="type-h3">
            Was planned for this day
          </h2>
          <ul className={rowList}>
            {d.life.gone.map((g) => (
              <li key={g.userId} className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-1.5">
                <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">{g.name ?? "A student"}</span>
                <StandWord stand={goneStand(g.to)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {otherHref ? (
        <Link href={otherHref} className={`${linkClass} inline-flex min-h-11 items-center self-start type-small`}>
          Other OPD sessions
        </Link>
      ) : null}
      <Ask
        open={ask !== null}
        title={ask?.title ?? ""}
        body={ask?.body ?? ""}
        confirm={ask?.confirm ?? "Mark now"}
        onConfirm={() => {
          const go = ask?.go;
          setAsk(null);
          go?.();
        }}
        onClose={() => setAsk(null)}
      />
      <Dialog open={cut !== null} onOpenChange={(o) => !o && setCut(null)}>
        {cut ? (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Take the cases back too?</DialogTitle>
              <DialogDescription>
                {cut.name ?? "This student"} has {cases(cut.visit?.cases ?? 0)} counted for this day.{cut.visit?.paperId ? "" : " They were written by hand: correct them on the student's page."}
              </DialogDescription>
            </DialogHeader>
            <span className="flex flex-col gap-2">
              {cut.visit?.paperId && canApprove ? (
                <button type="button" className={btn.danger} disabled={busy !== null} onClick={() => { const r = cut; setCut(null); act(r, { decision: "absent" }, false); }}>
                  Absent, take the cases back
                </button>
              ) : null}
              <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => { const r = cut; setCut(null); mark([r], "absent", `${r.userId}:absent`, `${r.name ?? "Student"} is marked absent. The cases still count.`, leave(r)); }}>
                Absent, keep the cases
              </button>
              <button type="button" className={btn.ghost} onClick={() => setCut(null)}>
                Cancel
              </button>
            </span>
          </DialogContent>
        ) : null}
      </Dialog>
      <Dialog open={again !== null} onOpenChange={(o) => !o && setAgain(null)}>
        {again ? (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove the PDFs of {again.name ?? "this student"}?</DialogTitle>
            </DialogHeader>
            {approved(again) ? <p className="type-small">This day is accepted. Its cases and the attendance it gave are taken back too.</p> : null}
            <SendBack
              again
              date={s.date}
              busy={rowLocked(again.userId)}
              onCancel={() => setAgain(null)}
              onSend={(note) => {
                act(again, { decision: "ask_again", note }, false);
                setAgain(null);
              }}
            />
          </DialogContent>
        ) : null}
      </Dialog>
    </section>
  );
}

/** The name of a row. It opens the row when there is something to do in it. */
function RowName({ opens, open, onPress, children }: { opens: boolean; open: boolean; onPress: () => void; children: React.ReactNode }) {
  const box = "flex min-w-0 flex-1 flex-col text-left";
  return opens ? (
    <button type="button" aria-expanded={open} onClick={onPress} className={cn(box, "-mx-2 min-h-11 cursor-pointer justify-center rounded-lg px-2 outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring")}>
      {children}
    </button>
  ) : (
    <span className={box}>{children}</span>
  );
}

const ASK_AGAIN = "Please send one clear PDF for each case.";
function SendBack({ plain = false, again = false, date, files = [], busy, onCancel, onSend }: { /** No PDF was sent, so the ready reasons about one do not fit. */ plain?: boolean; /** The OPD day, named in the sentence. */ date: string; files?: readonly ClinicCaseFile[]; /** Remove and ask again, instead of Send back. */ again?: boolean; busy: boolean; onCancel: () => void; onSend: (note: string, wrong: string[]) => void }) {
  const [note, setNote] = React.useState(again ? ASK_AGAIN : "");
  const [wrong, setWrong] = React.useState<string[]>([]);
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <form
      className="flex min-w-0 flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!note.trim()) return setErr("Write what the student has to fix.");
        onSend(note.trim(), wrong);
      }}
    >
      {again ? (
        <div role="group" aria-label="Ready reasons" className="flex min-w-0 flex-wrap gap-1.5">
          {AGAIN_REASONS.map((r) => (
            <button key={r.word} type="button" disabled={busy} aria-pressed={note === r.say} className={btn.quiet} onClick={() => { setErr(null); setNote(r.say); }}>
              {r.word}
            </button>
          ))}
        </div>
      ) : plain ? null : (
        <PaperReasons date={date} note={note} disabled={busy} onNote={(t) => { setErr(null); setNote(t); }} />
      )}
      <Field label={again || plain ? "Why? The student sees this" : "What to fix"}>
        <input autoFocus value={note} maxLength={500} onChange={(e) => { setErr(null); setNote(e.target.value); }} className={control} />
      </Field>
      <WhichCases files={files} wrong={wrong} onChange={setWrong} />
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      <span className="flex gap-2">
        <button type="submit" disabled={busy} className={btn.ink}>
          {again ? "Remove and ask again" : "Send back"}
        </button>
        <button type="button" disabled={busy} className={btn.ghost} onClick={onCancel}>
          Cancel
        </button>
      </span>
    </form>
  );
}
