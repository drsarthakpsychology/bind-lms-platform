import * as React from "react";

import { clock } from "@/lecture/stream";
import { BlueCard, Button, open } from "@/next/kit";
import type { useGoOn } from "./use-lectures";
import { minutes } from "./words";

/** Where I stopped: the one blue card of Learn and of Lectures. */
export function GoOn({ on }: { on: ReturnType<typeof useGoOn> }) {
  if (!on.next || !on.href) return null;
  const n = on.next;
  const href = on.href;
  return (
    <BlueCard
      testID="go-on"
      icon="play"
      kind={n.number ? `Lecture ${n.number}` : "Lecture"}
      lead={on.started ? "Left to watch" : "Your next lecture"}
      big={on.left ? minutes(on.left) : undefined}
      facts={[
        { icon: "book", text: n.title },
        on.started && on.seen ? { icon: "clock", text: `You stopped at ${clock(on.seen)}` } : { icon: "calendar", text: `Week ${n.week}` },
      ]}
      to={href}
    >
      <Button icon="play" onPress={() => open(href)} testID="go-on-play">
        {on.started ? "Carry on" : "Start"}
      </Button>
    </BlueCard>
  );
}
