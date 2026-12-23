import { findPatientDetails, patientDetailsMessage } from "@/lib/privacy/patient-details";

/**
 * Under a box whose words go out as OPD work: says at once what to take out.
 * The sender must also refuse while `findPatientDetails(text).length` is not 0;
 * the server refuses too.
 */
export function PatientDetailsNote({ text, id }: { text: string; id?: string }) {
  const say = patientDetailsMessage(findPatientDetails(text));
  return (
    <p id={id} aria-live="polite" className={say ? "mt-2 rounded-[var(--ds-radius)] bg-status-alert-bg p-3 type-small font-semibold text-status-alert-fg" : "sr-only"}>
      {say}
    </p>
  );
}
