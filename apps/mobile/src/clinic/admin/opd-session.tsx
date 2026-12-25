import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { useAdminAction } from "@/admin/api";
import { ConfirmSheet, MoreMenu, Notice, Quiet, SmallButton, Status } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { messageOf } from "@/api/errors";
import { Button, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { go } from "@/api/prefetch";
import { api } from "@/auth";
import { space, useTheme } from "@/theme";
import { adminClinicCalls } from "../api";
import type { AdminSessionDetail, RosterRow } from "../contract";
import { dateLabel, sessionMeta, timeLabel, todayIST } from "../logic";
import { boardCalls } from "../plan-api";
import { caseCount, caseName, PATIENT_DETAILS, sentWords } from "../requests";
import { useCsv, useOnce } from "./tracking";
import { SendBackSheet } from "./visits";

/**
 * One OPD session, one place (owner, 23 Dec 2026), as on the website. A
 * student sends the day's cases as one PDF, and that asks for attendance.
 * Approve makes them present and counts the cases, in one tap; Approve all
 * does it for the session. Send back asks what to fix. Marking by hand is the
 * backup, on this same page. Nobody is absent by silence.
 */
type Mark = "present" | "absent" | "none";
export const markOfRow = (r: Pick<RosterRow, "inAt" | "markedAbsent">): Mark => (r.inAt ? "present" : r.markedAbsent ? "absent" : "none");
/** " 1 on approved leave was left as it is." */
export const leaveLine = (n: number) => (n ? ` ${n} on approved leave ${n === 1 ? "was" : "were"} left as ${n === 1 ? "it is" : "they are"}.` : "");
/** On approved leave or an approved day off. */
const leave = (r: RosterRow) => r.state === "leave" && !r.missedOpd;
const waits = (r: RosterRow) => r.visit?.state === "waiting" && !!r.visit.paperId;
/** Cases the admin approved, that count now. */
const approved = (r: RosterRow) => r.visit?.state === "accepted" && !!r.visit.cases;
/** On leave and not marked: left as they are unless the admin chooses to mark that one student anyway. */
const away = (r: RosterRow) => leave(r) && markOfRow(r) === "none" && !waits(r);

/** "3 of 4 present. 1 to approve. 1 not sent yet." An older server does not say who sent: "1 not marked." */
export function cameLine(rows: readonly RosterRow[]): string {
  const due = rows.filter((r) => !away(r));
  const n = (f: (r: RosterRow) => boolean) => due.filter(f).length;
  const ask = n(waits);
  const left = n((r) => markOfRow(r) === "none" && !waits(r) && !approved(r));
  return `${n((r) => markOfRow(r) === "present")} of ${due.length} present.${ask ? ` ${ask} to approve.` : ""}${left ? ` ${left} ${rows.some((r) => r.visit) ? "not sent yet" : "not marked"}.` : ""}`;
}

/** What a row says, in one or two words (the website's). */
export function standOf(r: RosterRow): { text: string; tone: "ok" | "warn" | "alert" | "info" | "quiet" } {
  if (waits(r)) return { text: "Cases sent", tone: "info" };
  const m = markOfRow(r);
  if (m === "present") return { text: "Present", tone: "ok" };
  if (away(r)) return { text: "On leave", tone: "info" };
  if (m === "absent" || r.missedOpd) return { text: "Absent", tone: "alert" };
  if (r.visit?.state === "sent_back") return { text: "Sent back", tone: "warn" };
  if (approved(r)) return { text: "Counted, not marked", tone: "warn" };
  return { text: r.visit ? "Not sent yet" : "Not marked", tone: "quiet" };
}

/** "Everyone came, evening": it names its session, because both pages look alike. */
export const everyoneLabel = (kind: string) => (kind === "opd_morning" ? "Everyone came, morning" : kind === "opd_evening" ? "Everyone came, evening" : "Everyone came");
/** The session has not started yet (India time). */
export const beforeStart = (s: { date: string; start: string }, now: number) => Date.parse(`${s.date}T${s.start.slice(0, 5)}:00+05:30`) > now;

type Asking = { title: string; body: string; confirm: string; go: () => void };

export function OpdSessionBody({ d }: { d: AdminSessionDetail }) {
  const c = useTheme();
  const qc = useQueryClient();
  const { canWrite } = useAdminRole();
  const { run, busy: acting } = useAdminAction();
  const once = useOnce();
  const s = d.session;
  const csv = useCsv(s.id);
  const cancelled = s.status === "cancelled";
  const early = s.date > todayIST();
  const over = s.date < todayIST();
  const write = canWrite && !cancelled && !early;
  const review = d.canApprove ?? canWrite;
  const rows = [...d.roster].sort((a, b) => Number(waits(b)) - Number(waits(a)));
  const [ask, setAsk] = React.useState<Asking | null>(null);
  const [cut, setCut] = React.useState<RosterRow | null>(null);
  const [back, setBack] = React.useState<RosterRow | null>(null);
  /** Remove the PDFs and ask again: whose. */
  const [again, setAgain] = React.useState<RosterRow | null>(null);
  const [deciding, setDeciding] = React.useState<string | null>(null);
  const busy = deciding ?? acting;

  /* ------------------------------------------------ approve, send back */

  // Not the view-only guard: staff with the review permission may approve too (the server checks).
  const work = (tag: string, call: () => Promise<void>) =>
    void once(async () => {
      setDeciding(tag);
      try {
        await call();
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
      } finally {
        setDeciding(null);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    });
  const one = (r: RosterRow, body: W.ClinicVisitDecideBody) => adminClinicCalls.decideVisit(r.visit!.paperId!, body);
  const approveBody = (r: RosterRow): W.ClinicVisitDecideBody => ({ decision: "accept", ...(r.visit?.cases == null ? {} : { cases: r.visit.cases }), ...(canWrite && markOfRow(r) === "absent" ? { present: true as const } : {}) });
  const act = (r: RosterRow, body: W.ClinicVisitDecideBody, undo = true) =>
    work(`${r.studentId}:${body.decision}`, async () => {
      const x = await one(r, body);
      haptic.success();
      setBack(null);
      toast.show(`${r.name}: ${x.message}`, undo ? { action: { label: "Undo", onPress: () => act(r, { decision: "take_back" }, false) } } : undefined);
    });
  const approve = (r: RosterRow) => (markOfRow(r) === "absent" ? setAsk({ title: `You marked ${r.name} absent`, body: canWrite ? "Approve makes them present and counts the cases." : "Approve counts the cases. The Absent stays: only the Super Admin changes it.", confirm: "Approve", go: () => act(r, approveBody(r)) }) : act(r, approveBody(r)));
  const toApprove = rows.filter((r) => waits(r) && markOfRow(r) !== "absent");
  const several = async (list: RosterRow[], body: (r: RosterRow) => W.ClinicVisitDecideBody) => {
    const done: RosterRow[] = [];
    const failed: string[] = [];
    for (const r of list) {
      try {
        await one(r, body(r));
        done.push(r);
      } catch (e) {
        failed.push(`${r.name}: ${messageOf(e)}`);
      }
    }
    return { done, failed };
  };
  const approveAll = () =>
    work("approve-all", async () => {
      const { done, failed } = await several(toApprove, approveBody);
      if (done.length) haptic.success();
      else haptic.warn();
      const line = [done.length ? `${done.length} approved. They are present and their cases count.` : "", ...failed].filter(Boolean).join(" ");
      toast.show(
        line,
        done.length
          ? {
              action: {
                label: "Undo",
                onPress: () =>
                  work("undo", async () => {
                    const u = await several(done, () => ({ decision: "take_back" }));
                    toast.show(u.failed.length ? u.failed.join(" ") : "Undone. They wait for approval again.");
                  }),
              },
            }
          : undefined,
      );
    });
  const pdf = (paperId: string) => work(`pdf:${paperId}`, async () => void (await openLink((await boardCalls.file(paperId)).url)));

  /* --------------------------------------------- by hand, the backup */

  /** The server puts back exactly what that press replaced; a mark made or changed since stays. */
  const undo = (undoId: string) => void once(() => run("clinic", () => adminClinicCalls.bulk(s.id, { action: "undo", undoId }), { tag: "undo", done: (r) => (r.changed ? "Undone." : "Nothing to undo. The marks have changed since.") }));
  const mark = (list: RosterRow[], to: "present" | "absent", tag: string, said: string, overrideLeave = false) =>
    void once(async () => {
      const r = await run("clinic", () => adminClinicCalls.bulk(s.id, { userIds: list.map((x) => x.studentId), action: to, ...(overrideLeave ? { overrideLeave: true } : {}) }), { tag });
      if (r === undefined) return;
      const id = r.undoId;
      if (id) toast.show(`${said}${leaveLine(r.onLeave.length)}`, { action: { label: "Undo", onPress: () => undo(id) } });
      else toast.show(`Nothing changed.${leaveLine(r.onLeave.length)}`);
    });
  const clear = (r: RosterRow) =>
    void once(async () => {
      const x = await run("clinic", () => adminClinicCalls.bulk(s.id, { userIds: [r.studentId], action: "clear" }), { tag: `${r.studentId}:clear` });
      if (x !== undefined) toast.show(x.changed ? `${r.name} is not marked now.` : "Nothing changed. The mark was already different.");
    });
  // Before the start time every mark asks once. At normal times nothing asks.
  const mayAsk = (yes: () => void) => (beforeStart(s, api.serverNow()) ? setAsk({ title: `It starts at ${timeLabel(s.start)}. Mark now?`, body: "This OPD has not started yet. You can also mark it later.", confirm: "Mark now", go: yes }) : yes());
  const byHand = (r: RosterRow, to: "present" | "absent") => {
    if (to === "absent" && approved(r)) return setCut(r);
    mayAsk(() => mark([r], to, `${r.studentId}:${to}`, `${r.name} is marked ${to}.`, leave(r)));
  };
  const unmarked = rows.filter((r) => !leave(r) && markOfRow(r) !== "present" && !waits(r));

  return (
    <View style={{ gap: space[4] }} testID="opd-session">
      <T tone="muted" num>{`${dateLabel(s.date)}, ${sessionMeta(s)}`}</T>
      {cancelled ? (
        <Notice tone="warn">
          <T v="small">This OPD was cancelled.</T>
        </Notice>
      ) : null}
      {early ? (
        <Notice tone="plain" testID="opd-early">
          <T v="small">{`You can mark this OPD on ${dateLabel(s.date)}.`}</T>
        </Notice>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <T v="h3" num accessibilityLiveRegion="polite" testID="opd-came" style={{ flex: 1, minWidth: 0 }}>
          {cameLine(rows)}
        </T>
        <MoreMenu
          label="More for this session"
          testID="opd-more"
          items={[
            write && unmarked.length > 0 && { label: everyoneLabel(s.kind), meta: "Marks the rest present without a PDF", onPress: () => mayAsk(() => mark(unmarked, "present", "all", "Everyone is marked present.")), testID: "opd-everyone" },
            { label: "Share the list", onPress: () => csv.go(), testID: "session-csv" },
          ]}
        />
      </View>
      {review && toApprove.length > 1 ? <Button label={`Approve all ${toApprove.length}`} busy={busy === "approve-all"} disabled={!!busy} needsServer onPress={approveAll} testID="opd-approve-all" /> : null}
      {rows.some(waits) ? <Quiet>{PATIENT_DETAILS.check}</Quiet> : null}
      {rows.length ? (
        <View>
          {rows.map((r) => {
            const id = r.studentId;
            const now = markOfRow(r);
            const v = r.visit;
            const stand = standOf(r);
            const files = v && v.files.length > 1 ? v.files : v?.paperId ? [{ paperId: v.paperId, name: null, caseNo: null }] : [];
            const fileLabel = (i: number) => (files.length > 1 ? caseName(files[i]!, i) : "Open PDF");
            const bare = !waits(r) && now === "none" && !approved(r) && !away(r);
            const under = [r.roll, v?.cases ? sentWords(v.cases, files.length) : now === "present" && v?.state === "to_send" ? "Cases not sent" : null].filter(Boolean).join(", ");
            return (
              <View key={id} testID={`opd-row-${id}`} style={{ gap: space[2], paddingVertical: space[3], borderTopWidth: 1, borderColor: c.hairline }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 44 }}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <T v="bodyStrong">{r.name}</T>
                    {under ? (
                      <T v="small" tone="muted" num>
                        {under}
                      </T>
                    ) : null}
                  </View>
                  <View style={{ alignItems: "flex-end" }} testID={`opd-${id}-stand`}>
                    <Status tone={stand.tone}>{stand.text}</Status>
                    {waits(r) && now === "absent" ? <Status tone="alert">Marked absent</Status> : null}
                  </View>
                  <MoreMenu
                    title={r.name}
                    label={`More for ${r.name}`}
                    testID={`opd-${id}-more`}
                    items={[
                      ...(waits(r) ? [] : files.map((f, i) => ({ label: fileLabel(i), onPress: () => pdf(f.paperId), testID: `opd-${id}-pdf-${i + 1}` }))),
                      review && !!v?.paperId && approved(r) && { label: "Take back the approval", meta: "It waits for you again", onPress: () => act(r, { decision: "take_back" }, false), testID: `opd-${id}-undo` },
                      review && !!v?.paperId && v.state === "sent_back" && { label: "Take back", meta: "It waits for you again", onPress: () => act(r, { decision: "take_back" }, false), testID: `opd-${id}-undo` },
                      review && !!v?.paperId && { label: "Remove PDFs, ask again", meta: approved(r) ? "The approval is taken back too" : "The student is told, also by email", onPress: () => setAgain(r), testID: `opd-${id}-again` },
                      write && now !== "present" && { label: "Present without a PDF", onPress: () => byHand(r, "present"), testID: `opd-${id}-menu-present` },
                      write && now !== "none" && !approved(r) && { label: "Take the mark away", onPress: () => clear(r), testID: `opd-${id}-clear` },
                      write && now !== "absent" && { label: "Absent", danger: true, onPress: () => byHand(r, "absent"), testID: `opd-${id}-menu-absent` },
                    ]}
                  />
                </View>
                {v?.state === "sent_back" && v.note ? <T v="small">To fix: {v.note}</T> : null}
                {waits(r) ? (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }}>
                    {review ? <Button small full={false} kind="ink" label="Approve" accessibilityHint={`Makes ${r.name} present and counts the cases`} busy={busy === `${id}:accept`} disabled={!!busy} needsServer onPress={() => approve(r)} testID={`opd-${id}-approve`} /> : null}
                    {files.map((f, i) => (
                      <SmallButton key={f.paperId} label={fileLabel(i)} busy={busy === `pdf:${f.paperId}`} onPress={() => pdf(f.paperId)} testID={`opd-${id}-pdf${files.length > 1 ? `-${i + 1}` : ""}`} />
                    ))}
                    {review ? <SmallButton label="Send back" onPress={() => setBack(r)} testID={`opd-${id}-back`} /> : null}
                  </View>
                ) : write && over && bare ? (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                    <Button small full={false} kind="quiet" label="Present without a PDF" accessibilityHint={`Marks ${r.name} present`} busy={busy === `${id}:present`} disabled={!!busy} onPress={() => byHand(r, "present")} testID={`opd-${id}-present`} />
                    <Button small full={false} kind="quiet" label="Absent" accessibilityHint={`Marks ${r.name} absent`} busy={busy === `${id}:absent`} disabled={!!busy} onPress={() => byHand(r, "absent")} testID={`opd-${id}-absent`} />
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : (
        <Quiet>No students have this OPD day.</Quiet>
      )}
      <Button kind="text" label="Other OPD sessions" onPress={() => go("/admin/clinic/papers")} testID="opd-others" />
      <ConfirmSheet
        open={!!ask}
        onClose={() => setAsk(null)}
        title={ask?.title ?? ""}
        body={ask?.body}
        confirm={ask?.confirm ?? "Mark now"}
        onConfirm={() => {
          const yes = ask?.go;
          setAsk(null);
          yes?.();
        }}
        testID="opd-early-confirm"
      />
      <Sheet open={!!cut} onClose={() => setCut(null)} title="Take the cases back too?" testID="opd-cut">
        {cut ? (
          <View style={{ gap: space[3] }}>
            <T tone="muted">{`${cut.name} has ${caseCount(cut.visit?.cases ?? 0)} counted for this day.${cut.visit?.paperId ? "" : " They were written by hand: correct them on the student's page."}`}</T>
            {cut.visit?.paperId && review ? (
              <Button
                label="Absent, take the cases back"
                onPress={() => {
                  setCut(null);
                  act(cut, { decision: "absent" }, false);
                }}
                testID="opd-cut-both"
              />
            ) : null}
            <Button
              kind="quiet"
              label="Absent, keep the cases"
              onPress={() => {
                setCut(null);
                mark([cut], "absent", `${cut.studentId}:absent`, `${cut.name} is marked absent. The cases still count.`, leave(cut));
              }}
              testID="opd-cut-keep"
            />
            <Button kind="text" full label="Cancel" onPress={() => setCut(null)} />
          </View>
        ) : null}
      </Sheet>
      <SendBackSheet key={`again-${again?.studentId ?? "none"}`} again v={again} busy={!!busy} onClose={() => setAgain(null)} onSend={(note) => { if (again) act(again, { decision: "ask_again", note }, false); setAgain(null); }} />
      <SendBackSheet key={back?.studentId ?? "none"} v={back} busy={!!busy} onClose={() => setBack(null)} onSend={(note) => back && act(back, { decision: "send_back", note })} />
    </View>
  );
}
