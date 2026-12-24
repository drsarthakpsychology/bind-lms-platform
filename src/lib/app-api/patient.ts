import "server-only";
import { patientDetailsMessage, patientIn, type PatientDetail } from "@/lib/privacy/patient-details";
import { ApiFail } from "./respond";

/** Older app versions have no "false alarm" button, and show this sentence as it is. Newer ones write their own from `details`. */
const OLDER_APPS = " If this is a false alarm, send it from the website.";

/** Work that seems to name a patient, refused for the app. */
export const patientFail = (found: readonly PatientDetail[]) => new ApiFail("bad_request", `${patientDetailsMessage(found)}${OLDER_APPS}`, { patientDetails: found });

/** The same for a refusal that comes from deeper down. Everything else passes as it is. */
export function refusedInApp(e: unknown): never {
  const found = e instanceof ApiFail ? patientIn(e.details).patient : undefined;
  throw found ? patientFail(found) : e;
}
