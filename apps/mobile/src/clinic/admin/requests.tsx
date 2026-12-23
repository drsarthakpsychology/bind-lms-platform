import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Notice, Quiet, SmallButton, Status, Tag } from "@/admin/kit";
import { openStudent } from "@/admin/nav";
import { useAdminRole } from "@/admin/role";
import { Group, LockLine, Panel, Screen } from "@/admin/ui";
import { go } from "@/api/prefetch";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { Press } from "@/motion";
import { layout, space } from "@/theme";
import { adminClinicCalls, cohortStore, useAdminRequests } from "../api";
import { dateLabel } from "../logic";
import { REQUEST_SECTIONS, requestCost } from "../requests";
import { ClinicLoaded, ClinicRequestsSkeleton, Pills } from "./kit";

/**
 * The one Requests page, as on the website: Leave, OPD leave, Online. Waiting
 * first, decided folded under it. Approve acts at once with Undo; Decline asks
 * for an optional reason; a decided one has Take back (it waits again, and the
 * leaves, attendance and OPD days go back as they were).
 */

type Item = W.ClinicRequestItem;
type Decision = W.ClinicRequestDecideBody["decision"];
const TONE = { waiting: "warn", approved: "ok", declined: "alert" } as const;
const WORD = { waiting: "Waiting", approved: "Approved", declined: "Declined" } as const;

/** Past this many letters a reason opens with Read all. */
export const REASON_FOLD = 220;

/** The student's reason in full; a long one shows three lines and opens with Read all. */
export function FullReason({ text, testID }: { text: string; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  const long = text.length > REASON_FOLD;
  return (
    <View style={{ gap: space[1], alignItems: "flex-start" }}>
      <T v="small" tone="muted" numberOfLines={long && !open ? 3 : undefined} testID={testID}>
        {text}
      </T>
      {long ? <Button kind="text" label={open ? "Show less" : "Read all"} onPress={() => setOpen((o) => !o)} testID={testID ? `${testID}-more` : undefined} /> : null}
    </View>
  );
}

/** Who asks, for what, why, and what it costs. */
function Ask({ x }: { x: Item }) {
  const cost = requestCost(x.leaves);
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <Press accessibilityRole="button" accessibilityLabel={`Open ${x.name ?? "student"}`} onPress={() => openStudent(x.userId)} scale={0.98} style={{ flex: 1, minWidth: 0 }} innerStyle={{ minHeight: layout.target, justifyContent: "center" }} testID={`req-${x.id}-name`}>
          <T v="bodyStrong">{x.name ?? "Student"}</T>
        </Press>
        {x.status === "waiting" ? null : <Status tone={TONE[x.status]}>{WORD[x.status]}</Status>}
      </View>
      <T num>{x.what}</T>
      {x.reason ? <FullReason text={x.reason} testID={`req-${x.id}-reason`} /> : null}
      {x.status === "waiting" && x.partners ? <T v="small" testID={`req-${x.id}-partners`}>{`Travels with ${x.partners.names}.${x.partners.note ? ` ${x.partners.note}` : ""}`}</T> : null}
      {cost ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }}>
          <T v="small" num testID={`req-${x.id}-cost`}>
            {cost}
          </T>
          {x.leaves!.over ? <Tag tone="warn">More than allowed</Tag> : null}
        </View>
      ) : null}
      {x.note ? <T v="small">Your note: {x.note}</T> : null}
    </View>
  );
}

function DeclineSheet({ item, busy, onClose, onDecline }: { item: Item | null; busy: boolean; onClose: () => void; onDecline: (note: string) => void }) {
  const [note, setNote] = React.useState("");
  return (
    <Sheet open={!!item} onClose={onClose} title={item ? `Decline: ${item.name ?? "student"}` : ""} testID="req-decline-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted" num>
          {item?.what ?? ""}
        </T>
        <Field label="Reason for the student (optional)" value={note} onChangeText={setNote} maxLength={200} testID="req-decline-note" />
        <Button kind="quiet" label="Decline" busy={busy} needsServer onPress={() => onDecline(note.trim())} testID="req-decline-go" />
      </View>
    </Sheet>
  );
}

function Body({ d }: { d: W.ClinicRequests }) {
  const role = useAdminRole();
  const canWrite = d.canWrite && role.canWrite;
  const { run, busy } = useAdminAction();
  const [open, setOpen] = React.useState<W.ClinicRequestSection[]>([]);
  const [give, setGive] = React.useState<{ name: string; dates: string[] } | null>(null);
  const [declining, setDeclining] = React.useState<Item | null>(null);
  const decide = async (x: Item, decision: Decision, note?: string, partners?: W.ClinicPartnerChoice): Promise<boolean> => {
    const r = await run("clinic", () => adminClinicCalls.decideRequest({ source: x.source, id: x.id, decision, ...(note ? { note } : {}), ...(partners ? { partners } : {}) }), { tag: `${x.id}:${partners === "alone" ? "alone" : decision}` });
    if (r === undefined) return false;
    const line = `${x.name ?? "Student"}: ${r.message}`;
    // Days still missing stay on the page until the admin has given one.
    setGive(r.giveDay ? { name: x.name ?? "The student", dates: r.giveDay.dates } : null);
    toast.show(line, decision === "take_back" ? undefined : { action: { label: "Undo", onPress: () => void decide(x, "take_back") } });
    return true;
  };
  return (
    <View style={{ gap: space[5] }}>
      {d.cohorts.length > 1 && d.cohortId ? <Pills label="Batch" value={d.cohortId} onChange={(id) => cohortStore.set({ id })} options={d.cohorts} testID="req-cohort" /> : null}
      {give ? (
        <Notice tone="warn" testID="req-give-day">
          <View style={{ gap: space[2], alignItems: "flex-start" }}>
            <T v="bodyStrong" num>{`${give.name} needs an OPD day in place of ${give.dates.map((d) => dateLabel(d)).join(", ")}.`}</T>
            <SmallButton label="Give a day" onPress={() => go("/admin/clinic/board")} testID="req-give-day-go" />
          </View>
        </Notice>
      ) : null}
      {REQUEST_SECTIONS.map((s) => {
        const part = d.sections[s.id];
        const shown = open.includes(s.id);
        return (
          <Group key={s.id} title={s.title} count={part.waiting.length || undefined} action={s.id === "online" && canWrite ? { label: "Mark students online", onPress: () => go("/admin/clinic/online"), testID: "req-mark-online" } : undefined} testID={`req-${s.id}`}>
            {part.waiting.length ? (
              <Panel rows>
                {part.waiting.map((x) => (
                  <View key={x.id} testID={`req-${x.id}`} style={{ paddingVertical: space[3], gap: space[3] }}>
                    <Ask x={x} />
                    {canWrite && x.partners ? (
                      <View style={{ flexDirection: "row" }}>
                        <SmallButton label={`Approve only ${x.name ?? "this student"}`} busy={busy === `${x.id}:alone`} onPress={() => decide(x, "approve", undefined, "alone")} testID={`req-${x.id}-alone`} />
                      </View>
                    ) : null}
                    {canWrite ? (
                      <View style={{ flexDirection: "row", gap: space[2] }}>
                        <View style={{ flex: 1 }}>
                          <Button small label={x.partners ? "Approve together" : "Approve"} busy={busy === `${x.id}:approve`} disabled={!!busy} needsServer onPress={() => void decide(x, "approve", undefined, x.partners ? "together" : undefined)} testID={`req-${x.id}-approve`} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Button small kind="quiet" label="Decline" disabled={!!busy} onPress={() => setDeclining(x)} testID={`req-${x.id}-decline`} />
                        </View>
                      </View>
                    ) : null}
                  </View>
                ))}
              </Panel>
            ) : (
              <Quiet>{s.none}</Quiet>
            )}
            {part.decided.length ? <Button kind="text" label={shown ? "Hide decided" : `Decided (${part.decided.length})`} onPress={() => setOpen((o) => (shown ? o.filter((i) => i !== s.id) : [...o, s.id]))} testID={`req-${s.id}-decided`} /> : null}
            {shown ? (
              <Panel rows>
                {part.decided.map((x) => (
                  <View key={x.id} testID={`req-${x.id}`} style={{ paddingVertical: space[3], gap: space[2] }}>
                    <Ask x={x} />
                    {canWrite ? (
                      <View style={{ flexDirection: "row" }}>
                        <SmallButton label="Take back" busy={busy === `${x.id}:take_back`} onPress={() => decide(x, "take_back")} testID={`req-${x.id}-back`} />
                      </View>
                    ) : null}
                  </View>
                ))}
              </Panel>
            ) : null}
          </Group>
        );
      })}
      {canWrite ? null : <LockLine />}
      <DeclineSheet key={declining?.id ?? "none"} item={declining} busy={!!busy} onClose={() => setDeclining(null)} onDecline={(note) => declining && void decide(declining, "decline", note || undefined).then((ok) => ok && setDeclining(null))} />
    </View>
  );
}

export function AdminRequestsScreen() {
  const q = useAdminRequests();
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen testID="admin-requests" title="Requests" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the requests" skeleton={<ClinicRequestsSkeleton />}>
        {(d) => <Body key={d.cohortId ?? "none"} d={d} />}
      </ClinicLoaded>
    </Screen>
  );
}
