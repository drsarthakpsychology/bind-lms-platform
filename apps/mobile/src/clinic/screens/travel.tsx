import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { BackBar, Button, Card, EmptyState, OwnHeader, RowsSkeleton, Screen, T, toast } from "@/ds";
import { messageOf } from "@/api/errors";
import { haptic } from "@/lib/haptics";
import { travelWords } from "../opd-day";
import { HELD_FIELDS, heldBody, linkedLine, namesTogether, sameAsLast, travelAnswers, travelBody, travelErrors, travelFields, type MyTravel, type TravelItem } from "@/forms/travel";
import { KitForm, sayAnswer, type SendResult } from "@/forms/kit-form";
import { space } from "@/theme";
import { ClinicLoaded } from "../loaded";
import { longDate } from "../logic";
import { travelCalls, travelKey, useMyTravel } from "../travel";

/** "With Asha K. 2 guests. Back 5 January 2027, 6:30 pm." */
export function travelLine(i: Pick<TravelItem, "partner" | "guests" | "returnOn" | "returnTime">, linked?: readonly string[]): string {
  const back = [i.returnOn ? sayAnswer({ type: "date" }, i.returnOn) : "", i.returnTime ? sayAnswer({ type: "time" }, i.returnTime) : ""].filter(Boolean).join(", ");
  return `${[linked?.length ? `With ${namesTogether(linked)}` : i.partner ? `With ${i.partner}` : "Coming alone", i.guests ? `${i.guests} ${i.guests === 1 ? "guest" : "guests"}` : "", back ? `Back ${back}` : ""].filter(Boolean).join(". ")}.`;
}

type Open = { date: string; kind: "travel" | "held"; done?: boolean } | null;

/** Travel for each of my days to come, and "I am held up" on the day itself. */
export function TravelScreen() {
  const q = useMyTravel();
  const qc = useQueryClient();
  // From "Running late" on the OPD day card: today's form is there at once.
  const { late } = useLocalSearchParams<{ late?: string }>();
  const lateToday = late === "1" && q.data?.days.some((d) => d.date === q.data.today) ? q.data.today : null;
  const [went, setWent] = React.useState(false);
  const [picked, setPicked] = React.useState<Open>(null);
  const open: Open = picked ?? (lateToday && !went ? { date: lateToday, kind: "held" } : null);
  const setOpen = (o: Open) => {
    setWent(true);
    setPicked(o);
  };

  async function send(p: Promise<MyTravel>): Promise<SendResult> {
    qc.setQueryData(travelKey, await p);
    setOpen(open && { ...open, done: true });
    return { ok: true };
  }

  return (
    <>
      <OwnHeader drags />
      <Screen plain safeTop top={<BackBar home="/home" />} title={open ? undefined : "Travel"} testID="travel" onRefresh={open ? undefined : () => void q.refetch()} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your days" skeleton={<RowsSkeleton rows={3} />}>
          {(d) => {
            if (!d.ready) return <EmptyState mood="soon" title="Not switched on yet" body="You can fill in travel here soon." />;
            if (open?.done)
              return (
                <View style={{ gap: space[5], paddingVertical: space[6] }} testID="travel-done">
                  <T v="h1">{open.kind === "held" ? "Your admin can see it now." : "Travel saved."}</T>
                  <Button label="Back to my days" onPress={() => setOpen(null)} testID="travel-back" />
                </View>
              );
            const item = (date: string) => d.items.find((i) => i.date === date);
            if (open)
              return (
                <View style={{ gap: space[5] }}>
                  <T v="small" tone="link">
                    {[longDate(open.date), d.days.find((x) => x.date === open.date)?.title].filter(Boolean).join(", ")}
                  </T>
                  {open.kind === "travel" && d.linked?.length ? <T testID="travel-linked">{linkedLine(d.linked)}</T> : null}
                  {open.kind === "travel" ? (
                    <KitForm
                      fields={travelFields(d.linked)}
                      initial={travelAnswers(item(open.date))}
                      draftKey={`travel:${open.date}`}
                      onSend={async (a) => {
                        const errors = travelErrors(open.date, a);
                        return Object.keys(errors).length ? { ok: false, error: "Please check the answers marked below.", errors } : send(travelCalls.save(travelBody(open.date, a, d.linked?.length ? { partner: item(open.date)?.partner ?? null } : undefined)));
                      }}
                      testID="travel-form"
                    />
                  ) : (
                    <KitForm fields={HELD_FIELDS} sendLabel="Tell the admin" onSend={(a) => send(travelCalls.heldUp(heldBody(open.date, a)))} testID="held-form" />
                  )}
                  <Button kind="text" full label="Close" onPress={() => setOpen(null)} testID="travel-close" />
                </View>
              );
            if (!d.days.length) return <EmptyState mood="empty" title="No days planned yet" body="Your OPD days and sessions show here once they are planned." />;
            return (
              <View style={{ gap: space[3] }}>
                {d.days.map((x) => {
                  const i = item(x.date);
                  const today = x.date === d.today;
                  return (
                    <Card key={x.date} testID={`travel-${x.date}`}>
                      <View style={{ gap: space[3] }}>
                        <View>
                          <T v="h2">{today ? `Today, ${longDate(x.date)}` : longDate(x.date)}</T>
                          <T v="small" tone="muted">
                            {x.title}
                          </T>
                        </View>
                        {travelWords(d.partners?.[x.date] ?? []) ? <T v="bodyStrong">{travelWords(d.partners?.[x.date] ?? [])}</T> : null}
                        {i?.held ? <T v="bodyStrong">{`Held up: ${i.held.reason}. Reaching at ${sayAnswer({ type: "time" }, i.held.newTime)}.`}</T> : null}
                        {i?.filled ? <T>{travelLine(i, d.linked)}</T> : null}
                        {today ? <Button label={i?.held ? "Change my new time" : "Running late"} onPress={() => setOpen({ date: x.date, kind: "held" })} testID="travel-held" /> : null}
                        {!i?.filled && d.last ? (
                          <>
                            <T v="small" tone="muted">{`Last time: ${travelLine(d.last, d.linked)}`}</T>
                            <Button
                              kind="quiet"
                              label="Same as last time"
                              needsServer
                              onPress={async () => {
                                try {
                                  qc.setQueryData(travelKey, await travelCalls.save(sameAsLast(d.last!, x.date, d.linked)));
                                  haptic.success();
                                  toast.show("Travel saved.");
                                } catch (e) {
                                  toast.show(messageOf(e));
                                }
                              }}
                              testID={`travel-same-${x.date}`}
                            />
                          </>
                        ) : null}
                        <Button kind="quiet" label={i?.filled ? "Change travel details" : "Add travel details"} onPress={() => setOpen({ date: x.date, kind: "travel" })} testID={`travel-add-${x.date}`} />
                      </View>
                    </Card>
                  );
                })}
              </View>
            );
          }}
        </ClinicLoaded>
      </Screen>
    </>
  );
}
