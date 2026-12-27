import * as React from "react";

import { useMe } from "@/api/queries";
import { Empty, open, Screen } from "@/next/kit";
import { dayMonth } from "@/next/me/words";

/**
 * A student who was added ahead: until the first day the server keeps the courses shut. Their tabs say so once and
 * calmly, instead of asking for things that come back as "Not open for you".
 */
export function AfterStart({ title, children }: { title: string; children: React.ReactNode }) {
  const me = useMe();
  const day = me.data?.startsOn;
  if (!day) return <>{children}</>;
  return (
    <Screen title={title} onRefresh={() => me.refetch()} testID="before-start">
      <Empty title={`This opens on ${dayMonth(day)}`} pose="hello" button="Help" icon="help" onPress={() => open("/help")}>
        That is your first day. Your place is ready, and nothing counts before it.
      </Empty>
    </Screen>
  );
}
