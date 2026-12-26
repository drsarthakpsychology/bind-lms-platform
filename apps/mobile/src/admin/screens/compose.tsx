import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Chips, Field, Row, RowList, RowsSkeleton, screenList, Sheet, SwitchRow, T } from "@/ds";
import { EmptyState, NotLoaded, Screen } from "../ui";
import { Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useBatches, useCohorts, useStudents } from "../api";
import type { AdminSendBody } from "../contract";
import { plural } from "../format";
import { ConfirmSheet, SearchBox, SelectRow } from "../kit";
import { useAdminRole } from "../role";

type To = "students" | "cohort" | "everyone";

/** Check before sending. Pure, so it is tested. */
export function checkMessage(m: { userIds: string[]; title: string; text: string }): string | null {
  if (!m.userIds.length) return "Pick who it goes to.";
  if (!m.title.trim()) return "Write a title.";
  if (!m.text.trim()) return "Write the message.";
  if (m.title.trim().length > 120) return "Keep the title under 120 characters.";
  return null;
}

/** Pick students from the whole list, with search. */
function PickStudents({ open, onClose, picked, onChange }: { open: boolean; onClose: () => void; picked: string[]; onChange: (ids: string[]) => void }) {
  const [search, setSearch] = React.useState("");
  const q = useStudents({ search: search.trim() || undefined });
  const set = new Set(picked);
  // Only the rows on the screen are drawn, and Done stays in reach under them.
  const list = screenList({
    data: q.data?.items ?? [],
    keyOf: (r) => r.id,
    render: (r) => (
      <SelectRow on={set.has(r.id)} label={`Pick ${r.name}`} testID={`pick-${r.id}`} onToggle={() => onChange(set.has(r.id) ? picked.filter((x) => x !== r.id) : [...picked, r.id])}>
        <Row title={r.name} meta={[r.rollNumber, r.cohorts.map((c) => c.name).join(", ")].filter(Boolean).join(" · ")} />
      </SelectRow>
    ),
  });
  return (
    <Sheet open={open} onClose={onClose} title="Pick students" testID="pick-students" list={list} footer={<Button label={picked.length ? `Done, ${plural(picked.length, "student")}` : "Done"} onPress={onClose} testID="pick-done" />}>
      <View style={{ flexDirection: "row" }}>
        <SearchBox value={search} onChange={setSearch} placeholder="Name or roll number" label="Search students" testID="pick-search" />
      </View>
      <NotLoaded q={q} what="the students" loading={<RowsSkeleton rows={4} />} />
    </Sheet>
  );
}

/** New message: to some students or a whole cohort. It lands in their bell and as a push, and by email if you want. */
export function AdminComposeScreen() {
  const c = useTheme();
  const params = useLocalSearchParams<{ to?: string; cohort?: string; title?: string; text?: string }>();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [to, setTo] = React.useState<To>(params.cohort ? "cohort" : "students");
  const [ids, setIds] = React.useState<string[]>(params.to ? String(params.to).split(",").filter(Boolean) : []);
  const [cohort, setCohort] = React.useState(params.cohort ?? "");
  const [title, setTitle] = React.useState(params.title ?? "");
  const [text, setText] = React.useState(params.text ?? "");
  const [email, setEmail] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [confirming, setConfirming] = React.useState(false);
  const all = useStudents();
  const cohorts = useCohorts();
  const lists = useBatches();
  const names = new Map((all.data?.items ?? []).map((r) => [r.id, r.name]));
  // Who can be messaged comes with the sent list; the cohort list is the fallback.
  const cohortOptions = (lists.data?.cohorts.length ? lists.data.cohorts : (cohorts.data?.items ?? [])).filter((x) => x.members > 0);
  const everyone = lists.data?.students || all.data?.total || 0;
  const reach = to === "cohort" ? (cohortOptions.find((x) => x.id === cohort)?.members ?? 0) : to === "everyone" ? everyone : ids.length;
  // checkMessage counts people; for a cohort or everyone the server finds them.
  const userIds = to === "students" ? ids : to === "everyone" || reach ? ["*"] : [];

  if (!canWrite) {
    return (
      <Screen testID="compose">
        <EmptyState mood="locked" title="View-only access" body="Only a Super Admin can send messages." action={{ label: "Back", onPress: () => router.back() }} />
      </Screen>
    );
  }

  // A whole cohort or everyone: one more look before it goes (a message cannot be taken back).
  const wide = to !== "students";
  const check = () => {
    const problem = checkMessage({ userIds, title, text });
    if (problem) return setError(problem);
    setError(null);
    if (wide) setConfirming(true);
    else void send();
  };
  const send = async () => {
    const body: AdminSendBody = to === "cohort" ? { to: "cohort", toId: cohort, title: title.trim(), body: text.trim(), alsoEmail: email } : to === "everyone" ? { to: "everyone", title: title.trim(), body: text.trim(), alsoEmail: email } : { to: "students", userIds: ids, title: title.trim(), body: text.trim(), alsoEmail: email };
    const r = await run("message", () => adminCalls.send(body), { done: (x) => `Sent to ${plural(x.sent || x.created, "student")}${x.emailed ? `, ${x.emailed} by email` : ""}` });
    setConfirming(false);
    if (r) router.back();
  };
  const whom = to === "everyone" ? "every student" : (cohortOptions.find((x) => x.id === cohort)?.name ?? "this batch");

  return (
    <Screen title="New message" testID="compose" gap={space[5]} footer={<Button label={reach ? `Send to ${plural(reach, "student")}` : "Send"} busy={busy === "message"} onPress={check} testID="compose-send" />}>
      <View style={{ gap: space[2] }}>
        <T v="small">To</T>
        <Chips
          label="To"
          options={[
            { id: "students" as const, name: "Students" },
            { id: "cohort" as const, name: "A batch" },
            { id: "everyone" as const, name: "Everyone" },
          ]}
          value={to}
          onChange={setTo}
        />
      </View>
      {to === "students" ? (
        <View style={{ gap: space[2] }}>
          {ids.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {ids.map((id) => (
                <Press scale={0.97} key={id} accessibilityRole="button" accessibilityLabel={`Remove ${names.get(id) ?? "student"}`} onPress={() => setIds(ids.filter((x) => x !== id))} innerStyle={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[1], borderRadius: 10, paddingLeft: space[3], paddingRight: space[2], backgroundColor: c.tint }}>
                  <T v="small">{names.get(id) ?? "Student"}</T>
                  <X size={16} color={c.muted} />
                </Press>
              ))}
            </View>
          ) : null}
          <Button kind="quiet" full={false} label={ids.length ? "Add more" : "Pick students"} onPress={() => setPicking(true)} testID="compose-pick" />
        </View>
      ) : to === "everyone" ? (
        <T v="small" tone="muted" testID="compose-everyone">
          {everyone ? `Every student on VIBHA, ${plural(everyone, "person", "people")}.` : "Every student on VIBHA."}
        </T>
      ) : (
        <View style={{ gap: space[1] }}>
          {cohortOptions.length ? (
            <RowList>
              {cohortOptions.map((x) => (
                <SelectRow key={x.id} on={cohort === x.id} label={`Send to ${x.name}`} onToggle={() => setCohort(cohort === x.id ? "" : x.id)} testID={`compose-cohort-${x.id}`}>
                  <Row title={x.name} meta={plural(x.members, "student")} />
                </SelectRow>
              ))}
            </RowList>
          ) : (
            <T v="small" tone="muted">
              No batches with students yet.
            </T>
          )}
        </View>
      )}
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} testID="compose-title" />
      <Field label="Message" value={text} onChangeText={setText} area maxLength={4000} hint="A blank line starts a new paragraph." testID="compose-body" />
      <SwitchRow title="Also send as email" meta="It always goes to their bell and phone" value={email} onChange={setEmail} testID="compose-email" />
      {error ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite" testID="compose-error">
          {error}
        </T>
      ) : null}
      <ConfirmSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Send to ${plural(reach, "student")}?`}
        body={`"${title.trim()}" goes to ${whom}${email ? ", by email too" : ""}. It cannot be taken back.`}
        confirm="Send"
        busy={busy === "message"}
        onConfirm={() => void send()}
        testID="compose-confirm"
      />
      <PickStudents open={picking} onClose={() => setPicking(false)} picked={ids} onChange={setIds} />
    </Screen>
  );
}
