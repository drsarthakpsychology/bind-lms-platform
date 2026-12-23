import { MessageCircle, MoreHorizontal, Phone } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { callLink, waNumber, whatsapp } from "@/admin/format";
import { BackBar, Button, Field, IconButton, Label, OwnHeader, QuietEmpty, Screen, Sheet, Stone, T } from "@/ds";
import { openLink } from "@/lib/open";
import { AreaProvider, space, useTheme } from "@/theme";
import { ClinicLoaded } from "../loaded";
import { teamPageCalls, useTeamAction, useTeamPage, whenLine } from "../team-page";
import { ShareNumber } from "../team-share";
import { Line, StoneList } from "../ui";

/** My team: everyone in it (lead first), Call and WhatsApp where they chose to show their number, then my lead's updates. */
export function MyTeamScreen() {
  const q = useTeamPage();
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title="My team" testID="my-team" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your team">
          {(d: W.ClinicTeamPage) => (
            <View style={{ gap: space[5] }}>
              {d.updatesReady ? <ShareNumber share={d.share} hasNumber={d.hasNumber} /> : null}
              {d.team ? (
                <>
                  <View style={{ gap: space[2] }}>
                    <Label>{d.team.time}</Label>
                    <T v="h3" testID="my-team-name">
                      {d.team.name}
                    </T>
                    <StoneList>
                      {d.members.map((m) => (
                        <Mate key={m.userId} m={m} numbers={d.updatesReady} />
                      ))}
                    </StoneList>
                  </View>
                  {d.updatesReady ? <Updates data={d} /> : null}
                </>
              ) : (
                <QuietEmpty title="Not in a team yet" />
              )}
            </View>
          )}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}

function Mate({ m, numbers }: { m: W.ClinicTeamMate; numbers: boolean }) {
  const c = useTheme();
  const name = m.name ?? "Student";
  const phone = m.phone && waNumber(m.phone) ? m.phone : null;
  const meta = [m.lead ? "Lead" : null, m.me ? "You" : null, !m.me && !m.phone && numbers ? "Has not shared a number yet" : null].filter(Boolean).join(". ");
  return (
    <Line testID={`mate-${m.userId}`}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong">{name}</T>
        {meta ? (
          <T v="small" tone="muted">
            {meta}
          </T>
        ) : null}
      </View>
      {!m.me && phone ? (
        <View style={{ flexDirection: "row", gap: space[2] }}>
          <IconButton label={`Call ${name}`} onPress={() => void openLink(callLink(phone))} testID={`call-${m.userId}`}>
            <Phone size={20} color={c.ink} />
          </IconButton>
          <IconButton label={`WhatsApp ${name}`} onPress={() => void openLink(whatsapp(phone))} testID={`wa-${m.userId}`}>
            <MessageCircle size={20} color={c.ink} />
          </IconButton>
        </View>
      ) : null}
    </Line>
  );
}

function Write({ label, max, button, start = "", busy, send, onDone, testID }: { label: string; max: number; button: string; start?: string; busy: boolean; send: (text: string) => Promise<boolean>; onDone?: () => void; testID: string }) {
  const [text, setText] = React.useState(start);
  const submit = async () => {
    if (!text.trim()) return;
    if (await send(text.trim())) {
      setText("");
      onDone?.();
    }
  };
  return (
    <View style={{ gap: space[2] }}>
      <Field label={label} value={text} onChangeText={setText} area maxLength={max} testID={testID} />
      <Button label={button} busy={busy} disabled={!text.trim()} needsServer onPress={() => submit()} testID={`${testID}-send`} />
    </View>
  );
}

function Updates({ data }: { data: W.ClinicTeamPage }) {
  const { busy, run } = useTeamAction();
  return (
    <View style={{ gap: space[3] }}>
      <Label>Updates</Label>
      <T v="small" tone="muted" testID="team-who-reads">
        {data.canPost ? "The admin can read your updates and the replies." : "Only your lead and the admin see your reply."}
      </T>
      {data.canPost ? <Write label="Write to your team" button="Post update" max={1000} busy={busy} send={(t) => run(() => teamPageCalls.post(t), "Posted")} testID="team-post" /> : null}
      {data.updates.length ? data.updates.map((u) => <Update key={u.id} u={u} canPost={data.canPost} />) : <QuietEmpty title="No updates yet" />}
    </View>
  );
}

function Message({ r }: { r: W.ClinicTeamReply }) {
  return (
    <View>
      <T v="small" tone="muted">
        {r.mine ? "You" : (r.authorName ?? "Student")}, {whenLine(r.at)}
      </T>
      <T v="small">{r.text}</T>
    </View>
  );
}

function Update({ u, canPost }: { u: W.ClinicTeamUpdate; canPost: boolean }) {
  const { busy, run } = useTeamAction();
  const [open, setOpen] = React.useState<"edit" | "delete" | "reply" | null>(null);
  const [to, setTo] = React.useState<string | null>(null);
  const [more, setMore] = React.useState(false);
  const c = useTheme();
  const pick = (next: "edit" | "delete") => {
    setMore(false);
    setOpen(next);
  };
  const people = canPost ? [...new Map(u.replies.filter((r) => r.memberId).map((r) => [r.memberId!, r.memberName ?? "Student"]))] : [];
  return (
    <Stone testID={`update-${u.id}`}>
      <View style={{ gap: space[3] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v="small" tone="muted">
              {u.authorName ?? "Your lead"}, {whenLine(u.at)}
              {u.edited ? ", changed" : ""}
            </T>
          </View>
          {u.canDelete ? (
            <IconButton label="More for this update" onPress={() => setMore(true)} testID={`more-${u.id}`}>
              <MoreHorizontal size={20} color={c.muted} />
            </IconButton>
          ) : null}
        </View>
        {open === "edit" ? (
          <Write label="Change your update" button="Save" max={1000} start={u.text} busy={busy} send={(t) => run(() => teamPageCalls.edit(u.id, t), "Saved")} onDone={() => setOpen(null)} testID="team-edit" />
        ) : (
          <T>{u.text}</T>
        )}
        {canPost ? (
          <>
            {u.replies.filter((r) => !r.memberId).map((r) => <Message key={r.id} r={r} />)}
            {people.map(([id, name]) => (
              <View key={id} style={{ gap: space[2] }}>
                {u.replies.filter((r) => r.memberId === id).map((r) => <Message key={r.id} r={r} />)}
                {to === id ? (
                  <Write label={`Reply to ${name}`} button="Send" max={500} busy={busy} send={(t) => run(() => teamPageCalls.reply(u.id, { text: t, memberId: id }), "Sent")} onDone={() => setTo(null)} testID="team-answer" />
                ) : (
                  <Button kind="quiet" full={false} label={`Reply to ${name}`} onPress={() => setTo(id)} testID={`answer-${id}`} />
                )}
              </View>
            ))}
            {open === "delete" ? (
              <View style={{ gap: space[2] }}>
                <T v="small">Delete this update?</T>
                <Button kind="quiet" label="Yes, delete" busy={busy} needsServer onPress={() => run(() => teamPageCalls.remove(u.id), "Deleted")} testID="team-delete-yes" />
                <Button kind="text" label="Keep" onPress={() => setOpen(null)} />
              </View>
            ) : null}
          </>
        ) : (
          <>
            {u.replies.map((r) => <Message key={r.id} r={r} />)}
            {open === "reply" ? (
              <Write label="Reply to your lead" button="Send" max={500} busy={busy} send={(t) => run(() => teamPageCalls.reply(u.id, { text: t }), "Sent")} onDone={() => setOpen(null)} testID="team-reply" />
            ) : (
              <Button kind="quiet" full={false} label="Reply" onPress={() => setOpen("reply")} testID={`reply-${u.id}`} />
            )}
          </>
        )}
      </View>
      <Sheet open={more} onClose={() => setMore(false)} title="Your update" testID="team-more-sheet">
        <View style={{ gap: space[3] }}>
          {u.canEdit ? <Button kind="quiet" label="Edit" onPress={() => pick("edit")} testID={`edit-${u.id}`} /> : null}
          <Button kind="quiet" label="Delete" onPress={() => pick("delete")} testID={`delete-${u.id}`} />
        </View>
      </Sheet>
    </Stone>
  );
}
