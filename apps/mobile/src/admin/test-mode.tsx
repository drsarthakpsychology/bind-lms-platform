import { FlaskConical, RotateCcw, UserRound } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { messageOf } from "@/api/errors";
import { Row, RowList, Section, SwitchRow, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { layout, space, useTheme } from "@/theme";
import { ConfirmSheet } from "./kit";
import { backToAdmin, openAsTestStudent, setTestMode, testModeCalls, useTestMode, type TestModeSide } from "./test-side";

export * from "./test-side";

/** The bar shown on every screen while test mode is on. One tap goes to the other side. */
export function TestModeBar({ side, lift = 0 }: { side: TestModeSide; lift?: number }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  if (!side) return null;
  const student = side === "student";
  const label = student ? "Test mode. Back to admin" : "Test mode. Open as test student";
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 72 + lift, alignItems: "center", paddingHorizontal: layout.gutter }}>
      <Pressable
        testID="test-mode-bar"
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => void (student ? backToAdmin() : openAsTestStudent())}
        style={({ pressed }) => ({ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[2], borderRadius: 10, paddingHorizontal: space[4], backgroundColor: c.warnBg, borderWidth: 2, borderColor: c.warn, opacity: pressed ? 0.85 : 1 })}
      >
        <FlaskConical size={18} color={c.warnFg} />
        <T v="small" style={{ color: c.warnFg, fontWeight: "700" }}>
          Test mode
        </T>
        <T v="small" style={{ color: c.warnFg, textDecorationLine: "underline" }}>
          {student ? "Back to admin" : "Open as test student"}
        </T>
      </Pressable>
    </View>
  );
}

/** The Test mode part of the admin's More screen: the switch, open, and reset. */
export function TestModeSection() {
  const c = useTheme();
  const side = useTestMode();
  const [confirm, setConfirm] = React.useState(false);
  const on = side === "admin";
  const icon = { size: 20, color: c.muted };
  const reset = async () => {
    try {
      await testModeCalls.reset();
      haptic.success();
      toast.show("Test data reset");
    } catch (e) {
      toast.show(messageOf(e));
    }
  };
  return (
    <Section title="Test mode">
      <RowList>
        <SwitchRow title="Test mode" meta="Use the student side as a hidden test student" value={on} onChange={(v) => void setTestMode(v)} testID="test-mode-switch" />
        {on ? (
          <>
            <Row title="Open as test student" icon={<UserRound {...icon} />} onPress={() => void openAsTestStudent()} testID="test-mode-open" />
            <Row title="Reset test data" meta="Wipe the test student's progress and test posts" icon={<RotateCcw {...icon} />} onPress={() => setConfirm(true)} testID="test-mode-reset" />
          </>
        ) : null}
      </RowList>
      <ConfirmSheet open={confirm} onClose={() => setConfirm(false)} title="Reset test data?" body="The test student starts again from nothing. Real students are not touched." confirm="Reset" danger onConfirm={() => void reset()} testID="confirm-test-reset" />
    </Section>
  );
}
