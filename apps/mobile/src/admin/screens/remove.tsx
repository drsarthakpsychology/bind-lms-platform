import { Archive, CheckCircle2, Trash2 } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";

import { Button, Field, Row, RowList, RowsSkeleton, Sheet, T } from "@/ds";
import { space, useTheme, fonts } from "@/theme";
import { useAdminAction } from "../api";
import { Block, Check, Loaded, Quiet, ScrollTabs, SearchBox, SmallButton, Status } from "../kit";
import { BATCH_WORDS, nameMatches, REMOVE_WORDS, removalCalls, ROLE_LABEL, STAYING_WORDS, stayingLine, STATE_LABEL, useRemoval, type EndPreview, type RemovalPerson, type RemovalRequest } from "../remove";
import { useAdminRole } from "../role";
import { Locked, Screen } from "../ui";
import { ago, day } from "../format";

export type RemoveTarget = { /** A batch, or a person when left out. "removed" means ended. */ kind?: "batch"; id: string; name: string; confirmWord: string; state: RemovalPerson["state"]; requestId?: string | null; unfinished?: boolean };
type Step = "menu" | "remove" | "delete" | "restore";

function Lines({ title, items, keep }: { title: string; items: readonly string[]; keep?: boolean }) {
  const c = useTheme();
  if (!items.length) return null;
  return (
    <View style={{ gap: space[2] }}>
      <T v="caption" tone="muted" style={{ fontFamily: fonts.bold }}>
        {title}
      </T>
      {items.map((t) => (
        <View key={t} style={{ flexDirection: "row", gap: space[2], alignItems: "flex-start" }}>
          {keep ? <CheckCircle2 size={16} color={c.link} accessibilityElementsHidden /> : <T v="small" tone="muted">•</T>}
          <T v="small" style={{ flex: 1 }}>
            {t}
          </T>
        </View>
      ))}
    </View>
  );
}

function Choice({ icon, title, meta, onPress, danger, testID }: { icon: React.ReactNode; title: string; meta: string; onPress: () => void; danger?: boolean; testID: string }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${meta}`} onPress={onPress} testID={testID} style={({ pressed }) => ({ flexDirection: "row", gap: space[3], alignItems: "flex-start", minHeight: 56, padding: space[3], borderRadius: 10, borderWidth: 1, borderColor: c.hairline, backgroundColor: pressed ? c.raised : c.card })}>
      {icon}
      <View style={{ flex: 1, gap: 2 }}>
        <T v="body" tone={danger ? "danger" : undefined} style={{ fontFamily: fonts.bold }}>
          {title}
        </T>
        <T v="small" tone="muted">
          {meta}
        </T>
      </View>
    </Pressable>
  );
}

/** What would be deleted, in numbers. */
function Counts({ got, batch }: { got: EndPreview | "failed" | null; batch: boolean }) {
  if (got === null) return <Quiet>Counting what will be deleted</Quiet>;
  if (got === "failed") return <Quiet>Could not count what would be deleted. Close this and try again.</Quiet>;
  const rows = [...(batch ? [{ label: "Students, completely", n: got.students }] : []), ...got.counts];
  return (
    <View style={{ gap: space[1] }} testID="delete-counts">
      <T v="caption" tone="muted">Will be deleted</T>
      {rows.length ? rows.map((r) => (
        <View key={r.label} style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3], paddingVertical: 4 }}>
          <T v="small" style={{ flex: 1 }}>{r.label}</T>
          <T v="bodyStrong" num>{r.n}</T>
        </View>
      )) : <T v="small">Their account. No records were saved.</T>}
      {batch && got.stay ? <T v="small">{`${got.stay} ${got.stay === 1 ? "person keeps their" : "people keep their"} account. What they did in this batch is deleted with it.`}</T> : null}
    </View>
  );
}

/**
 * The one sheet for ending a student or a batch, in the app: end and keep
 * certificates and records (Reopen undoes it), or end and delete everything
 * for good (shows the numbers, needs the name typed). The server checks
 * every rule again. A batch delete works in short runs; stopping is safe.
 */
export function RemoveSheet({ target: given, open, onClose, start }: { target: RemoveTarget | null; open: boolean; onClose: () => void; start?: Step }) {
  const c = useTheme();
  // Keep the last person while the sheet slides away, so it closes instead of vanishing.
  const [kept, setKept] = React.useState<RemoveTarget | null>(given);
  if (given && given !== kept) setKept(given);
  const target = given ?? kept;
  // A delete whose clean-up did not finish opens on Delete (to finish it); Restore would be refused.
  const first: Step = target?.unfinished ? "delete" : (start ?? (target?.state === "removed" ? "restore" : "menu"));
  const [step, setStep] = React.useState<Step>(first);
  const [note, setNote] = React.useState("");
  const [typed, setTyped] = React.useState("");
  const [erase, setErase] = React.useState(false);
  const [unfinished, setUnfinished] = React.useState<string | null>(null);
  const batch = target?.kind === "batch";
  const [counts, setCounts] = React.useState<EndPreview | "failed" | null>(null);
  const [left, setLeft] = React.useState<number | null>(null);
  const { run, busy } = useAdminAction();
  // Each time the sheet opens (or opens on another step), start clean.
  const openKey = open ? first : null;
  const [seen, setSeen] = React.useState<Step | null>(openKey);
  if (openKey !== seen) {
    setSeen(openKey);
    if (openKey) {
      setStep(openKey);
      setNote("");
      setTyped("");
      setErase(false);
      setUnfinished(null);
      setCounts(null);
      setLeft(null);
    }
  }
  const id = target?.id;
  const counting = open && step === "delete";
  React.useEffect(() => {
    if (!counting || !id) return;
    let live = true;
    removalCalls.preview(batch ? "batch" : "student", id).then(
      (r) => live && setCounts(r),
      () => live && setCounts("failed"),
    );
    return () => {
      live = false;
    };
  }, [counting, id, batch]);
  if (!target) return null;
  const name = target.name;
  const words = step === "menu" ? null : (batch ? BATCH_WORDS : REMOVE_WORDS)[step];
  const title = step === "menu" ? `End ${name}` : step === "remove" ? `End ${name} and keep the records?` : step === "delete" ? `Delete ${name} for good?` : `Reopen ${name}?`;
  // The counts must be on the screen before anything can be deleted.
  const staying = counts && counts !== "failed" ? counts.staying : [];
  const ok = step !== "delete" || (nameMatches(typed, target.confirmWord) && counts !== null && counts !== "failed" && (!staying.length || erase));
  const go = async () => {
    const said = (res: unknown, line: string) => (res && typeof res === "object" && typeof (res as { warning?: unknown }).warning === "string" ? (res as { warning: string }).warning : line);
    const r = await run<unknown>(
      "lock",
      () => {
        if (step === "remove") return batch ? removalCalls.endBatch(target.id) : removalCalls.remove(target.id, note.trim());
        if (step === "restore") return batch ? removalCalls.reopenBatch(target.id) : removalCalls.restore(target.id);
        return batch ? removalCalls.deleteBatch(target.id, typed, erase, setLeft) : removalCalls.delete(target.id, typed, target.requestId, false);
      },
      { tag: "remove", done: (res) => said(res, step === "remove" ? `${name} has ended. Everything is kept.` : step === "restore" ? `${name} is open again` : `${name} and everything of ${batch ? "the batch" : "theirs"} is deleted`) },
    );
    if (r === undefined) return;
    // Not all of the batch is gone: the sheet stays, with Delete to press again.
    const warning = batch && step === "delete" ? (r as { warning?: string }).warning : undefined;
    if (!warning) return onClose();
    setLeft(null);
    setUnfinished(warning);
  };
  return (
    <Sheet open={open} onClose={onClose} title={title} testID="remove-sheet">
      <View style={{ gap: space[4] }}>
        {step === "menu" ? (
          <>
            <Choice icon={<Archive size={22} color={c.ink} />} title={REMOVE_WORDS.remove.title} meta="Out of every list. Nothing is deleted. Reopen brings it all back." onPress={() => setStep("remove")} testID="remove-pick-access" />
            <Choice icon={<Trash2 size={22} color={c.danger} />} danger title={REMOVE_WORDS.delete.title} meta="Certificates and records go too. This cannot be undone." onPress={() => setStep("delete")} testID="remove-pick-delete" />
            <Button kind="text" full label="Cancel" onPress={onClose} />
          </>
        ) : words ? (
          <>
            {unfinished ? <T v="small" tone="danger" testID="remove-unfinished">{unfinished}</T> : null}
            {step === "delete" ? <Counts got={counts} batch={batch} /> : null}
            {step === "delete" && staying.length ? (
              <View style={{ gap: space[3], padding: space[3], borderRadius: 14, borderWidth: 1, borderColor: c.danger }} testID="staying">
                <T v="small" style={{ fontFamily: fonts.bold }}>{STAYING_WORDS.title}</T>
                {staying.map((x) => (
                  <T key={x.id} v="small">{`${x.name}: ${stayingLine(x)}`}</T>
                ))}
                <T v="small">{target.state === "removed" ? STAYING_WORDS.ended : STAYING_WORDS.safe}</T>
                {target.state === "removed" ? null : <Button label={STAYING_WORDS.keep} onPress={() => setStep("remove")} testID="staying-keep" />}
                <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
                  <Check on={erase} onPress={() => setErase((v) => !v)} label={STAYING_WORDS.tick} testID="staying-tick" />
                  <T v="small" style={{ flex: 1 }}>{STAYING_WORDS.tick}</T>
                </View>
              </View>
            ) : null}
            <Lines title="This will" items={words.does} />
            <Lines title="Kept" items={words.keeps} keep />
            <T v="small" style={{ fontFamily: fonts.bold }}>
              {words.after}
            </T>
            {step === "remove" && !batch ? <Field label="Why? (only admins see this)" value={note} onChangeText={setNote} maxLength={200} placeholder="For example: left the course" testID="remove-note" /> : null}
            {step === "delete" ? <Field label={`Type ${target.confirmWord} to confirm`} value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} testID="remove-typed" /> : null}
            <Button kind={step === "restore" ? "primary" : "danger"} label={step === "remove" ? "End and keep records" : step === "delete" ? (busy === "remove" && left !== null ? `Deleting, ${left} left` : "Delete everything for good") : "Reopen"} busy={busy === "remove"} disabled={!ok} onPress={() => go()} testID="remove-confirm" />
            <Button kind="text" full label={start || target.state === "removed" ? "Cancel" : "Back"} onPress={() => (start || target.state === "removed" ? onClose() : setStep("menu"))} />
          </>
        ) : null}
      </View>
    </Sheet>
  );
}

/** "End student" from the three dots on a student's page: the same sheet, opened from outside. */
export function EndStudentSheet({ id, name, open, onClose }: { id: string; name: string; open: boolean; onClose: () => void }) {
  const q = useRemoval();
  const p = q.data?.people.find((x) => x.id === id);
  // Never a silent press: the list may still be loading, or may have failed.
  if (open && !p)
    return (
      <Sheet open onClose={onClose} title={`End ${name}`} testID="end-student-wait">
        <Loaded q={q} what="this student">{() => <Quiet>This student is not in the list. Pull down on the page and try again.</Quiet>}</Loaded>
      </Sheet>
    );
  return <RemoveSheet target={p ? { id, name: p.name || name, confirmWord: p.confirmWord, state: p.state, unfinished: p.unfinished } : null} open={open} onClose={onClose} />;
}

/** On an ended student's page: the way back on, or delete for good. Reads the same list as the End screen, so the word to type and the state are the server's. */
export function RemoveBlock({ id, name }: { id: string; name: string }) {
  const q = useRemoval();
  const [open, setOpen] = React.useState<Step | null>(null);
  const p = q.data?.people.find((x) => x.id === id);
  const removed = p?.state === "removed";
  return (
    <Block title="End" testID="remove-block">
      <T v="small" tone="muted">
        {p?.unfinished ? "Account deleted, but some clean-up did not finish. Press Delete again to finish." : removed ? "They have ended. Reopen them, or delete everything for good." : "Keep their certificates and records, or delete everything for good."}
      </T>
      {p ? (
        <Locked>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            {p.unfinished ? null : removed ? <SmallButton label="Reopen" onPress={() => setOpen("restore")} testID="remove-restore" /> : <SmallButton label="End student" danger onPress={() => setOpen("menu")} testID="remove-open" />}
            {removed ? <SmallButton label="Delete for good" danger onPress={() => setOpen("delete")} testID="remove-delete" /> : null}
          </View>
        </Locked>
      ) : q.isLoading ? null : (
        <Quiet>Could not load this right now. Pull down to try again.</Quiet>
      )}
      <RemoveSheet target={p ? { id, name: p.name || name, confirmWord: p.confirmWord, state: p.state, unfinished: p.unfinished } : null} open={open !== null} start={open ?? undefined} onClose={() => setOpen(null)} />
    </Block>
  );
}

function PersonLine({ p, canWrite, onPick }: { p: RemovalPerson; canWrite: boolean; onPick: (p: RemovalPerson, step?: Step) => void }) {
  const locked = p.isYou || p.role === "admin";
  const meta = [ROLE_LABEL[p.role], p.rollNumber, p.email].filter(Boolean).join(" · ");
  return (
    <Row
      testID={`remove-row-${p.id}`}
      title={p.isYou ? `${p.name} (you)` : p.name}
      meta={p.state === "removed" ? `${meta}${p.removedAt ? ` · ended ${ago(p.removedAt).toLowerCase()}` : ""}${p.note ? ` · ${p.note}` : ""}` : meta}
      trailing={<Status tone={p.state === "removed" ? "alert" : p.state === "locked" ? "warn" : "ok"}>{STATE_LABEL[p.state]}</Status>}
      chevron={canWrite && !locked}
      onPress={canWrite && !locked ? () => onPick(p) : undefined}
    />
  );
}

function RequestLine({ r, canWrite, onDelete }: { r: RemovalRequest; canWrite: boolean; onDelete: (r: RemovalRequest) => void }) {
  const { run, busy } = useAdminAction();
  const [declining, setDeclining] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const decline = async () => {
    const done = await run("lock", () => removalCalls.decline(r.id, reason.trim() || undefined), { tag: "decline", done: (x) => x.warning ?? "Request declined. The account stays, and the student is told." });
    if (done) setDeclining(false);
  };
  return (
    <View style={{ gap: space[2], paddingVertical: space[3] }} testID={`request-${r.id}`}>
      <T v="body" style={{ fontFamily: fonts.bold }}>
        {r.name}
      </T>
      <T v="small" tone="muted">
        Asked {day(r.createdAt)}
        {r.email ? ` · ${r.email}` : ""}
      </T>
      {r.reason ? <T v="small">“{r.reason}”</T> : null}
      {r.status !== "open" ? (
        <T v="small" tone="muted">
          {r.status === "done" ? "Account deleted" : "Declined"}
          {r.handledAt ? ` ${day(r.handledAt)}` : ""}
        </T>
      ) : canWrite ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          {r.accountGone ? null : <SmallButton label="Approve and delete" danger onPress={() => onDelete(r)} testID={`request-approve-${r.id}`} />}
          <SmallButton label="Decline" onPress={() => setDeclining(true)} testID={`request-decline-${r.id}`} />
        </View>
      ) : null}
      <Sheet open={declining} onClose={() => setDeclining(false)} title={`Decline: ${r.name}`} testID="request-decline-sheet">
        <View style={{ gap: space[4] }}>
          <Field label="Reason for the student (optional)" value={reason} onChangeText={setReason} maxLength={300} testID="request-decline-reason" />
          <Button kind="quiet" label="Decline" busy={busy === "decline"} needsServer onPress={() => decline()} testID="request-decline-go" />
        </View>
      </Sheet>
    </View>
  );
}

type View3 = "batches" | "requests" | "everyone" | "removed";

/** More > Ended, and asked to delete: batches, students and staff, who has ended, and the app's deletion requests. */
export function RemovePeopleScreen() {
  const q = useRemoval();
  const { canWrite } = useAdminRole();
  const [view, setView] = React.useState<View3 | null>(null);
  const [search, setSearch] = React.useState("");
  const [pick, setPick] = React.useState<{ t: RemoveTarget; step?: Step } | null>(null);
  const [lastStep, setLastStep] = React.useState<Step | undefined>(undefined);
  if (pick && pick.step !== lastStep) setLastStep(pick.step);
  return (
    <Screen title="Ended, and asked to delete" lead="To end a student or a batch, open them and press the three dots." testID="admin-remove" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} what="people" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => {
          const open = d.requests.filter((r) => r.status === "open");
          const removed = d.people.filter((p) => p.state === "removed");
          const v: View3 = view ?? (open.length ? "requests" : "removed");
          const s = search.trim().toLowerCase();
          const list = (v === "removed" ? removed : d.people).filter((p) => !s || `${p.name} ${p.email ?? ""} ${p.rollNumber ?? ""}`.toLowerCase().includes(s));
          const write = canWrite && d.canWrite;
          return (
            <>
              <ScrollTabs
                tabs={[
                  { id: "requests" as const, name: `Asked to delete${open.length ? ` (${open.length})` : ""}` },
                  { id: "removed" as const, name: `Ended${removed.length ? ` (${removed.length})` : ""}` },
                  ...(d.batches.length ? [{ id: "batches" as const, name: "Batches" }] : []),
                  { id: "everyone" as const, name: "Students and staff" },
                ]}
                value={v}
                onChange={setView}
              />
              {v === "batches" ? (
                <RowList>
                  {d.batches.map((b) => (
                    <Row key={b.id} testID={`end-batch-${b.id}`} title={b.name} meta={`${b.people} ${b.people === 1 ? "person" : "people"}`} trailing={<Status tone={b.ended ? "quiet" : "ok"}>{b.ended ? "Ended" : "Running"}</Status>} chevron={write} onPress={write ? () => setPick({ t: { kind: "batch", id: b.id, name: b.name, confirmWord: b.name, state: b.ended ? "removed" : "active" } }) : undefined} />
                  ))}
                </RowList>
              ) : v === "requests" ? (
                <View style={{ gap: space[2] }}>
                  <T v="small" tone="muted">
                    People who asked, from the app, for their account to be deleted. Approve to delete it, or decline to keep it.
                  </T>
                  {!d.requestsReady ? (
                    <Quiet>Requests are not stored yet. Each one still reaches you as a notification.</Quiet>
                  ) : d.requests.length ? (
                    d.requests.map((r) => <RequestLine key={r.id} r={r} canWrite={write} onDelete={(x) => setPick({ t: { id: x.userId, name: x.name, confirmWord: x.confirmWord, state: "active", requestId: x.id }, step: "delete" })} />)
                  ) : (
                    <Quiet>No one has asked.</Quiet>
                  )}
                </View>
              ) : (
                <View style={{ gap: space[3] }}>
                  <SearchBox value={search} onChange={setSearch} placeholder="Name, email or roll number" label="Search people" testID="remove-search" />
                  {list.length ? (
                    <RowList>
                      {list.map((p) => (
                        <PersonLine key={p.id} p={p} canWrite={write} onPick={(x, step) => setPick({ t: { id: x.id, name: x.name, confirmWord: x.confirmWord, state: x.state, unfinished: x.unfinished }, step })} />
                      ))}
                    </RowList>
                  ) : (
                    <Quiet>{v === "removed" ? "No one has ended." : "No one matches."}</Quiet>
                  )}
                  <T v="caption" tone="muted">
                    A Super Admin cannot be ended here. Change them to a View Admin first, in Admins.
                  </T>
                </View>
              )}
            </>
          );
        }}
      </Loaded>
      <RemoveSheet target={pick?.t ?? null} open={!!pick} start={pick?.step ?? lastStep} onClose={() => setPick(null)} />
    </Screen>
  );
}

