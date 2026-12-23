import { medById, MEDS } from "./index";
import type { Med } from "./types";

/** Names the older library used for a medicine that has another id here. */
const OLD_NAMES: Record<string, string> = { flupenthixol: "flupentixol", dothiepin: "dosulepin" };

/** The medicine for an id or an old address name ("flupenthixol", "methylphenidate-(d)"). */
export function medForSlug(slug: string): Med | undefined {
  let s = slug;
  try {
    s = decodeURIComponent(slug);
  } catch {
    /* a stray % in an old link: use it as it is */
  }
  s = s.trim().toLowerCase().replace(/[\s-]*\(.*$/, "").replace(/\s+/g, "-");
  return medById(OLD_NAMES[s] ?? s) ?? MEDS.find((m) => m.name.toLowerCase() === s);
}
