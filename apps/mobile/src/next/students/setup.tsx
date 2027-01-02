import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { has, patchOne, studentsApi, useCanWrite, useSetup } from "../api/students";
import { Badge, Beside, Button, Confirm, Field, Group, Load, Notice, open, Panel, PhotoPicker, Picker, Quiet, Row, Screen, T, Toggle, Under } from "../kit";
import { many } from "./logic";
import { ChoiceWrap } from "./list";
import { act, LookOnly } from "./parts";

const RULES = ["You give it by hand", "8 cases accepted, reflections written", "4 cases accepted", "All tests passed", "Every lecture watched"];

/** S14. What can be given, what earns it, and who signs. */
export default function SetupPage() {
  const q = useSetup();
  const may = useCanWrite();
  const [one, setOne] = React.useState<S.Kind | null>(null);
  const [make, setMake] = React.useState(false);
  const [sign, setSign] = React.useState<number | null>(null);
  const [all, setAll] = React.useState(false);
  const d = q.data;
  const c = d?.kinds.filter((k) => k.type === "certificate") ?? [];
  const b = d?.kinds.filter((k) => k.type === "badge") ?? [];
  const earned = b.filter((k) => k.on).reduce((n, k) => n + (k.earned ?? 0), 0);
  // Badges that are earned and not given stand together in one row above them.
  const line = (k: S.Kind) => <Row key={k.id} icon={k.type === "badge" ? "trophy" : "certificate"} tone={k.on ? undefined : "soft"} title={k.name} sub={`${k.rule}. Given ${k.given} times`} more={!k.on ? <Badge icon="lock">Switched off</Badge> : k.earned && k.type === "certificate" ? <Badge tone="word" icon="star">{`${many(k.earned, "student")} earned it`}</Badge> : undefined} onPress={() => setOne(k)} testID={`kind-${k.id}`} />;
  return (
    <>
      <Screen title="Kinds and signatures" under={d ? `${many(c.length, "certificate")} and ${many(b.length, "badge")}` : undefined} back="/admin/certificates" onRefresh={q.refetch} dock={may && has("newKind") ? <Button icon="plus" onPress={() => setMake(true)} testID="kind-make">Make a new kind</Button> : undefined} testID="setup">
        <LookOnly />
        <Load q={q} n={7} what="the kinds">
          {(x) => (
            <>
              <Group title="Certificates">{c.map(line)}</Group>
              <Group title="Badges">
                {earned && may ? <Row icon="star" title={`${many(earned, "badge")} earned, not given`} sub="Give them all now" onPress={() => setAll(true)} testID="give-earned" /> : null}
                {b.map(line)}
              </Group>
              <Group title="Who signs">
                {x.signs.map((s, i) => (
                  <Row key={i} icon="pen" title={s.name} sub={`${s.role}. ${s.picture ? "With a picture of the signature" : "Blank line, to sign by hand"}`} onPress={may ? () => setSign(i) : undefined} testID={`sign-${i}`} />
                ))}
                {may && x.signs.length < 3 ? (
                  <Quiet icon="plus" onPress={() => setSign(x.signs.length)}>
                    Add someone who signs
                  </Quiet>
                ) : null}
              </Group>
              <Under sub="What a certificate needs, emails today" gap={12} testID="setup-more">
                <Group title="What a certificate needs">
                  <Row icon="clinic" title={x.needs} sub="Change it in the OPD settings" to="/admin/opd/settings" />
                </Group>
                {x.emails ? (
                  <Group title="Emails today">
                    <Row icon="mail" title={`${x.emails.left} of ${x.emails.limit} left`} sub={x.emails.waiting ? `${many(x.emails.waiting, "email")} wait for tomorrow` : "Nothing waits"} to={x.emails.waiting ? "/admin/emails" : undefined} />
                  </Group>
                ) : null}
              </Under>
            </>
          )}
        </Load>
      </Screen>
      <KindPanel k={one} may={may} onClose={() => setOne(null)} />
      {make ? <MakePanel onClose={() => setMake(false)} /> : null}
      {sign !== null && d ? <SignPanel key={sign} signs={d.signs} at={sign} onClose={() => setSign(null)} /> : null}
      <Confirm open={all} onClose={() => setAll(false)} title={`Give ${many(earned, "badge")}?`} yes="Give them" onYes={() => act(() => studentsApi.giveEarned(), { done: "Given", changes: ["certificate.give", "certificate.setup"] })}>
        Everyone who earned one gets it now, with a notice.
      </Confirm>
    </>
  );
}

function KindPanel({ k, may, onClose }: { k: S.Kind | null; may: boolean; onClose: () => void }) {
  const [last, setLast] = React.useState<S.Kind | null>(null);
  if (k && k !== last) setLast(k);
  const x = k ?? last;
  if (!x) return null;
  const turn = async (on: boolean) => {
    setLast({ ...x, on });
    const back = patchOne<S.Setup>("setup", (s) => ({ ...s, kinds: s.kinds.map((y) => (y.id === x.id ? { ...y, on } : y)) }));
    if (!(await act(() => studentsApi.switchKind(x.id, on), { changes: "certificate.setup" }))) {
      back();
      setLast(x);
    }
  };
  return (
    <Panel open={!!k} onClose={onClose} title={x.name}>
      <T>{x.about || "No words yet."}</T>
      <Row icon="star" title={x.rule} sub="What earns it" />
      <Row icon={x.type === "badge" ? "trophy" : "certificate"} title={`Given ${x.given} times`} to={x.given ? "/admin/certificates" : undefined} onPress={x.given ? onClose : undefined} />
      {may ? (
        <>
          <Row icon="lock" title="Can be given" sub="What was given already stays as it is" end={<Toggle on={x.on} onChange={(on) => void turn(on)} label="Can be given" testID="kind-on" />} />
          {x.type === "certificate" && x.on && x.earned !== 0 && x.rule !== RULES[0] ? (
            <Quiet
              icon="pen"
              onPress={() => {
                onClose();
                void act(() => studentsApi.draftsFor(x.id), { done: "Drafts are ready to look at", changes: ["certificate.give", "certificate.setup"] }).then((ok) => ok && open("/admin/certificates"));
              }}
            >
              {x.earned ? `Make ${many(x.earned, "draft")} for who earned it` : "Make drafts for who earned it"}
            </Quiet>
          ) : null}
        </>
      ) : null}
    </Panel>
  );
}

function MakePanel({ onClose }: { onClose: () => void }) {
  const [type, setType] = React.useState<"certificate" | "badge">("badge");
  const [name, setName] = React.useState("");
  const [about, setAbout] = React.useState("");
  const [rule, setRule] = React.useState(RULES[0]!);
  return (
    <Panel
      open
      onClose={onClose}
      title="A new kind"
      foot={
        <Button
          icon="check"
          off={name.trim() ? false : "Write a name"}
          onPress={async () => {
            const ok = await act(() => studentsApi.makeKind({ type, name: name.trim(), about: about.trim(), rule }), { done: `${name.trim()} is made`, changes: "certificate.setup" });
            if (ok) onClose();
            return ok;
          }}
        >
          Make it
        </Button>
      }
    >
      <ChoiceWrap items={[{ id: "badge", title: "Badge" }, { id: "certificate", title: "Certificate" }]} on={type} onPick={(t) => setType(t as "certificate" | "badge")} />
      <Field label="Name" value={name} onChange={setName} max={60} hint="Calm under pressure" />
      <Field label="What it is for" value={about} onChange={setAbout} lines={2} max={160} />
      <Picker label="What earns it" value={rule} options={RULES.map((r) => ({ id: r, title: r }))} onChange={setRule} />
    </Panel>
  );
}

function SignPanel({ signs, at, onClose }: { signs: S.Signatory[]; at: number; onClose: () => void }) {
  const old = signs[at] ?? { name: "", role: "", picture: null };
  const [x, setX] = React.useState(old);
  const save = async (list: S.Signatory[]) => {
    const ok = await act(() => studentsApi.saveSigns(list), { done: "Saved", changes: "certificate.setup" });
    if (ok) onClose();
    return ok;
  };
  const isNew = at >= signs.length;
  return (
    <Panel
      open
      onClose={onClose}
      title={isNew ? "Who signs too?" : old.name}
      foot={
        <Beside min={7} grow={[2, 3]}>
          {isNew ? null : (
            <Quiet tone="problem" icon="trash" onPress={() => void save(signs.filter((_, i) => i !== at))}>
              Take out
            </Quiet>
          )}
          <Button icon="check" off={x.name.trim() ? false : "Write the name"} onPress={() => save(isNew ? [...signs, x] : signs.map((s, i) => (i === at ? x : s)))}>
            Save
          </Button>
        </Beside>
      }
    >
      <View style={{ gap: 14 }}>
        <Field label="Name" value={x.name} onChange={(name) => setX({ ...x, name })} max={80} />
        <Field label="What they are" value={x.role} onChange={(role) => setX({ ...x, role })} max={100} hint="Consultant psychiatrist" />
        <PhotoPicker wide camera={false} label="Picture of the signature" why="It is printed on every certificate this person signs." value={x.picture} onPick={(p) => setX({ ...x, picture: p.base64 ? `data:${p.mimeType};base64,${p.base64}` : p.uri })} onRemove={() => setX({ ...x, picture: null, pictureId: null })} />
        {x.picture ? null : <Notice>No picture. The certificate gets a blank line, to sign by hand.</Notice>}
      </View>
    </Panel>
  );
}
