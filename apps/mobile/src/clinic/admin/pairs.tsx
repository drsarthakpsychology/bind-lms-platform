import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Quiet, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { Group, Panel } from "@/admin/ui";
import { Button, Field, Row, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { findPartner, pairTitle, type Board } from "../plan";
import { boardCalls } from "../plan-api";

/**
 * Students who travel together (admins only; students never see or change
 * this). Linked students are kept on the same OPD days when the planner can;
 * the days it could not are listed with the reason. Link and unlink save at
 * once, each with Undo. An older server sends no `travelsWith`: nothing shows.
 */

const label = (m: { name: string | null; roll: string | null }) => m.name?.trim() || m.roll || "Student";
const MAX_GROUP = 4;

function usePairActions(cohortId: string) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState(false);
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin"] });
  async function call(fn: () => Promise<W.ClinicOpdPairResult>): Promise<W.ClinicOpdPairResult | null> {
    const r = await guarded(role, "clinic", async () => {
      setBusy(true);
      try {
        const x = await fn();
        haptic.success();
        return x;
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
        return null;
      } finally {
        setBusy(false);
        refresh();
      }
    });
    return r ?? null;
  }
  const undo = (line: string, fn: () => Promise<W.ClinicOpdPairResult>) => () =>
    void fn().then(
      () => {
        toast.show(line);
        refresh();
      },
      (e: unknown) => toast.show(messageOf(e)),
    );
  return {
    busy,
    /** Link two students. Undo takes out the one who joined. */
    link: async (me: W.ClinicOpdBoardRow, other: W.ClinicOpdBoardRow, joining: string) => {
      const r = await call(() => boardCalls.linkPair({ cohortId, userIds: [me.userId, other.userId] }));
      if (r) toast.show(`${label(me)} and ${label(other)} travel together. The planner keeps them on the same days when it can.`, { action: { label: "Undo", onPress: undo("Undone. They are no longer linked.", () => boardCalls.unlinkPair(joining, cohortId)) } });
      return !!r;
    },
    /** Take this student out of their group. Undo links the same group again. */
    unlink: async (me: W.ClinicOpdBoardRow, partners: W.ClinicOpdPairMember[]) => {
      const was = await call(() => boardCalls.unlinkPair(me.userId, cohortId));
      if (was) toast.show(`${label(me)} no longer travels with ${partners.length > 1 ? "the group" : label(partners[0] ?? { name: null, roll: null })}.`, was.members.length > 1 ? { action: { label: "Undo", onPress: undo("Undone. They travel together again.", () => boardCalls.linkPair({ cohortId, userIds: was.members.map((m) => m.userId) })) } } : undefined);
      return !!was;
    },
  };
}

/** The splits that concern this student (and the "and more" line of their group). */
export function splitsFor(splits: readonly W.ClinicOpdPairSplitView[], userId: string): W.ClinicOpdPairSplitView[] {
  const groups = new Set(splits.filter((s) => s.userIds.includes(userId)).map((s) => s.pairId));
  return splits.filter((s) => s.userIds.includes(userId) || (s.date === null && groups.has(s.pairId)));
}

/** In one student's OPD: who they travel with, the days apart, link and unlink. */
export function TravelPartners({ b, row, canAct }: { b: Board; row: W.ClinicOpdBoardRow; canAct: boolean }) {
  const act = usePairActions(b.cohortId);
  const [picking, setPicking] = React.useState(false);
  const [text, setText] = React.useState("");
  // Older servers send no partner list at all; newer ones send one on every row (maybe empty).
  if (row.travelsWith === undefined) return null;
  const partners = row.travelsWith;
  if (!canAct && !partners.length) return null;
  const apart = splitsFor(b.pairSplits ?? [], row.userId);
  const others = b.rows.filter((r) => r.userId !== row.userId && !partners.some((p) => p.userId === r.userId));
  const t = text.trim().toLowerCase();
  const matches = t ? others.filter((r) => (r.name ?? "").toLowerCase().includes(t) || (r.roll ?? "").toLowerCase().includes(t)).slice(0, 8) : [];
  const exact = findPartner(text, others);
  const pick = async (other: W.ClinicOpdBoardRow) => {
    // The one who joins: the student not linked to anyone yet.
    const ok = await act.link(row, other, partners.length ? other.userId : row.userId);
    if (ok) {
      setPicking(false);
      setText("");
    }
  };
  return (
    <Group title={partners.length ? pairTitle(partners) : "Travels with"} action={canAct && partners.length < MAX_GROUP - 1 ? { label: partners.length ? "Add someone" : "Link a student", onPress: () => setPicking(true), testID: "opd-pair-add" } : undefined} testID="opd-pairs">
      {partners.length ? (
        <Panel rows>
          {partners.map((p) => (
            <Row key={p.userId} title={label(p)} meta={p.name && p.roll ? p.roll : undefined} testID={`opd-pair-${p.userId}`} />
          ))}
        </Panel>
      ) : (
        <Quiet>Link students who come together, for example on the same route. Only staff see this.</Quiet>
      )}
      {canAct && partners.length ? (
        <View style={{ alignItems: "flex-start" }}>
          <SmallButton label={partners.length > 1 ? `Take ${label(row)} out of this group` : "Unlink"} busy={act.busy} onPress={() => act.unlink(row, partners)} testID="opd-pair-unlink" />
        </View>
      ) : null}
      {apart.length ? (
        <Panel style={{ gap: space[2] }} testID="opd-pair-apart">
          <T v="caption" tone="muted">
            Days apart
          </T>
          {apart.map((s) => (
            <T key={`${s.pairId}|${s.date ?? "more"}|${s.batch ?? ""}`} v="small">
              {s.text}
            </T>
          ))}
        </Panel>
      ) : null}
      <Sheet open={picking} onClose={() => setPicking(false)} title={partners.length ? "Add someone else" : `${label(row)} travels with`} testID="opd-pair-sheet">
        <View style={{ gap: space[3] }}>
          <Field label="Roll number or name" value={text} onChangeText={setText} autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => exact && void pick(exact)} testID="opd-pair-find" />
          {matches.length ? (
            <Panel rows>
              {matches.map((r) => (
                <Row key={r.userId} title={label(r)} meta={r.roll ?? undefined} onPress={act.busy ? undefined : () => void pick(r)} testID={`opd-pair-pick-${r.userId}`} />
              ))}
            </Panel>
          ) : (
            <Quiet>{t ? "No student matches. Check the spelling, or try the roll number." : "Type a roll number or a name, then tap the student."}</Quiet>
          )}
          {exact && matches.length > 1 ? <Button kind="quiet" label={`Link ${label(exact)}`} busy={act.busy} onPress={() => void pick(exact)} testID="opd-pair-go" /> : null}
        </View>
      </Sheet>
    </Group>
  );
}

/** On the board: sessions where students who travel together are apart, each opening the first student. */
export function PairSplits({ b, onOpen }: { b: Board; onOpen: (userId: string) => void }) {
  const splits = b.pairSplits ?? [];
  if (!splits.length) return null;
  const count = splits.filter((s) => s.date).length;
  return (
    <Group title="Travel together, days apart" count={count || undefined} testID="board-pair-splits">
      <Panel rows>
        {splits.map((s) => (
          <Row key={`${s.pairId}|${s.date ?? "more"}|${s.batch ?? ""}`} title={s.text} onPress={s.date && s.userIds[0] ? () => onOpen(s.userIds[0]!) : undefined} testID={`board-pair-split-${s.pairId}-${s.date ?? "more"}`} />
        ))}
      </Panel>
    </Group>
  );
}
