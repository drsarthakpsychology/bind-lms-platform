import * as React from "react";

import { useMe } from "@/api/queries";
import { can, useSunday } from "@/next/api/me";
import { BlueCard, Card, Empty, Facts, Group, KeyValue, Load, open, openTab, Screen, T } from "@/next/kit";
import { dayMonth, firstName } from "./words";

/** The Sunday note: one good thing first, then what you did, then what comes. */
export function SundayPage() {
  const q = useSunday();
  const me = useMe().data;
  if (!can.sunday)
    return (
      <Screen title="The Sunday note" back="/me">
        <Empty title="Your first note comes on Sunday">What you did, what is next, and one good thing.</Empty>
      </Screen>
    );
  return (
    <Screen title={firstName(me?.name) ? `Your week, ${firstName(me?.name)}` : "Your week"} back="/me" under={q.data ? `${dayMonth(q.data.from)} to ${dayMonth(q.data.to)}` : undefined} onRefresh={() => q.refetch()} testID="sunday">
      <Load q={q} skeleton="blue" what="your note" isEmpty={(d) => d === null} empty={<Empty title="Your first note comes on Sunday" button="Go to Today" onPress={() => openTab("/home")}>What you did, what is next, and one good thing.</Empty>}>
        {(n) =>
          n ? (
            <>
              {n.good ? (
                <BlueCard icon="star" kind="One good thing">
                  <T v="read">{n.good}</T>
                </BlueCard>
              ) : null}
              {n.did.length ? (
                <Group title="What you did">
                  <Card>
                    <Facts items={n.did.map((t) => ({ icon: "check", text: t }))} />
                  </Card>
                </Group>
              ) : null}
              {n.next.length ? (
                <Group title="What is next">
                  <Card>
                    <KeyValue items={n.next.map((x) => [x.text, x.when])} />
                  </Card>
                </Group>
              ) : null}
              <T v="small" center>
                Have a quiet Sunday.
              </T>
            </>
          ) : null
        }
      </Load>
    </Screen>
  );
}
