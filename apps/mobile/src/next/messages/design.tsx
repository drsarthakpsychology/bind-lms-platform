import * as React from "react";

import { can, testDesign, useDesignsBefore, type Design, type DesignPart } from "@/next/api/messages";
import { Beside, Button, Empty, Field, Group, later, Lines, Notice, Options, Panel, PhotoPicker, Quiet, Row, say, Screen, Stack, T, type IconName } from "@/next/kit";
import { goBack } from "@/next/nav/open";
import { designStore, dropPart, movePart, newPart, readDesign, savePart, setDesign, STARTS } from "./design-store";
import { Email, PART_WORD } from "./email-look";
import { useCanSend } from "./parts";
import { ago } from "./talks";
import { designProblems } from "./to";

const KINDS: { kind: DesignPart["kind"]; icon: IconName; sub: string }[] = [
  { kind: "heading", icon: "star", sub: "Large words" },
  { kind: "text", icon: "pen", sub: "As long as you need" },
  { kind: "picture", icon: "photo", sub: "From your phone" },
  { kind: "facts", icon: "calendar", sub: "In a small table" },
  { kind: "button", icon: "link", sub: "Opens a page" },
  { kind: "line", icon: "minus", sub: "Between two parts" },
];
const SHOWN = KINDS.filter((k) => can.pictures || (k.kind !== "picture" && k.kind !== "line"));

/** Make a good looking email from ready parts, and test it on yourself. */
export function DesignPage() {
  const { design, tested } = designStore.use((s) => s);
  const write = useCanSend();
  const old = useDesignsBefore(true);
  const [edit, setEdit] = React.useState<DesignPart | null>(null);
  const [subject, setSubject] = React.useState(false);
  const [add, setAdd] = React.useState(false);
  const [again, setAgain] = React.useState(false);
  React.useEffect(readDesign, []);
  const now = JSON.stringify(design);
  const faults = designProblems(design);
  const blank = !design.parts.length && !design.subject.trim();
  // One test is enough, also when a word is changed after it. The quiet button tests again.
  const ready = !!tested && !faults.length;

  const test = async () => {
    await testDesign(design);
    designStore.set({ tested: now });
    say("Test sent to your own email.");
  };
  const next = () => {
    designStore.set({ chosen: true });
    goBack("/admin/message/new");
  };
  const start = (d: Design) => {
    const was = design;
    setAgain(false);
    if (blank) return setDesign(d);
    later({ policy: "draft.part", local: true, word: "Started new", note: "Your last email is one tap away", show: () => setDesign(d), back: () => setDesign(was) });
  };
  if (!write)
    return (
      <Screen title="Designed email" back="/admin/messages" testID="design">
        <Empty title="You can read, not send" pose={null} button="Back" onPress={() => goBack("/admin/messages")}>
          Only a Super Admin can send emails.
        </Empty>
      </Screen>
    );
  const begin = (
    <Stack gap={8}>
      {STARTS.map((s) => (
        <Row key={s.title} icon="mail" title={s.title} sub={s.sub} grow={false} onPress={() => start(s.make())} testID={`start-${s.title}`} />
      ))}
      {old.data?.length ? (
        <Group title="Use one you sent before">
          {old.data.slice(0, 6).map((o) => (
            <Row key={o.id} icon="clock" title={o.design.subject} sub={`To ${o.to}, ${ago(o.at)}`} grow={false} onPress={() => start(o.design)} testID={`old-${o.id}`} />
          ))}
        </Group>
      ) : null}
    </Stack>
  );
  if (blank)
    return (
      <Screen title="How should it begin?" back="/admin/message/new" testID="design">
        {begin}
      </Screen>
    );
  return (
    <Screen
      title={design.subject.trim() || "Your email"}
      back="/admin/message/new"
      testID="design"
      dock={
        ready ? (
          <Beside min={8} grow={[2, 3]}>
            <Quiet onPress={() => void test().catch(() => say("Test not sent. Your email is kept."))} needsNet testID="test-again">
              Test again
            </Quiet>
            <Button icon="people" onPress={next} testID="design-next">
              Use this email
            </Button>
          </Beside>
        ) : (
          <Button
            icon="send"
            off={faults[0] ?? false}
            needsNet
            onPress={async () => {
              try {
                await test();
              } catch {
                say("Test not sent. Your email is kept.");
                return false;
              }
            }}
            testID="design-test"
          >
            Send me a test
          </Button>
        )
      }
    >
      <T tone="soft">Tap a part to change it.</T>
      <Email design={design} name="Riya Shah" onPart={setEdit} onSubject={() => setSubject(true)} />
      {faults.length > 1 ? <Lines icon="info" items={faults.slice(1)} /> : null}
      <Beside min={8}>
        <Quiet icon="plus" onPress={() => setAdd(true)} testID="add-part">
          Add a part
        </Quiet>
        <Quiet icon="refresh" onPress={() => setAgain(true)}>
          Start new
        </Quiet>
      </Beside>
      {ready ? <Notice tone="good">Tested. Next you check who gets it.</Notice> : null}

      <Panel open={add} onClose={() => setAdd(false)} title="Which part?" testID="add-panel">
        <Options
          items={SHOWN.map((k) => ({
            icon: k.icon,
            title: PART_WORD[k.kind],
            sub: k.sub,
            testID: `add-${k.kind}`,
            onPress: () => {
              const p = newPart(k.kind);
              setDesign(savePart(design, p));
              setAdd(false);
              if (k.kind !== "line") setEdit(p);
            },
          }))}
        />
      </Panel>
      <Panel open={again} onClose={() => setAgain(false)} title="Start new">
        {begin}
      </Panel>
      <Panel open={subject} onClose={() => setSubject(false)} title="Subject" foot={<Button icon="check" onPress={() => setSubject(false)}>Done</Button>}>
        <Field label="Subject" help="The first thing they read in their inbox" value={design.subject} onChange={(t) => setDesign({ ...design, subject: t })} max={120} auto testID="subject" />
        <NameButton onPress={() => setDesign({ ...design, subject: `${design.subject}${design.subject ? " " : ""}{first_name}` })} />
      </Panel>
      <PartPanel design={design} p={edit ? (design.parts.find((x) => x.id === edit.id) ?? null) : null} onClose={() => setEdit(null)} />
    </Screen>
  );
}

const NameButton = ({ onPress }: { onPress: () => void }) => (
  <Quiet icon="me" onPress={onPress}>
    Put their first name in
  </Quiet>
);

function PartPanel({ design, p, onClose }: { design: Design; p: DesignPart | null; onClose: () => void }) {
  const save = (x: DesignPart) => setDesign(savePart(design, x));
  const i = p ? design.parts.findIndex((x) => x.id === p.id) : -1;
  const remove = () => {
    if (!p) return;
    const was = design;
    onClose();
    later({ policy: "draft.part", local: true, word: `${PART_WORD[p.kind]} removed`, show: () => setDesign(dropPart(design, p.id)), back: () => setDesign(was) });
  };
  return (
    <Panel
      open={!!p}
      onClose={onClose}
      title={p ? PART_WORD[p.kind] : ""}
      testID="part-panel"
      foot={
        <Button icon="check" onPress={onClose} testID="part-done">
          Done
        </Button>
      }
    >
      {p?.kind === "heading" || p?.kind === "text" ? (
        <>
          <Field label={PART_WORD[p.kind]} bare value={p.text} onChange={(text) => save({ ...p, text })} lines={p.kind === "text" ? 6 : 2} max={p.kind === "text" ? 4000 : 120} auto testID="part-text" />
          <NameButton onPress={() => save({ ...p, text: `${p.text}${p.text && !/\s$/.test(p.text) ? " " : ""}{first_name}` })} />
        </>
      ) : null}
      {p?.kind === "button" ? (
        <>
          <Field label="Words on the button" value={p.text} onChange={(text) => save({ ...p, text })} hint="Keep my place" max={40} testID="part-text" />
          <Field label="The page it opens" value={p.link} onChange={(link) => save({ ...p, link })} hint="https://" error={p.link.trim().length > 8 && !/^https?:\/\/\S+\.\S+/.test(p.link.trim()) ? "This is not a link" : null} testID="part-link" />
        </>
      ) : null}
      {p?.kind === "picture" ? (
        <>
          <PhotoPicker label="Picture" why="It stands in the email, as wide as the phone." value={p.uri} wide camera={false} onPick={(x) => save({ ...p, uri: x.base64 ? `data:${x.mimeType};base64,${x.base64}` : x.uri })} onRemove={() => save({ ...p, uri: null })} />
          <Field label="What is on it" help="For people who do not see pictures" value={p.words} onChange={(words) => save({ ...p, words })} max={120} />
        </>
      ) : null}
      {p?.kind === "facts" ? p.rows.map((r, k) => <Field key={k} label={r.name} value={r.value} onChange={(value) => save({ ...p, rows: p.rows.map((x, n) => (n === k ? { ...x, value } : x)) })} max={120} testID={`fact-${k}`} />) : null}
      {p ? (
        <>
          <Beside min={8}>
            <Quiet icon="up" off={i <= 0} onPress={() => setDesign(movePart(design, p.id, -1))}>
              Move up
            </Quiet>
            <Quiet icon="down" off={i >= design.parts.length - 1} onPress={() => setDesign(movePart(design, p.id, 1))}>
              Move down
            </Quiet>
          </Beside>
          <Quiet icon="trash" tone="problem" onPress={remove}>
            Remove this part
          </Quiet>
        </>
      ) : null}
    </Panel>
  );
}
