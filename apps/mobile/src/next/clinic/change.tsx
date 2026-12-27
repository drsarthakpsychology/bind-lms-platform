import * as React from "react";

import { messageOf } from "@/api/errors";
import { useOpd } from "@/clinic/api";
import { dateLabel } from "@/clinic/logic";
import { roundCalls, useMyRound } from "@/clinic/rounds";
import { teamCalls, useMyTeam, WEEKDAY_LONG } from "@/clinic/teams";
import type { ClinicChangeKind } from "@/api/contract";
import { Beside, Button, changed, Empty, Field, goBack, Group, Load, open, Row, Screen, T, Won } from "@/next/kit";
import { useToday } from "./data";
import { ASKED } from "./parts";

type What = ClinicChangeKind | "weekday";
const WHAT: { id: What; title: string; sub: string; icon: "calendar" | "sun" | "refresh" | "pen" }[] = [
  { id: "date", title: "Another day", sub: "One OPD day does not suit me", icon: "calendar" },
  { id: "batch", title: "Morning or evening", sub: "I want to change the time of day", icon: "sun" },
  { id: "weekday", title: "Always the same weekday", sub: "I can only come on one day of the week", icon: "refresh" },
  { id: "other", title: "Something else", sub: "I write it", icon: "pen" },
];

/** Ask to change my OPD: what, which, why. Three short steps on one page that opens as I answer. */
export function ChangePage() {
  const opd = useOpd();
  const round = useMyRound();
  const team = useMyTeam();
  const today = useToday();
  const [what, setWhat] = React.useState<What | null>(null);
  const [which, setWhich] = React.useState<string | null>(null);
  const [why, setWhy] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);
  const waits = round.data?.change?.status === "pending";
  const days = (opd.data?.visits ?? []).filter((v) => v.date > today && v.status === "upcoming");
  const batch = opd.data?.batch ?? null;
  const can = WHAT.filter((w) => (w.id === "weekday" ? !!team.data?.canRequest && team.data.ready : !!round.data?.ready && round.data.canAskChange) && (w.id !== "date" || days.length > 0));
  const need = what === "date" || what === "weekday";
  const gap = !what ? "Choose what" : need && !which ? "Choose a day" : why.trim().length < 3 ? "Write why" : false;
  const send = async () => {
    setFault(null);
    try {
      if (what === "weekday") await teamCalls.ask({ weekday: Number(which), reason: why.trim() });
      else await roundCalls.askChange({ kind: what as ClinicChangeKind, reason: why.trim(), ...(what === "date" ? { fromDate: which! } : {}), ...(what === "batch" ? { toBatch: batch === "morning" ? "evening" : "morning" } : {}) });
      changed("day.ask");
      setDone(true);
    } catch (e) {
      setFault(messageOf(e));
      throw e;
    }
  };
  return (
    <>
      <Screen
        title="Change my OPD"
        back="/clinic/leave"
        testID="clinic-change"
        dock={
          can.length && !waits ? (
            <Button icon="send" needsNet off={gap} done="Asked" onPress={send} testID="change-send">
              Ask Kavya
            </Button>
          ) : undefined
        }
      >
        <Load q={round} skeleton="rows" what="your OPD">
          {() =>
            waits ? (
              <Empty title="You asked already" button="See my request" onPress={() => open("/clinic/leave")}>
                Kavya answers one change at a time.
              </Empty>
            ) : !can.length ? (
              <Empty title="Nothing to change now" button="I can’t come" icon="leave" onPress={() => open("/clinic/cant-come")}>
                This opens when your OPD days are planned.
              </Empty>
            ) : (
              <>
                <Group title="What should change?">
                  {can.map((w) => (
                    <Row key={w.id} icon={w.icon} title={w.title} sub={w.id === "batch" && batch ? `I want to come in the ${batch === "morning" ? "evening" : "morning"}` : w.sub} picked={what === w.id} onPress={() => { setWhat(w.id); setWhich(null); }} testID={`what-${w.id}`} />
                  ))}
                </Group>
                {what === "date" ? (
                  <Group title="Which day does not suit you?">
                    {days.map((v) => (
                      <Row key={v.id} title={dateLabel(v.date, true)} picked={which === v.date} onPress={() => setWhich(v.date)} testID={`which-${v.date}`} />
                    ))}
                  </Group>
                ) : null}
                {what === "weekday" ? (
                  <Group title="Which weekday?">
                    <Beside min={8}>
                      {[1, 2, 3, 4, 5, 6].map((d) => (
                        <Row key={d} title={WEEKDAY_LONG[d]!} picked={which === String(d)} onPress={() => setWhich(String(d))} testID={`weekday-${d}`} />
                      ))}
                    </Beside>
                  </Group>
                ) : null}
                {what && (!need || which) ? <Field label="Why?" value={why} onChange={setWhy} lines={3} max={300} keep="clinic-change" testID="change-why" /> : null}
                {fault ? <T tone="problem" accessibilityLiveRegion="polite">{fault}</T> : null}
              </>
            )
          }
        </Load>
      </Screen>
      <Won open={done} burst={false} title="Asked. Kavya decides." facts={[...ASKED, { icon: "calendar", text: "Until then your days stay as they are." }]} onClose={() => { setDone(false); goBack("/clinic/leave"); }} />
    </>
  );
}
