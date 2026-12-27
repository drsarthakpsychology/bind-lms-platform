import * as React from "react";
import { View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import type { TestModeSide } from "@/admin/test-side";
import { useOffline } from "@/api/online";
import { Icon, Press, T, useLook, type IconName } from "@/next/kit";
import { endTry, lookBack, tryAsStudent, useHere } from "@/next/nav/side";

/**
 * The thin lines at the very top that are true for the whole app: no internet, seeing it as a student, test mode.
 * They take their own room, so they never cover anything; the pages below then start right under them.
 */
export function TopLines({ viewing, test, children }: { viewing: boolean; test: TestModeSide; children: React.ReactNode }) {
  const offline = useOffline();
  const insets = useSafeAreaInsets();
  const { c } = useLook();
  const here = useHere();
  const lines: { key: string; icon: IconName; text: string; word?: string; press?: () => void }[] = [];
  if (viewing) lines.push({ key: "view", icon: "eye", text: "You see it as a student", word: "Back", press: lookBack });
  else if (test) lines.push({ key: "test", icon: "me", text: "Test mode", word: test === "student" ? "Back" : "Open as test student", press: () => void (test === "student" ? endTry() : tryAsStudent(here)) });
  if (offline) lines.push({ key: "net", icon: "offline", text: "No internet. What you see is saved." });
  return (
    <>
      {lines.length ? (
        <View style={{ paddingTop: insets.top, backgroundColor: c.amberbg }}>
          {lines.map((x) => (
            <View key={x.key} testID={`line-${x.key}`} accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, minHeight: x.press ? 48 : 32 }}>
              <Icon name={x.icon} tone="careful" size="small" />
              <T v="small" tone="ink" flex>
                {x.text}
              </T>
              {x.press ? (
                <Press onPress={x.press} label={x.word} testID={`line-${x.key}-press`} style={{ justifyContent: "center", paddingHorizontal: 8 }}>
                  <T v="bold" tone="careful" style={{ textDecorationLine: "underline" }}>
                    {x.word}
                  </T>
                </Press>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
      <SafeAreaInsetsContext.Provider value={lines.length ? { ...insets, top: 0 } : insets}>
        <View style={{ flex: 1 }}>{children}</View>
      </SafeAreaInsetsContext.Provider>
    </>
  );
}
