import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { Pressable, ScrollView, Text, View, useColorScheme } from "react-native";

import { crumb, describeCrumb } from "@/lib/breadcrumb";
import type { Crash } from "@/lib/crash-net";
import { day, night } from "@/next/kit/tokens";

/** Something went wrong. Only React Native's own parts and no fonts of ours: those may be what broke. */
export function CrashPage({ crash, onRetry }: { crash: Crash; onRetry: () => void }) {
  const c = useColorScheme() === "dark" ? night : day;
  const [more, setMore] = React.useState(false);
  const [where] = React.useState(() => {
    try {
      return describeCrumb(crumb.current());
    } catch {
      return "";
    }
  });
  React.useEffect(() => {
    void SplashScreen.hideAsync().catch(() => undefined);
  }, []);
  return (
    <View testID="crash-screen" style={{ flex: 1, backgroundColor: c.page, padding: 20, paddingTop: 80, gap: 14 }}>
      <Text accessibilityRole="header" style={{ fontSize: 30, fontWeight: "800", color: c.ink }}>
        Something went wrong
      </Text>
      <Text style={{ fontSize: 17, lineHeight: 25, color: c.ink }}>Your work is saved. Try again. If it happens again, send us the words under Show details.</Text>
      {where ? <Text style={{ fontSize: 15, color: c.soft }}>{`It happened on: ${where}`}</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => setMore(!more)} style={{ minHeight: 48, justifyContent: "center" }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: c.word }}>{more ? "Hide details" : "Show details"}</Text>
      </Pressable>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flex: 1 }}>{more ? <Text selectable style={{ fontSize: 13, color: c.ink }}>{`${crash.message}\n(${crash.where})\n${crash.detail}`}</Text> : null}</ScrollView>
      <Pressable testID="crash-retry" accessibilityRole="button" onPress={onRetry} style={{ minHeight: 56, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: c.lime }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: c.onLime }}>Try again</Text>
      </Pressable>
    </View>
  );
}
