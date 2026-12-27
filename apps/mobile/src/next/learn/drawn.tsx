import * as React from "react";
import { View } from "react-native";

import type { WidgetBlock } from "@/api/contract";
import { useLook } from "@/next/kit";
import { WidgetView } from "@/study/widgets";
import { ThemeProvider } from "@/theme";
import type { Where } from "./blocks";

/**
 * The one door to today's moving drawings (synapse, brain, receptors, curves and more: src/study/widgets). They keep
 * their own look inside a frame until each is redrawn, so nothing of the course is missing in the new app. This is
 * the only file of Learn that touches today's look; when the last drawing is redone in ./pieces.tsx it goes.
 */
export function Drawn({ block, at }: { block: WidgetBlock; at: Where }) {
  const { dark } = useLook();
  return (
    <ThemeProvider force={dark ? "dark" : "light"}>
      <View>
        <WidgetView block={block} ctx={at} />
      </View>
    </ThemeProvider>
  );
}
