/**
 * The order and names of a medicine page's sections (./page.ts builds them).
 * What a psychology student needs in a session comes first; doses come last,
 * for reading a prescription.
 */
export const SECTION_ORDER = ["uses", "warnings", "notice", "timeline", "tell", "different", "monitoring", "interactions", "groups", "stopping", "how-it-works", "doses"] as const;
export type SectionId = (typeof SECTION_ORDER)[number];

/** The anchor of "How it works", so other pages can link to /practice/medicines/<id>#how-it-works. */
export const HOW_IT_WORKS = "how-it-works";

export function howItWorksHref(id: string): string {
  return `/practice/medicines/${id}#${HOW_IT_WORKS}`;
}

/** The heading of each section, on the website and in the app. */
export const SECTION_NAMES: Record<SectionId, string> = {
  uses: "What it is for",
  warnings: "Danger signs",
  notice: "What you may notice in a session",
  timeline: "How long it takes",
  tell: "What to tell the patient and family",
  different: "What makes this one different",
  monitoring: "Tests and checks",
  interactions: "Do not mix with",
  groups: "Pregnancy, older people, other illness",
  stopping: "Stopping and missed doses",
  "how-it-works": "How it works",
  doses: "Doses",
};

export const DANGER_NAME = SECTION_NAMES.warnings;

/** The note under the dose table. */
export const DOSE_NOTE = "Typical adult doses, for learning. The prescriber chooses the dose for each patient; always check the current label and local guidance.";
