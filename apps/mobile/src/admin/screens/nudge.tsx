import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Loaded, Quiet } from "@/admin/kit";
import { arr, bool, obj, str, strOr } from "@/admin/safe";
import { Panel, Screen } from "@/admin/ui";
import type * as W from "@/api/contract";
import { api } from "@/auth";
import { Button, Chips, Field, RowsSkeleton, T } from "@/ds";
import { Press } from "@/motion";
import { layout, space } from "@/theme";

/** One place to nudge, as on the website: what it is about, who, send. */
const KINDS: { id: W.NudgeKind; name: string }[] = [
  { id: "pdf", name: "OPD PDFs" },
  { id: "assignments", name: "Assignments" },
  { id: "attendance", name: "Low attendance" },
  { id: "quiet", name: "Not opened" },
  { id: "any", name: "Anyone" },
];
export function readNudge(v: unknown): W.AdminNudge {
  const r = obj(v);
  const t = obj(r.texts);
  const text = (k: W.NudgeKind) => ({ title: str(obj(t[k]).title), text: str(obj(t[k]).text) });
  return {
    v: 1,
    canSend: bool(r.canSend),
    students: arr(r.students).map(obj).map((s) => ({ id: str(s.id), name: str(s.name, "Student"), roll: strOr(s.roll), owes: arr(s.owes).map(obj).map((o) => ({ key: str(o.key) as "pdf", label: str(o.label) })) })).filter((s) => s.id),
    texts: { pdf: text("pdf"), assignments: text("assignments"), attendance: text("attendance"), quiet: text("quiet"), any: text("any") },
  };
}

function Desk({ d }: { d: W.AdminNudge }) {
  const act = useAdminAction();
  const of = (k: W.NudgeKind) => (k === "any" ? d.students : d.students.filter((s) => s.owes.some((o) => o.key === k)));
  const [kind, setKind] = React.useState<W.NudgeKind>("pdf");
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(() => new Set(of("pdf").map((s) => s.id)));
  const [msg, setMsg] = React.useState(d.texts.pdf);
  const [email, setEmail] = React.useState(false);
  const [find, setFind] = React.useState("");
  const list = of(kind);
  const w = find.trim().toLowerCase();
  const shown = w ? list.filter((s) => s.name.toLowerCase().includes(w) || (s.roll ?? "").toLowerCase().includes(w)) : list;
  const all = shown.length > 0 && shown.every((s) => picked.has(s.id));
  const change = (k: W.NudgeKind) => {
    setKind(k);
    setPicked(new Set(k === "any" ? [] : of(k).map((s) => s.id)));
    setMsg(d.texts[k]);
    setFind("");
  };
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
  };
  const go = async () => {
    const r = await act.run("message", () => api.post<W.CallResult>("/admin/nudge", { kind, userIds: [...picked], title: msg.title.trim(), text: msg.text.trim(), alsoEmail: email } satisfies W.NudgeBody), { done: (x) => str(obj(x).message, "Sent.") });
    if (r) setPicked(new Set());
  };
  return (
    <View style={{ gap: space[5] }}>
      <Chips label="What is it about?" scroll options={KINDS.map((k) => ({ ...k, ...(k.id === "any" ? {} : { count: of(k.id).length }) }))} value={kind} onChange={change} testID="nudge-kind" />
      {list.length > 8 ? <Field label="Find a student" value={find} onChangeText={setFind} testID="nudge-find" /> : null}
      {shown.length ? <Button small full={false} kind="quiet" label={all ? "Select none" : `Select all ${shown.length}`} onPress={() => setPicked(all ? new Set() : new Set([...picked, ...shown.map((s) => s.id)]))} testID="nudge-all" /> : <Quiet>{w ? "No student with that name." : "Nobody. All good here."}</Quiet>}
      {shown.length ? (
        <Panel rows>
          {shown.map((s) => {
            const on = picked.has(s.id);
            const line = (kind === "any" ? s.owes : s.owes.filter((o) => o.key === kind)).map((o) => o.label).join(". ") || s.roll;
            return (
              <Press key={s.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={s.name} onPress={() => toggle(s.id)} scale={0.99} innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2] }} testID={`nudge-${s.id}`}>
                <T v="bodyStrong">{on ? "☑" : "☐"}</T>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="bodyStrong">{s.name}</T>
                  {line ? (
                    <T v="small" tone="muted">
                      {line}
                    </T>
                  ) : null}
                </View>
              </Press>
            );
          })}
        </Panel>
      ) : null}
      {d.canSend && list.length ? (
        <View style={{ gap: space[3] }}>
          <Field label="Title" value={msg.title} onChangeText={(title) => setMsg({ ...msg, title })} maxLength={140} testID="nudge-title" />
          <Field label="Message" area value={msg.text} onChangeText={(text) => setMsg({ ...msg, text })} maxLength={2000} hint={kind === "pdf" ? "Each student also gets their own OPD day and last date." : undefined} testID="nudge-text" />
          <Button small full={false} kind={email ? "ink" : "quiet"} label={email ? "Email too: yes" : "Email too: no"} onPress={() => setEmail(!email)} testID="nudge-email" />
          <Button label={`Nudge ${picked.size}`} busy={!!act.busy} disabled={!picked.size || !msg.title.trim() || !msg.text.trim()} needsServer onPress={() => void go()} testID="nudge-send" />
        </View>
      ) : null}
    </View>
  );
}

export function NudgeScreen() {
  const q = useQuery({ queryKey: ["admin", "nudge"], queryFn: async () => readNudge(await api.get<unknown>("/admin/nudge")) });
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen testID="admin-nudge" title="Nudge students" onRefresh={refresh} refreshing={refreshing}>
      <Loaded q={q} what="the students" skeleton={<RowsSkeleton />}>
        {(d) => <Desk d={d} />}
      </Loaded>
    </Screen>
  );
}
