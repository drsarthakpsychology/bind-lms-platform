import { caseById } from "@/content/casebook";
import { labEntryLight, type LabEntry } from "./entry-light";

/**
 * Lab records hold both experiments ("stroop") and Casebook games ("cb-<id>").
 * Resolve either to a title and the link that re-checks it. Server code only:
 * it loads the whole Casebook. Browser screens use labEntryLight.
 */
export function labEntry(key: string): LabEntry | null {
  const id = key.startsWith("cb-") ? key.slice(3) : null;
  const c = id ? caseById(id) : undefined;
  return labEntryLight(key, c && id ? { [id]: c.title } : {});
}
