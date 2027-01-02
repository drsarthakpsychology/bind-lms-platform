import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { AdminFormEdit, AdminFormField } from "@/admin/contract";
import { addQ, copyQ, decidingAnswers, drafts, FIELD_TYPES, formProblem, isChoice, LIMITS, moveQ, questionProblem, removeQ, saveQ, STARTER, toQs, typeLabel, type FormDraftKept, type Q } from "@/admin/form-build";
import { messageOf } from "@/api/errors";
import { formCalls, useFormEdit } from "@/next/api/messages";
import { Beside, Button, Card, changed, Empty, Field, Group, later, Load, Notice, open, Panel, Picker, Quiet, Round, Row, say, Screen, T, Ticks, Toggle, useLook } from "@/next/kit";
import { radius } from "@/next/kit/tokens";
import { goBack } from "@/next/nav/open";
import { count, Small, useCanSend } from "./parts";

/** Ask the right questions: one page, as people will see it. */
export function BuildPage() {
  const { id: raw } = useLocalSearchParams<{ id?: string }>();
  const id = String(raw ?? "");
  const q = useFormEdit(id);
  const write = useCanSend();
  const [kept, setKept] = React.useState<FormDraftKept | null | undefined>(undefined);
  React.useEffect(() => {
    void drafts.read(id).then(setKept);
  }, [id]);
  if (!write)
    return (
      <Screen title="Build a form" back="/admin/forms" testID="build">
        <Empty title="You can read, not change" pose={null} button="Back" onPress={() => goBack("/admin/forms")}>
          Only a Super Admin can make forms.
        </Empty>
      </Screen>
    );
  if ((id && !q.data) || kept === undefined)
    return (
      <Screen title="Build a form" back="/admin/forms" testID="build">
        <Load q={q} skeleton="rows" what="this form">
          {() => null}
        </Load>
      </Screen>
    );
  return <Builder key={id} id={id} from={q.data ?? null} kept={kept} />;
}

function Builder({ id, from, kept }: { id: string; from: AdminFormEdit | null; kept: FormDraftKept | null }) {
  const first = React.useMemo(() => ({ title: from?.title ?? "", description: from?.description ?? "", list: toQs(from?.fields ?? STARTER.fields) }), [from]);
  const base = React.useMemo(() => JSON.stringify([from?.title, from?.description, from?.fields]), [from]);
  // Words of an earlier visit come back only when the form itself did not change since.
  const [back, setBack] = React.useState(!!kept && kept.base === base);
  const [title, setTitle] = React.useState(back ? kept!.title : first.title);
  const [about, setAbout] = React.useState(back ? kept!.description : first.description);
  const [list, setList] = React.useState<Q[]>(back ? kept!.list : first.list);
  const [edit, setEdit] = React.useState<string | null>(null);
  const [tried, setTried] = React.useState(false);
  const used = from?.usedKeys ?? [];
  const touched = title !== first.title || about !== first.description || list !== first.list;
  React.useEffect(() => {
    if (touched) void drafts.write(id, { base, title, description: about, isActive: true, list });
  }, [id, base, title, about, list, touched]);
  const fault = formProblem(title, list);
  const fresh = () => {
    void drafts.clear(id);
    setTitle(first.title);
    setAbout(first.description);
    setList(first.list);
    setBack(false);
  };
  const save = async () => {
    setTried(true);
    if (fault) return false;
    try {
      const saved = await formCalls.save(id, { title: title.trim(), description: about.trim(), isActive: from ? from.isActive : true, fields: list.map((r) => r.field) });
      await drafts.clear(id);
      changed("form.change");
      say(from ? "Saved" : "Your form is open. Share its link.");
      goBack("/admin/forms");
      if (!from && saved) open(`/admin/form/${encodeURIComponent(saved)}`);
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const add = () => {
    const next = addQ(list, used);
    setList(next);
    setEdit(next[next.length - 1]!.uid);
  };
  const remove = (uid: string) => {
    const was = list;
    setEdit(null);
    later({ policy: "draft.part", local: true, word: "Question removed", show: () => setList(removeQ(was, uid)), back: () => setList(was) });
  };
  const editing = list.find((r) => r.uid === edit) ?? null;
  const close = () => {
    // A question that was opened and left empty is not a question.
    if (editing?.isNew && !editing.field.label.trim() && !(editing.field.options ?? []).length) setList(removeQ(list, editing.uid));
    setEdit(null);
  };
  return (
    <>
      <Screen
        title={title.trim() ? `${title.trim()}, ${count(list.length, "question")}` : "What is the form called?"}
        back="/admin/forms"
        testID="build"
        dock={
          <Button icon="check" needsNet off={fault ?? (from && !touched ? "Nothing is changed" : false)} onPress={save} done="Saved" testID="build-save">
            {from ? "Save changes" : "Save and open"}
          </Button>
        }
      >
        {back ? (
          <Notice icon="undo" word="Start again" onPress={fresh}>
            Your changes from last time are back.
          </Notice>
        ) : null}
        {from?.answers ? <Notice>{`${count(from.answers, "person", "people")} answered already. Their old answers stay.`}</Notice> : null}
        <Field label="Name of the form" value={title} onChange={setTitle} hint="Workshop sign up" max={LIMITS.title} error={tried && !title.trim() ? "Give the form a name" : null} testID="build-title" />
        <Field label="First lines" help="What people read before the questions" value={about} onChange={setAbout} lines={3} max={LIMITS.description} testID="build-about" />
        <Group title="The questions, as people see them">
          {list.map((r, i) => (
            <Question key={r.uid} r={r} i={i} n={list.length} list={list} onEdit={() => setEdit(r.uid)} onMove={(by) => setList(moveQ(list, r.uid, by))} />
          ))}
          <Quiet icon="plus" onPress={add} testID="add-question">
            Add a question
          </Quiet>
        </Group>
      </Screen>
      <Panel
        open={!!editing}
        onClose={close}
        title={editing?.field.label.trim() ? "Change the question" : "New question"}
        testID="question-panel"
        foot={
          <Button icon="check" off={editing ? (questionProblem(editing.field) ?? false) : false} onPress={close} testID="question-done">
            Done
          </Button>
        }
      >
        {editing ? (
          <QuestionEditor
            key={editing.uid}
            r={editing}
            before={list.slice(0, list.indexOf(editing))}
            onChange={(field) => setList((l) => saveOne(l, editing.uid, field, used))}
            onCopy={() => {
              setList(copyQ(list, editing.uid, used));
              setEdit(null);
              say("Copied. It stands right below.");
            }}
            onRemove={() => remove(editing.uid)}
          />
        ) : null}
      </Panel>
    </>
  );
}
/** While he types, spaces and half written choices stay as they are. */
function saveOne(l: Q[], uid: string, field: AdminFormField, used: string[]): Q[] {
  const next = saveQ(l, uid, field, used);
  return next.map((r) => (r.uid === uid ? { ...r, field: { ...r.field, label: field.label, ...(isChoice(field.type) ? { options: field.options ?? [] } : {}), ...(field.help !== undefined ? { help: field.help } : {}) } } : r));
}

/** One question as people see it, with up and down for the order. */
function Question({ r, i, n, list, onEdit, onMove }: { r: Q; i: number; n: number; list: Q[]; onEdit: () => void; onMove: (by: -1 | 1) => void }) {
  const l = useLook();
  const f = r.field;
  const waits = f.showIf ? list.find((x) => x.field.key === f.showIf!.key) : undefined;
  const box = { minHeight: 44, borderRadius: radius, borderWidth: 1.5, borderColor: l.c.line, paddingHorizontal: 12, justifyContent: "center" as const };
  return (
    <Card testID={`question-${i}`} pad={false} gap={0}>
      <Row flat title={`${i + 1}. ${f.label || "Question without words"}`} sub={[typeLabel(f.type), f.required ? "must be answered" : ""].filter(Boolean).join(", ")} onPress={onEdit} grow={false} end={<View style={{ flexDirection: "row", marginRight: -6 }}><Round icon="up" label={`Move question ${i + 1} up`} off={i === 0} onPress={() => onMove(-1)} /><Round icon="down" label={`Move question ${i + 1} down`} off={i === n - 1} onPress={() => onMove(1)} /></View>} testID={`edit-question-${i}`} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 14, gap: 6 }}>
        {f.help ? <T v="small">{f.help}</T> : null}
        {isChoice(f.type) || f.type === "yes_no" ? (
          (f.type === "yes_no" ? ["Yes", "No"] : (f.options ?? [])).slice(0, 4).map((o, k) => (
            <View key={k} style={box}>
              <T>{o || "Choice"}</T>
            </View>
          ))
        ) : (
          <View style={[box, f.type === "long_text" ? { minHeight: 76 } : null]} />
        )}
        {(f.options?.length ?? 0) > 4 ? <T v="small">{`and ${f.options!.length - 4} more`}</T> : null}
        {waits ? <Small icon="eye" tone="word">{`Only if “${waits.field.label}” is ${f.showIf!.is.join(" or ") || "..."}`}</Small> : null}
      </View>
    </Card>
  );
}

function QuestionEditor({ r, before, onChange, onCopy, onRemove }: { r: Q; before: Q[]; onChange: (f: AdminFormField) => void; onCopy: () => void; onRemove: () => void }) {
  const f = r.field;
  const options = f.options ?? [];
  const can = before.filter((b) => (decidingAnswers(b.field) ?? []).length > 0);
  const cond = f.showIf;
  const chosen = can.find((b) => b.field.key === cond?.key);
  const setOption = (i: number, v: string) => onChange({ ...f, options: options.map((o, k) => (k === i ? v : o)) });
  return (
    <>
      <Field label="The question" value={f.label} onChange={(label) => onChange({ ...f, label })} lines={2} max={LIMITS.label} auto={r.isNew && !f.label} testID="question-label" />
      <Picker
        label="Kind of answer"
        value={f.type}
        options={FIELD_TYPES.map((t) => ({ id: t.type, title: t.label }))}
        onChange={(type) => onChange({ ...f, type, ...(isChoice(type) && !options.length ? { options: ["", ""] } : {}) })}
        testID="question-type"
      />
      {isChoice(f.type) ? (
        <Group title="Choices">
          {options.map((o, i) => (
            <Field key={i} label={`Choice ${i + 1}`} bare value={o} onChange={(v) => setOption(i, v)} hint={`Choice ${i + 1}`} max={LIMITS.option} side={<Round icon="cross" label={`Remove choice ${i + 1}`} onPress={() => onChange({ ...f, options: options.filter((_, k) => k !== i) })} />} testID={`choice-${i}`} />
          ))}
          {options.length < LIMITS.options ? (
            <Quiet icon="plus" onPress={() => onChange({ ...f, options: [...options, ""] })} testID="add-choice">
              Add a choice
            </Quiet>
          ) : null}
        </Group>
      ) : null}
      <Card pad={false}>
        <Row flat title="Must be answered" end={<Toggle on={f.required} onChange={(required) => onChange({ ...f, required })} label="Must be answered" testID="question-must" />} />
      </Card>
      <Field label="One line of help" value={f.help ?? ""} onChange={(help) => onChange({ ...f, help })} max={LIMITS.help} />
      {can.length ? (
        <>
          <Picker
            label="When is it asked?"
            value={cond?.key ?? "always"}
            options={[{ id: "always", title: "Always" }, ...can.map((b) => ({ id: b.field.key, title: b.field.label, sub: "Only after a certain answer" }))]}
            onChange={(key) => {
              const next = { ...f };
              if (key === "always") delete next.showIf;
              else next.showIf = { key, is: [] };
              onChange(next);
            }}
          />
          {chosen && cond ? <Ticks items={(decidingAnswers(chosen.field) ?? []).filter(Boolean).map((a) => ({ id: a, title: `If the answer is ${a}` }))} on={cond.is} onChange={(is) => onChange({ ...f, showIf: { key: cond.key, is } })} /> : null}
        </>
      ) : null}
      <Beside min={8}>
        <Quiet icon="copy" onPress={onCopy}>
          Copy it
        </Quiet>
        <Quiet icon="trash" tone="problem" onPress={onRemove} testID="question-remove">
          Remove
        </Quiet>
      </Beside>
    </>
  );
}
