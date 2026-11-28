import type { FiveP, GenoLink, GenoPerson, HistoryArea, HistoryAreaId, MseDomainId, MseFinding, RiskLevel, TestItem, Workup } from "./types";
import { HISTORY_AREAS, MSE_DOMAINS } from "./types";

/**
 * Compact authoring for work-ups, so a case reads top to bottom like a case
 * sheet. Marks:
 * - history: [yield, text, ...follow-ups]; a follow-up is [question, answer]
 *   or [question, answer, "!"] for a red flag or deciding detail.
 * - mse: a finding that starts with "!" is abnormal.
 * - risk actions and plan items: b best / o acceptable / u unsafe;
 *   c core / o optional / x leave out.
 * - factors: "pr " presenting, "pd " predisposing, "pc " precipitating,
 *   "pp " perpetuating, "pt " protective, then the text.
 * - genogram: people "id:sex:gen:flags:label" joined by "|" (flags p patient,
 *   d died, a affected); links "a+b>c,d" joined by ";".
 */
export type Follow = [string, string] | [string, string, "!"];
export type Src = {
  ref: [from: string, reason: string, whyNow: string, ...arrive: string[]];
  h: Record<HistoryAreaId, [0 | 1 | 2, string, ...Follow[]]>;
  m: Record<MseDomainId, string>;
  r: { s: string; o: string; n: string; v: string; lv: RiskLevel; why: string; act: [("b" | "o" | "u"), string, string][] };
  t: [TestItem["kind"], string, string, 0 | 1 | 2, string][];
  d: { pool: string[]; key: string[]; why?: Record<string, string> };
  f: string[];
  p: [("c" | "o" | "x"), string, string][];
  walk: string[];
  err: string[];
  learn: string[];
  tl: [string, string][];
  g: [people: string, links: string];
};

const P: Record<string, FiveP> = { pr: "presenting", pd: "predisposing", pc: "precipitating", pp: "perpetuating", pt: "protective" };
const RG = { b: "best", o: "ok", u: "unsafe" } as const;
const PG = { c: "core", o: "ok", x: "avoid" } as const;

export function genogram(people: string, links: string): { people: GenoPerson[]; links: GenoLink[] } {
  const ps: GenoPerson[] = people.split("|").map((raw) => {
    const [id, sex, gen, flags, ...label] = raw.split(":");
    const g = Number(gen);
    if (!id || !["m", "f", "x"].includes(sex) || ![0, 1, 2, 3].includes(g)) throw new Error(`genogram person "${raw}"`);
    return { id, sex: sex as GenoPerson["sex"], gen: g as GenoPerson["gen"], label: label.join(":"), ...(flags.includes("p") ? { patient: true } : {}), ...(flags.includes("d") ? { dead: true } : {}), ...(flags.includes("a") ? { affected: true } : {}) };
  });
  const ls: GenoLink[] = links
    .split(";")
    .filter(Boolean)
    .map((raw) => {
      const [pair, kids = ""] = raw.split(">");
      const [a, b] = pair.split("+");
      return { couple: [a, b ?? ""], kids: kids.split(",").filter(Boolean) };
    });
  return { people: ps, links: ls };
}

export function wk(s: Src): Workup {
  const [from, reason, whyNow, ...arrive] = s.ref;
  const history = {} as Record<HistoryAreaId, HistoryArea>;
  for (const a of HISTORY_AREAS) {
    const [y, text, ...fs] = s.h[a];
    history[a] = { yield: y, text, ...(fs.length ? { follow: fs.map((f, i) => ({ id: `${a}.${i + 1}`, ask: f[0], text: f[1], ...(f[2] === "!" ? { flag: true } : {}) })) } : {}) };
  }
  const mse = {} as Record<MseDomainId, MseFinding>;
  for (const d of MSE_DOMAINS) {
    const t = s.m[d];
    mse[d] = t.startsWith("!") ? { text: t.slice(1).trim(), abnormal: true } : { text: t, abnormal: false };
  }
  return {
    referral: { from, reason, whyNow, arrive },
    history,
    mse,
    risk: { ask: { suicide: s.r.s, others: s.r.o, neglect: s.r.n, vulnerability: s.r.v }, level: s.r.lv, levelWhy: s.r.why, actions: s.r.act.map(([g, text, why]) => ({ grade: RG[g], text, why })) },
    tests: s.t.map(([kind, label, result, need, why], i) => ({ id: `t${i + 1}`, kind, label, result, need, why })),
    ddx: { pool: s.d.pool, key: s.d.key, why: s.d.why ?? {} },
    factors: s.f.map((raw, i) => {
      const code = raw.slice(0, 2);
      if (!P[code] || raw[2] !== " ") throw new Error(`factor "${raw}"`);
      return { id: `f${i + 1}`, text: raw.slice(3), p: P[code] };
    }),
    plan: s.p.map(([g, text, why], i) => ({ id: `p${i + 1}`, grade: PG[g], text, why })),
    debrief: { walk: s.walk, errors: s.err, learn: s.learn, timeline: s.tl.map(([when, what]) => ({ when, what })), genogram: genogram(...s.g) },
  };
}
