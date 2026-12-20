import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Quiet, SmallButton } from "@/admin/kit";
import { Panel } from "@/admin/ui";
import { Row, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { dateLabel } from "../logic";
import { caseTitle } from "../papers";
import { notSetUp, SOURCE_NAME } from "../plan";
import { boardCalls, useStudentCases } from "../plan-api";

/**
 * "Belongs to another case" on one paper (the website's relink): the
 * student's other cases, a tap moves the paper there, and Undo moves it back.
 * Only for those who may review papers. An older server without the cases
 * list: the choice is not shown.
 */
export function RelinkPaper({ p }: { p: W.ClinicOpdAdminPaper }) {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState<string | null>(null);
  const q = useStudentCases(p.userId, open);
  if (q.isError && notSetUp(q.error)) return null;
  const others = (q.data ?? []).filter((c) => c.id !== p.caseId && c.completion !== "void");
  const move = async (to: string, back: string | null, words: (r: W.ClinicOpdAdminPaper) => string) => {
    setBusy(to);
    try {
      const r = await boardCalls.relink(p.id, { caseId: to });
      haptic.success();
      setOpen(false);
      toast.show(words(r), back ? { action: { label: "Undo", onPress: () => void move(back, null, () => "Undone. The paper is back on its first case.") } } : undefined);
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(null);
      void qc.invalidateQueries({ queryKey: ["admin"] });
    }
  };
  if (!open) return <SmallButton label="Belongs to another case" onPress={() => setOpen(true)} testID="paper-relink" />;
  return (
    <View style={{ gap: space[2] }} testID="paper-relink-list">
      <T v="small" tone="muted">
        Move this paper to
      </T>
      {q.isPending ? (
        <Quiet>Loading their cases</Quiet>
      ) : q.isError ? (
        <Quiet>{messageOf(q.error)}</Quiet>
      ) : others.length ? (
        <Panel rows>
          {others.map((c) => (
            <Row key={c.id} title={caseTitle(c)} meta={SOURCE_NAME[c.source]} trailing={busy === c.id ? "Moving" : undefined} onPress={() => (busy ? undefined : void move(c.id, p.caseId, (r) => `Moved to the case of ${dateLabel(r.caseDate)}.`))} testID={`paper-relink-${c.id}`} />
          ))}
        </Panel>
      ) : (
        <Quiet>This student has no other case.</Quiet>
      )}
    </View>
  );
}
