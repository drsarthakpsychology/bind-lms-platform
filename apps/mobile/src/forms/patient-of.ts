import { ApiFailure } from "@/api/errors";
import { patientIn, type PatientDetail } from "@/lib/patient-details";

/** What seems to name a patient, when that is why the server said no. Null for every other failure. */
export const patientOf = (e: unknown): PatientDetail[] | null => (e instanceof ApiFailure ? (patientIn(e.details).patient ?? null) : null);
