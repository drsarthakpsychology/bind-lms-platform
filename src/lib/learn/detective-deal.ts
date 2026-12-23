/**
 * Clinic detective, dealt on the server. The browser gets each case's four
 * options and only the clues the student has opened; the answer and the
 * other clues stay here until they are asked for. Pure (the secret mask is
 * passed in), so every rule is unit-tested; the server actions live in
 * src/app/(dashboard)/practice/detective/actions.ts.
 *
 * A deal is a signed token holding the run id and, per round, the case number
 * shifted by a secret mask. The token is readable (base64 JSON), so it never
 * holds a case id, an answer or a plain case number.
 */
import { CASES, type Case } from "./detective";
import { CLUES, HINTS, ROUNDS, type ClinicReveal, type DealtRound, type Family } from "./detective-rules";
import { DETECTIVE_GUIDE } from "./detective-guide";
import { conceptById } from "./concepts";
import { CLINIC_CASES, type ClinicCase } from "./detective-clinic";

export { CLUES, ROUNDS, type DealtRound, type Family };
/** The token's payload. */
export type DealToken = { u: string; run: string; k: number[]; /** 2: dealt from every case. Without it (a run saved before the clinic patients joined), only the first list. */ v?: 2 };
export type AnyCase = Case | ClinicCase;
/** The id a case is kept under in the answer history. */
export const itemOf = (c: AnyCase): string => ("item" in c ? c.item : c.answer);
export const clinicOf = (c: AnyCase): ClinicReveal | undefined => ("reveal" in c ? c.reveal : undefined);
/** The secret mask for a round (a large unsigned number). */
export type Mask = (run: string, round: number) => number;

const ALL: AnyCase[] = [...CASES, ...CLINIC_CASES];
const INDEX = new Map(ALL.map((c, i) => [itemOf(c), i]));
const mod = (a: number, n: number) => ((a % n) + n) % n;

export function poolFor(family: Family): AnyCase[] {
  if (family === "all") return ALL;
  if (family === "patient") return CLINIC_CASES;
  return CASES.filter((c) => family === "mixed" || c.family === family);
}

function shuffle<T>(a: readonly T[], rng: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Deal a run. `ordered` is the family's case answers in answer-history order
 * (never seen first, missed ones next, solved ones last), by itemOf.
 */
export function deal(userId: string, run: string, ordered: readonly string[], mask: Mask, rng: () => number): { payload: DealToken; rounds: DealtRound[] } {
  const picked = ordered
    .map((a) => INDEX.get(a) ?? -1)
    .filter((i) => i >= 0)
    .slice(0, ROUNDS);
  const rounds = picked.map((i): DealtRound => {
    const c = ALL[i];
    if ("item" in c) {
      const options = shuffle(c.options, rng);
      return { options, clue: c.clues[0], names: options, noHints: true };
    }
    const others = shuffle(
      CASES.filter((x) => x.family === c.family && x.answer !== c.answer),
      rng,
    )
      .slice(0, 3)
      .map((x) => x.answer);
    const picture = DETECTIVE_GUIDE[c.answer]?.picture;
    const options = shuffle([c.answer, ...others], rng);
    return { options, clue: c.clues[0], ...(picture ? { picture } : {}), names: options.map((o) => conceptById(o)?.term ?? o) };
  });
  return { payload: { u: userId, run, k: picked.map((i, r) => mod(i + mask(run, r), ALL.length)), v: 2 }, rounds };
}

/** The case behind round `round` of a verified token, for this student only. */
export function caseAt(t: DealToken | null, userId: string, round: number, mask: Mask): AnyCase | null {
  if (!t || t.u !== userId || !Array.isArray(t.k) || !Number.isInteger(round) || round < 0 || round >= t.k.length) return null;
  const k = t.k[round];
  if (!Number.isInteger(k)) return null;
  const from: readonly AnyCase[] = t.v === 2 ? ALL : CASES;
  return from[mod(k - mask(t.run, round), from.length)] ?? null;
}

/** Clue n (1 to 4) of a case. */
export function clueOf(c: AnyCase, n: number): string | null {
  return Number.isInteger(n) && n >= 1 && n <= CLUES ? c.clues[n - 1] : null;
}

/** Guided hint n (1 to 3) of a case. */
export function hintOf(c: AnyCase, n: number): string | null {
  const g = DETECTIVE_GUIDE[c.answer];
  return g && Number.isInteger(n) && n >= 1 && n <= HINTS ? g.hints[n - 1] : null;
}

/**
 * A guess. The answer comes back only when the guess is right or the round
 * is over (`final`: the last clue was open, or the student gave up).
 */
export function judge(c: AnyCase, guess: string, final: boolean): { right: boolean; answer: string | null } {
  const right = guess === c.answer;
  return { right, answer: right || final ? c.answer : null };
}
