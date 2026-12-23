import { Check } from "lucide-react-native";
import { View } from "react-native";

import { T } from "@/ds";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { PATIENT_DETAILS } from "./requests";

/** The reminder and the one tick before a case PDF can be sent, as on the website. */
export function DetailsTick({ on, onChange, disabled = false, testID }: { on: boolean; onChange: (on: boolean) => void; disabled?: boolean; testID: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[1] }}>
      <T v="small">{PATIENT_DETAILS.remind}</T>
      <Press
        testID={testID}
        accessibilityRole="checkbox"
        accessibilityLabel={PATIENT_DETAILS.tick}
        accessibilityState={{ checked: on, disabled }}
        disabled={disabled}
        feel="select"
        scale={0.98}
        onPress={() => onChange(!on)}
        innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[3] }}
      >
        <View style={{ width: 26, height: 26, borderRadius: 9, borderWidth: 1.5, borderColor: on ? c.ink : c.muted, backgroundColor: on ? c.ink : "transparent", alignItems: "center", justifyContent: "center" }}>{on ? <Check size={18} color={c.bg} strokeWidth={3} /> : null}</View>
        <T v="bodyStrong" style={{ flex: 1 }}>
          {PATIENT_DETAILS.tick}
        </T>
      </Press>
    </View>
  );
}
