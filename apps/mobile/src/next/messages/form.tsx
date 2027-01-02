import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Platform, Share, View } from "react-native";

import { messageOf } from "@/api/errors";
import type { FormDetail, FormResponse } from "@/admin/extra";
import { openLink } from "@/lib/open";
import { formCalls, useForm } from "@/next/api/messages";
import { Avatar, Button, Card, changed, Confirm, Empty, FilterButton, Icon, Facts, later, Load, Notice, open, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Showing, T, Toggle } from "@/next/kit";
import { goBack } from "@/next/nav/open";
import { count, Small, studentPage, useCanSend } from "./parts";
import { ago, first } from "./talks";
import { breaks, phoneWords } from "./when";

type Show = "all" | "no" | "yes";
const WORD: Record<Show, string> = { all: "Everyone", no: "Not emailed yet", yes: "Already emailed" };

/** Read the answers, write to those people. */
export function FormPage() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useForm(String(id));
  const write = useCanSend();
  const f = q.data;
  const [on, setOn] = React.useState<string[]>([]);
  const [find, setFind] = React.useState("");
  const [show, setShow] = React.useState<Show>("all");
  const [panel, setPanel] = React.useState<"filter" | "more" | "delete" | null>(null);
  const [see, setSee] = React.useState<FormResponse | null>(null);
  const [state, setState] = React.useState<boolean | null>(null);
  const isOpen = state ?? f?.open ?? false;
  const w = find.trim().toLowerCase();
  const all = f?.respondents ?? [];
  const rows = all.filter((r) => (show === "all" || r.emailed === (show === "yes")) && (!w || `${r.name} ${r.email} ${r.answers.map((a) => a.a).join(" ")}`.toLowerCase().includes(w)));
  // With a filter the button writes to the people he sees.
  const target = on.length ? on : show === "all" && !w ? null : rows.map((r) => r.id);
  const n = target ? target.length : all.length;
  const email = () => open(`/admin/message/new?form=${encodeURIComponent(String(id))}&formName=${encodeURIComponent(f?.title ?? "")}&n=${n}${target ? `&answers=${target.map(encodeURIComponent).join(",")}` : ""}`);
  const share = () => {
    if (!f?.url) return;
    void Share.share(Platform.OS === "ios" ? { url: f.url } : { message: f.url, title: f.title }).catch(() => say("Could not share the link."));
  };
  const flip = (v: boolean) =>
    later({ policy: "form.open", word: v ? "Open again" : "Closed", note: v ? "The link works" : "The link says it is closed", show: () => setState(v), back: () => setState(!v), run: () => formCalls.change(String(id), v ? "open" : "close"), changes: "form.change", then: () => setTimeout(() => setState(null), 1500) });
  const act = async (a: "copy" | "remove") => {
    setPanel(null);
    try {
      const r = await formCalls.change(String(id), a);
      changed("form.change");
      if (a === "copy") {
        say("Copied. It is closed until you open it.");
        open(`/admin/forms/edit?id=${encodeURIComponent(r.id)}`);
      } else {
        say(r.outcome === "deleted" ? "Deleted" : "Closed and kept");
        goBack("/admin/forms");
      }
    } catch (e) {
      say(messageOf(e));
    }
  };
  const title = !f ? "Form" : all.length ? `${count(all.length, "person", "people")} answered ${f.title}` : f.title;
  const top = (
    <Load q={q} skeleton="rows" n={6} what="this form">
      {(d) => (
        <>
          <Card pad={false} gap={0}>
            <Row flat icon={isOpen ? "check" : "lock"} title={isOpen ? "Open for answers" : "Closed"} sub={isOpen ? "Everybody with the link can answer" : "The link says it is closed"} end={write ? <Toggle on={isOpen} onChange={flip} label="Open for answers" testID="form-open" /> : undefined} />
            {d.url ? <Row flat icon="share" title="Share the link" sub={d.url.replace(/^https?:\/\//, "")} grow={false} onPress={share} testID="form-share" /> : null}
          </Card>
          {d.waiting ? <Notice tone="careful" icon="clock" onPress={() => open("/admin/emails")}>{`${count(d.waiting, "email")} from this form wait for tomorrow`}</Notice> : null}
          {all.length ? <Search value={find} onChange={setFind} hint="Name or answer" side={<FilterButton on={show === "all" ? 0 : 1} onPress={() => setPanel("filter")} />} /> : null}
          {show !== "all" ? <Showing onClear={() => setShow("all")}>{`Showing: ${WORD[show].toLowerCase()}`}</Showing> : null}
          {on.length ? <Showing onClear={() => setOn([])}>{`${on.length} picked`}</Showing> : null}
          {!all.length ? (
            <Empty title="Nobody has answered yet">Share the link. New answers come here.</Empty>
          ) : !rows.length ? (
            <Empty title={w ? `Nothing found for ${find.trim()}` : "Nobody here"} pose={null} button="Show all" onPress={() => (setFind(""), setShow("all"))} />
          ) : null}
        </>
      )}
    </Load>
  );
  const dock = !write || !f ? undefined : all.length ? (
    <Button icon="mail" off={!n ? "Nobody to message" : false} onPress={email} testID="email-people">
      {n === all.length && n > 1 ? `Email all ${n}` : `Email ${count(n, "person", "people")}`}
    </Button>
  ) : f.url ? (
    <Button icon="share" onPress={share}>
      Share the link
    </Button>
  ) : undefined;
  const list = (
    <Rows
      data={f ? rows : []}
      keyOf={(r) => r.id}
      head={top}
      row={(r) => <AnswerRow r={r} picked={on.includes(r.id)} picking={on.length > 0} onOpen={() => setSee(r)} onPick={write ? () => setOn((l) => (l.includes(r.id) ? l.filter((x) => x !== r.id) : [...l, r.id])) : undefined} />}
    />
  );
  const i = see ? rows.findIndex((r) => r.id === see.id) : -1;
  return (
    <>
      <Screen title={title} back="/admin/forms" onRefresh={q.refetch} side={f ? <Round icon="more" label="More" onPress={() => setPanel("more")} testID="form-more" /> : undefined} dock={dock} testID="form" list={list} />
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Whose answers?">
        {(Object.keys(WORD) as Show[]).map((s) => (
          <Row key={s} title={WORD[s]} picked={show === s} grow={false} onPress={() => (setShow(s), setPanel(null))} />
        ))}
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title={f?.title ?? ""}>
        <Options
          items={[
            ...(write ? [{ icon: "pen" as const, title: "Change the questions", onPress: () => (setPanel(null), open(`/admin/forms/edit?id=${encodeURIComponent(String(id))}`)), testID: "form-change" }] : []),
            ...(f?.url ? [{ icon: "eye" as const, title: "See it as people do", onPress: () => (setPanel(null), void openLink(f.url!)) }] : []),
            ...(all.length && f ? [{ icon: "download" as const, title: "Save the answers as a table", sub: "Opens in Excel or Sheets", onPress: () => (setPanel(null), void shareTable(f)) }] : []),
            ...(write ? [{ icon: "copy" as const, title: "Make a copy", onPress: () => void act("copy") }] : []),
            ...(write ? [{ icon: "trash" as const, title: "Delete this form", tone: "problem" as const, onPress: () => setPanel("delete"), testID: "form-delete" }] : []),
          ]}
        />
      </Panel>
      <Confirm open={panel === "delete"} onClose={() => setPanel(null)} title={all.length ? `Close ${f?.title}?` : `Delete ${f?.title}?`} yes={all.length ? "Close and keep" : "Delete it"} tone="problem" onYes={() => act("remove")}>
        {all.length ? `It has ${count(all.length, "answer")}, so it is closed and kept.` : "Nobody has answered it. This cannot be undone."}
      </Confirm>
      <Panel
        open={!!see}
        onClose={() => setSee(null)}
        title={see?.name ?? ""}
        testID="answer-panel"
        foot={
          write && see?.email ? (
            <Button icon="mail" onPress={() => (setSee(null), open(`/admin/message/new?form=${encodeURIComponent(String(id))}&formName=${encodeURIComponent(f?.title ?? "")}&answers=${encodeURIComponent(see.id)}`))} testID="email-one">
              {`Email ${first(see.name)}`}
            </Button>
          ) : undefined
        }
      >
        {see ? <OneAnswer r={see} onNext={i >= 0 && i < rows.length - 1 ? () => setSee(rows[i + 1]!) : undefined} close={() => setSee(null)} /> : null}
      </Panel>
    </>
  );
}

function AnswerRow({ r, picked, picking, onOpen, onPick }: { r: FormResponse; picked: boolean; picking: boolean; onOpen: () => void; onPick?: () => void }) {
  const line = r.answers.find((a) => a.a.trim())?.a;
  return (
    <Row
      lead={<Avatar name={r.name} size={40} />}
      title={r.name}
      sub={line}
      more={r.emailed ? <Small icon="mail" tone="good">{`Emailed. Answered ${ago(r.at)}`}</Small> : <Small icon="clock">{ago(r.at)}</Small>}
      picked={picking ? picked : undefined}
      onPress={picking ? onPick : onOpen}
      grow={false}
      end={onPick && !picking ? <Round icon="plus" label={`Pick ${r.name}`} onPress={onPick} testID={`pick-${r.id}`} /> : undefined}
      testID={`answer-${r.id}`}
    />
  );
}

function OneAnswer({ r, onNext, close }: { r: FormResponse; onNext?: () => void; close: () => void }) {
  return (
    <>
      <Card>
        <Facts items={[r.email ? { icon: "mail", text: breaks(r.email) } : null, r.phone ? { icon: "phone", text: phoneWords(r.phone) } : null, { icon: "clock", text: `Answered ${ago(r.at)}` }]} />
      </Card>
      {r.answers.map((a, i) => (
        <Card key={i} gap={3}>
          <T v="small">{a.q}</T>
          <T selectable>{a.a || "No answer"}</T>
        </Card>
      ))}
      {r.emailed ? (
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Icon name="mail" tone="good" size="small" />
          <T v="small">You have emailed them from this form.</T>
        </View>
      ) : null}
      {r.phone ? (
        <Quiet icon="phone" onPress={() => void openLink(`tel:${r.phone!.replace(/[^+\d]/g, "")}`)}>
          Call
        </Quiet>
      ) : null}
      {r.studentId ? (
        <Quiet icon="people" onPress={() => (close(), open(studentPage(r.studentId!)))}>
          {`Open ${first(r.name)}’s page`}
        </Quiet>
      ) : null}
      {onNext ? (
        <Quiet icon="next" onPress={onNext}>
          Next answer
        </Quiet>
      ) : null}
    </>
  );
}

/** The answers as a table that Excel and Sheets open. A cell that begins like a formula is made harmless. */
export function tableOf(f: Pick<FormDetail, "respondents">): string {
  const heads = [...new Set(f.respondents.flatMap((r) => r.answers.map((a) => a.q)))];
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;
  const rows = f.respondents.map((r) => [r.name, r.email, r.phone ?? "", r.at.slice(0, 10), ...heads.map((h) => r.answers.filter((a) => a.q === h).map((a) => a.a).join(", "))]);
  return `\ufeff${[["Name", "Email", "Phone", "Day", ...heads], ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}`;
}
async function shareTable(f: FormDetail): Promise<void> {
  const name = `${f.title.replace(/[^\w ]+/g, "").trim().slice(0, 40) || "answers"}.csv`;
  const text = tableOf(f);
  try {
    if (Platform.OS === "web") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
      a.download = name;
      a.click();
      return;
    }
    const { File, Paths } = await import("expo-file-system");
    const Sharing = await import("expo-sharing");
    const file = new File(Paths.cache, name);
    if (file.exists) file.delete();
    file.create();
    file.write(text);
    await Sharing.shareAsync(file.uri, { mimeType: "text/csv", UTI: "public.comma-separated-values-text", dialogTitle: f.title });
  } catch {
    say("Could not make the table. Try again.");
  }
}
