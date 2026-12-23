import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { useMe } from "@/api/queries";
import { api } from "@/auth";
import { Button, Chips, Field, Label, QuietEmpty, RowsSkeleton, Stone, T } from "@/ds";
import { toast } from "@/ds/toast";
import { useDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { Page, Tag } from "@/lab/shell";
import { QuietError } from "@/library/kit";
import { Enter } from "@/motion";
import { space } from "@/theme";

import { allEntries, journal, JOURNAL_MAX, journalOpen, MOODS, newEntry, type JournalEntry } from "./store";

export const journalKey = ["journal"] as const;
type Mood = (typeof MOODS)[number] | "";
const MOOD_OPTIONS = MOODS.map((m) => ({ id: m as Mood, name: m.charAt(0).toUpperCase() + m.slice(1) }));

/** "23 Dec, 4:05 pm" in India's time. */
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/**
 * The private journal: the website's entries, and a box to write in. It works
 * with no internet (the entries read last time, and new ones kept on the phone
 * until they are sent). An entry is plain text on the page, never a button, so
 * its words never reach a press label.
 */
export function JournalScreen() {
  const me = useMe();
  const open = journalOpen(me.data?.access);
  const q = useQuery({ queryKey: journalKey, queryFn: () => api.get<{ entries: JournalEntry[] }>("/journal"), enabled: open });
  const waiting = journal.state.use((s) => s);
  const mine = waiting.owner === me.data?.id ? waiting.entries : [];
  const [text, setText] = React.useState("");
  const [mood, setMood] = React.useState<Mood>("");
  const [busy, setBusy] = React.useState(false);
  const draft = useDraft<{ text: string; mood: string }>("journal", { text, mood }, (d) => {
    setText((now) => now || String(d.text ?? ""));
    if (MOODS.some((m) => m === d.mood)) setMood(d.mood as Mood);
  });
  const refetch = q.refetch;
  React.useEffect(() => {
    if (open) void journal.flush();
  }, [open]);
  // Entries just reached the account: read the list again.
  const seen = React.useRef(waiting.sent);
  React.useEffect(() => {
    if (seen.current === waiting.sent) return;
    seen.current = waiting.sent;
    void refetch();
  }, [waiting.sent, refetch]);

  const save = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await journal.add(newEntry(text, mood || null));
      draft.clear();
      setText("");
      setMood("");
      haptic.success();
    } catch {
      toast.show("This phone could not keep the entry. Your words are still here.");
    } finally {
      setBusy(false);
    }
  };
  const list = allEntries(mine, q.data?.entries ?? []);

  if (me.data && !open)
    return (
      <Page testID="journal" home="/me" title="Journal" area="me">
        <QuietEmpty title="The journal is not open for your account" />
      </Page>
    );
  return (
    <Page testID="journal" home="/me" title="Journal" lead="Private to you. No teacher or admin sees it." area="me">
      <Enter i={0} style={{ gap: space[4] }}>
        <Field label="What has been on your mind this week?" area value={text} onChangeText={setText} maxLength={JOURNAL_MAX} testID="journal-text" />
        <View style={{ gap: space[2] }}>
          <Label>How are you feeling? You can skip this</Label>
          <Chips label="How are you feeling" options={MOOD_OPTIONS} value={mood} onChange={(m) => setMood((now) => (now === m ? "" : m))} />
        </View>
        <Button label="Save entry" testID="journal-save" disabled={!text.trim()} busy={busy} onPress={save} />
      </Enter>
      <Enter i={1} style={{ gap: space[3] }}>
        <Label>Your entries</Label>
        {list.map((e) => (
          <Stone key={e.id} testID={`entry-${e.id}`}>
            <View style={{ gap: space[2] }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }}>
                <T v="caption" tone="muted" num>
                  {[when(e.createdAt), e.moodTag].filter(Boolean).join(" · ")}
                </T>
                {e.waiting ? <Tag>Kept on this phone, not sent yet</Tag> : null}
              </View>
              <T>{e.content}</T>
            </View>
          </Stone>
        ))}
        {list.length ? null : q.isError ? (
          <QuietError what="your journal" error={q.error} onRetry={() => void q.refetch()} testID="journal-error" />
        ) : q.isPending && q.fetchStatus !== "paused" ? (
          <RowsSkeleton />
        ) : (
          <QuietEmpty testID="journal-empty" title="No entries yet" body="Write your first one above." />
        )}
      </Enter>
    </Page>
  );
}
