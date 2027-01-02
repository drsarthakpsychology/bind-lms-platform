import * as React from "react";
import { View } from "react-native";

import type { ClinicSession } from "@/clinic/contract";
import { queryClient, useConfig } from "@/api/queries";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { dayCalls, dayKeys, useCancelRead, useLeaveInfo } from "@/next/api/day";
import { Beside, Button, Facts, open, Options, Panel, Press, Quiet, say, T, useLook, type Fact, type IconName } from "@/next/kit";
import { clock, type Do, type FaceFact, type OpdThing, type Thing } from "./logic";
import { setWay } from "./local";
import { answerQuestion, late, leaveSession, left, reached, readCancel, takeBackLeave, undo, undoLeave, whenLeft } from "./taps";
import type { Day } from "./use-day";

/**
 * What the buttons of a day do, the same on Today, on the OPD day and on a session, with the panels they open.
 */
const WHY: Record<string, IconName> = { "Not feeling well": "heart", Travel: "map", Family: "people", "College or work": "book", Other: "message" };
/** For a server that does not send its own list. */
const REASONS = Object.keys(WHY);
type Ask = { kind: "late" | "left" | "way"; t: OpdThing } | { kind: "leave"; s: ClinicSession } | { kind: "call"; t: OpdThing } | null;

export function useActs(d: Day, onNext?: () => void) {
  const [ask, setAsk] = React.useState<Ask>(null);
  const [shown, setShown] = React.useState<Ask>(null);
  // The panel keeps its words while it slides away.
  if (ask && ask !== shown) setShown(ask);
  const shut = React.useCallback(() => setAsk(null), []);
  const leave = shown?.kind === "leave" ? shown.s : null;
  const info = useLeaveInfo(leave?.id ?? "", !!leave);

  const run = (t: Thing, what: Do): unknown => {
    if ("to" in what) return open(what.to);
    switch (what.run) {
      case "reached":
        return reached(t.date);
      case "left":
        return left(t.date);
      case "whenLeft":
        return t.kind === "opd" ? setAsk({ kind: "left", t }) : undefined;
      case "readCancel":
        return readCancel(t.date);
      case "leave":
        return t.kind === "session" ? setAsk({ kind: "leave", s: t.s }) : undefined;
      case "join":
        return t.kind === "session" ? join(t.s) : undefined;
      case "next":
        return onNext?.();
    }
  };
  const fact = (t: Thing, f: FaceFact): Fact => ({
    icon: f.icon,
    text: f.text,
    tone: f.tone,
    undoWord: f.undo === "write" ? "Write" : f.undo === "reach" ? "I have reached" : undefined,
    undo: f.undo ? () => (f.undo === "reach" ? reached(t.date) : f.undo === "write" ? open("/help") : f.undo === "session" ? void undoLeave(t.key.slice(2)) : f.undo === "leave" ? void takeBackLeave((t.kind === "opd" ? t.leave : t.asked)?.id ?? "") : undo(t.date, f.undo!)) : undefined,
  });

  const reasons = info.data?.reasons.length ? info.data.reasons : REASONS;
  // Before the answer is here the student is asked for a reason: that can never be wrong.
  const needsWhy = info.data?.ready ? info.data.reasonNeeded : true;
  // The Leave button is not switched on at the server yet: the code marks leaving, as before.
  const byCode = info.data?.ready === false;
  const panels = (
    <>
      <LatePanel open={ask?.kind === "late"} t={shown?.kind === "late" ? shown.t : null} onClose={shut} onFail={(t) => setAsk({ kind: "call", t })} />
      <Panel open={ask?.kind === "call"} onClose={shut} title="It did not go out" testID="late-failed">
        <T>Kavya does not know yet. Call the clinic, so nobody waits for you.</T>
        <CallClinic />
      </Panel>
      <LeftPanel open={ask?.kind === "left"} t={shown?.kind === "left" ? shown.t : null} onClose={shut} />
      <Panel open={ask?.kind === "way"} onClose={shut} title="How long is your way?" testID="way">
        <Options items={[15, 30, 45, 60, 90, 120].map((m) => ({ icon: d.local.way === m ? "check" : "map", title: m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : m === 90 ? "1 hour 30 minutes" : "2 hours", sub: shown?.kind === "way" ? `Leave by ${clock(less(shown.t.start, m))}` : undefined, testID: `way-${m}`, onPress: () => { haptic.select(); setWay(m); shut(); } }))} />
      </Panel>
      <Panel open={ask?.kind === "leave"} onClose={shut} title={byCode ? "Scan the code when you go" : needsWhy ? "Leave before the end?" : "Leave now?"} testID="leave-session">
        {byCode ? (
          <>
            <T tone="soft">Kavya shows the code. Scan it again and you are marked as gone. Do you leave early? Tell him first.</T>
            <Button icon="camera" testID="leave-by-code" onPress={() => { shut(); open(leave && isOnline(leave) ? "/clinic/scan?typed=1" : "/clinic/scan"); }}>
              {leave && isOnline(leave) ? "Type the code" : "Scan the code"}
            </Button>
          </>
        ) : needsWhy ? (
          <>
            <T tone="soft">Choose why and go. Kavya sees it and can say no later.</T>
            <Options items={reasons.map((r) => ({ icon: WHY[r] ?? "leave", title: r, testID: `why-${r}`, onPress: () => { shut(); if (leave) leaveSession(leave.id, r); } }))} />
          </>
        ) : (
          <Button icon="leave" testID="leave-now" onPress={() => { shut(); if (leave) leaveSession(leave.id, null); }}>
            Leave
          </Button>
        )}
      </Panel>
    </>
  );
  return { run, fact, panels, askLate: (t: OpdThing) => setAsk({ kind: "late", t }), askWay: (t: OpdThing) => setAsk({ kind: "way", t }) };
}
const less = (t: string, m: number): string => {
  const [h = 0, x = 0] = t.split(":").map(Number);
  const n = (h * 60 + x - m + 1440) % 1440;
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};
const joined = new Set<string>();
const isOnline = (s: ClinicSession): boolean => s.kind === "online_class" || (!s.place && !!s.link);
/** Opens the call. Being in it proves nothing yet: the code read out in the call does. Kavya sees that the link was opened. */
export function join(s: ClinicSession): void {
  if (!s.link) return say("The link is not here yet. Kavya sends it.");
  joined.add(s.id);
  void dayCalls.joined(s.id).then(() => queryClient.invalidateQueries({ queryKey: dayKeys.online(s.id) }), () => undefined);
  void openLink(s.link);
  open(`/clinic/session/${encodeURIComponent(s.id)}`);
}
export const hasJoined = (id: string): boolean => joined.has(id);

export function CallClinic() {
  const wa = useConfig().data?.support.whatsapp ?? "";
  const number = /(\d{10,13})$/.exec(wa.replace(/\/+$/, ""))?.[1];
  if (!number) return null;
  return (
    <Beside>
      <Button icon="phone" onPress={() => void openLink(`tel:+${number}`)} testID="call-clinic">
        Call
      </Button>
      <Quiet icon="message" onPress={() => void openLink(wa)} testID="wa-clinic">
        WhatsApp
      </Quiet>
    </Beside>
  );
}

function LatePanel({ open: on, t, onClose, onFail }: { open: boolean; t: OpdThing | null; onClose: () => void; onFail: (t: OpdThing) => void }) {
  const [busy, setBusy] = React.useState<number | null>(null);
  const l = useLook();
  const who = t?.partners[0]?.split(" ")[0];
  const send = async (m: 10 | 20 | 30) => {
    if (!t || busy) return;
    setBusy(m);
    const ok = await late(t.date, m);
    setBusy(null);
    if (ok) {
      onClose();
      say(`Kavya knows. You come ${m} minutes later`);
    } else onFail(t);
  };
  return (
    <Panel open={on} onClose={onClose} title="How late will you be?" testID="late">
      <T tone="soft">{who ? `This goes to Kavya and ${who}.` : "This goes to Kavya."}</T>
      <Beside min={5}>
        {([10, 20, 30] as const).map((m) => (
          <Press key={m} onPress={() => void send(m)} label={`${m} minutes`} state={{ busy: busy === m }} off={busy !== null} testID={`late-${m}`} style={{ alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: 8, backgroundColor: l.c.card, boxShadow: l.c.shadow, opacity: busy !== null && busy !== m ? 0.5 : 1 }}>
            <T v="num" tone="word" style={{ fontSize: 44, lineHeight: 46 }}>
              {String(m)}
            </T>
            <T v="small">{busy === m ? "Sending" : "minutes"}</T>
          </Press>
        ))}
      </Beside>
    </Panel>
  );
}

function LeftPanel({ open: on, t, onClose }: { open: boolean; t: OpdThing | null; onClose: () => void }) {
  const q = t?.life?.question;
  const said = q?.answer?.leftAt ?? null;
  return (
    <Panel open={on} onClose={onClose} title="When did you leave?" testID="when-left">
      <Options items={[...(q?.choices ?? []).map((c) => ({ icon: (said === c.time ? "check" : "clock") as IconName, title: `About ${c.label}`, testID: `left-${c.time}`, onPress: () => { onClose(); whenLeft(t!.date, c.time); } })), ...(q?.canSayNotThere ? [{ icon: "cross" as IconName, title: "I did not go", testID: "left-never", onPress: () => { onClose(); whenLeft(t!.date, null); } }] : [])]} />
      <T v="small">You can change it until midnight.</T>
    </Panel>
  );
}

/** Has the student said that they read the cancelled OPD? Only where the server can keep it. */
export function useRead(t: Thing | null | undefined): { read: string | null; canRead: boolean } {
  const on = t?.kind === "opd" && t.step === "cancelled";
  const q = useCancelRead(on ? t.date : "", on);
  return { read: q.data?.at ?? null, canRead: !!q.data?.ready };
}
export const skipQuestion = (id: string): void => answerQuestion(id, null);
export function FactList({ items }: { items: Fact[] }) {
  return (
    <View style={{ marginVertical: 2 }}>
      <Facts items={items} />
    </View>
  );
}
