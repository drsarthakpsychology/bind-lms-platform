import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { dateLabel, relDay, timeLabel } from "@/clinic/logic";
import { travelCalls, travelKey, useMyTravel } from "@/clinic/travel";
import { MAX_GUESTS, sameAsLast, TRAVEL_NOTE, type MyTravel, type TravelItem } from "@/forms/travel";
import { Button, Card, changed, Counter, DateField, Empty, Field, forgetField, goBack, Group, Load, Quiet, Row, say, Screen, Segmented, T, TimeField } from "@/next/kit";
import { useToday } from "./data";
import { andList, firstName, plural } from "./logic";

/** "Back on Monday at 7:30 pm. 2 guests." */
export function travelWords(i: Pick<TravelItem, "date" | "returnOn" | "returnTime" | "guests" | "partner">): string {
  const back = i.returnOn || i.returnTime ? `Back ${[i.returnOn && i.returnOn !== i.date ? dateLabel(i.returnOn) : "the same day", i.returnTime ? `at ${timeLabel(i.returnTime)}` : ""].filter(Boolean).join(" ")}` : "";
  return [i.partner ? `With ${i.partner}` : "", back, i.guests ? plural(i.guests, "guest") : ""].filter(Boolean).join(". ") || "Saved, nothing special";
}

/** How I go back on each coming OPD day. `?day=` opens that one. */
export function TravelPage() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const q = useMyTravel();
  const [picked, setPicked] = React.useState<string | null>(typeof day === "string" ? day : null);
  const d = q.data;
  if (d?.ready && picked && d.days.some((x) => x.date === picked)) return <Form key={picked} d={d} date={picked} onBack={() => (day ? goBack("/clinic/travel") : setPicked(null))} />;
  return <List q={q} onPick={setPicked} />;
}

async function save(p: Promise<MyTravel>) {
  queryClient.setQueryData(travelKey, await p);
  changed("opd.late");
}

function List({ q, onPick }: { q: ReturnType<typeof useMyTravel>; onPick: (d: string) => void }) {
  const today = useToday();
  return (
    <Screen title="How I go home" under="After each OPD. Kavya plans the way for everybody with it." back="/clinic" onRefresh={() => q.refetch()} testID="clinic-travel">
      <Load q={q} skeleton="rows" what="your days" isEmpty={(d) => !d.ready || !d.days.length} empty={<Empty title="No OPD days yet">When your days are planned you can say here how you go home.</Empty>}>
        {(d) => {
          const empty = d.days.filter((x) => !d.items.find((i) => i.date === x.date)?.filled);
          return (
            <>
              {d.last && empty.length ? (
                <Card gap={10}>
                  <T v="h2">Same as last time?</T>
                  <T tone="soft">{travelWords(d.last)}</T>
                  <Button
                    icon="check"
                    needsNet
                    done="Saved"
                    onPress={async () => {
                      try {
                        for (const x of empty) await save(travelCalls.save(sameAsLast(d.last!, x.date, d.linked)));
                      } catch (e) {
                        say(messageOf(e));
                        throw e;
                      }
                    }}
                    testID="same-as-last"
                  >
                    {empty.length > 1 ? `Yes, for all ${empty.length} days` : "Yes, the same"}
                  </Button>
                </Card>
              ) : null}
              <Group title="My coming OPD days">
                {d.days.map((x) => {
                  const i = d.items.find((y) => y.date === x.date);
                  return <Row key={x.date} icon={i?.filled ? "check" : "map"} tone={i?.filled ? "good" : undefined} title={relDay(x.date, today)} sub={i?.filled ? travelWords(i) : "Not said yet"} onPress={() => onPick(x.date)} testID={`travel-${x.date}`} />;
                })}
              </Group>
            </>
          );
        }}
      </Load>
    </Screen>
  );
}

function Form({ d, date, onBack }: { d: MyTravel; date: string; onBack: () => void }) {
  const today = useToday();
  const i = d.items.find((x) => x.date === date);
  const linked = d.linked ?? [];
  const [other, setOther] = React.useState(i?.returnOn && i.returnOn !== date ? 1 : 0);
  const [on, setOn] = React.useState<string | null>(i?.returnOn && i.returnOn !== date ? i.returnOn : null);
  const [time, setTime] = React.useState<string | null>(i?.returnTime ?? null);
  const [guests, setGuests] = React.useState(i?.guests ?? 0);
  const [partner, setPartner] = React.useState(i?.partner ?? "");
  const [note, setNote] = React.useState(i?.note ?? "");
  const [fault, setFault] = React.useState<string | null>(null);
  const keep = `travel-${date}`;
  return (
    <Screen
      title="How do you go home?"
      under={relDay(date, today) === dateLabel(date) ? dateLabel(date, true) : `${relDay(date, today)}, ${dateLabel(date, true)}`}
      back="/clinic/travel"
      testID="travel-form"
      dock={
        <Button
          icon="check"
          needsNet
          off={other && !on ? "Choose the day" : false}
          done="Saved"
          onPress={async () => {
            setFault(null);
            try {
              await save(travelCalls.save({ date, partner: linked.length ? (i?.partner ?? null) : partner.trim() || null, returnOn: other ? on : date, returnTime: time, guests, note: note.trim() || null }));
              forgetField(keep);
              setTimeout(onBack, 700);
            } catch (e) {
              setFault(messageOf(e));
              throw e;
            }
          }}
          testID="travel-save"
        >
          Save
        </Button>
      }
    >
      <Segmented items={["The same day", "Another day"]} on={other} onChange={setOther} label="When do you go home" />
      {other ? <DateField label="Which day" value={on} from={date} onChange={setOn} testID="travel-on" /> : null}
      <TimeField label="What time do you leave?" value={time} onChange={setTime} testID="travel-time" />
      <Counter label="Guests with you" sub="People who are not students here" value={guests} max={MAX_GUESTS} onChange={setGuests} testID="travel-guests" />
      {linked.length ? <T tone="soft">{`You come with ${andList(linked.map(firstName))}. Not right? Write it below.`}</T> : <Field label="Who comes with you?" hint="Name of the other student, or empty" value={partner} onChange={setPartner} max={200} testID="travel-partner" />}
      <Field label="Anything Kavya should know?" value={note} onChange={setNote} lines={2} max={TRAVEL_NOTE} keep={keep} testID="travel-note" />
      {fault ? <T tone="problem" accessibilityLiveRegion="polite">{fault}</T> : null}
      <Quiet onPress={onBack} testID="travel-cancel">
        Not now
      </Quiet>
    </Screen>
  );
}
