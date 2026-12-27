import * as React from "react";
import { View } from "react-native";

import { Block, useLook } from "@/next/kit";
import type { BlockTone } from "@/next/kit/steps";

/** The number of a lecture or a section at the front of a row. */
export function Num({ children, tone }: { children: string | number; tone: BlockTone }) {
  const { grow } = useLook();
  return (
    <View style={{ width: Math.round(grow(26, 1)) }}>
      <Block tone={tone}>{children}</Block>
    </View>
  );
}
