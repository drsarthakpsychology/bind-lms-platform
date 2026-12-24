import { useLocalSearchParams, router } from "expo-router";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react-native";
import * as React from "react";
import { Share, View } from "react-native";

import { Button, Field, IconButton, Row, RowList, RowsSkeleton, Sheet, SwitchRow, T } from "@/ds";
import { toast } from "@/ds/toast";
import { openLink } from "@/lib/open";
import { space, useTheme } from "@/theme";
import { adminCalls, useAdminAction, useFormEdit } from "../api";
import type { AdminFormEdit, AdminFormField } from "../contract";
import { addQ, copyQ, decidingAnswers, drafts, FIELD_TYPES, formProblem, isChoice, LIMITS, moveQ, newUid, questionProblem, removeQ, saveQ, STARTER, toQs, typeLabel, type Q } from "../form-build";
import { plural } from "../format";
import { Check, Loaded, MoreRows, Notice, OptionRow, Quiet } from "../kit";
import { useAdminRole } from "../role";
import { EmptyState, Panel, Screen } from "../ui";

const STEPS = ["Name", "Questions", "Check and save"] as const;

/** Make a form, or change one: name it, add the questions, check it. One thing at a time, and a draft stays on the phone. */
export function AdminFormEditScreen() {
  const id = String(useLocalSearchParams<{ id?: string }>().id ?? "");
  const { canWrite } = useAdminRole();
  const q = useFormEdit(id, canWrite && !!id);
  if (!canWrite)
    return (
      <Screen title="Form" testID="admin-form-edit">
        <EmptyState title="View-only access" body="A Super Admin makes and changes forms." />
      </Screen>
    );
  if (!id) return <Maker key="new" id="" start={{ v: 1, id: "", usedKeys: [], answers: 0, url: "", ...STARTER }} />;
  // Never swap the form under someone who is typing: the maker starts once, from the first answer.
  if (q.data) return <Maker key={id} id={id} start={q.data} />;
  return (
    <Screen title="Change form" testID="admin-form-edit">
      <Loaded q={q} soon what="this form" skeleton={<RowsSkeleton rows={5} />}>
        {() => null}
      </Loaded>
    </Screen>
  );
}

function Maker({ id, start }: { id: string; start: AdminFormEdit }) {
  const base = JSON.stringify([start.title, start.description, start.isActive, start.fields]);
  const [step, setStep] = React.useState(0);
  const [title, setTitle] = React.useState(start.title);
  const [description, setDescription] = React.useState(start.description);
  const [isActive, setIsActive] = React.useState(start.isActive);
  const [list, setList] = React.useState<Q[]>(() => toQs(start.fields).map((r) => ({ ...r, isNew: !id })));
  const [editing, setEditing] = React.useState<string | null>(null);
  const [ordering, setOrdering] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState<string | null>(null);
  const [back, setBack] = React.useState(false);
  const { run, busy } = useAdminAction();
  const changed = JSON.stringify([title, description, isActive, list.map((r) => r.field)]) !== base;

  // Bring back what was not saved last time.
  const ready = React.useRef(false);
  React.useEffect(() => {
    let live = true;
    void drafts.read(id).then((d) => {
      if (live && d && d.base === base) {
        setTitle(d.title);
        setDescription(d.description);
        setIsActive(d.isActive);
        setList(d.list);
        setBack(true);
      }
      ready.current = true;
    });
    return () => {
      live = false;
    };
    // Once, when the maker opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    if (!ready.current || saved) return;
    const t = setTimeout(() => void (changed ? drafts.write(id, { base, title, description, isActive, list }) : drafts.clear(id)), 400);
    return () => clearTimeout(t);
  }, [id, base, title, description, isActive, list, changed, saved]);

  const startAgain = () => {
    setTitle(start.title);
    setDescription(start.description);
    setIsActive(start.isActive);
    setList(toQs(start.fields).map((r) => ({ ...r, isNew: !id })));
    setBack(false);
    setStep(0);
    void drafts.clear(id);
  };
  const next = () => {
    const p = step === 0 ? (title.trim() ? null : "Give the form a name.") : formProblem(title, list);
    setError(p);
    if (!p) setStep(step + 1);
  };
  const save = async () => {
    const p = formProblem(title, list);
    if (p) return setError(p);
    setError(null);
    const draft = { title: title.trim(), description: description.trim(), isActive, fields: list.map((r) => r.field) };
    const r = await run("form-edit", () => (id ? adminCalls.updateForm(id, draft) : adminCalls.createForm(draft)), { done: "Form saved" });
    if (!r) return;
    setSaved(r.id);
    void drafts.clear(id);
    router.replace(`/admin/form/${r.id}` as never);
  };
  const remove = (uid: string) => {
    const before = list;
    setEditing(null);
    setList(removeQ(list, uid));
    toast.show("Question removed.", { action: { label: "Undo", onPress: () => setList(before) } });
  };
  const at = list.findIndex((r) => r.uid === editing);

  return (
    <Screen
      title={id ? "Change form" : "New form"}
      lead={`Step ${step + 1} of 3: ${STEPS[step]}`}
      testID="admin-form-edit"
      footer={
        <View style={{ flexDirection: "row", gap: space[2] }}>
          {step > 0 ? (
            <Button
              kind="quiet"
              label="Back"
              full={false}
              onPress={() => {
                setError(null);
                setStep(step - 1);
              }}
              testID="form-back"
            />
          ) : null}
          <View style={{ flex: 1 }}>{step < 2 ? <Button label="Next" onPress={next} testID="form-next" /> : <Button label={id ? "Save changes" : "Make the form"} busy={busy === "form-edit"} disabled={!!saved || (!!id && !changed)} onPress={() => save()} testID="form-save" />}</View>
        </View>
      }
    >
      {back ? (
        <Notice testID="form-draft-back" action={<Button kind="text" label="Start again" onPress={startAgain} testID="form-start-again" />}>
          Your unsaved changes are back.
        </Notice>
      ) : null}
      {error ? (
        <Notice tone="warn" testID="form-error">
          {error}
        </Notice>
      ) : null}
      {step === 0 ? (
        <View style={{ gap: space[4] }}>
          <Field label="Form name" value={title} onChangeText={setTitle} maxLength={LIMITS.title} placeholder="For example: Workshop sign up" testID="form-title" />
          <Field label="A line or two at the top (if you want)" value={description} onChangeText={setDescription} area maxLength={LIMITS.description} testID="form-about" />
        </View>
      ) : step === 1 ? (
        <View style={{ gap: space[4] }}>
          {start.answers ? <Quiet>{`${plural(start.answers, "person", "people")} already answered. Their old answers stay, whatever you change here.`}</Quiet> : null}
          {list.length ? (
            <Panel rows={!ordering}>
              {list.map((r, i) =>
                ordering ? (
                  <View key={r.uid} style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
                    <T v="small" style={{ flex: 1 }} numberOfLines={2}>
                      {r.field.label || "No question yet"}
                    </T>
                    <IconButton label={`Move ${r.field.label || "question"} up`} onPress={() => setList(moveQ(list, r.uid, -1))} testID={`q-up-${i}`}>
                      <Arrow up off={i === 0} />
                    </IconButton>
                    <IconButton label={`Move ${r.field.label || "question"} down`} onPress={() => setList(moveQ(list, r.uid, 1))} testID={`q-down-${i}`}>
                      <Arrow off={i === list.length - 1} />
                    </IconButton>
                  </View>
                ) : (
                  <Row key={r.uid} title={r.field.label || "No question yet"} meta={[typeLabel(r.field.type), r.field.required ? "Must answer" : null, r.field.showIf ? "Only sometimes" : null].filter(Boolean).join(" · ")} onPress={() => setEditing(r.uid)} chevron testID={`q-${i}`} />
                ),
              )}
            </Panel>
          ) : (
            <Quiet>No questions yet.</Quiet>
          )}
          {ordering ? null : (
            <Button
              kind="quiet"
              label="Add a question"
              icon={<PlusIcon />}
              disabled={list.length >= LIMITS.fields}
              onPress={() => {
                const uid = newUid();
                setList(addQ(list, start.usedKeys, uid));
                setEditing(uid);
              }}
              testID="q-add"
            />
          )}
          {list.length > 1 ? <Button kind="text" full label={ordering ? "Done with the order" : "Change the order"} onPress={() => setOrdering(!ordering)} testID="q-order" /> : null}
        </View>
      ) : (
        <View style={{ gap: space[4] }}>
          <View style={{ gap: space[1] }}>
            <T v="h2">{title.trim()}</T>
            {description.trim() ? <T tone="muted">{description.trim()}</T> : null}
          </View>
          <Panel rows testID="form-check">
            {list.map((r, i) => (
              <Row key={r.uid} title={`${i + 1}. ${r.field.label}`} meta={[typeLabel(r.field.type), r.field.options?.join(", "), r.field.required ? "Must answer" : null].filter(Boolean).join(" · ")} />
            ))}
          </Panel>
          <Panel>
            <SwitchRow title="Taking answers" meta={isActive ? "Anyone with the link can answer." : "The link opens, but no one can answer yet."} value={isActive} onChange={setIsActive} testID="form-open" />
          </Panel>
        </View>
      )}
      {at >= 0 ? (
        <QuestionSheet
          key={editing!}
          q={list[at]!}
          earlier={list.slice(0, at).map((r) => r.field)}
          onClose={() => {
            // A new question closed with nothing written is not kept.
            const r = list[at]!;
            if (r.isNew && !r.field.label.trim()) setList(removeQ(list, r.uid));
            setEditing(null);
          }}
          onDone={(f) => {
            setList(saveQ(list, list[at]!.uid, f, start.usedKeys));
            setEditing(null);
          }}
          onCopy={(f) => {
            setList(copyQ(saveQ(list, list[at]!.uid, f, start.usedKeys), list[at]!.uid, start.usedKeys));
            setEditing(null);
            toast.show("Copied under this question.");
          }}
          onRemove={() => remove(list[at]!.uid)}
        />
      ) : null}
    </Screen>
  );
}

function PlusIcon() {
  const c = useTheme();
  return <Plus size={18} color={c.ink} />;
}
function Arrow({ up, off }: { up?: boolean; off?: boolean }) {
  const c = useTheme();
  const I = up ? ArrowUp : ArrowDown;
  return <I size={20} color={off ? c.faint : c.ink} />;
}

/** One question: its words, the kind of answer, the choices, and must answer. The rest is under More. */
function QuestionSheet({ q, earlier, onClose, onDone, onCopy, onRemove }: { q: Q; earlier: AdminFormField[]; onClose: () => void; onDone: (f: AdminFormField) => void; onCopy: (f: AdminFormField) => void; onRemove: () => void }) {
  const c = useTheme();
  const [f, setF] = React.useState<AdminFormField>(q.field);
  const [error, setError] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [extra, setExtra] = React.useState(!!(q.field.help || q.field.section || q.field.showIf));
  const patch = (p: Partial<AdminFormField>) => {
    setError(null);
    setF((x) => ({ ...x, ...p }));
  };
  const deciders = earlier.filter((e) => e.label.trim() && decidingAnswers(e)?.length);
  const on = f.showIf ? deciders.find((e) => e.key === f.showIf!.key) : undefined;
  const good = (then: (f: AdminFormField) => void) => {
    const p = questionProblem(f);
    if (p) return setError(p);
    then(f);
  };
  const options = f.options ?? [];
  if (picking)
    return (
      <Sheet open onClose={() => setPicking(false)} title="Kind of answer" testID="q-type-sheet">
        <View accessibilityRole="radiogroup">
          {FIELD_TYPES.map((t) => (
            <OptionRow
              key={t.type}
              label={t.label}
              on={f.type === t.type}
              onPress={() => {
                patch({ type: t.type, ...(isChoice(t.type) && !options.length ? { options: ["", ""] } : {}) });
                setPicking(false);
              }}
              testID={`q-type-${t.type}`}
            />
          ))}
        </View>
      </Sheet>
    );
  return (
    <Sheet open onClose={onClose} title={q.field.label ? "Change question" : "New question"} testID="q-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Question" value={f.label} onChangeText={(label) => patch({ label })} maxLength={LIMITS.label} placeholder="What do you want to ask?" testID="q-label" />
        <RowList bare>
          <Row title="Kind of answer" meta={typeLabel(f.type)} onPress={() => setPicking(true)} chevron testID="q-type" />
        </RowList>
        {isChoice(f.type) ? (
          <View style={{ gap: space[2] }}>
            {options.map((o, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "flex-end", gap: space[1] }}>
                <View style={{ flex: 1 }}>
                  <Field label={`Choice ${i + 1}`} value={o} onChangeText={(v) => patch({ options: options.map((x, j) => (j === i ? v : x)) })} maxLength={LIMITS.option} testID={`q-choice-${i}`} />
                </View>
                {options.length > 2 ? (
                  <IconButton label={`Remove choice ${i + 1}`} onPress={() => patch({ options: options.filter((_, j) => j !== i) })} testID={`q-choice-${i}-remove`}>
                    <X size={18} color={c.muted} />
                  </IconButton>
                ) : null}
              </View>
            ))}
            {options.length < LIMITS.options ? <Button kind="text" label="Add a choice" onPress={() => patch({ options: [...options, ""] })} testID="q-choice-add" /> : null}
          </View>
        ) : null}
        <SwitchRow title="Must answer" value={f.required} onChange={(required) => patch({ required })} testID="q-required" />
        {extra ? (
          <View style={{ gap: space[4] }}>
            <Field label="A short line under the question" value={f.help ?? ""} onChangeText={(help) => patch({ help })} maxLength={LIMITS.help} testID="q-help" />
            <Field label="Start a new part here, with this heading" value={f.section ?? ""} onChangeText={(section) => patch({ section })} maxLength={LIMITS.section} testID="q-section" />
            {deciders.length || f.showIf ? (
              <View style={{ gap: space[2] }}>
                <T v="bodyStrong">When to ask it</T>
                <OptionRow label="Always" on={!f.showIf} onPress={() => patch({ showIf: undefined })} testID="q-when-always" />
                {deciders.map((d) => (
                  <OptionRow key={d.key} label={`Only after an answer to: ${d.label}`} on={f.showIf?.key === d.key} onPress={() => patch({ showIf: { key: d.key, is: f.showIf?.key === d.key ? f.showIf.is : [] } })} testID={`q-when-${d.key}`} />
                ))}
                {on && f.showIf ? (
                  <View style={{ gap: space[1] }}>
                    <T v="small" tone="muted">
                      Ask it when the answer is
                    </T>
                    {[...new Set((decidingAnswers(on) ?? []).map((a) => a.trim()).filter(Boolean))].map((a) => {
                      const ticked = f.showIf!.is.includes(a);
                      return (
                        <View key={a} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                          <Check on={ticked} label={a} onPress={() => patch({ showIf: { key: on.key, is: ticked ? f.showIf!.is.filter((x) => x !== a) : [...f.showIf!.is, a] } })} testID={`q-when-answer-${a}`} />
                          <T style={{ flex: 1 }}>{a}</T>
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="q-error">
            {error}
          </T>
        ) : null}
        <Button label="Done" onPress={() => good(onDone)} testID="q-done" />
        <MoreRows
          testID="q-more"
          items={[
            !extra && { label: "Extra line, new part, or ask only sometimes", onPress: () => setExtra(true), testID: "q-extra" },
            { label: "Copy this question", onPress: () => good(onCopy), testID: "q-copy" },
            { label: "Remove this question", meta: "You can undo it", danger: true, onPress: onRemove, testID: "q-remove" },
          ]}
        />
      </View>
    </Sheet>
  );
}

/** Send a form's link: WhatsApp and the rest come from the phone's own share sheet. */
export const shareForm = (title: string, url: string) => void Share.share({ message: `${title}\n${url}` }).catch(() => undefined);
export const openForm = (url: string) => void openLink(url);
