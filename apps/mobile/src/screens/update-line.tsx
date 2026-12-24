import { Download } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { useConfig } from "@/api/queries";
import { T } from "@/ds";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { Press } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";

/** The newer build to offer, or null. The number is checked here too: right after an update the saved answer is still the old one. */
export function newerBuild(update: { build?: unknown; url?: unknown } | null | undefined, mine: string): string | null {
  const url = update?.url;
  return typeof update?.build === "number" && update.build > Number(mine) && typeof url === "string" && url.startsWith("https://") ? url : null;
}

/** One quiet line on Today and Me when a newer version of the app can be downloaded. Nothing otherwise. */
export function UpdateLine() {
  const c = useTheme();
  const url = newerBuild(useConfig().data?.update, config.appBuild);
  if (!url) return null;
  return (
    <Press testID="update-line" accessibilityRole="button" accessibilityLabel="New version ready. Update the app" scale={0.98} onPress={() => void openLink(url)} innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[2] }}>
      <Download size={18} color={c.muted} strokeWidth={2} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="small" tone="muted">
          New version ready
        </T>
      </View>
      <T v="small" style={{ fontFamily: fonts.semibold, textDecorationLine: "underline" }}>
        Update
      </T>
    </Press>
  );
}
