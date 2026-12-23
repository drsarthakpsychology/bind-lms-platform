import { T } from "@/ds";
import { findPatientDetails, patientDetailsMessage } from "@/lib/patient-details";

/** Under a box whose words go out as OPD work: says at once what to take out (the website's PatientDetailsNote). The sender refuses while anything is found. */
export function PatientDetailsNote({ text, testID }: { text: string; testID?: string }) {
  const say = patientDetailsMessage(findPatientDetails(text));
  return say ? (
    <T v="small" tone="danger" accessibilityLiveRegion="polite" testID={testID}>
      {say}
    </T>
  ) : null;
}
