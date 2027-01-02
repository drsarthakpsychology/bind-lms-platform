import * as React from "react";

import { COLLEGE_KINDS, COLLEGE_STAGES, crmWord, scoreOf } from "@/api/contract-crm";
import { useCanWrite } from "../api/students";
import { useCollege } from "../api/crm";
import { Beside, BlueCard, Button, Card, dayWords, goBack, Group, KeyValue, Load, Quiet, Round, Row, Screen, todayIn } from "../kit";
import { mail, write } from "../students/open";
import { LookOnly, Some, useId } from "../students/parts";
import { at, clock } from "../students/time";
import { CollegePanels, type What } from "./colleges";
import { nextLine, useAfterCall } from "./parts";

/** One college: call, what comes next, what happened. */
export default function CollegePage() {
  const id = useId();
  const q = useCollege(id);
  const may = useCanWrite();
  const [what, setWhat] = React.useState<What | null>(null);
  const ring = useAfterCall(may ? () => setWhat("called") : undefined);
  const today = todayIn();
  const c = q.data?.college;
  return (
    <>
      <Screen title={c?.name ?? "College"} back="/admin/colleges" side={c && may ? <Round icon="more" label="More" onPress={() => setWhat("dots")} testID="college-dots" /> : undefined} onRefresh={q.refetch} testID="college">
        <LookOnly />
        <Load q={q} skeleton="blue" what="this college">
          {({ college: x, notes }) => (
            <>
              <BlueCard title={`${crmWord(COLLEGE_STAGES, x.stage)}. ${x.next ? nextLine(x.next, today) : x.stage === "no" ? "No more calls." : "No day yet."}`}>
                {x.phone ? (
                  <Button icon="phone" onPress={() => ring(x.phone)} testID="college-call">Call</Button>
                ) : may ? (
                  <Button icon="plus" onPress={() => setWhat("edit")}>Add a number</Button>
                ) : null}
                <Beside min={5.4}>
                  <Quiet icon="send" tall off={!x.phone} onPress={() => write(x.phone)}>WhatsApp</Quiet>
                  <Quiet icon="mail" tall off={!x.email} onPress={() => mail(x.email)}>{x.email ? "Email" : "No email"}</Quiet>
                </Beside>
              </BlueCard>
              {may ? <Row icon="calendar" title="Stage, day or note" sub="Write down what comes next" onPress={() => setWhat("change")} testID="college-next" /> : null}
              <Group title="What happened">
                {notes.length ? (
                  <Some items={notes} n={5} word={(n) => `Show all ${n}`}>
                    {(n) => <Row key={n.id} icon="clock" tone="soft" title={n.title} sub={`${at(n.at) === today ? "Today" : dayWords(at(n.at), true)}, ${clock(n.at)}`} more={n.body ?? undefined} />}
                  </Some>
                ) : (
                  <Row icon="clock" tone="soft" title="Nothing yet" sub="A call or a note shows here" />
                )}
              </Group>
              <Group title="Details">
                <Card>
                  <KeyValue items={[["Contact person", [x.contact, x.role].filter(Boolean).join(", ") || "Not known yet"], ["Phone", x.phone || "Not known yet"], ["Email", x.email || "Not known yet"], ["City", x.city || "Not known yet"], ["Kind", crmWord(COLLEGE_KINDS, x.kind) || "Not set"], ["Score", scoreOf(x.score) === null ? "Not answered yet" : `${scoreOf(x.score)} of 10`]]} />
                </Card>
              </Group>
            </>
          )}
        </Load>
      </Screen>
      {c ? <CollegePanels c={c} what={what} onWhat={setWhat} onGone={() => goBack("/admin/colleges")} /> : null}
    </>
  );
}
