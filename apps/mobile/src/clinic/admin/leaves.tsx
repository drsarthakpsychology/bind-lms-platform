import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { FilterChips, Quiet, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, Field, Sheet, T } from "@/ds";
import { Screen, Locked } from "@/admin/ui";
import { StaggerList } from "@/motion";
import { space, useTheme } from "@/theme";
import { adminClinicCalls, useAdminLeaves } from "../api";
import { ClinicLoaded, ClinicRequestsSkeleton } from "./kit";
import type { AdminLeave } from "../contract";
import { dateLabel, leavesLine, requestTitle, timeLabel } from "../logic";
import { LeaveWord } from "../parts";

/**
 * Approve or not, with an optional note the student sees. A decision already
 * made can be changed the other way (`change`): then a note is needed, and the
 * student gets a notice.
 */
function DecideSheet({ item, decision, onClose }: { item: AdminLeave | null; decision: "approve" | "reject"; onClose: () => void }) {
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const change = !!item && item.status !== "pending";
  const word = decision === "approve" ? "approved" : "not approved";
  const go = async () => {
    if (!item) return;
    if (change && !note.trim()) return setError("Write a short note for the student: why it changed.");
    setError(null);
    const r = await run("clinic", () => adminClinicCalls.decide(item.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}) }), {
      done: change ? `Changed to ${word} for ${item.name}` : decision === "approve" ? `Approved for ${item.name}` : `Not approved for ${item.name}`,
    });
    if (r !== undefined) {
      setNote("");
      onClose();
    }
  };
  return (
    <Sheet open={!!item} onClose={onClose} title={item ? (change ? `Change to ${word}?` : `${decision === "approve" ? "Approve" : "Not approve"}: ${item.name}`) : ""} testID="decide-sheet">
      <View style={{ gap: space[4] }}>
        {change && item ? (
          <T tone="muted" testID="decide-change-line">
            {item.name}&apos;s leave is {item.status === "approved" ? "approved" : "not approved"} now. It changes to {word}
            {item.kind !== "early" ? (decision === "approve" ? " and uses a leave again" : " and gives the leave back") : ""}. They get a notice with your note.
          </T>
        ) : null}
        {item?.overLimit && decision === "approve" ? (
          <T v="small" tone="alert">
            {item.name} has no leaves left. Approving still counts it.
          </T>
        ) : null}
        <Field label={change ? "Note to the student" : "Note to the student (optional)"} value={note} onChangeText={setNote} maxLength={200} testID="decide-note" />
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="decide-error">
            {error}
          </T>
        ) : null}
        <Button kind={decision === "approve" ? "primary" : "quiet"} label={change ? "Change it" : decision === "approve" ? "Approve" : "Not approve"} busy={!!busy} onPress={() => void go()} testID="decide-go" />
      </View>
    </Sheet>
  );
}

function LeaveCard({ l, onDecide, canWrite }: { l: AdminLeave; onDecide: (d: "approve" | "reject") => void; canWrite: boolean }) {
  const c = useTheme();
  return (
    <View testID={`aleave-${l.id}`} style={{ paddingVertical: space[4], gap: space[2], borderTopWidth: 1, borderColor: c.hairline }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong">{l.name}</T>
          <T v="small" tone="muted">
            {requestTitle(l)}
          </T>
        </View>
        <LeaveWord s={l.status} />
      </View>
      {l.sessions.map((s) => (
        <T key={s.id} v="small" num>
          {s.title} · {dateLabel(s.date)}
          {s.start ? `, ${timeLabel(s.start)}` : ""}
        </T>
      ))}
      {l.reason ? (
        <T v="small" tone="muted">
          “{l.reason}”
        </T>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], alignItems: "center" }}>
        {l.overLimit ? <Tag tone="alert">Over the limit</Tag> : null}
        {l.kind !== "early" ? (
          <T v="small" tone="muted" num>
            {leavesLine(l.left)} of {l.allowance}
          </T>
        ) : (
          <T v="small" tone="muted">
            Does not use a leave
          </T>
        )}
      </View>
      {l.adminNote ? (
        <T v="small" tone="muted">
          Your note: {l.adminNote}
        </T>
      ) : null}
      {l.status === "pending" ? <Locked><View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
          <SmallButton label="Approve" onPress={() => onDecide("approve")} testID={`aleave-${l.id}-approve`} />
          <SmallButton label="Not approve" danger onPress={() => onDecide("reject")} testID={`aleave-${l.id}-reject`} />
        </View></Locked> : (l.status === "approved" || l.status === "rejected") && l.kind !== "missed" ? <Locked><View style={{ flexDirection: "row", paddingTop: space[1] }}>
          <SmallButton label={l.status === "approved" ? "Change to not approved" : "Change to approved"} onPress={() => onDecide(l.status === "approved" ? "reject" : "approve")} testID={`aleave-${l.id}-change`} />
        </View></Locked> : null}
    </View>
  );
}

/** Leave requests: the waiting ones first, each with its sessions, reason and the over-limit flag. */
export function AdminLeavesScreen() {
  const [status, setStatus] = React.useState<"pending" | "all">("pending");
  const q = useAdminLeaves(status);
  const { canWrite } = useAdminRole();
  const { refresh, refreshing } = useRefreshAdmin();
  const [open, setOpen] = React.useState<{ item: AdminLeave; d: "approve" | "reject" } | null>(null);
  return (
    <Screen testID="admin-leaves" title="Leave requests" onRefresh={refresh} refreshing={refreshing}>
      <FilterChips label="Show" value={status} onChange={setStatus} testID="aleave-filter" options={[{ id: "pending", name: "Waiting" }, { id: "all", name: "All" }]} />
      <ClinicLoaded admin q={q} what="leave requests" skeleton={<ClinicRequestsSkeleton />}>
        {(d) =>
          d.length ? (
            <StaggerList>
              {d.map((l) => (
                <LeaveCard key={l.id} l={l} canWrite={canWrite} onDecide={(x) => setOpen({ item: l, d: x })} />
              ))}
            </StaggerList>
          ) : (
            <Quiet>{status === "pending" ? "Nothing waiting." : "No requests yet."}</Quiet>
          )
        }
      </ClinicLoaded>
      <DecideSheet key={open ? `${open.item.id}|${open.d}` : "none"} item={open?.item ?? null} decision={open?.d ?? "approve"} onClose={() => setOpen(null)} />
    </Screen>
  );
}
