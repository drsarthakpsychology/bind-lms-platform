import type { QueryClient } from "@tanstack/react-query";

import type { Marks, MarksResult, SaveMarksResult } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { learnKeys } from "@/api/learn";
import { queueWrite } from "@/api/queued";
import { api } from "@/auth";

/** Send one change and keep the answer as the copy on the phone. */
export async function saveMark(qc: QueryClient, changes: Marks): Promise<boolean> {
  const prev = qc.getQueryData<MarksResult>(learnKeys.marks);
  // Show the change at once; the server's answer replaces it.
  if (prev) qc.setQueryData<MarksResult>(learnKeys.marks, { ...prev, marks: { v: 1, bookmarks: { ...prev.marks.bookmarks, ...changes.bookmarks }, notes: { ...prev.marks.notes, ...changes.notes } } });
  try {
    const r = await api.put<SaveMarksResult>("/study/marks", { changes });
    qc.setQueryData<MarksResult>(learnKeys.marks, { marks: r.marks, synced: r.synced });
    return true;
  } catch (e) {
    // No internet or our server hiccuped: the change is kept on the phone and sent when it can be, in order.
    if (e instanceof ApiFailure && (e.code === "network" || e.code === "server_error" || e.code === "rate_limited")) {
      void queueWrite({ method: "PUT", path: "/study/marks", body: { changes }, scope: "marks" })
        .then((r) => {
          const x = r as SaveMarksResult | undefined;
          if (x?.marks) qc.setQueryData<MarksResult>(learnKeys.marks, { marks: x.marks, synced: x.synced });
        })
        .catch(() => undefined);
    }
    return false;
  }
}
