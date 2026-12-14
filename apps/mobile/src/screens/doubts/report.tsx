import * as React from "react";
import { View } from "react-native";

import type { DoubtReportBody, DoubtReportResult } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { api } from "@/auth";
import { Button, Sheet, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";

/** What a student is reporting: a whole doubt, or one answer on it. */
export type ReportTarget = { doubtId: string; replyId?: string };

/** POST /doubts/reports. The server finds out who wrote it; the student never needs to. */
export const reportDoubt = (body: DoubtReportBody) => api.post<DoubtReportResult>("/doubts/reports", body);

/**
 * "Report" on a doubt or an answer: report the writing, or the person who
 * wrote it. One press sends one report; the sheet closes when it is sent.
 */
export function ReportSheet({ target, onClose }: { target: ReportTarget | null; onClose: () => void }) {
  const [busy, setBusy] = React.useState<"content" | "person" | null>(null);
  const sending = React.useRef(false);
  // Keep the last target while the sheet slides away, so its words do not jump.
  const [last, setLast] = React.useState<ReportTarget | null>(target);
  if (target && target !== last) setLast(target);
  const t = target ?? last;
  const thing = t?.replyId ? "answer" : "doubt";
  const send = async (about: "content" | "person") => {
    if (!target || sending.current) return;
    sending.current = true;
    setBusy(about);
    try {
      await reportDoubt({ doubtId: target.doubtId, replyId: target.replyId ?? null, about });
      haptic.success();
      toast.show("Reported. Thanks for flagging it.");
      onClose();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      sending.current = false;
      setBusy(null);
    }
  };
  return (
    <Sheet open={target !== null} onClose={onClose} title={`Report this ${thing}`} testID="doubt-report">
      <View style={{ gap: space[3] }}>
        <T tone="muted">Faculty will look at it. The person is not told who reported.</T>
        <Button kind="danger" label={`Report this ${thing}`} busy={busy === "content"} disabled={busy === "person"} onPress={() => void send("content")} testID="doubt-report-content" />
        <Button kind="quiet" label="Report the person who wrote it" busy={busy === "person"} disabled={busy === "content"} onPress={() => void send("person")} testID="doubt-report-person" />
        <Button kind="text" full label="Cancel" onPress={onClose} testID="doubt-report-cancel" />
      </View>
    </Sheet>
  );
}
