import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { Button, T } from "@/ds";
import { FALSE_ALARM, patientDetailsMessage, patientIn, type PatientDetail } from "@/lib/patient-details";
import { space } from "@/theme";

/** What seems to name a patient, when that is why the server said no. Null for every other failure. */
export const patientOf = (e: unknown): PatientDetail[] | null => (e instanceof ApiFailure ? (patientIn(e.details).patient ?? null) : null);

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
