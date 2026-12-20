import { OpdMustFill } from "@/components/clinic/opd-must-fill";
import { clinicDb } from "@/lib/clinic/db";
import { opdPrefsCheck } from "@/lib/clinic/engine/prefs-refill";
import { myOpdPlan } from "@/lib/clinic/engine/students";
import { removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch } from "../opd/actions";

/**
 * Server side of the OPD preferences pop-up: asks the server rule
 * (opdPrefsCheck) and, only when the student must fill them, reads their form.
 * Any error shows nothing: a broken check never locks a student out.
 */
export async function OpdMustFillGate({ userId, role }: { userId: string; role: string }) {
  if (role !== "student") return null;
  try {
    const db = clinicDb();
    const check = await opdPrefsCheck(db, { id: userId, role });
    if (!check.mustFill) return null;
    const plan = await myOpdPlan(db, userId, check.cohortId, Date.now());
    if (!plan || !plan.availability.canEditDetails) return null;
    return <OpdMustFill a={plan.availability} missing={check.missing} save={saveMyAvailability} stretch={{ add: saveMyAwayStretch, remove: removeMyAwayStretch }} />;
  } catch (e) {
    console.warn("opd must-fill check:", e instanceof Error ? e.message : e);
    return null;
  }
}
