import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { goBack, Grain, OnGround, Room, Round, T, useLook } from "@/next/kit";

/** A whole page in blue, for the few quiet or big moments: breathing, the last day. One thing in the middle, what to press at the foot. */
export function BluePage({ title, back, children, foot, top, testID, onClose }: { title?: string; back: string; children?: React.ReactNode; foot?: React.ReactNode; top?: React.ReactNode; testID?: string; onClose?: () => void }) {
  const l = useLook();
  const insets = useSafeAreaInsets();
  const wide = Math.min(l.width - 32, 520);
  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: l.c.blue }}>
      <StatusBar style="light" />
      <Grain />
      <OnGround value="blue">
        <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={{ width: wide, flexGrow: 1, gap: 12 }}>
            <Room width={wide}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 48 }}>
                <View style={{ marginLeft: -12 }}>
                  <Round icon="back" label="Back" onPress={() => (onClose ? onClose() : goBack(back))} testID="back" />
                </View>
                {title ? (
                  <T v="h1" flex testID="title">
                    {title}
                  </T>
                ) : (
                  <View style={{ flex: 1 }} />
                )}
                {top}
              </View>
              <View style={{ flexGrow: 1, gap: 12 }}>{children}</View>
              {foot ? <View style={{ gap: 8 }}>{foot}</View> : null}
            </Room>
          </View>
        </ScrollView>
      </OnGround>
    </View>
  );
}
