import { OpdMustFill } from "@/components/clinic/opd-must-fill";
import type { ClinicOpdAvailability, ClinicOpdPrefField } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { opdPrefsCheck } from "@/lib/clinic/engine/prefs-refill";
import { myOpdPlan } from "@/lib/clinic/engine/students";
import { removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch, tellAdminOpdProblem } from "../opd/actions";

/**
 * The server rule (opdPrefsCheck) and, only when the student must fill their
 * OPD preferences, their form. Any error shows nothing: a broken check never
 * locks a student out.
 */
async function mustFillForm(userId: string, role: string): Promise<{ a: ClinicOpdAvailability; missing: ClinicOpdPrefField[] } | null> {
  if (role !== "student") return null;
  try {
    const db = clinicDb();
    const check = await opdPrefsCheck(db, { id: userId, role });
    if (!check.mustFill) return null;
    const plan = await myOpdPlan(db, userId, check.cohortId, Date.now());
    return plan && plan.availability.canEditDetails ? { a: plan.availability, missing: check.missing } : null;
  } catch (e) {
    console.warn("opd must-fill check:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Server side of the OPD preferences pop-up (students on the OPD list only). */
export async function OpdMustFillGate({ userId, role }: { userId: string; role: string }) {
  const form = await mustFillForm(userId, role);
  if (!form) return null;
  return <OpdMustFill a={form.a} missing={form.missing} save={saveMyAvailability} stretch={{ add: saveMyAwayStretch, remove: removeMyAwayStretch }} tellAdmin={tellAdminOpdProblem} />;
}
