/**
 * An explanation, put in the order a student needs it: why the right answer is
 * right, then what was wrong with the option THEY picked, then the rest.
 *
 * The explanations are one paragraph written for everybody. Most of them name
 * the wrong options, so the sentence about the picked one is found by the words
 * that only that option has. When nothing fits, `picked` is left out and the
 * paragraph reads as it always did: nothing is ever made up.
 */
export type Why = {
  /** Why the right answer is right. */
  right: string;
  /** The sentence about the option the student picked, when the text has one. */
  picked?: string;
  /** Everything else, in its own order. Empty when nothing is left. */
  rest: string;
};

const SMALL = new Set("the and for with that this from but not are was were its his her their they who which when what only also than then into more most less least all any none both each either neither can may must has have had does did being been other such very over under about after before between because while where during through without within same different option options true false correct explanation reason statement".split(" "));

/** Never cut after these: "Dr. Beck", "e.g. a", "S. Freud", "vs. 3". */
const SHORT_FORM = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|vs|al|etc|No|Fig|approx|cf)|\be\.g|\bi\.e|\b[A-Z])\.$/;

export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const piece of text.replace(/\s+/g, " ").trim().split(/(?<=[.!?]['"”’)]?)\s+(?=['"“‘(]?[\p{Lu}\p{N}α-ωσημ.])/u)) {
    const last = out[out.length - 1];
    if (last !== undefined && SHORT_FORM.test(last)) out[out.length - 1] = `${last} ${piece}`;
    else if (piece) out.push(piece);
  }
  return out;
}

/** The start of a word is enough to match "tyramine crises" with "tyramine crisis". */
const stem = (w: string) => (/\d/.test(w) ? w : w.length > 6 ? w.slice(0, Math.max(5, w.length - 3)) : w.length > 4 ? w.replace(/(es|s)$/, "") : w);

function tokens(text: string): Set<string> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+(?:[.'][\p{L}\p{N}]+)*|\.\d+/gu) ?? [];
  return new Set(words.filter((w) => (/\d/.test(w) || w.length > 2) && !SMALL.has(w)).map(stem));
}

export function splitWhy(explanation: string, options: readonly string[], answer: number, picked: number | null): Why {
  const all = sentences(explanation);
  if (all.length < 2) return { right: explanation, rest: "" };

  let at = -1;
  // "A-1, B-3, C-2" and "Both A and R are true" name no idea of their own.
  const codes = /^[A-D]\s*[-:]\s*(\d|i|v)/i.test(options[answer]) || /\bA and R\b/.test(options.join(" "));
  if (picked !== null && picked !== answer && !codes) {
    const others = new Set(options.flatMap((o, i) => (i === picked ? [] : [...tokens(o)])));
    const own = [...tokens(options[picked])].filter((t) => !others.has(t));
    let best = 0;
    if (own.length)
      all.forEach((s, i) => {
        // The first sentence says why the right answer is right: it stays there.
        if (i === 0) return;
        const has = tokens(s);
        const score = own.filter((t) => has.has(t)).length / own.length;
        if (score >= 0.5 && score > best) {
          best = score;
          at = i;
        }
      });
  }
  // A very short opening ("Both are true.") takes the next sentence with it.
  const lead = all[0].split(" ").length < 7 && at !== 1 && all.length > 2 ? 2 : 1;
  return {
    right: all.slice(0, lead).join(" "),
    ...(at >= 0 ? { picked: all[at] } : {}),
    rest: all.filter((_, i) => i >= lead && i !== at).join(" "),
  };
}

/** "... Next: ask about suicidal thoughts." The next step in real life, taken off the end of an explanation. */
export function splitNext(explanation: string): { text: string; next?: string } {
  const m = /^([\s\S]*?)\s*\bNext:\s+(\S[\s\S]*)$/.exec(explanation);
  return m && m[1] ? { text: m[1], next: m[2][0].toUpperCase() + m[2].slice(1) } : { text: explanation };
}
