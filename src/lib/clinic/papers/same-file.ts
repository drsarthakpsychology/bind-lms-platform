import "server-only";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { namesOf, type Db } from "../data";
import { KEPT_PAPER, softAll, type CasePaperRow, type CaseRecordRow } from "./records";

/**
 * The same PDF sent again: on another day, or one another student sent before.
 * It is taken like every other file; only the admin reads this mark. Known by
 * the fingerprint kept with each upload (sha256), so a paper from before it was
 * kept has no mark. The file that came first has none either.
 *
 * Only for answers of the admin: a student must never hear of another one's file.
 */
type Paper = Pick<CasePaperRow, "id" | "case_id" | "user_id" | "sha256" | "uploaded_at" | "created_at">;
type Sent = Paper & Pick<CasePaperRow, "status">;
const COLS = "id, case_id, user_id, sha256, uploaded_at, created_at";
const PART = 100;
const parts = <T>(list: readonly T[]): T[][] => Array.from({ length: Math.ceil(list.length / PART) }, (_, i) => list.slice(i * PART, (i + 1) * PART));
const firstName = (name: string) => name.split(/\s+/)[0]!;
const came = (p: Paper) => `${p.uploaded_at ?? p.created_at}|${p.id}`;

const dayWords = (day: string, near: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(day.slice(0, 4) === near.slice(0, 4) ? {} : { year: "numeric" }), timeZone: "UTC" });

/** "The same file as on 3 December", "The same file as Riya's of 12 December", by paper. Never fails a list. */
export async function sameFiles(db: Db, paperIds: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  try {
    const all = async <T>(col: string, values: readonly string[], table: string, cols: string) =>
      (await Promise.all(parts([...new Set(values)]).map((part) => softAll<T>(() => db.from(table).select(cols).in(col, part).order("id"))))).flatMap((r) => r ?? []);
    const mine = (await all<Paper>("id", paperIds, "clinic_case_papers", COLS)).filter((p) => p.sha256);
    if (!mine.length) return out;
    const twins = new Map<string, Sent[]>();
    for (const p of await all<Sent>("sha256", mine.map((p) => p.sha256!), "clinic_case_papers", `${COLS}, status`)) {
      if (KEPT_PAPER.includes(p.status)) twins.set(p.sha256!, [...(twins.get(p.sha256!) ?? []), p]);
    }
    const before = new Map(mine.map((p) => [p.id, (twins.get(p.sha256!) ?? []).filter((o) => o.case_id !== p.case_id && came(o) < came(p)).sort((a, b) => came(a).localeCompare(came(b)))]));
    const pairs = mine.filter((p) => before.get(p.id)!.length);
    if (!pairs.length) return out;
    const involved = pairs.flatMap((p) => [p, ...before.get(p.id)!]);
    const [cases, names] = await Promise.all([all<Pick<CaseRecordRow, "id" | "case_date">>("id", involved.map((p) => p.case_id), "clinic_case_records", "id, case_date"), namesOf(db, involved.map((p) => p.user_id))]);
    const dayOf = new Map(cases.map((c) => [c.id, c.case_date]));
    for (const p of pairs) {
      const day = dayOf.get(p.case_id);
      const sameDay = (o: Sent) => o.user_id === p.user_id && dayOf.get(o.case_id) === day;
      // Two cases of one day with one PDF are marked too, but not a file that was only moved to its right case when the
      // papers were sent again.
      const others = before.get(p.id)!.filter((o) => dayOf.get(o.case_id) && !(sameDay(o) && o.status === "superseded"));
      // Another student's file is said first, then another day.
      const o = others.find((x) => x.user_id !== p.user_id) ?? others.find((x) => !sameDay(x)) ?? others[0];
      if (!o || !day) continue;
      const when = dayWords(dayOf.get(o.case_id)!, day);
      if (sameDay(o)) out.set(p.id, "The same file as for another case of this day");
      else if (o.user_id === p.user_id) out.set(p.id, `The same file as on ${when}`);
      else {
        const [who, own] = [names.get(o.user_id)?.name?.trim(), names.get(p.user_id)?.name?.trim()];
        // Two with the same first name: the whole name.
        const said = !who ? "another student" : own && firstName(own) === firstName(who) ? who : firstName(who);
        out.set(p.id, `The same file as ${said}’s of ${when}`);
      }
    }
  } catch {
    /* the list still opens, without marks */
  }
  return out;
}

type Marked = { scan: boolean; found: PatientDetail[]; same?: string };
/** Puts the mark beside what the check saw in the PDF. */
export const withSame = (check: Marked | undefined, same: string | undefined): Marked | undefined => (same ? { ...(check ?? { scan: false, found: [] }), same } : check);
