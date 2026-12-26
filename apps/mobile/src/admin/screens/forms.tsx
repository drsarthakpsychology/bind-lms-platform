import { router, useLocalSearchParams } from "expo-router";
import { useLastAnswer } from "@/api/choice";
import { pushOnce } from "@/api/prefetch";
import { Mail } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Row, RowList, RowsSkeleton, Sheet, T, Filters, filterGroup } from "@/ds";
import { EmptyState, Screen, Locked } from "../ui";
import { toast } from "@/ds/toast";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useForm, useForms, useRefreshAdmin } from "../api";
import { emailReportLine } from "../safe";
import type { FormResponse } from "../extra";
import { ago, plural } from "../format";
import { ActionBar, Check, ConfirmSheet, Loaded, MoreMenu, Notice, Quiet, SelectRow, SmallButton, Status } from "../kit";
import { openStudent } from "../nav";
import { useAdminRole } from "../role";
import { ContactSheet } from "./people";
import { openForm, shareForm } from "./form-edit";

/** Forms: each form with how many answered. */
export function AdminFormsScreen() {
  const q = useForms();
  const { canWrite } = useAdminRole();
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen title="Forms" testID="admin-forms" onRefresh={refresh} refreshing={refreshing} footer={canWrite ? <Button label="New form" onPress={() => pushOnce("/admin/form-edit" as never)} testID="forms-new" /> : undefined}>
      <Loaded q={q} soon what="forms" skeleton={<RowsSkeleton rows={3} />}>
        {(d) =>
          d.items.length ? (
            <RowList>
              {d.items.map((f) => (
                  <Row key={f.id} testID={`form-${f.id}`} title={f.title} meta={[plural(f.responses, "answer"), f.updatedAt ? `last ${ago(f.updatedAt).toLowerCase()}` : ""].filter(Boolean).join(" · ")} trailing={<Status tone={f.open ? "ok" : "quiet"}>{f.open ? "Open" : "Closed"}</Status>} onPress={() => pushOnce(`/admin/form/${f.id}`)} />
              ))}
            </RowList>
          ) : (
            <EmptyState mood="empty" title="No forms yet" body={canWrite ? "Press New form to make the first one." : "A Super Admin makes the first one."} />
          )
        }
      </Loaded>
    </Screen>
  );
}

/** One form: who answered and what they said; email one of them, some, or everyone. */
export function AdminFormScreen() {
  const c = useTheme();
  const { id = "", email } = useLocalSearchParams<{ id: string; email?: string }>();
  const [emailed, setEmailed] = React.useState<"" | "yes" | "no">("");
  const q = useForm(String(id), emailed);
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [deleting, setDeleting] = React.useState(false);
  const [reading, setReading] = React.useState<FormResponse | null>(null);
  const [emailTo, setEmailTo] = React.useState<string[] | "all" | null>(email === "all" ? "all" : null);
  // The form itself (title, link, how many answered) stays while the filter loads; the answers never do.
  const form = useLastAnswer(q.data);
  const total = form?.responses ?? form?.respondents.length ?? 0;
  const shownCount = q.data?.respondents.length ?? 0;
  const change = async (action: "open" | "close" | "copy" | "remove") => {
    const f = form;
    if (!f) return;
    const r = await run("form-edit", () => adminCalls.changeForm(f.id, action), { tag: action });
    if (!r) return;
    if (r.outcome === "deleted") {
      toast.show("Form deleted.");
      return router.canGoBack() ? router.back() : router.replace("/admin/forms");
    }
    if (r.outcome === "copied") {
      toast.show("Copy made. It takes no answers until you open it.");
      return pushOnce(`/admin/form-edit?id=${r.id}` as never);
    }
    toast.show(r.outcome === "opened" ? "Open. It takes answers now." : action === "remove" ? "It has answers, so it was closed, not deleted. Every answer is kept." : "Closed. No new answers.");
  };
  const footer = !canWrite || !total ? undefined : picked.size ? (
    <ActionBar count={picked.size} onClear={() => setPicked(new Set())} testID="form-bar" noun="answers">
      <SmallButton label={`Email ${picked.size}`} icon={<Mail size={18} color={c.ink} />} onPress={() => setEmailTo([...picked])} testID="form-email-some" />
    </ActionBar>
  ) : (
    <Button label={!emailed ? `Email all ${total}` : q.data ? `Email these ${shownCount}` : "Email these"} disabled={!q.data} onPress={() => setEmailTo(emailed ? (q.data?.respondents.map((r) => r.id) ?? []) : "all")} testID="form-email-all" />
  );
  return (
    <Screen title={form?.title ?? "Form"} right={form && canWrite ? <MoreMenu title={form.title} label="More for this form" testID="form-more" items={[
        { label: "Change the questions", onPress: () => pushOnce(`/admin/form-edit?id=${form.id}` as never), testID: "form-edit" },
        form.open ? { label: "Stop taking answers", meta: "The link stays, and so do the answers", onPress: () => change("close"), testID: "form-close" } : { label: "Take answers again", onPress: () => change("open"), testID: "form-reopen" },
        !!form.url && { label: "Open the form", meta: "See it the way people do", onPress: () => openForm(form.url!), testID: "form-view" },
        { label: "Make a copy", meta: "The questions, without the answers", onPress: () => change("copy"), testID: "form-copy" },
        { label: "Delete", danger: true, meta: "A form with answers is closed instead", onPress: () => setDeleting(true), testID: "form-delete" },
      ]} /> : undefined} testID="admin-form" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} footer={footer}>
      {form ? (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <Status tone={form.open ? "ok" : "quiet"}>{form.open ? "Open" : "Closed"}</Status>
            <T v="small" tone="muted">
              {plural(form.responses, "answer")}
            </T>
            <View style={{ flex: 1 }} />
            {form.url ? <SmallButton label="Share the link" onPress={() => shareForm(form.title, form.url!)} testID="form-share" /> : null}
          </View>
          <Filters testID="form-filter" groups={[filterGroup({ label: "Show", value: emailed, onChange: (v) => {
              setEmailed(v);
              setPicked(new Set());
            }, options: [
              { id: "" as const, name: "Everyone" },
              { id: "no" as const, name: "Not emailed" },
              { id: "yes" as const, name: "Emailed" },
            ], testID: "form-show" })]} />
          {form.waiting ? <Locked><Notice testID="form-waiting" action={<SmallButton label="Open waiting emails" onPress={() => pushOnce("/admin/messages?tab=waiting")} />}>
              {`${plural(form.waiting, "email")} from this form waiting.`}
            </Notice></Locked> : null}
        </>
      ) : null}
      <Loaded q={q} soon what="this form" skeleton={<RowsSkeleton rows={5} />}>
        {(f) => {
          const all = f.respondents.length > 0 && f.respondents.every((r) => picked.has(r.id));
          return (
            <>
              {f.respondents.length ? (
                <View style={{ gap: space[1] }}>
                  <Locked><View style={{ flexDirection: "row", alignItems: "center", marginLeft: -space[2] }}>
                      <Check on={all} onPress={() => setPicked(all ? new Set() : new Set(f.respondents.map((r) => r.id)))} label="Select everyone" testID="form-all" />
                      <T v="small" tone="muted">
                        Everyone who answered
                      </T>
                    </View></Locked>
                  <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>
                    {f.respondents.map((r) => {
                      const line = <Row testID={`resp-${r.id}`} title={r.name} meta={[r.when ?? ago(r.at), r.answers[0]?.a].filter(Boolean).join(" · ")} trailing={r.emailed ? <Status tone="ok">Emailed</Status> : r.emailWaiting ? <Status tone="warn">Waiting</Status> : undefined} onPress={() => setReading(r)} />;
                      return (
                        <View key={r.id} style={{ borderBottomWidth: 1, borderColor: c.hairline }}>
                          {canWrite ? (
                            <SelectRow
                              on={picked.has(r.id)}
                              label={`Select ${r.name}`}
                              onToggle={() =>
                                setPicked((s) => {
                                  const n = new Set(s);
                                  if (n.has(r.id)) n.delete(r.id);
                                  else n.add(r.id);
                                  return n;
                                })
                              }
                            >
                              {line}
                            </SelectRow>
                          ) : (
                            line
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : (
                <Quiet>Nobody has answered yet.</Quiet>
              )}
              <ConfirmSheet open={deleting} onClose={() => setDeleting(false)} title={`Delete ${f.title}?`} body={f.responses ? "It has answers, so it is closed and kept, with every answer. Nobody can fill it any more." : "Nobody has answered it. It goes for good, and its link stops working."} confirm={f.responses ? "Close it" : "Delete"} danger busy={busy === "remove"} onConfirm={() => void change("remove").then(() => setDeleting(false))} testID="form-delete-sheet" />
              <Sheet open={!!reading} onClose={() => setReading(null)} title={reading?.name} testID="response-sheet">
                {reading ? (
                  <View style={{ gap: space[4] }}>
                    <T v="small" tone="muted">
                      {reading.email} · {ago(reading.at)}
                    </T>
                    {reading.answers.map((a, i) => (
                      <View key={`${i}-${a.q}`} style={{ gap: 2 }}>
                        <T v="caption" tone="muted">
                          {a.q}
                        </T>
                        <T>{a.a}</T>
                      </View>
                    ))}
                    <Locked><Button
                        kind="quiet"
                        label={`Email ${reading.name.split(" ")[0]}`}
                        onPress={() => {
                          const who = reading.id;
                          setReading(null);
                          setEmailTo([who]);
                        }}
                        testID="response-email"
                      /></Locked>
                    {reading.studentId ? (
                      <Button
                        kind="text"
                        full
                        label="Open their page"
                        onPress={() => {
                          const sid = reading.studentId!;
                          setReading(null);
                          openStudent(sid);
                        }}
                      />
                    ) : null}
                  </View>
                ) : null}
              </Sheet>
              <ContactSheet
                open={emailTo !== null}
                onClose={() => setEmailTo(null)}
                count={emailTo === "all" ? f.responses : (emailTo?.length ?? 0)}
                busy={busy === "email-form"}
                mergeFields={f.mergeFields}
                allowance={f.allowance}
                preview={(subject, text) => {
                  const who = emailTo === "all" || !emailTo?.length ? f.respondents[0]?.id : emailTo[0];
                  return adminCalls.previewFormEmail(f.id, who ?? "", subject, text);
                }}
                onSend={(subject, text) =>
                  void run("email-form", () => adminCalls.emailForm(f.id, { ids: emailTo ?? [], subject, text }), { done: emailReportLine }).then((r) => {
                    if (r) {
                      setEmailTo(null);
                      setPicked(new Set());
                    }
                  })
                }
              />
            </>
          );
        }}
      </Loaded>
    </Screen>
  );
}
