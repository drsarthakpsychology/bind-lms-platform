import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Arrive, Button, Facts, Grain, OnGround, Quiet, Room, Soch, T, open, useLook } from "@/next/kit";
import { bigSize, Letters } from "./moment";

/** How wide VIBHA stands, in sizes of its letters (measured from the font). */
const WIDTH = 4.23;

/** The first page of all: the five letters as wide as the phone, one line that says what VIBHA is, and the way in. */
export function Welcome() {
  const l = useLook();
  const insets = useSafeAreaInsets();
  const wide = Math.min(l.width, 520) - 40;
  const big = wide / WIDTH;
  const line = bigSize("Practise it.", l, wide) * 0.86;
  const short = l.height < 700 || l.fit !== "wide";
  return (
    <View testID="welcome" style={{ flex: 1, backgroundColor: l.c.blue }}>
      <StatusBar style="light" />
      <Grain />
      <OnGround value="blue">
        <Room width={wide}>
          <ScrollView keyboardShouldPersistTaps="handled" bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingTop: insets.top + (short ? 20 : 34), paddingBottom: insets.bottom + 16 }}>
            <View style={{ width: wide, flexGrow: 1, gap: 6 }}>
              <Letters size={big} rise />
              <Arrive i={5}>
                <T v="lead">School of Psychology</T>
              </Arrive>
              <View style={{ flexGrow: 1, minHeight: 20, justifyContent: "center", alignItems: "flex-end" }}>
                {l.fit === "tight" ? null : (
                  <Arrive i={5} from={50}>
                    <Soch pose="hello" width={Math.min(short ? 130 : 190, l.height * 0.24)} />
                  </Arrive>
                )}
              </View>
              <Arrive i={4} style={{ gap: 14 }}>
                <T v="display" accessibilityRole="header" style={{ fontSize: line, lineHeight: Math.round(line * 1.04), letterSpacing: -0.03 * line }}>
                  Don’t just study psychology. Practise it.
                </T>
                <Facts
                  items={[
                    { icon: "people", text: "You talk to real patients, supervised" },
                    { icon: "clinic", text: "Psychiatrists correct your plan" },
                  ]}
                />
              </Arrive>
              <Arrive i={5} style={{ gap: 8, marginTop: 18 }}>
                <Button onPress={() => open("/sign-in")} testID="welcome-sign-in">
                  Sign in
                </Button>
                <Quiet onPress={() => open("/about")} testID="welcome-about">
                  New here? See what VIBHA is
                </Quiet>
              </Arrive>
            </View>
          </ScrollView>
        </Room>
      </OnGround>
    </View>
  );
}
