import * as React from "react";
import { Text, View } from "react-native";

import { Arrive, useGround, useLook } from "@/next/kit";

/** VIBHA, the only logo. When the app opens its letters rise one by one. */
export function Wordmark({ size = 26, rise }: { size?: number; rise?: boolean }) {
  const { c } = useLook();
  const blue = useGround() === "blue";
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="VIBHA School of Psychology" style={{ flexDirection: "row" }}>
      {[..."VIBHA"].map((ch, i) => (
        <Arrive key={i} i={i} off={!rise} from={size * 0.8}>
          <Text allowFontScaling={false} style={{ fontFamily: "Archivo-Wordmark", fontSize: size, lineHeight: size * 1.15, color: blue ? "#ffffff" : c.ink, includeFontPadding: false }}>
            {ch}
          </Text>
        </Arrive>
      ))}
    </View>
  );
}
