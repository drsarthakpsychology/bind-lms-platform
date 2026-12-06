import { webExperimentById } from "./experiments3";

export type LabEntry = { title: string; href: string; recheckHref: string; kind: "experiment" | "case" };

/**
 * Same as labEntry, but Casebook titles come from the caller, so a browser
 * screen can resolve a Lab record without loading the whole Casebook.
 */
export function labEntryLight(key: string, caseTitles: Record<string, string>): LabEntry | null {
  if (key.startsWith("cb-")) {
    const id = key.slice(3);
    const title = caseTitles[id];
    return title ? { title, href: `/games/lab/cases/${id}`, recheckHref: `/games/lab/cases/${id}`, kind: "case" } : null;
  }
  const e = webExperimentById(key);
  return e ? { title: e.title, href: `/games/lab/${e.id}`, recheckHref: `/games/lab/${e.id}?recheck=1`, kind: "experiment" } : null;
}
