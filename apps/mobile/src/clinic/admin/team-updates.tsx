import { MoreHorizontal } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { useLastAnswer } from "@/api/choice";
import type * as W from "@/api/contract";
import { Quiet, SearchBox, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Screen } from "@/admin/ui";
import { Button, Field, IconButton, Sheet, Stone, T, Filters, filterGroup } from "@/ds";
import { space, useTheme } from "@/theme";
import { adminUpdateCalls, useAdminTeamUpdates, useTeamAction, whenLine } from "../team-page";
import { ClinicLoaded } from "./kit";

/** Every team lead's updates and the replies to them: filter by team, search, reply or remove. */
export function AdminTeamUpdatesScreen() {
  const [team, setTeam] = React.useState("");
  const [typed, setTyped] = React.useState("");
  const [q, setQ] = React.useState("");
  const data = useAdminTeamUpdates(team, q);
  const last = useLastAnswer(data.data);
  const canWrite = useAdminRole().role === "super";
  return (
    <Screen testID="admin-team-updates" title="Team updates" onRefresh={() => void data.refetch()} refreshing={data.isRefetching}>
      <SearchBox
        value={typed}
        onChange={(v) => {
          setTyped(v);
          if (!v) setQ("");
        }}
        onSubmit={() => setQ(typed.trim())}
        placeholder="Search words or names"
        label="Search words or names"
        testID="updates-search"
      />
      {last?.ready ? <Filters testID="updates-filter" groups={[filterGroup({ label: "Team", value: team, onChange: setTeam, options: [{ id: "", name: "All teams" }, ...last.teams.map((t) => ({ id: t.id, name: t.name }))], testID: "updates-team" })]} /> : null}
      <ClinicLoaded q={data} what="team updates">
        {(d: W.ClinicTeamUpdatesAdmin) =>
          !d.ready ? (
            <Quiet>Team updates are not switched on yet. They start once the database update is run.</Quiet>
          ) : (
            <View style={{ gap: space[4] }}>
              {d.updates.length ? d.updates.map((u) => <One key={u.id} u={u} canWrite={canWrite} />) : <Quiet>No updates to show.</Quiet>}
            </View>
          )
        }
      </ClinicLoaded>
    </Screen>
  );
}

type To = { memberId?: string; name: string };

function One({ u, canWrite }: { u: W.ClinicTeamUpdate; canWrite: boolean }) {
  const { busy, run } = useTeamAction();
  const [to, setTo] = React.useState<To | null>(null);
  const [gone, setGone] = React.useState<{ kind: "update" | "reply"; id: string } | null>(null);
  const [text, setText] = React.useState("");
  const c = useTheme();
  const more = (kind: "update" | "reply", id: string) => (
    <IconButton label={kind === "update" ? "More for this update" : "More for this reply"} onPress={() => setGone({ kind, id })} testID={`remove-${id}`}>
      <MoreHorizontal size={20} color={c.muted} />
    </IconButton>
  );
  const people = [...new Map(u.replies.filter((r) => r.memberId).map((r) => [r.memberId!, r.memberName ?? "Student"]))];
  const send = async () => {
    if (!to || !text.trim()) return;
    if (await run(() => adminUpdateCalls.reply(u.id, { text: text.trim(), ...(to.memberId ? { memberId: to.memberId } : {}) }), "Sent")) {
      setTo(null);
      setText("");
    }
  };
  const remove = async () => {
    if (gone && (await run(() => adminUpdateCalls.remove(gone.kind, gone.id), "Removed"))) setGone(null);
  };
  const replies = (memberId: string | null) =>
    u.replies
      .filter((r) => r.memberId === memberId)
      .map((r) => (
        <View key={r.id} style={{ gap: space[1] }}>
          <T v="small" tone="muted">
            {r.authorName ?? "Student"}, {whenLine(r.at)}
          </T>
          <T v="small">{r.text}</T>
          {r.removed ? <Tag>Removed</Tag> : canWrite ? more("reply", r.id) : null}
        </View>
      ));
  return (
    <Stone testID={`admin-update-${u.id}`}>
      <View style={{ gap: space[3] }}>
        <View style={{ gap: space[1] }}>
          <T v="bodyStrong">{u.teamName}</T>
          <T v="small" tone="muted">
            {u.authorName ?? "Lead"}, {whenLine(u.at)}
          </T>
          {u.removed ? <Tag tone="warn">Removed</Tag> : null}
        </View>
        <T>{u.text}</T>
        {replies(null)}
        {people.map(([id, name]) => (
          <View key={id} style={{ gap: space[2] }}>
            {replies(id)}
            {canWrite && !u.removed ? <SmallButton label={`Reply to ${name}`} onPress={() => setTo({ memberId: id, name })} testID={`reply-to-${id}`} /> : null}
          </View>
        ))}
        {canWrite && !u.removed ? (
          <View style={{ flexDirection: "row", gap: space[2], flexWrap: "wrap" }}>
            <SmallButton label="Reply to team" onPress={() => setTo({ name: "the whole team" })} testID={`reply-team-${u.id}`} />
            {more("update", u.id)}
          </View>
        ) : null}
      </View>
      <Sheet open={!!to} onClose={() => setTo(null)} title={to ? `Message to ${to.name}` : undefined} testID="update-reply-sheet">
        <View style={{ gap: space[4] }}>
          <Field label="Message" value={text} onChangeText={setText} area maxLength={500} testID="update-reply-text" />
          <Button label="Send" busy={busy} disabled={!text.trim()} needsServer onPress={() => send()} testID="update-reply-send" />
        </View>
      </Sheet>
      <Sheet open={!!gone} onClose={() => setGone(null)} title="Remove it for students?" testID="update-remove-sheet">
        <View style={{ gap: space[3] }}>
          <Button kind="quiet" label="Remove" busy={busy} needsServer onPress={() => remove()} testID="update-remove-yes" />
          <Button kind="text" label="Keep" onPress={() => setGone(null)} />
        </View>
      </Sheet>
    </Stone>
  );
}
