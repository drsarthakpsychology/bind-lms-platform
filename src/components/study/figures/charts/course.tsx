import type { FigureDef } from "../types";
import { Axes, FILL, L, Line, P, T } from "./kit";

/**
 * Course of illness charts ("life charts"): mood or functioning across years,
 * the way a clinician sketches the history on the back of the case sheet.
 * Zones are told apart by position and by a written word on the right, never
 * by colour alone.
 */

/** A smooth line through points (Catmull-Rom turned into cubic Beziers). */
export function smooth(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/** A dated event on a life chart: a dashed upright line with a short word at the top. */
function Event({ x, top, bottom, text }: { x: number; top: number; bottom: number; text: string }) {
  return (
    <g>
      <Line x1={x} y1={top + 6} x2={x} y2={bottom} tone="grey" dash w={1} />
      <T x={x} y={top} size={9} muted>{text}</T>
    </g>
  );
}

/* ---------- 1. bipolar life chart ---------- */
// Checked against DSM-5-TR bipolar I and II course: depression is the most common first episode; hypomania can follow an
// antidepressant; stopping lithium abruptly raises the risk of an early relapse into mania.
const BX = (t: number) => 30 + t * 21;
const BY = (v: number) => 118 - v * 30;
const BIP: [number, number][] = [[0, 0], [0.8, 0.1], [1.6, -2.3], [2.4, -0.2], [3, 0], [3.6, 1.5], [4.2, 0.1], [4.8, 0], [5.4, 2.7], [6, 0.3], [6.6, 0], [7.4, 0.1], [8, 0], [8.7, 2.5], [9.4, 0.1], [10, 0]];
const bipolarLife: FigureDef = {
  id: "life-chart-bipolar",
  title: "Bipolar disorder over ten years: a life chart",
  viewBox: "0 0 300 240",
  summary: "A life chart of bipolar disorder: a first episode of depression, a hypomania after an antidepressant, a mania that leads to a mood stabiliser, years of steady mood, and a relapse into mania soon after the medicine is stopped.",
  art: (
    <g>
      <rect x={BX(0)} y={BY(3)} width={BX(10) - BX(0)} height={BY(2) - BY(3)} className={FILL.c} />
      <rect x={BX(0)} y={BY(2)} width={BX(10) - BX(0)} height={BY(1) - BY(2)} className={FILL.b} />
      <rect x={BX(0)} y={BY(-1)} width={BX(10) - BX(0)} height={BY(-3) - BY(-1)} className={FILL.a} />
      <Line x1={BX(0)} y1={BY(0)} x2={BX(10)} y2={BY(0)} tone="grey" dash w={1} />
      <T x={BX(10) + 9} y={BY(2.5) + 3} size={9} anchor="start" muted>mania</T>
      <T x={BX(10) + 9} y={BY(1.5) + 3} size={9} anchor="start" muted>hypomania</T>
      <T x={BX(10) + 9} y={BY(0) + 3} size={9} anchor="start" muted>usual</T>
      <T x={BX(10) + 9} y={BY(-2) + 3} size={9} anchor="start" muted>depression</T>
      <Event x={BX(3.2)} top={12} bottom={BY(-3)} text="antidepressant" />
      <Event x={BX(5.8)} top={12} bottom={BY(-3)} text="lithium" />
      <Event x={BX(8.15)} top={24} bottom={BY(-3)} text="stopped" />
      <P d={smooth(BIP.map(([t, v]) => [BX(t), BY(v)]))} tone="acc" w={2.6} />
      <Axes x={BX(0)} y={BY(-3)} w={BX(10) - BX(0) + 8} h={BY(-3) - BY(3) + 6} />
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <T key={t} x={BX(t)} y={BY(-3) + 13} size={9} muted>{`${t}`}</T>
      ))}
      <T x={BX(5)} y={BY(-3) + 24} size={9} muted>years since the first episode</T>
    </g>
  ),
  labels: [
    L("first", "First episode: depression", BX(1.6), BY(-2.3), "The first episode is often depression, usually in the late teens or twenties, though in India a first episode of mania is also common. When it is depression, nothing yet marks it as bipolar, so always ask about past highs and family history of bipolar disorder."),
    L("hypo", "Hypomania after an antidepressant", BX(3.6), BY(1.5), "A few days of more energy, less sleep and fast talk, without serious harm or psychosis. A switch like this on an antidepressant is a reason to raise a bipolar diagnosis with the psychiatrist."),
    L("mania", "Mania", BX(5.4), BY(2.7), "At least a week of high or irritable mood with big changes in sleep, speech, spending and judgement, often needing admission. One manic episode is enough for bipolar I disorder."),
    L("well", "Years of usual mood", BX(7), BY(0.05), "Between episodes most people return to their usual self. The aim of long-term treatment, psychoeducation and steady routines is to keep this stretch as long as possible."),
    L("relapse", "Relapse after stopping", BX(8.7), BY(2.5), "Stopping a mood stabiliser suddenly, especially lithium, raises the chance of an early relapse. Notice talk of stopping and raise it with the psychiatrist; never advise on medicine yourself."),
    L("chart", "Marking events on the chart", BX(5.8), 14, "A life chart marks medicines, life events, pregnancies and admissions above the line. It turns a confusing history into a pattern the whole team can see, and the person can keep it going at home."),
  ],
};

/* ---------- 2. recurrent depression ---------- */
// Checked: recurrent depressive disorder (ICD-11 6A71); residual symptoms predict early recurrence; later episodes often
// follow less stress than the first (the kindling idea); maintenance treatment after recurrent episodes (NICE NG222).
const DX = (t: number) => 30 + t * 21;
const DY = (v: number) => 64 - v * 36;
const DEP: [number, number][] = [[0, 0], [0.9, 0], [1.5, -2.5], [2.2, -0.1], [3.2, 0], [3.9, -2.3], [4.6, -0.7], [5.2, -0.6], [5.9, -2.8], [6.6, -0.5], [7.3, -0.1], [8.2, 0], [9.2, 0], [10, 0]];
const recurrentDep: FigureDef = {
  id: "life-chart-depression",
  title: "Recurrent depression: a life chart",
  viewBox: "0 0 300 210",
  summary: "Recurrent depression over ten years: a first episode after a clear life event, a second episode that only partly lifts, a third with no clear trigger, and then years of steady mood on maintenance treatment.",
  art: (
    <g>
      <rect x={DX(0)} y={DY(-1)} width={DX(10) - DX(0)} height={DY(-3.2) - DY(-1)} className={FILL.a} />
      <Line x1={DX(0)} y1={DY(0)} x2={DX(10)} y2={DY(0)} tone="grey" dash w={1} />
      <T x={DX(10) + 9} y={DY(0) + 3} size={9} anchor="start" muted>usual</T>
      <T x={DX(10) + 9} y={DY(-2) + 3} size={9} anchor="start" muted>depressive</T>
      <T x={DX(10) + 9} y={DY(-2) + 14} size={9} anchor="start" muted>episode</T>
      <Event x={DX(1)} top={12} bottom={DY(-3.2)} text="loss of job" />
      <Event x={DX(3.7)} top={12} bottom={DY(-3.2)} text="move" />
      <Event x={DX(6.8)} top={12} bottom={DY(-3.2)} text="maintenance" />
      <P d={smooth(DEP.map(([t, v]) => [DX(t), DY(v)]))} tone="acc" w={2.6} />
      <Axes x={DX(0)} y={DY(-3.2)} w={DX(10) - DX(0) + 8} h={DY(-3.2) - 22} />
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <T key={t} x={DX(t)} y={DY(-3.2) + 13} size={9} muted>{`${t}`}</T>
      ))}
      <T x={DX(5)} y={DY(-3.2) + 24} size={9} muted>years</T>
    </g>
  ),
  labels: [
    L("first", "First episode, after a clear event", DX(1.5), DY(-2.5), "First episodes often follow a major stress such as a loss, illness or conflict at home. At least two weeks of low mood or loss of interest, with changes in sleep, appetite, energy, thinking and self-worth."),
    L("full", "Full recovery", DX(2.6), DY(0), "Mood returns to the person's usual self. Even after full recovery, one episode makes another more likely, so teach early warning signs."),
    L("resid", "Residual symptoms", DX(5), DY(-0.6), "The second episode only partly lifts: poor sleep, low energy or worry linger. Residual symptoms are one of the strongest signs that another episode will come soon, so report them rather than calling the person well."),
    L("third", "Third episode, no clear trigger", DX(5.9), DY(-2.8), "Later episodes often start with less stress, or none. Ask about suicidal thoughts in every episode, and raise long-term treatment with the psychiatrist once episodes recur."),
    L("maint", "Maintenance and relapse prevention", DX(8.6), DY(0), "Continuing treatment, therapy that targets residual symptoms and a written relapse plan keep the line steady. The psychologist's part: CBT or behavioural activation, a mood diary and early signs agreed with family."),
  ],
};

/* ---------- 3. schizophrenia phases ---------- */
// Checked: phases of schizophrenia (premorbid, prodromal, acute, recovery or residual); duration of untreated psychosis
// predicts outcome; relapse is commonly linked to stopping medicine, stress and substance use (DSM-5-TR; NICE CG178).
const SX = (age: number) => 30 + (age - 10) * 8;
const SY = (f: number) => 178 - f * 140;
const SCZ: [number, number][] = [[10, 0.86], [13, 0.84], [16, 0.8], [18, 0.68], [19.5, 0.55], [20.5, 0.2], [21.5, 0.16], [23, 0.42], [25, 0.62], [26.5, 0.63], [27.5, 0.26], [29, 0.4], [31, 0.52], [34, 0.55], [38, 0.56], [40, 0.56]];
const PH: [number, number, keyof typeof FILL][] = [[10, 16, "n"], [16, 19.5, "d"], [19.5, 22, "c"], [22, 40, "b"]];
const scz: FigureDef = {
  id: "schizophrenia-phases",
  title: "The phases of schizophrenia",
  viewBox: "0 0 300 232",
  summary: "How everyday functioning changes across the phases of schizophrenia: subtle early difficulties, a prodrome of decline, the acute first episode, recovery with treatment, a relapse after stopping medicine and a partly recovered level afterwards.",
  art: (
    <g>
      {PH.map(([a, b, tone]) => (
        <rect key={a} x={SX(a)} y={SY(1)} width={SX(b) - SX(a)} height={SY(0) - SY(1)} className={FILL[tone]} opacity={0.75} />
      ))}
      <path d={`M${SX(19.5)},${SY(1) + 10} L${SX(19.5)},${SY(1) + 4} L${SX(22)},${SY(1) + 4} L${SX(22)},${SY(1) + 10}`} className="fill-none stroke-foreground" strokeWidth={1.4} />
      <T x={SX(20.75)} y={SY(1) - 2} size={9} bold>untreated</T>
      <Event x={SX(22)} top={SY(1) + 22} bottom={SY(0)} text="" />
      <Event x={SX(27)} top={SY(1) + 22} bottom={SY(0)} text="" />
      <T x={SX(22) + 3} y={SY(0.95)} size={9} anchor="start" muted>treatment</T>
      <T x={SX(27) + 3} y={SY(0.86)} size={9} anchor="start" muted>stops medicine</T>
      <P d={smooth(SCZ.map(([a, f]) => [SX(a), SY(f)]))} tone="acc" w={2.6} />
      <Axes x={SX(10)} y={SY(0)} w={SX(40) - SX(10) + 8} h={SY(0) - SY(1) + 8} />
      <T x={SX(10) + 6} y={22} size={9} anchor="start" muted>everyday functioning</T>
      {[10, 15, 20, 25, 30, 35, 40].map((a) => (
        <T key={a} x={SX(a)} y={SY(0) + 13} size={9} muted>{`${a}`}</T>
      ))}
      <T x={SX(25)} y={SY(0) + 25} size={9} muted>age in years</T>
    </g>
  ),
  labels: [
    L("premorbid", "Premorbid phase", SX(13), SY(0.84), "Childhood and early teens. Many people later diagnosed were a little quieter, clumsier or more alone than others, but nothing here predicts illness in any one child."),
    L("prodrome", "Prodrome", SX(18), SY(0.68), "Months to a few years of slow decline: falling marks, pulling away from friends, odd ideas, poor sleep and suspicion. Families often say 'he changed after Class 11'. Looking back, this is the start of the illness."),
    L("dup", "Untreated psychosis", SX(20.75), SY(1) + 4, "The time from the first clear psychotic symptoms to treatment. A long untreated period is linked to a slower, less complete recovery, which is why early referral matters. In India it is often long, partly because many families first seek help from faith or traditional healers. Ask about this without judgement; it tells you about the family's beliefs and their route to care."),
    L("acute", "Acute first episode", SX(21), SY(0.17), "Hallucinations, delusions and disorganised speech or behaviour. Functioning falls to its lowest. Ask about risk to self and others, and about command voices."),
    L("recovery", "Recovery with treatment", SX(25), SY(0.62), "Most people improve within weeks to months of starting treatment. Psychoeducation, family work and a return to study or work belong here, not only after full recovery."),
    L("relapse", "Relapse", SX(27.5), SY(0.26), "Stopping medicine, stress at home, high expressed emotion and cannabis or alcohol use are common triggers. Each relapse can leave functioning a little lower than before."),
    L("residual", "Residual phase", SX(35), SY(0.55), "Some people keep negative symptoms such as low drive, little speech and few pleasures, with fewer positive symptoms. Rehabilitation, skills training and family support aim to lift this line."),
  ],
};

export const COURSE: FigureDef[] = [bipolarLife, recurrentDep, scz];
