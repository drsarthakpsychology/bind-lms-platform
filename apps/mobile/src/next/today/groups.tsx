import * as React from "react";
import { View } from "react-native";

import { Row, T } from "@/next/kit";

/** How many rows are drawn before he asks for more. */
const STEP = 60;

/**
 * Rows under small titles, for a list that gets shorter while he types. The kit's `Rows` (FlashList) falls over when
 * many rows go at once, so here the rows are simply drawn, 60 at a time.
 */
export function Grouped<I>({ data, keyOf, row, group }: { data: readonly I[]; keyOf: (i: I) => string; row: (i: I) => React.ReactElement; group?: (i: I) => string }) {
  const [most, setMost] = React.useState(STEP);
  const shown = data.slice(0, most);
  const titles = group ? shown.map(group) : [];
  return (
    <View style={{ gap: 8 }}>
      {shown.map((x, i) => (
        <View key={keyOf(x)}>
          {group && titles[i] !== titles[i - 1] ? (
            <T v="label" style={{ marginTop: i ? 12 : 0, marginBottom: 6, marginHorizontal: 2 }}>
              {titles[i]}
            </T>
          ) : null}
          {row(x)}
        </View>
      ))}
      {data.length > most ? <Row icon="down" title={`Show ${Math.min(STEP, data.length - most)} more`} onPress={() => setMost((n) => n + STEP)} testID="show-more" /> : null}
    </View>
  );
}
