import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { Card, Choices, Icon, T } from "@/next/kit";
import { plainText } from "@/study/inline";
import { optionOrder } from "@/study/option-order";
import { Read } from "./reading";

/** What an answer was, and why. Kind when it was wrong. */
export function Verdict({ right, title, why, testID }: { right: boolean; title?: string; why?: string | null; testID?: string }) {
  return (
    <View accessibilityLiveRegion="polite">
      <Card tone={right ? "good" : "careful"} testID={testID}>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <Icon name={right ? "check" : "info"} tone={right ? "good" : "careful"} />
          <T v="bold" flex>
            {title ?? (right ? "Yes, that is right" : "Not this one")}
          </T>
        </View>
        {why ? <Read text={why} v="body" /> : null}
      </Card>
    </View>
  );
}

/**
 * One question with its answers below each other, always in a mixed order. Checked at once, with why. `answer` and
 * the pick are the places in the written order, so nothing depends on how it was shown.
 */
export function Question({ q, options, answer, why, pick, onPick, sitting = "", seed, small, testID }: { q: string; options: string[]; answer: number; why?: string | null; pick: number | null; onPick: (i: number) => void; sitting?: string; seed?: string; small?: boolean; testID?: string }) {
  const order = React.useMemo(() => optionOrder(options, sitting, seed ?? q), [options, sitting, seed, q]);
  return (
    <View style={{ gap: 12 }}>
      <Read text={q} v={small ? "bold" : "h3"} />
      <Choices
        testID={testID}
        items={order.map((i) => plainText(options[i] ?? ""))}
        on={pick === null ? null : order.indexOf(pick)}
        right={pick === null ? null : order.indexOf(answer)}
        onChange={
          pick === null
            ? (at) => {
                const i = order[at] ?? at;
                (i === answer ? haptic.success : haptic.select)();
                onPick(i);
              }
            : undefined
        }
      />
      {pick !== null ? <Verdict right={pick === answer} why={why} /> : null}
    </View>
  );
}
