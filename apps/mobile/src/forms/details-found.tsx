import * as React from "react";
import { View } from "react-native";

import { Button, T } from "@/ds";
import { FALSE_ALARM, patientDetailsMessage, type PatientDetail } from "@/lib/patient-details";
import { space } from "@/theme";

export { patientOf } from "./patient-of";

/** What to take out, and one quiet button to send it anyway as a false alarm (the admin sees a mark), as on the website. */
export function DetailsFound({ found, caseNo, busy = false, onFalseAlarm, testID }: { found: readonly PatientDetail[]; /** Which case's PDF, when several were sent. */ caseNo?: number | null; busy?: boolean; onFalseAlarm: () => void; testID: string }) {
  const say = patientDetailsMessage(found);
  return say ? (
    <View style={{ gap: space[2] }} testID={testID}>
      <T v="small" tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">
        {caseNo ? `Case ${caseNo}: ${say}` : say}
      </T>
      <Button small kind="quiet" full={false} label={FALSE_ALARM.button} busy={busy} needsServer onPress={onFalseAlarm} testID={`${testID}-send`} />
      <T v="caption" tone="muted">
        {FALSE_ALARM.note}
      </T>
    </View>
  ) : null;
}
