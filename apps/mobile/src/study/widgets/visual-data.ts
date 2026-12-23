/**
 * What the flat Study pictures know and calculate: the stops of a medicine's
 * journey, blood levels over time, forgetting, learning by pairing and by
 * consequences. Pure data and sums, no drawing.
 *
 * The phone app draws the same pictures from an identical copy of this file:
 * apps/mobile/src/study/widgets/visual-data.ts. Change both together
 * (src/lib/study/visual-data.test.ts compares them word for word).
 */

/* ---------------------------------------------------------------- journey */

export type JourneyRoute = "oral" | "iv" | "nasal" | "depot" | "sublingual";

export const ROUTE_NAME: Record<JourneyRoute, string> = { oral: "Tablet", iv: "Into a vein", nasal: "Nasal spray", depot: "Depot injection", sublingual: "Under the tongue" };

export type JourneyStop = { id: string; name: string; text: string };

const TARGET: JourneyStop = { id: "target", name: "Brain target", text: "" };

export const ROUTE_STOPS: Record<JourneyRoute, JourneyStop[]> = {
  oral: [
    { id: "mouth", name: "Swallowed", text: "The tablet is swallowed. Nothing works yet: the medicine first has to reach the blood." },
    { id: "gut", name: "Gut", text: "The tablet dissolves and the medicine is absorbed through the wall of the small intestine. Food, gut speed and the tablet's coating change how fast this happens." },
    { id: "liver", name: "Liver (first pass)", text: "Blood from the gut goes to the liver first. Liver enzymes (the CYP family) break some of the medicine down before it ever reaches the body. This 'first-pass' loss is why oral doses are often higher than injected ones." },
    { id: "blood", name: "Bloodstream", text: "What survives travels in the blood. Much of it sticks to blood proteins; only the free part can leave the blood and act." },
    { id: "bbb", name: "Blood-brain barrier", text: "Brain blood vessels are tightly sealed. Only small, fat-soluble molecules (or ones carried by special transporters) get through. Medicines for the mind are designed to cross this barrier." },
    TARGET,
    { id: "out", name: "Leaves the body", text: "The liver changes the medicine into forms the kidneys can remove in urine. How fast this happens sets the half-life, and so how often a dose is needed." },
  ],
  iv: [
    { id: "vein", name: "Into a vein", text: "Given straight into a vein: no absorption step and no first-pass loss, so 100% reaches the blood at once." },
    { id: "blood", name: "Bloodstream", text: "It spreads round the body within a minute or two. Free (unbound) medicine can leave the blood and act." },
    { id: "bbb", name: "Blood-brain barrier", text: "Fat-soluble molecules cross quickly, which is why some IV medicines act within minutes." },
    TARGET,
    { id: "out", name: "Leaves the body", text: "Liver and kidneys clear it. The effect can be fast to start and fast to fade." },
  ],
  nasal: [
    { id: "nose", name: "Nasal spray", text: "Sprayed into the nose, the medicine is absorbed through the thin, blood-rich lining, skipping the gut and much of the liver's first pass." },
    { id: "blood", name: "Bloodstream", text: "It reaches the blood within minutes, so effects start quickly. This is why patients are observed for a while after a dose of nasal esketamine." },
    { id: "bbb", name: "Blood-brain barrier", text: "Small fat-soluble molecules cross into the brain quickly." },
    TARGET,
    { id: "out", name: "Leaves the body", text: "Cleared by the liver and kidneys." },
  ],
  depot: [
    { id: "muscle", name: "Muscle injection", text: "A long-acting ('depot') injection sits in the muscle as a reservoir." },
    { id: "slow", name: "Slow release", text: "The medicine seeps out of the muscle slowly, keeping levels steady for weeks without daily tablets. Useful when remembering tablets is hard." },
    { id: "blood", name: "Bloodstream", text: "Steady, low-variation levels in the blood." },
    { id: "bbb", name: "Blood-brain barrier", text: "It crosses into the brain like the tablet form does." },
    TARGET,
    { id: "out", name: "Leaves the body", text: "Because release is slow, the effect also fades slowly after the last injection." },
  ],
  sublingual: [
    { id: "mouth", name: "Under the tongue", text: "The tablet melts under the tongue and is absorbed through the thin lining of the mouth. It must not be chewed or swallowed: what is swallowed is mostly broken down by the liver." },
    { id: "blood", name: "Bloodstream", text: "From the mouth it goes straight into the blood, skipping the gut and the liver's first pass." },
    { id: "bbb", name: "Blood-brain barrier", text: "Small fat-soluble molecules cross into the brain quickly." },
    TARGET,
    { id: "out", name: "Leaves the body", text: "Cleared by the liver and kidneys." },
  ],
};

/** Older names some notes use for a stop. */
const STOP_ALIAS: Record<string, string> = { brain: "target", elimination: "out" };

/** The stop a note belongs to on this route, or null when the route has no such stop. */
export function noteStop(key: string, route: JourneyRoute): string | null {
  const id = STOP_ALIAS[key] ?? key;
  if (ROUTE_STOPS[route].some((s) => s.id === id)) return id;
  // A route with no first pass still ends in the liver: its words belong to "leaves the body".
  return id === "liver" ? "out" : null;
}

type JourneyLike = { drug: string; target: string; route?: JourneyRoute; routes?: JourneyRoute[]; notes?: Record<string, string> };

/** The routes offered, and the one the picture opens on: never a route that is not offered. */
export function journeyRoutes(d: Pick<JourneyLike, "route" | "routes">): { routes: JourneyRoute[]; start: JourneyRoute } {
  const routes = d.routes?.length ? d.routes : [d.route ?? "oral"];
  return { routes, start: d.route && routes.includes(d.route) ? d.route : routes[0]! };
}

/** The stops of one route with this medicine's own words. */
export function journeyStops(d: JourneyLike, route: JourneyRoute): JourneyStop[] {
  const own: Record<string, string> = {};
  // A note named exactly after its stop comes first; a renamed one is added to it, never lost.
  const keys = Object.keys(d.notes ?? {}).sort((a, b) => Number(noteStop(a, route) !== a) - Number(noteStop(b, route) !== b));
  for (const k of keys) {
    const id = noteStop(k, route);
    if (id) own[id] = own[id] ? `${own[id]} ${d.notes![k]!}` : d.notes![k]!;
  }
  return ROUTE_STOPS[route].map((s) => ({
    ...s,
    text: own[s.id] ?? (s.id === "target" ? `At last it reaches its target: ${d.target}. This is where the effect, and many side effects, begin.` : s.text),
  }));
}

/** Note keys that belong to no stop on any offered route, so their words would never show. */
export function lostNotes(d: Pick<JourneyLike, "route" | "routes" | "notes">): string[] {
  const { routes } = journeyRoutes(d);
  return Object.keys(d.notes ?? {}).filter((k) => routes.every((r) => noteStop(k, r) === null));
}

/**
 * About how much of a dose reaches the blood (bioavailability, per cent), by
 * route. Typical adult values; people differ a lot. Only medicines whose
 * value is well known are here: the question is left out for the others.
 */
const REACH: Record<string, Partial<Record<JourneyRoute, number>>> = {
  sertraline: { oral: 45 },
  escitalopram: { oral: 80 },
  fluoxetine: { oral: 70 },
  fluvoxamine: { oral: 50 },
  clomipramine: { oral: 50 },
  lithium: { oral: 95 },
  valproate: { oral: 95 },
  lamotrigine: { oral: 98 },
  carbamazepine: { oral: 80 },
  clozapine: { oral: 50 },
  olanzapine: { oral: 60 },
  risperidone: { oral: 70 },
  haloperidol: { oral: 60 },
  alprazolam: { oral: 90 },
  lorazepam: { oral: 90 },
  zolpidem: { oral: 70 },
  methylphenidate: { oral: 30 },
  sildenafil: { oral: 40 },
  donepezil: { oral: 100 },
  domperidone: { oral: 15 },
  esketamine: { nasal: 50 },
  ketamine: { oral: 20, nasal: 45 },
  semaglutide: { oral: 1 },
};

/** Per cent of the dose that reaches the blood, or null when we do not say. Into a vein is always all of it. */
export function reachOf(drug: string, route: JourneyRoute): number | null {
  const name = drug.toLowerCase().trim().replace(/^lithium carbonate$/, "lithium");
  const known = REACH[name];
  if (!known) return null;
  return route === "iv" ? 100 : (known[route] ?? null);
}

export function reachWords(drug: string, route: JourneyRoute, pct: number): string {
  if (route === "iv") return "All of it. A vein skips the gut and the liver's first pass.";
  if (pct >= 95) return `Almost all of it. Very little ${drug} is lost on the way.`;
  const how = route === "nasal" ? "Some is swallowed or never absorbed." : "The rest is not absorbed, or is broken down by the gut wall and the liver before it reaches the body.";
  return `About ${pct} mg of every 100 mg. ${how}`;
}

/* ------------------------------------------------------------ blood level */

const LN2 = Math.LN2;

export type DosePlan = "steady" | "miss" | "stop" | "load";
export const DOSE_PLANS: { id: DosePlan; name: string }[] = [
  { id: "steady", name: "Every dose taken" },
  { id: "miss", name: "Miss one dose" },
  { id: "stop", name: "Stop the doses" },
  { id: "load", name: "Bigger first dose" },
];

/** Medicines to compare. `h`: hours for the level to halve; `every`: hours between doses. */
export const LEVEL_MEDS: { id: string; name: string; h: number; every: number }[] = [
  { id: "lithium", name: "Lithium", h: 24, every: 24 },
  { id: "methylphenidate", name: "Methylphenidate", h: 3, every: 24 },
  { id: "fluoxetine", name: "Fluoxetine", h: 216, every: 24 },
  { id: "monthly", name: "Monthly injection", h: 840, every: 672 },
];

/** The highest level once doses have settled, in doses (1 = the rise after a single dose). */
export function steadyPeak(h: number, every: number): number {
  return 1 / (1 - Math.exp((-LN2 * every) / h));
}

export type LevelPlot = {
  /** Hours shown. */
  span: number;
  /** The level at the top of the axis, in doses. It does not change when the half-life is moved. */
  top: number;
  /** Hours at which a dose is given, with its size. */
  doses: { t: number; amount: number }[];
  /** The hour of the missed dose, or of the first dose not taken. */
  at: number | null;
  /** The level over time: each dose is a straight rise, then the level halves every half-life. */
  pts: [number, number][];
};

/**
 * Blood level over time. The axes depend only on where the picture starts
 * (`start` hours) and the gap between doses, so moving the half-life shows
 * the level itself rise or fall.
 */
export function levelPlot(h: number, every: number, plan: DosePlan, start = h): LevelPlot {
  const count = Math.max(8, Math.ceil((14 * start) / every));
  const span = count * every;
  const top = Math.max(steadyPeak(start * 2, every), 2) * 1.12;
  const event = Math.round(count * (plan === "miss" ? 0.65 : 0.5));
  const doses: { t: number; amount: number }[] = [];
  for (let n = 0; n < count; n++) {
    if (plan === "miss" && n === event) continue;
    if (plan === "stop" && n >= event) break;
    doses.push({ t: n * every, amount: plan === "load" && n === 0 ? steadyPeak(h, every) : 1 });
  }
  const pts: [number, number][] = [];
  let c = 0;
  let t = 0;
  const run = (until: number) => {
    const steps = Math.max(1, Math.min(60, Math.ceil(((until - t) / span) * 160)));
    const from = t;
    const c0 = c;
    for (let i = 1; i <= steps; i++) {
      const u = from + ((until - from) * i) / steps;
      pts.push([u, c0 * Math.exp((-LN2 * (u - from)) / h)]);
    }
    c = pts[pts.length - 1]![1];
    t = until;
  };
  for (const d of doses) {
    if (d.t > t) run(d.t);
    else pts.push([d.t, c]);
    c += d.amount;
    pts.push([d.t, c]);
  }
  run(span);
  return { span, top, doses, at: plan === "miss" || plan === "stop" ? event * every : null, pts };
}

/** "20 hours", "3 days", "10 weeks": the unit a person would use. */
export function timeWords(hours: number): string {
  const say = (n: number, unit: string) => {
    const r = n < 10 ? Math.round(n * 2) / 2 : Math.round(n);
    return `${r} ${unit}${r === 1 ? "" : "s"}`;
  };
  if (hours < 48) return say(hours, "hour");
  if (hours < 24 * 21) return say(hours / 24, "day");
  return say(hours / 168, "week");
}

/** Ticks for the time axis, in the unit that suits the length shown (never more than 8). */
export function timeTicks(span: number): { unit: "hours" | "days" | "weeks"; ticks: { t: number; n: number }[] } {
  const unit = span <= 48 ? "hours" : span <= 24 * 42 ? "days" : "weeks";
  const per = unit === "hours" ? 1 : unit === "days" ? 24 : 168;
  const total = span / per;
  const step = [1, 2, 4, 5, 7, 10, 14, 20, 28, 40, 52].find((s) => total / s <= 7) ?? Math.ceil(total / 7);
  const ticks = [];
  for (let n = 0; n <= total + 1e-9; n += step) ticks.push({ t: n * per, n });
  return { unit, ticks };
}

const pctOf = (x: number) => `${Math.round(x * 100)}%`;

/** What the picture shows, in words, with this medicine's own numbers. */
export function levelWords(h: number, every: number, plan: DosePlan): string {
  const settle = timeWords(5 * h);
  const usual = Math.pow(0.5, every / h);
  const low = (x: number) => (x < 0.01 ? "almost nothing" : pctOf(x));
  switch (plan) {
    case "steady":
      if (usual < 0.05) return `With this short half-life each dose is almost gone before the next one, so nothing builds up. The effect comes and goes with every dose, which is why slow-release forms exist.`;
      return `Each dose adds to what is left of the last. The level settles (steady state) after about 5 half-lives: here about **${settle}**. Between doses it falls to ${low(usual)} of its peak.`;
    case "miss":
      return `By the time the next dose is due, the level has fallen to **${low(usual * usual)}** of its peak instead of the usual ${low(usual)}. ${usual > 0.8 ? "A long half-life forgives a missed dose." : usual < 0.4 ? "A short half-life does not forgive a missed dose." : "The dip shows, and then the level climbs back."}`;
    case "stop":
      return `After the last dose the level halves every ${timeWords(h)}. Almost none is left after about **${settle}**. ${h <= 30 ? "A fast fall is why stopping suddenly can bring discontinuation symptoms." : "The slow fall is a built-in taper, but effects and interactions last just as long."}`;
    case "load": {
      const n = steadyPeak(h, every);
      return n < 1.15
        ? "With this short half-life almost nothing carries over from one dose to the next, so a bigger first dose gains nothing."
        : `A first dose about **${n < 10 ? Math.round(n * 10) / 10 : Math.round(n)} times** the usual one (a loading dose) reaches the steady level at once, instead of after ${settle}. Only some medicines can safely be started this way.`;
    }
  }
}

/* -------------------------------------------------------------- forgetting */

/** Share still remembered t days after learning: Ebbinghaus's own fitted curve (about 34% after a day, 21% after a month). */
export function remembered(days: number, strength = 1): number {
  const min = (days * 1440) / strength;
  if (min <= 1) return 1;
  return 1.84 / (Math.pow(Math.log10(min), 1.25) + 1.84);
}
/** Each spaced review makes the memory about this many times slower to fade. An example, not a measurement. */
export const REVIEW_GAIN = 8;
export const REVIEW_DAYS = [1, 3, 8, 18];
export const FORGET_SPAN = 30;

export function forgettingPlot(reviews: number): { pts: [number, number][]; end: number } {
  const stops = [0, ...REVIEW_DAYS.slice(0, reviews), FORGET_SPAN];
  const pts: [number, number][] = [];
  let end = 1;
  for (let k = 0; k < stops.length - 1; k++) {
    const strength = Math.pow(REVIEW_GAIN, k);
    const from = stops[k]!;
    const len = stops[k + 1]! - from;
    // Closer points at the start, where the curve is steep.
    for (let i = 0; i <= 40; i++) {
      const t = len * Math.pow(i / 40, 3);
      end = remembered(t, strength);
      pts.push([from + t, end]);
    }
  }
  return { pts, end };
}

/* ------------------------------------------------------------ conditioning */

/** The words of one case. Classical: cue, event, response. Operant and relief: cue, behaviour (`response`) and what follows (`event`). */
export type LearnCase = { cue: string; event: string; response: string };
export const DEFAULT_CASE: Record<"classical" | "operant" | "relief", LearnCase> = {
  classical: { cue: "bell", event: "food", response: "salivation" },
  operant: { cue: "hungry rat in a box", event: "food", response: "pressing the lever" },
  relief: { cue: "the feared thing", event: "fear", response: "avoiding it" },
};

export type PairTrial = "pair" | "cue" | "rest";
/** How strongly the cue brings the response after these trials (0 to 1), one value per trial. */
export function pairing(trials: readonly PairTrial[]): number[] {
  let v = 0;
  let best = 0;
  const out: number[] = [];
  for (const t of trials) {
    if (t === "pair") v += 0.34 * (1 - v);
    else if (t === "cue") v -= 0.3 * v;
    else v += 0.45 * Math.max(0, best - v);
    best = Math.max(best, v);
    out.push(v);
  }
  return out;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function pairingWords(trials: readonly PairTrial[], c: LearnCase): { name: string; text: string } {
  const last = trials[trials.length - 1];
  const v = pairing(trials);
  const now = v[v.length - 1] ?? 0;
  const best = Math.max(0, ...v);
  if (!last) return { name: "Before learning", text: `${cap(c.event)} brings ${c.response} by itself: nothing had to be learned (an unconditioned stimulus and response). The ${c.cue} brings nothing yet.` };
  if (last === "rest") return best - now < 0.1 || best < 0.2
    ? { name: "A day later", text: "A rest changes nothing much here. Learning holds." }
    : { name: "Spontaneous recovery", text: `After a rest, some of the ${c.response} comes back, though nothing new was paired. The old learning was held back, not erased.` };
  if (last === "cue") {
    if (best < 0.2) return { name: "Cue alone", text: `The ${c.cue} on its own brings nothing: it has not been paired enough with ${c.event}.` };
    return now > best * 0.5
      ? { name: "After learning", text: `The ${c.cue} alone now brings ${c.response}. It has become a conditioned stimulus, and this is the conditioned response. Each time ${c.event} fails to follow, it weakens a little.` }
      : { name: "Extinction", text: `The ${c.cue} has come again and again without ${c.event}, so the ${c.response} fades. New learning now holds the old learning back.` };
  }
  return now < 0.6
    ? { name: "Pairing", text: `The ${c.cue} comes first, then ${c.event}. The brain starts to link them, so a little ${c.response} now begins at the ${c.cue}.` }
    : { name: "The link is strong", text: `The ${c.cue} now predicts ${c.event}. Each new pairing adds less than the one before. Try the ${c.cue} alone.` };
}

export type RewardRule = "every" | "some" | "none";
export type Stretch = { rule: RewardRule; presses: number; rewards: number };
/** Presses in each stretch of time, given the rule in force: the numbers behind a cumulative record. */
export function rewardRun(rules: readonly RewardRule[]): Stretch[] {
  let rate = 3;
  let slow = false;
  const out: Stretch[] = [];
  rules.forEach((rule, i) => {
    const prev = rules[i - 1];
    if (rule === "every") {
      rate += (16 - rate) * 0.6;
      slow = false;
    } else if (rule === "some") {
      rate += (30 - rate) * 0.6;
      slow = true;
    } else if (prev && prev !== "none") rate *= 1.15;
    else if (prev) rate = Math.max(2, rate * (slow ? 0.68 : 0.35));
    const presses = Math.round(rate);
    out.push({ rule, presses, rewards: rule === "every" ? presses : rule === "some" ? Math.max(1, Math.round(presses / 6)) : 0 });
  });
  return out;
}

export function rewardWords(rules: readonly RewardRule[], c: LearnCase): { name: string; text: string } {
  const last = rules[rules.length - 1];
  const prev = rules[rules.length - 2];
  if (!last) return { name: "Before any reward", text: `${cap(c.response)} happens now and then, by chance. Choose what should follow it.` };
  if (last === "every") return { name: "Positive reinforcement", text: `${cap(c.event)} follows every time, so ${c.response} happens more. Something pleasant was added: positive reinforcement.` };
  if (last === "some") return { name: "Not every time", text: `${cap(c.event)} now comes only sometimes, and nobody can tell when (a variable ratio). ${cap(c.response)} becomes faster and steadier: the slot-machine pattern.` };
  if (!prev) return { name: "Nothing follows", text: `Nothing follows ${c.response}, so it stays rare.` };
  if (prev !== "none") return { name: "Extinction burst", text: `${cap(c.event)} has stopped. At first ${c.response} goes up: the extinction burst. Many people give in just here, which teaches it to go on.` };
  return { name: "Extinction", text: rules.includes("some") ? `Without ${c.event}, ${c.response} fades, but slowly: after rewards that came only sometimes, it lasts longest.` : `Without ${c.event}, ${c.response} fades quickly, because the change from every time to never is easy to notice.` };
}

export type ReliefChoice = "do" | "stay";
export type Episode = { choice: ReliefChoice; peak: number; end: number; urge: number };
/** Each time the cue comes: how high the bad feeling climbs, where it ends, and how strong the urge is the next time. */
export function reliefRun(choices: readonly ReliefChoice[]): Episode[] {
  let peak = 0.8;
  let urge = 0.5;
  return choices.map((choice) => {
    const e: Episode = { choice, peak, end: choice === "do" ? 0.12 : peak * 0.3, urge: 0 };
    if (choice === "do") {
      urge = Math.min(0.97, urge + (1 - urge) * 0.3);
      peak = Math.min(0.92, peak + 0.03);
    } else {
      urge *= 0.72;
      peak *= 0.8;
    }
    e.urge = urge;
    return e;
  });
}

export function reliefWords(choices: readonly ReliefChoice[], c: LearnCase): { name: string; text: string } {
  const last = choices[choices.length - 1];
  if (!last) return { name: "The cue comes", text: `${cap(c.cue)} brings ${c.event}, and an urge: ${c.response}. Choose what the person does.` };
  if (last === "do") return { name: "Negative reinforcement", text: `${cap(c.event)} drops at once, so ${c.response} is rewarded by relief. Something unpleasant was taken away: negative reinforcement. The urge is stronger next time, and the person never finds out that ${c.event} would have passed.` };
  const runs = choices.filter((x) => x === "stay").length;
  return { name: "Staying with it", text: `${cap(c.event)} climbs, then falls by itself, more slowly. ${runs > 1 ? `Each time it climbs less high, and the urge weakens.` : `Next time it will climb a little less high.`} This is what exposure without ${c.response} teaches.` };
}

/* ------------------------------------------------------------------ memory */

export type MemPlace = "sensory" | "working" | "long" | "lost";
export type MemState = { place: MemPlace; strong: boolean; next: { id: string; name: string }[]; name: string; text: string };

const MEM: Record<string, MemState> = {
  start: { place: "sensory", strong: false, name: "Something happens", text: "Someone says a phone number aloud. For a moment all of it is in the sensory register: well under a second for sights, a few seconds for sounds. What does the student do?", next: [{ id: "attend", name: "Pay attention" }, { id: "miss", name: "Keep looking at the phone" }] },
  miss: { place: "lost", strong: false, name: "Lost before it was stored", text: "Without attention it faded from the sensory register. It was never in memory, so no amount of trying will bring it back. Many 'memory' complaints in low mood and anxiety are really this.", next: [] },
  attend: { place: "working", strong: false, name: "In working memory", text: "Attention moved it into working memory, which holds about four chunks for 15 to 30 seconds. (The older count of 7 plus or minus 2 includes the help of repeating and grouping.)", next: [{ id: "repeat", name: "Say it again and again" }, { id: "distract", name: "Answer a question" }, { id: "link", name: "Link it to a known date" }] },
  distract: { place: "lost", strong: false, name: "Pushed out", text: "The new task took the space, and without repeating it the number was gone in seconds. This is why digit span tests attention and working memory, not long-term memory.", next: [] },
  repeat: { place: "working", strong: false, name: "Held by repeating", text: "Repeating keeps it alive for as long as it goes on. Stop, and it fades: plain repeating stores little for later.", next: [{ id: "tomorrow-weak", name: "Try to recall it tomorrow" }, { id: "link", name: "Link it to a known date" }] },
  "tomorrow-weak": { place: "lost", strong: false, name: "Gone by tomorrow", text: "It was held, never properly stored. In the clinic: a patient repeats three words at once, but cannot give them after five minutes. Registration is fine; storing is not.", next: [] },
  link: { place: "long", strong: true, name: "Stored by meaning", text: "Linking it to something known (deep encoding) moved it into long-term memory, which has no known limit. The hippocampus is needed for this step.", next: [{ id: "tomorrow", name: "Recall it tomorrow" }] },
  tomorrow: { place: "working", strong: true, name: "Recalled", text: "It comes back from long-term memory into working memory, ready to use. Each recall makes the memory stronger, which is why testing yourself beats reading again.", next: [] },
};
export function memState(path: readonly string[]): MemState {
  return MEM[path[path.length - 1] ?? "start"] ?? MEM.start!;
}

/* ------------------------------------------------------------------ stress */

export const STRESS_STOPS = [
  { id: "threat", name: "A threat appears", text: "You see a snake, or a difficult exam paper. The amygdala tags it as a threat within a fraction of a second, before you have consciously thought about it." },
  { id: "fast", name: "The fast route: nerves", text: "The hypothalamus fires the sympathetic nerves. They reach the heart directly, and they reach the inner part of the adrenal glands (the medulla), which releases adrenaline into the blood. The heart races, breathing quickens, pupils widen, digestion pauses. All within seconds." },
  { id: "slow", name: "The slow route: hormones", text: "The hypothalamus also releases CRH. It tells the pituitary to release ACTH into the blood, and ACTH tells the outer part of the adrenal glands (the cortex) to release cortisol. This takes minutes, and keeps energy up for longer." },
  { id: "feedback", name: "Switching off", text: "Cortisol travels back to the brain and tells the hypothalamus and pituitary, helped by the hippocampus, to stop. The system brakes itself. The threat passes, and the parasympathetic nerves calm the heart." },
  { id: "chronic", name: "When it never switches off", text: "Under lasting stress the brake works badly (the broken line). In many people cortisol stays high, sleep and immunity suffer, and the risk of depression and anxiety rises. In some, cortisol ends up low instead." },
] as const;
/** Example values, for the picture only. */
export const STRESS_EXAMPLE = { heart: [72, 125, 110, 80, 90], cortisol: [0.15, 0.2, 0.8, 0.3, 0.85] };
