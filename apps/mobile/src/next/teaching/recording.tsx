import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";

import type { AdminRecordingLecture } from "@/api/contract-day";
import { recordingKey, sessionCalls, useRecording } from "@/next/api/teaching";
import { Panel, Quiet, Row, Search, T } from "@/next/kit";
import { attempt } from "./shared";

const only = (names?: string[]) => (names?.length ? `Only ${names.join(" and ")} can open it` : "");

/** A session that is over: which lecture is its recording. Who missed it gets "Watch the recording". */
export function Recording({ id, may }: { id: string; may: boolean }) {
  const [open, setOpen] = React.useState(false);
  const r = useRecording(id, true).data;
  if (!r) return null;
  const l = r.linked;
  const sub = !l ? "Not linked" : [l.title, l.closed ? "Students cannot open it now" : only(l.only)].filter(Boolean).join(". ");
  return (
    <>
      <Row icon="video" title="Recording" sub={sub} onPress={may ? () => setOpen(true) : undefined} testID="recording-row" />
      <Panel open={open} onClose={() => setOpen(false)} title="Recording" testID="recording-panel">
        {open ? <Inside id={id} now={l?.id ?? null} lectures={r.lectures} onClose={() => setOpen(false)} /> : null}
      </Panel>
    </>
  );
}

function Inside({ id, now, lectures, onClose }: { id: string; now: string | null; lectures: AdminRecordingLecture[]; onClose: () => void }) {
  const [find, setFind] = React.useState("");
  const client = useQueryClient();
  const busy = React.useRef(false);
  const needle = find.trim().toLowerCase();
  const rows = lectures.filter((l) => !needle || l.title.toLowerCase().includes(needle));
  const save = (lessonId: string | null) => {
    if (busy.current) return;
    busy.current = true;
    attempt(() => sessionCalls.saveRecording(id, lessonId), "session.change", lessonId ? "Recording linked" : "Link removed")
      .then((page) => {
        client.setQueryData(recordingKey(id), page);
        onClose();
      })
      .catch(() => undefined)
      .finally(() => (busy.current = false));
  };
  return (
    <>
      {now ? (
        <Quiet icon="cross" needsNet onPress={() => save(null)} testID="recording-none">
          Remove the link
        </Quiet>
      ) : null}
      {lectures.length > 8 ? <Search value={find} onChange={setFind} hint="Name of the lecture" /> : null}
      {rows.map((l) => (
        <Row key={l.id} title={l.title} sub={[l.week ? `Week ${l.week}` : "", only(l.only)].filter(Boolean).join(". ") || undefined} picked={l.id === now} onPress={() => (l.id === now ? onClose() : save(l.id))} testID={`recording-${l.id}`} />
      ))}
      {rows.length ? null : <T tone="soft">{needle ? `No lecture is called ${find.trim()}` : "This batch has no open lecture with a video yet."}</T>}
    </>
  );
}
