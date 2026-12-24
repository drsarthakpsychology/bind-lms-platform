"use client";

import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { byName } from "@/lib/admin/find";
import { PATIENT_DETAILS, cases, dayShort } from "@/components/clinic/format";
import type { ClinicBulkUndoBody, ClinicOpdFileLink, ClinicVisitDecideBody, ClinicVisitDecideResult } from "@/lib/app-api/contract";
import type { ClinicAttendanceCsv, ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicLiveAttendance } from "@/lib/clinic/types";
import { localDate } from "@/lib/clinic/time";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Ask } from "../../_v2/ask";
import { Empty, Field, Notice, Status, btn, control, link as linkClass } from "../../_v2/kit";
import { MoreMenu } from "../../_v2/more-menu";
import { useNowMinute, usePress } from "./attendance-tools";
import { clock12 } from "./teams-logic";

/**
 * One OPD session, one place (owner, 23 Dec 2026). A student sends the day's
 * cases as one PDF, and that asks for attendance. Approve makes them present
 * and counts the cases, in one tap; Approve all does it for the session. Send
 * back asks what to fix. Marking by hand (Present without a PDF, Absent,
 * Everyone came) is the backup, on this same page. Nobody is absent by silence.
 */

type Mark = "present" | "absent" | "none";
export const markOfRow = (r: Pick<ClinicAttendanceRow, "inAt" | "markedAbsent">): Mark => (r.inAt ? "present" : r.markedAbsent ? "absent" : "none");

/** On approved leave or an approved day off. */
const leave = (r: ClinicAttendanceRow) => r.status === "on_leave" && !r.missedOpd;
/** On leave and not marked: left as they are unless the admin chooses to mark that one student anyway. */
const away = (r: ClinicAttendanceRow) => leave(r) && markOfRow(r) === "none" && r.visit?.state !== "waiting";
const waits = (r: ClinicAttendanceRow) => r.visit?.state === "waiting" && Boolean(r.visit.paperId);
/** Cases the admin approved, that count now. */
const approved = (r: ClinicAttendanceRow) => r.visit?.state === "accepted" && Boolean(r.visit.cases);

/** "3 of 4 present. 1 to approve. 1 not sent yet." */
export function cameLine(rows: readonly ClinicAttendanceRow[]): string {
  const due = rows.filter((r) => !away(r));
  const n = (f: (r: ClinicAttendanceRow) => boolean) => due.filter(f).length;
  const ask = n(waits);
  const left = n((r) => markOfRow(r) === "none" && !waits(r) && !approved(r));
  return `${n((r) => markOfRow(r) === "present")} of ${due.length} present.${ask ? ` ${ask} to approve.` : ""}${left ? ` ${left} not sent yet.` : ""}`;
}

/** " 1 on approved leave was left as it is." */
export const leaveLine = (n: number) => (n ? ` ${n} on approved leave ${n === 1 ? "was" : "were"} left as ${n === 1 ? "it is" : "they are"}.` : "");

/** What a row says, in one or two words. */
export function standOf(r: ClinicAttendanceRow): { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" } {
  if (waits(r)) return { text: "Cases sent", tone: "info" };
  const m = markOfRow(r);
  if (m === "present") return { text: "Present", tone: "ok" };
  if (away(r)) return { text: "On leave", tone: "info" };
  if (m === "absent" || r.status === "absent") return { text: "Absent", tone: "alert" };
  if (r.visit?.state === "sent_back") return { text: "Sent back", tone: "warn" };
  if (approved(r)) return { text: "Counted, not marked", tone: "warn" };
  return { text: "Not sent yet", tone: "quiet" };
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
  decide?: (paperId: string, body: ClinicVisitDecideBody) => Promise<Res<ClinicVisitDecideResult>>;
  link?: (paperId: string) => Promise<Res<ClinicOpdFileLink>>;
  otherHref?: string;
};
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
type Asking = { title: string; body: string; confirm: string; go: () => void };

export function OpdAttendance({ first, sessionId, canWrite, canApprove = canWrite, bulk, csv, load, decide, link, otherHref }: Props) {
  const [d, setD] = React.useState(first);
  const { busy, press } = usePress();
  const clock = useNowMinute();
  const today = localDate(clock);
  const s = d.session;
  const rows = [...d.rows].sort((a, b) => Number(waits(b)) - Number(waits(a)) || byName(a, b));
  const cancelled = s.status === "cancelled";
  const early = s.date > today;
  const write = canWrite && !cancelled && !early;
  const over = s.date < today;
  const [ask, setAsk] = React.useState<Asking | null>(null);
  /** An approved student is marked Absent: what happens to the cases. */
  const [cut, setCut] = React.useState<ClinicAttendanceRow | null>(null);
  const [back, setBack] = React.useState<string | null>(null);

  /* ------------------------------------------------ approve, send back */

  const reload = async () => {
    const r = load ? await load(sessionId).catch(() => LOST) : LOST;
    if (r.ok) setD(r.data);
  };
  const one = (r: ClinicAttendanceRow, body: ClinicVisitDecideBody) => (decide && r.visit?.paperId ? decide(r.visit.paperId, body).catch(() => LOST) : Promise.resolve(LOST));
  const approveBody = (r: ClinicAttendanceRow): ClinicVisitDecideBody => ({ decision: "accept", ...(r.visit?.cases == null ? {} : { cases: r.visit.cases }), ...(canWrite && markOfRow(r) === "absent" ? { present: true as const } : {}) });
  const act = (r: ClinicAttendanceRow, body: ClinicVisitDecideBody, undo = true) =>
    void press(`${r.userId}:${body.decision}`, async () => {
      const x = await one(r, body);
      if (!x.ok) return void toast.error(x.error);
      setBack(null);
      await reload();
      toast.success(`${r.name ?? "Student"}: ${x.data.message}`, undo ? { duration: 8000, action: { label: "Undo", onClick: () => act(r, { decision: "take_back" }, false) } } : undefined);
    });
  const approve = (r: ClinicAttendanceRow) =>
    markOfRow(r) === "absent"
      ? setAsk({ title: `You marked ${r.name ?? "this student"} absent`, body: canWrite ? "Approve makes them present and counts the cases." : "Approve counts the cases. The Absent stays: only the Super Admin changes it.", confirm: "Approve", go: () => act(r, approveBody(r)) })
      : act(r, approveBody(r));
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
        toast.success(`${done.length} approved. They are present and their cases count.`, {
          duration: 8000,
          action: {
            label: "Undo",
            onClick: () =>
              void press("undo", async () => {
                const u = await several(done, () => ({ decision: "take_back" }));
                toast(u.failed.length ? u.failed.join(" ") : "Undone. They wait for approval again.");
              }),
          },
        });
      if (failed.length) toast.error(failed.join(" "));
    });
  const open = async (paperId: string | null | undefined) => {
    if (!paperId || !link) return;
    // The window opens on the tap itself (a later one is blocked by phones), then gets the private link.
    const w = window.open("", "_blank");
    const r = await link(paperId).catch(() => LOST);
    if (!r.ok) {
      w?.close();
      toast.error(r.error);
    } else if (w) {
      w.opener = null;
      w.location.href = r.data.url;
    } else window.location.assign(r.data.url);
  };

  /* --------------------------------------------- by hand, the backup */

  const call = async (body: ClinicBulkMarkBody | ClinicBulkUndoBody) => {
    const r = await bulk(sessionId, body).catch(() => LOST);
    if (!r.ok) {
      toast.error(r.error);
      return null;
    }
    setD(r.data.live);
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
    if (to === "absent" && approved(r)) return setCut(r);
    mayAsk(() => mark([r], to, `${r.userId}:${to}`, `${name} is marked ${to}.`, leave(r)));
  };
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
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <p role="status" className="type-h3 type-num">
          {cameLine(rows)}
        </p>
        <span className="flex flex-wrap items-center gap-2">
          {canApprove && toApprove.length > 1 ? (
            <button type="button" className={btn.primary} disabled={busy !== null} aria-busy={busy === "approve-all"} onClick={approveAll}>
              {busy === "approve-all" ? "Approving" : `Approve all ${toApprove.length}`}
            </button>
          ) : null}
          <MoreMenu
            label="More for this session"
            disabled={busy !== null}
            items={[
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
      {rows.some(waits) ? <p className="type-small text-muted-foreground">{PATIENT_DETAILS.check}</p> : null}
      {rows.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {rows.map((r) => {
            const now = markOfRow(r);
            const name = r.name ?? "Student";
            const v = r.visit;
            const stand = standOf(r);
            const files = v && v.files.length > 1 ? v.files : v?.paperId ? [{ paperId: v.paperId, name: null }] : [];
            const canCut = write && now !== "absent";
            const quietRow = !waits(r) && now === "none" && !approved(r);
            return (
              <li key={r.userId} className="flex min-w-0 flex-col gap-3 py-3">
                <div className="flex min-h-11 min-w-0 items-center justify-between gap-3">
                  <span className="flex min-w-0 flex-col">
                    <span className="type-body font-semibold [overflow-wrap:anywhere]">{name}</span>
                    <span className="type-small text-muted-foreground type-num">{[r.roll, v?.cases ? cases(v.cases) : now === "present" && v?.state === "to_send" ? "Cases not sent" : null].filter(Boolean).join(", ")}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="flex flex-col items-end">
                      <Status tone={stand.tone}>{stand.text}</Status>
                      {waits(r) && now === "absent" ? <Status tone="alert">Marked absent</Status> : null}
                    </span>
                    <MoreMenu
                      label={`More for ${name}`}
                      disabled={busy !== null}
                      items={[
                        ...(waits(r) ? [] : files.map((f, i) => ({ label: files.length > 1 ? `Open PDF ${i + 1} of ${files.length}` : "Open PDF", onSelect: () => open(f.paperId) }))),
                        canApprove && v?.paperId && approved(r) && { label: "Take back the approval", meta: "It waits for you again", onSelect: () => act(r, { decision: "take_back" }, false) },
                        canApprove && v?.paperId && v.state === "sent_back" && { label: "Take back", meta: "It waits for you again", onSelect: () => act(r, { decision: "take_back" }, false) },
                        write && now !== "present" && { label: "Present without a PDF", onSelect: () => byHand(r, "present") },
                        write && now !== "none" && !approved(r) && { label: "Take the mark away", onSelect: () => clear(r) },
                        canCut && { label: "Absent", danger: true, onSelect: () => byHand(r, "absent") },
                      ]}
                    />
                  </span>
                </div>
                {v?.state === "sent_back" && v.note ? <p className="type-small [overflow-wrap:anywhere]">To fix: {v.note}</p> : null}
                {waits(r) && back === r.userId ? (
                  <SendBack busy={busy !== null} onCancel={() => setBack(null)} onSend={(note) => act(r, { decision: "send_back", note })} />
                ) : waits(r) ? (
                  <span className="flex flex-wrap gap-2">
                    {canApprove ? (
                      <button type="button" className={btn.ink} disabled={busy !== null} aria-busy={busy === `${r.userId}:accept`} aria-label={`Approve ${name}`} onClick={() => approve(r)}>
                        {busy === `${r.userId}:accept` ? "Approving" : "Approve"}
                      </button>
                    ) : null}
                    {files.map((f, i) => (
                      <button key={f.paperId} type="button" className={btn.quiet} title={f.name ?? undefined} aria-label={`Open the PDF of ${name}`} onClick={() => void open(f.paperId)}>
                        {files.length > 1 ? `Open PDF ${i + 1} of ${files.length}` : "Open PDF"}
                      </button>
                    ))}
                    {canApprove ? (
                      <button type="button" className={btn.ghost} disabled={busy !== null} aria-label={`Send back to ${name}`} onClick={() => setBack(r.userId)}>
                        Send back
                      </button>
                    ) : null}
                  </span>
                ) : write && over && quietRow && !away(r) ? (
                  <span role="group" aria-label={`Mark ${name}`} className="flex flex-wrap gap-2">
                    <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => byHand(r, "present")}>
                      Present without a PDF
                    </button>
                    <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => byHand(r, "absent")}>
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
    </section>
  );
}

function SendBack({ busy, onCancel, onSend }: { busy: boolean; onCancel: () => void; onSend: (note: string) => void }) {
  const [note, setNote] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <form
      className="flex min-w-0 flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!note.trim()) return setErr("Write what the student has to fix.");
        onSend(note.trim());
      }}
    >
      <button type="button" disabled={busy} className={`${btn.quiet} self-start`} onClick={() => { setErr(null); setNote(PATIENT_DETAILS.note); }}>
        {PATIENT_DETAILS.reason}
      </button>
      <Field label="What to fix">
        <input autoFocus value={note} maxLength={500} onChange={(e) => { setErr(null); setNote(e.target.value); }} className={control} />
      </Field>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      <span className="flex gap-2">
        <button type="submit" disabled={busy} className={btn.ink}>
          Send back
        </button>
        <button type="button" disabled={busy} className={btn.ghost} onClick={onCancel}>
          Cancel
        </button>
      </span>
    </form>
  );
}
