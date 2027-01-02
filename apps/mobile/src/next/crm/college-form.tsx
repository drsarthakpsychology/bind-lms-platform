import * as React from "react";
import { View } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import { COLLEGE_KINDS, SCORE_ASKS, scoreOf, type College, type CollegeKind, type CollegeScore } from "@/api/contract-crm";
import { crmApi } from "../api/crm";
import { Button, changed, Field, Group, Notice, open, Panel, Quiet, say } from "../kit";
import { ChoiceWrap } from "../students/list";

const NONE: CollegeScore = { need: null, door: null, students: null, distance: null, money: null };
/** One college: who, where, the contact person, and the five questions that make the score. */
export function CollegeForm({ college, onClose }: { college?: College; onClose: () => void }) {
  const [f, setF] = React.useState({ name: college?.name ?? "", city: college?.city ?? "", contact: college?.contact ?? "", role: college?.role ?? "", phone: college?.phone ?? "", email: college?.email ?? "" });
  const [kind, setKind] = React.useState<CollegeKind | null>(college?.kind ?? null);
  const [score, setScore] = React.useState<CollegeScore>(college?.score ?? NONE);
  const [fault, setFault] = React.useState<{ words: string; openId?: string } | null>(null);
  const total = scoreOf(score);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setFault(null);
    try {
      if (college) await crmApi.change(college.id, { ...f, kind, score });
      else await crmApi.add({ ...f, kind, score });
      say("Saved");
      changed("college.change");
      onClose();
      return true;
    } catch (e) {
      const other = e instanceof ApiFailure ? e.details.openId : null;
      setFault({ words: messageOf(e), openId: typeof other === "string" ? other : undefined });
      return false;
    }
  };
  return (
    <Panel open onClose={onClose} title={college ? "Details and score" : "Add a college"} foot={<Button icon="check" off={f.name.trim() ? false : "Write the name"} onPress={save} testID="college-save">Save</Button>}>
      <View style={{ gap: 14 }}>
        {fault ? <Notice tone="problem">{fault.words}</Notice> : null}
        {fault?.openId ? <Quiet icon="next" onPress={() => (onClose(), open(`/admin/college/${encodeURIComponent(fault.openId!)}`))}>Open that college</Quiet> : null}
        <Field label="Name of the college" value={f.name} onChange={set("name")} max={200} testID="college-name" />
        <Field label="City" value={f.city} onChange={set("city")} max={100} />
        <Group title="Kind">
          <ChoiceWrap items={COLLEGE_KINDS.map((k) => ({ id: k.id, title: k.label }))} on={kind} onPick={(k) => setKind(k === kind ? null : (k as CollegeKind))} />
        </Group>
        <Field label="Contact person" value={f.contact} onChange={set("contact")} max={120} />
        <Field label="Their role" value={f.role} onChange={set("role")} max={120} />
        <Field label="Phone" type="phone" value={f.phone} onChange={set("phone")} max={40} />
        <Field label="Email" type="email" value={f.email} onChange={set("email")} max={200} />
        {SCORE_ASKS.map((q) => (
          <Group key={q.id} title={q.ask}>
            <ChoiceWrap items={q.answers.map((title, i) => ({ id: String(i), title }))} on={score[q.id] === null ? null : String(score[q.id])} onPick={(v) => setScore((s) => ({ ...s, [q.id]: String(s[q.id]) === v ? null : Number(v) }))} />
          </Group>
        ))}
        {total === null ? null : <Notice>{`Score ${total} of 10`}</Notice>}
      </View>
    </Panel>
  );
}
