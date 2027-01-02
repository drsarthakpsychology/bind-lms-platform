import * as React from "react";

import { messageOf } from "@/api/errors";
import { keepNotes, talkCalls, useConcernNotes } from "@/next/api/messages";
import { Button, Card, Field, forgetField, Group, Panel, Quiet, say, T, Under } from "@/next/kit";
import { Reason } from "./parts";
import { ago } from "./talks";

/** What the admins wrote for themselves on a private concern. Not shown when this server has no notes. */
export function ConcernNotesBox({ refId }: { refId: string }) {
  const d = useConcernNotes(refId).data;
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  if (!d?.ready || (!d.canWrite && !d.notes.length)) return null;
  const keep = `concern-note:${refId}`;
  const save = async () => {
    setBusy(true);
    try {
      keepNotes(refId, await talkCalls.note(refId, text.trim()));
      forgetField(keep);
      setText("");
      say("Note saved");
    } catch (e) {
      say(messageOf(e));
    }
    setBusy(false);
  };
  return (
    <Box none={!d.notes.length}>
      {d.notes.map((n) => (
        <Card key={n.id} gap={3}>
          <T v="small">{`${n.author}, ${ago(n.createdAt)}`}</T>
          <T selectable>{n.body}</T>
        </Card>
      ))}
      {d.canWrite ? (
        <>
          <Field label="Note for the admins" value={text} onChange={setText} lines={2} keep={keep} max={2000} testID="concern-note" />
          {text.trim() ? (
            <Quiet icon="check" needsNet off={busy} onPress={() => void save()} testID="save-concern-note">
              Save the note
            </Quiet>
          ) : null}
        </>
      ) : null}
    </Box>
  );
}

const WHY = ["We spoke about it", "This is put right now", "I passed it on to the right person"];
/** Close a private concern without a reply. The reason may stay empty. */
export function ClosePanel({ open, name, onClose, onYes }: { open: boolean; name: string; onClose: () => void; onYes: (why: string) => void }) {
  const [why, setWhy] = React.useState("");
  return (
    <Panel
      open={open}
      onClose={onClose}
      title="Close without a reply?"
      testID="close-panel"
      foot={
        <Button icon="check" onPress={() => onYes(why.trim())} testID="close-yes">
          Close it
        </Button>
      }
    >
      <T tone="soft">{`${name} is told kindly that it is closed, and can write again at any time.`}</T>
      <Reason items={WHY} value={why} onChange={setWhy} label={`Why? ${name} reads this. You can leave it empty.`} />
    </Panel>
  );
}

/** Without a note one closed line; a note that is there is always seen. */
function Box({ none, children }: { none: boolean; children: React.ReactNode }) {
  const [empty] = React.useState(none);
  if (empty)
    return (
      <Under title="Note for the admins" sub="Only admins see this" testID="concern-box">
        {children}
      </Under>
    );
  return <Group title="Only admins see this">{children}</Group>;
}
