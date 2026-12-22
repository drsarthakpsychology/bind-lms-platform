import type { FigureDef } from "../types";
import { Arrow, Axes, FILL, L, Line, P, T, callouts, plot, polar } from "./kit";

/** A trace over [x0, x1] at baseline y: fn(u) gives the upward deflection for u in 0..1 (u = fraction of the trace). */
function trace(x0: number, x1: number, y: number, fn: (u: number) => number, n = 400) {
  return plot(fn, 0, 1, (u) => x0 + (x1 - x0) * u, (v) => y - v, n);
}
/** Deterministic pink-ish noise: a few incommensurate sines. */
const noise = (amp: number, k = 1) => (u: number) => amp * (0.5 * Math.sin(u * 97 * k + 1) + 0.3 * Math.sin(u * 173 * k + 2) + 0.25 * Math.sin(u * 311 * k + 0.5) + 0.2 * Math.sin(u * 53 * k + 4));
const sine = (amp: number, cyc: number, ph = 0) => (u: number) => amp * Math.sin(2 * Math.PI * cyc * u + ph);
const bump = (c: number, w: number) => (u: number) => Math.exp(-0.5 * ((u - c) / w) ** 2);

/* ---------- 1. EEG rhythms ---------- */
// Reference checked: delta below 4 Hz, theta 4 to 7, alpha 8 to 12 or 13 (posterior, eyes closed, blocked by eye opening),
// beta 13 to 30 (frontal, alert, raised by benzodiazepines) (NCBI Bookshelf, StatPearls: EEG normal waveforms).
const ROW = [56, 124, 192, 260];
const W0 = 70;
const W1 = 390; // 320 units = 1 second
const eegWaves: FigureDef = {
  id: "eeg-rhythms",
  textScale: 1.62,
  title: "The four EEG rhythms, one second each",
  viewBox: "0 0 420 322",
  summary: "One second of each EEG rhythm: fast low beta, alpha at about 10 per second, slower theta, and slow tall delta.",
  art: (
    <g>
      <P d={trace(W0, W1, ROW[0], (u) => sine(5, 21)(u) + noise(2.5, 2)(u))} w={1.3} />
      <P d={trace(W0, W1, ROW[1], (u) => sine(13, 10)(u) * (0.7 + 0.3 * Math.sin(u * 6)) + noise(2)(u))} w={1.3} tone="acc" />
      <P d={trace(W0, W1, ROW[2], (u) => sine(16, 6, 1)(u) + noise(3)(u))} w={1.3} />
      <P d={trace(W0, W1, ROW[3], (u) => sine(26, 2, 0.5)(u) + noise(3)(u))} w={1.3} tone="red" />
      {ROW.map((y, i) => <T key={i} x={60} y={y + 4} size={9} anchor="end" muted>{["20 Hz", "10 Hz", "6 Hz", "2 Hz"][i]}</T>)}
      <Line x1={W0} y1={298} x2={W1} y2={298} w={2} />
      <Line x1={W0} y1={293} x2={W0} y2={303} w={2} />
      <Line x1={W1} y1={293} x2={W1} y2={303} w={2} />
      <T x={230} y={316} size={9} muted>1 second</T>
      <Line x1={404} y1={240} x2={404} y2={280} w={2} />
      <T x={400} y={236} size={8} anchor="end" muted>50 µV</T>
    </g>
  ),
  labels: [
    L("beta", "Beta: 13 to 30 per second", 230, ROW[0], "Fast, low waves over the front of the head when alert, thinking or anxious. Benzodiazepines increase beta activity."),
    L("alpha", "Alpha: 8 to 12 per second", 230, ROW[1], "The resting rhythm of a relaxed adult with eyes closed, best seen over the back of the head. It vanishes when the eyes open (alpha blocking)."),
    L("theta", "Theta: 4 to 7 per second", 230, ROW[2], "Seen in drowsiness and stage N1 sleep and normal in children. Too much theta in an awake adult suggests brain dysfunction."),
    L("delta", "Delta: below 4 per second", 230, ROW[3], "Slow, tall waves of deep N3 sleep. In an awake adult, delta suggests delirium, encephalopathy or a structural lesion."),
  ],
};

/* ---------- 2. sleep stage EEG ---------- */
// Reference checked: N1 theta with vertex sharp waves, N2 sleep spindles (about 12 to 14 Hz, 0.5 s or more) and K complexes,
// N3 delta 0.5 to 2 Hz over 75 microvolts in at least 20 percent of the epoch, REM low voltage mixed with sawtooth waves and
// rapid eye movements (AASM scoring summary; NCBI Bookshelf, StatPearls: Physiology, Sleep Stages).
const S0 = 54;
const S1 = 276;
const SR = [40, 96, 152, 208, 264];
const spindle = (c: number) => (u: number) => 9 * bump(c, 0.035)(u) * Math.sin(2 * Math.PI * 70 * u);
const kc = (c: number) => (u: number) => 26 * bump(c, 0.012)(u) - 30 * bump(c + 0.035, 0.022)(u);
const sleepC = callouts(
  [
    { id: "alpha", name: "Alpha (eyes closed)", at: [100, SR[0] - 6], about: "Relaxed wakefulness with eyes closed shows alpha at 8 to 12 per second. It fades as sleep begins." },
    { id: "vertex", name: "Vertex sharp wave", at: [S0 + (S1 - S0) * 0.55, SR[1] - 18], about: "Stage N1: alpha gives way to slower theta, with sharp waves over the top of the head. Slow rolling eye movements are common." },
    { id: "spindle", name: "Sleep spindle", at: [S0 + (S1 - S0) * 0.3, SR[2] - 10], about: "Stage N2: a brief burst at about 12 to 14 per second lasting half a second or more, made by the thalamus. Benzodiazepines increase spindles." },
    { id: "kc", name: "K complex", at: [S0 + (S1 - S0) * 0.72, SR[2] + 22], about: "Stage N2: a large sharp wave with a slow tail, often triggered by a sound. Spindles and K complexes protect sleep from being broken." },
    { id: "delta", name: "Delta slow waves", at: [150, SR[3] - 26], about: "Stage N3 (deep or slow wave sleep): tall waves under 2 per second in at least a fifth of the record. Growth hormone peaks here; sleepwalking and night terrors arise here." },
    { id: "saw", name: "Sawtooth waves", at: [120, SR[4] - 8], about: "REM sleep: low, mixed, fast activity like waking, with sawtooth theta. Vivid dreams, rapid eye movements and loss of muscle tone." },
    { id: "eog", name: "Rapid eye movements", at: [230, SR[4] + 22], about: "The eye channel shows quick jerks in REM. Depression shortens the time to the first REM period; most antidepressants suppress REM." },
  ],
);
const sleepTraces: FigureDef = {
  id: "sleep-stage-eeg",
  textScale: 1.15,
  title: "What each sleep stage looks like on EEG",
  viewBox: "0 0 300 300",
  summary: "EEG through the night: alpha when drowsy, theta and vertex waves in N1, spindles and K complexes in N2, tall slow delta in N3, and low fast sawtooth waves with eye movements in REM.",
  art: (
    <g>
      {["Awake", "N1", "N2", "N3", "REM"].map((s, i) => <T key={s} x={8} y={SR[i] + 4} size={10} anchor="start" bold>{s}</T>)}
      <P d={trace(S0, S1, SR[0], (u) => sine(9, 22)(u) + noise(2)(u))} w={1.1} />
      <P d={trace(S0, S1, SR[1], (u) => sine(6, 13, 1)(u) + noise(3)(u) + 16 * bump(0.55, 0.012)(u) - 8 * bump(0.575, 0.012)(u))} w={1.1} />
      <P d={trace(S0, S1, SR[2], (u) => sine(5, 12, 2)(u) + noise(3)(u) + spindle(0.3)(u) + kc(0.7)(u))} w={1.1} />
      <P d={trace(S0, S1, SR[3], (u) => sine(22, 3.2, 0.3)(u) + noise(4)(u))} w={1.1} tone="red" />
      <P d={trace(S0, S1, SR[4] - 6, (u) => noise(4, 1.6)(u) + 4 * Math.sin(2 * Math.PI * 14 * u) * bump(0.3, 0.06)(u) * 1.5)} w={1.1} tone="acc" />
      <P d={trace(S0, S1, SR[4] + 18, (u) => 12 * (Math.tanh((u - 0.4) * 300) - Math.tanh((u - 0.48) * 300) + Math.tanh((u - 0.78) * 300) * 0.8 - Math.tanh((u - 0.84) * 300) * 0.8) * 0.5)} w={1.1} tone="grey" />
      <T x={S1 + 2} y={SR[4] + 26} size={8} anchor="start" muted>eye</T>
      <Line x1={S0} y1={292} x2={S0 + 74} y2={292} w={2} />
      <T x={S0 + 37} y={288} size={8} muted>1 s</T>
    </g>
  ),
  labels: sleepC.labels,
};

/* ---------- 3. 3 per second spike and wave ---------- */
// Reference checked: childhood absence epilepsy shows generalised, symmetrical 3 Hz spike and wave discharges with abrupt
// onset and offset, often provoked by hyperventilation (NCBI Bookshelf, StatPearls: Absence seizure).
const CH = ["Fp1-F3", "F3-C3", "C3-P3", "P3-O1", "Fp2-F4", "F4-C4"];
const SW0 = 64;
const SW1 = 290;
const swFn = (amp: number) => (u: number) => {
  if (u < 0.22 || u > 0.86) return noise(3, 1.4)(u);
  const t = ((u - 0.22) / 0.64) * 7.5; // 7.5 cycles over the discharge
  const ph = t - Math.floor(t);
  const spike = 1.3 * Math.exp(-0.5 * ((ph - 0.08) / 0.02) ** 2) - 0.35 * Math.exp(-0.5 * ((ph - 0.16) / 0.03) ** 2);
  const wave = -0.8 * Math.exp(-0.5 * ((ph - 0.5) / 0.15) ** 2);
  return amp * (spike + wave) + noise(0.6)(u);
};
const swC = callouts(
  [
    { id: "bg", name: "Normal background", at: [SW0 + 20, 36], about: "Before the attack the record is normal." },
    { id: "onset", name: "Sudden start", at: [SW0 + (SW1 - SW0) * 0.22, 28], about: "The discharge starts abruptly in every channel at once. The child stops, stares and does not respond." },
    { id: "spike", name: "Spike", at: [SW0 + (SW1 - SW0) * 0.312, 19], about: "A sharp, fast spike from synchronised firing in loops between the thalamus and cortex." },
    { id: "wave", name: "Slow wave", at: [SW0 + (SW1 - SW0) * 0.619, 81], about: "Each spike is followed by a rounded slow wave. Spike plus wave repeats about 3 times a second." },
    { id: "gen", name: "Generalised", at: [SW0 + (SW1 - SW0) * 0.6, 196], about: "Both sides of the brain show it together, so it is a generalised seizure, not focal. Ethosuximide and valproate treat it; carbamazepine can worsen it." },
    { id: "end", name: "Sudden end", at: [SW0 + (SW1 - SW0) * 0.86, 140], about: "It stops as suddenly as it began, usually within 10 to 20 seconds, and the child carries on with no confusion afterwards." },
  ],
);
const spikeWave: FigureDef = {
  id: "spike-wave",
  textScale: 1.15,
  title: "Absence seizure: 3 per second spike and wave",
  viewBox: "0 0 300 260",
  summary: "During a typical absence seizure, every EEG channel suddenly shows spike and slow wave complexes at about 3 per second, then stops as suddenly.",
  art: (
    <g>
      {CH.map((c, i) => (
        <g key={c}>
          <T x={58} y={36 + i * 34 + 3} size={8} anchor="end" muted>{c}</T>
          <P d={trace(SW0, SW1, 36 + i * 34, swFn(i < 4 ? 14 : 13))} w={1.1} tone={i % 2 ? "ink" : "acc"} />
        </g>
      ))}
      <Line x1={SW0 + (SW1 - SW0) * 0.22} y1={14} x2={SW0 + (SW1 - SW0) * 0.22} y2={222} tone="grey" dash w={1} />
      <Line x1={SW0 + (SW1 - SW0) * 0.86} y1={14} x2={SW0 + (SW1 - SW0) * 0.86} y2={222} tone="grey" dash w={1} />
      <Line x1={SW0} y1={246} x2={SW0 + (SW1 - SW0) * 0.64 / 2.5} y2={246} w={2} />
      <T x={SW0 + 30} y={240} size={8} anchor="start" muted>1 s</T>
    </g>
  ),
  labels: swC.labels,
};

/* ---------- 4. hypnogram ---------- */
// Reference checked: a healthy young adult night has 4 to 6 cycles of about 90 minutes; N3 is concentrated in the first third,
// REM periods lengthen towards morning; first REM about 70 to 100 minutes after sleep onset; N2 about half the night
// (NCBI Bookshelf, StatPearls: Physiology, Sleep Stages).
const HY: Record<string, number> = { W: 40, R: 70, N1: 100, N2: 130, N3: 160 };
const HX = (h: number) => 54 + h * 27;
const NIGHT: [number, string][] = [
  [0, "W"], [0.15, "N1"], [0.3, "N2"], [0.55, "N3"], [1.1, "N2"], [1.3, "R"], [1.5, "N2"], [1.75, "N3"], [2.35, "N2"], [2.75, "R"], [3.05, "W"], [3.12, "N1"], [3.2, "N2"],
  [3.8, "N3"], [4.0, "N2"], [4.55, "R"], [5.0, "N2"], [5.85, "R"], [6.45, "N1"], [6.55, "N2"], [7.2, "R"], [7.85, "W"], [8, "W"],
];
const hypPath = NIGHT.map(([h, s], i) => `${i ? `L${HX(h)},${HY[NIGHT[i - 1][1]]} ` : "M"}${HX(h)},${HY[s]}`).join(" ");
const hypA = callouts(
  [
    { id: "onset", name: "Sleep onset (N1)", at: [HX(0.2), HY.N1], about: "Light transitional sleep. A healthy adult falls asleep within about 10 to 20 minutes." },
    { id: "deep", name: "Deep N3 sleep early", at: [HX(0.8), HY.N3], about: "Most slow wave sleep comes in the first two cycles. It shrinks with age and is the first to rebound after sleep loss." },
    { id: "rem1", name: "First REM, about 90 min", at: [HX(1.4), HY.R], about: "The first REM period starts about 70 to 100 minutes after sleep onset and is short. In depression and narcolepsy it can start much sooner." },
  ],
);
const hypB = callouts(
  [
    { id: "cycle", name: "One cycle, about 90 min", at: [HX(0.3), 168], about: "NREM and REM alternate in cycles of about 90 minutes, 4 to 6 times a night." },
    { id: "wake", name: "Brief awakening", at: [HX(3.08), HY.W], about: "Short awakenings are normal and usually not remembered." },
    { id: "remlate", name: "REM lengthens", at: [HX(7.5), HY.R], about: "REM periods get longer towards morning, so most dreaming and REM happen in the last third of the night. Overall REM is about 20 to 25 percent of sleep." },
  ],
);
const hypnogram: FigureDef = {
  id: "hypnogram",
  title: "A night of sleep: the hypnogram",
  viewBox: "0 0 286 206",
  summary: "Across an 8 hour night the sleeper cycles between NREM and REM about every 90 minutes; deep N3 sleep fills the early cycles and REM periods grow longer towards morning.",
  art: (
    <g>
      {Object.entries(HY).map(([k, y]) => (
        <g key={k}>
          <T x={44} y={y + 3} size={9} anchor="end" muted>{k === "R" ? "REM" : k === "W" ? "Wake" : k}</T>
          <Line x1={54} y1={y} x2={HX(8)} y2={y} tone="grey" w={0.5} dash />
        </g>
      ))}
      <P d={hypPath} w={2} />
      {NIGHT.map(([h, s], i) => (s === "R" ? <rect key={i} x={HX(h)} y={HY.R - 4} width={HX(NIGHT[i + 1][0]) - HX(h)} height={8} className="fill-chart-1" /> : null))}
      <Axes x={54} y={176} w={226} h={150} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((h) => <T key={h} x={HX(h)} y={188} size={9} muted>{h}</T>)}
      <T x={HX(8)} y={200} size={9} anchor="end" muted>hours asleep</T>
      <Arrow x1={HX(0.3)} y1={168} x2={HX(1.75)} y2={168} both size={4} w={1} />
    </g>
  ),
  labels: [...hypA.labels, ...hypB.labels],
};

/* ---------- 7. two process model with sleep hygiene ---------- */
// Reference checked: Borbely's two process model: homeostatic Process S rises during waking and falls in sleep; circadian
// Process C from the suprachiasmatic nucleus; melatonin rises about 2 hours before habitual sleep; core temperature lowest
// about 2 hours before waking (NCBI Bookshelf, StatPearls: Physiology, Circadian Rhythm; Sleep hygiene).
const TT = (h: number) => 40 + ((h - 7 + 24) % 24) * 10; // 07:00 at left, 24 hours across 240 units
const SS = (h: number) => {
  const t = (h - 7 + 24) % 24; // hours since waking
  return t <= 16 ? 1 - 0.8 * Math.exp(-t / 9) : (1 - 0.8 * Math.exp(-16 / 9)) * Math.exp(-(t - 16) / 3.2) + 0.08;
};
/** Alertness from the body clock: lowest about 04:30, rising to a peak about 20:00, then falling quickly. */
const CC = (h: number) => {
  const t = (((h - 4.5) % 24) + 24) % 24;
  const v = t < 15.5 ? -Math.cos((Math.PI * t) / 15.5) : Math.cos((Math.PI * (t - 15.5)) / 8.5);
  return 0.5 + 0.3 * v;
};
const VY = (v: number) => 190 - v * 150;
const twoA = callouts(
  [
    { id: "s", name: "Sleep pressure (Process S)", at: [TT(19), VY(SS(19))], about: "Adenosine builds up the longer you are awake, raising the drive to sleep; sleep clears it. Caffeine works by blocking adenosine receptors." },
    { id: "c", name: "Body clock (Process C)", at: [TT(12), VY(CC(12))], about: "The suprachiasmatic nucleus keeps a roughly 24 hour rhythm of alertness, set each morning by light reaching the eyes." },
    { id: "gate", name: "Sleep gate opens", at: [TT(23), 100], about: "Sleep comes easily when high sleep pressure meets falling body clock alertness, usually late evening." },
    { id: "mel", name: "Melatonin rises", at: [TT(21), 190], about: "Melatonin starts rising about 2 hours before usual bedtime in dim light. Bright screens delay it." },
    { id: "temp", name: "Temperature low point", at: [TT(4.5), 190], about: "Core body temperature is lowest about 2 hours before natural waking. Light after this point moves the clock earlier." },
  ],
);
const twoB = callouts(
  [
    { id: "h1", name: "Same wake time, light", at: [TT(7.2), 196], about: "Get up at the same time every day, weekends too, and get daylight in the first hour." },
    { id: "h2", name: "Caffeine before 2 pm", at: [TT(14), 188], about: "Caffeine lasts for hours, so avoid tea, coffee and colas in the afternoon and evening. Avoid alcohol and nicotine near bedtime too." },
    { id: "h3", name: "Dim light, screens off", at: [TT(21.5), 196], about: "Dim the lights and put screens away about an hour before bed." },
    { id: "h4", name: "Wind-down routine", at: [TT(22.4), 196], about: "A calm, repeated routine, with worries written down earlier in the evening." },
    { id: "h5", name: "Bed only for sleep", at: [TT(23.2), 196], about: "Go to bed only when sleepy; if awake for about 20 minutes, get up and return when sleepy. This is stimulus control, the core of CBT for insomnia." },
  ],
);
const twoProcess: FigureDef = {
  id: "two-process-sleep",
  textScale: 1.15,
  title: "Why we sleep when we do, and five habits that help",
  viewBox: "0 0 300 214",
  summary: "Sleep pressure builds through the day while the body clock keeps us alert until evening; sleep comes when the two lines meet. Five habits line up with this daily cycle.",
  art: (
    <g>
      <rect x={TT(23)} y={36} width={TT(7) + 240 - TT(23)} height={154} className={FILL.d} />
      <T x={(TT(23) + 280) / 2} y={48} size={9} muted>asleep</T>
      <P d={plot(SS, 7, 31, (h) => 40 + (h - 7) * 10, (v) => VY(v), 200)} tone="acc" w={2.5} />
      <P d={plot(CC, 7, 31, (h) => 40 + (h - 7) * 10, (v) => VY(v), 200)} tone="red" w={2.5} dash />
      <Axes x={40} y={190} w={250} h={160} />
      {[7, 11, 15, 19, 23, 3, 7].map((h, i) => <T key={i} x={40 + i * 40} y={206} size={8} muted>{`${String(h).padStart(2, "0")}:00`}</T>)}
      {[7.2, 14, 21.5, 22.4, 23.2].map((h) => <path key={h} d={`M${TT(h)},190 l-4,-8 l8,0 Z`} className="fill-foreground" />)}
    </g>
  ),
  labels: [...twoA.labels, ...twoB.labels],
};

export const EEG: FigureDef[] = [eegWaves, sleepTraces, spikeWave, hypnogram, twoProcess];
