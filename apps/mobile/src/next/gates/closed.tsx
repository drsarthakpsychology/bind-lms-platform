import { rangeWords } from "@/lib/times";
import * as React from "react";
import { View } from "react-native";

import { outbox } from "@/api/outbox";
import { useOffline } from "@/api/online";
import { session } from "@/auth";
import { timeOf } from "@/calls/words";
import { useClinicToday } from "@/clinic/api";
import type { Closed } from "@/next/api/settings";
import { Button, Icon, Quiet, Round, say, T, dayWords, timeWords } from "@/next/kit";
import { Moment, White } from "./moment";

type Next = { date: string; start: string; end: string; place: string | null };
/** The student's next OPD, from what the phone has saved or can still ask. It is the one thing they must not miss. */
function useNextOpd(on: boolean): Next | null {
  const q = useClinicToday(on);
  const n = q.data?.opdPlan?.next;
  if (n) return { date: n.date, start: n.start, end: n.end, place: (n as { place?: string | null }).place ?? null };
  const today = q.data?.opd;
  return today && q.data ? { date: q.data.date, start: today.start, end: today.end, place: today.place } : null;
}

/** What a student sees while the app is closed for repairs. `sample` is Kavya looking at it before he closes. */
export function ClosedPage({ closed, sample, onLeave, onAgain }: { closed: Closed; sample?: boolean; onLeave?: () => void; onAgain?: () => Promise<unknown> }) {
  const mine = useNextOpd(!sample);
  const offline = useOffline();
  const [now] = React.useState(() => Date.now());
  const waiting = sample ? 0 : outbox.state.get().pending;
  const next: Next | null = sample ? { date: new Date(now + 4 * 86_400_000).toISOString().slice(0, 10), start: "11:00", end: "13:00", place: "Room 4, first floor" } : mine;
  const back = closed.backAt && Date.parse(closed.backAt) > now ? timeOf(closed.backAt) : null;
  return (
    <Moment
      testID="closed"
      pose={next ? undefined : "rest"}
      title={back ? `Back at ${back}` : "Closed for a short while"}
      lead={closed.message}
      side={onLeave ? <Round icon="cross" label="Back to your side" onPress={onLeave} testID="closed-leave" /> : undefined}
      facts={[
        { icon: "paper", text: waiting ? (waiting === 1 ? "1 thing waits on this phone and goes by itself" : `${waiting} things wait on this phone and go by themselves`) : "What you sent is safe. Papers you still have go later" },
        offline ? { icon: "offline", text: "No internet just now" } : null,
      ]}
      foot={
        sample ? (
          <Button onPress={onLeave}>Back to your side</Button>
        ) : (
          <>
            <Button
              icon="refresh"
              onPress={async () => {
                const r = (await onAgain?.()) as { data?: { closed?: unknown } } | undefined;
                // Open again: this page goes by itself.
                if (r?.data?.closed) say("Still closed. Look again later");
                return false;
              }}
              testID="closed-again"
            >
              Look again
            </Button>
            <Quiet onPress={() => void session.signOut()} testID="closed-other">
              Sign in with another account
            </Quiet>
          </>
        )
      }
    >
      {next ? (
        <White>
          <View style={{ flexDirection: "row", gap: 9, alignItems: "center" }}>
            <Icon name="clinic" tone="word" />
            <T v="bold" flex>
              Your next OPD stays as it is
            </T>
          </View>
          <T v="h2">{dayWords(next.date)}</T>
          <T tone="soft">{[rangeWords(next.start, next.end), next.place].filter(Boolean).join(", ")}</T>
        </White>
      ) : null}
    </Moment>
  );
}
