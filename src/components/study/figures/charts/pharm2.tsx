import type { FigureDef } from "../types";
import { Arrow, Box, Dot, Drug, FILL, L, Line, T } from "./kit";
import { Auto, Post, Receptor, Scaffold, Terminal, Vesicle } from "./pharm";

/**
 * More medicine pictures: SNRIs, mood stabilisers, what a D2 block does in
 * each dopamine pathway, lithium levels, clozapine monitoring and alcohol
 * withdrawal. Trainees do not prescribe: every picture says what to notice,
 * explain or raise with the psychiatrist.
 */

/* ---------- 1. SNRI synapse ---------- */
// Checked: venlafaxine is mainly serotonergic at low doses with noradrenaline reuptake block rising with dose; duloxetine
// blocks both at usual doses; raised blood pressure and discontinuation symptoms are typical (BNF; NICE NG222).
/** A noradrenaline molecule: a small square, so the two messengers differ by shape, not only colour. */
function Na({ x, y, s = 4 }: { x: number; y: number; s?: number }) {
  return <rect x={x - s / 2} y={y - s / 2} width={s} height={s} className="fill-chart-4 stroke-foreground" strokeWidth={0.8} />;
}
function TwinPump({ x, square }: { x: number; square?: boolean }) {
  return (
    <g>
      <rect x={x - 8} y={127} width={16} height={26} rx={square ? 1 : 6} className={`${FILL.d} stroke-foreground`} strokeWidth={1.2} />
      <line x1={x} y1={130} x2={x} y2={150} className="stroke-foreground" strokeWidth={1} />
    </g>
  );
}
const SERO: [number, number][] = [[70, 158], [104, 160], [138, 162], [166, 156], [112, 150], [196, 162], [88, 174]];
const NORA: [number, number][] = [[86, 160], [122, 172], [152, 172], [182, 168], [60, 170], [210, 172]];
const snri: FigureDef = {
  id: "snri-synapse",
  title: "How an SNRI works at the synapse",
  viewBox: "0 0 252 300",
  summary: "An SNRI blocks two recycling pumps, one for serotonin and one for noradrenaline, so both messengers build up in the gap between neurons.",
  art: (
    <g>
      <Terminal /><Post /><Scaffold />
      <Vesicle x={85} y={92} full /><Vesicle x={118} y={108} full /><Vesicle x={150} y={86} full />
      <rect x={113} y={58} width={6} height={6} className="fill-chart-4 stroke-foreground" strokeWidth={0.8} />
      <rect x={140} y={70} width={6} height={6} className="fill-chart-4 stroke-foreground" strokeWidth={0.8} />
      <Auto x={70} />
      <TwinPump x={160} /><TwinPump x={196} square />
      <Drug x={160} y={146} s={6} /><Drug x={196} y={146} s={6} />
      {SERO.map(([x, y], i) => <Dot key={`s${i}`} x={x} y={y} r={2.2} tone="acc" />)}
      {NORA.map(([x, y], i) => <Na key={`n${i}`} x={x} y={y} />)}
      <Receptor x={70} bound="t" /><Receptor x={125} bound="t" /><Receptor x={180} bound="t" />
      <Dot x={180} y={10} r={2.6} tone="acc" />
      <T x={188} y={13} size={9} anchor="start" muted>serotonin</T>
      <Na x={180} y={23} s={5} />
      <T x={188} y={26} size={9} anchor="start" muted>noradrenaline</T>
    </g>
  ),
  labels: [
    L("sert", "Serotonin pump", 160, 132, "The round pump carries serotonin back into the sending neuron. Both SNRIs and SSRIs block it, so mood and anxiety effects overlap."),
    L("net", "Noradrenaline pump", 196, 132, "The square pump carries noradrenaline back. Blocking it adds energy and helps nerve pain, and also explains sweating, a faster pulse and higher blood pressure."),
    L("drug", "SNRI blocks both", 178, 146, "Venlafaxine and duloxetine are SNRIs. Venlafaxine acts mostly on serotonin at low doses and adds noradrenaline as the dose rises. Blood pressure is checked, so pass on headaches or palpitations to the psychiatrist."),
    L("gap", "Both messengers build up", 120, 166, "With both pumps blocked, serotonin and noradrenaline stay longer in the gap. Like any antidepressant, benefit builds over two to six weeks while side effects come first."),
    L("rec", "Receiving neuron", 125, 230, "Receptors on the receiving cell see more of both signals; over weeks the brain adapts. Missing doses or stopping suddenly, especially venlafaxine, can bring dizziness, electric shock feelings and irritability."),
  ],
};

/* ---------- 2. mood stabilisers ---------- */
// Checked: valproate, carbamazepine, oxcarbazepine and lamotrigine block voltage-gated sodium channels; valproate also raises
// GABA; lamotrigine reduces glutamate release; lithium inhibits inositol monophosphatase and GSK-3 beta (Stahl's mechanisms
// summarised in BNF and NICE CG185 background).
const moodStab: FigureDef = {
  id: "mood-stabiliser-targets",
  title: "Mood stabilisers: where each one acts",
  viewBox: "0 0 260 330",
  summary: "Three places mood stabilisers act: sodium channels in the nerve cell wall (valproate, carbamazepine and lamotrigine), the GABA brake (valproate), and enzymes inside the cell (lithium).",
  art: (
    <g>
      <T x={10} y={16} size={10} anchor="start" bold>A. The cell wall: sodium channel</T>
      <rect x={10} y={40} width={240} height={26} className={FILL.d} />
      <Line x1={10} y1={40} x2={250} y2={40} />
      <Line x1={10} y1={66} x2={250} y2={66} />
      <rect x={96} y={30} width={22} height={46} rx={8} className={`${FILL.e} stroke-foreground`} strokeWidth={1.4} />
      <rect x={138} y={30} width={22} height={46} rx={8} className={`${FILL.e} stroke-foreground`} strokeWidth={1.4} />
      <Drug x={128} y={53} s={7} />
      {[[112, 26], [128, 24], [144, 26]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={5} className={`${FILL.n} stroke-foreground`} strokeWidth={1} />
          <T x={x} y={y + 3} size={8}>+</T>
        </g>
      ))}
      <T x={30} y={58} size={9} anchor="start" muted>outside</T>
      <T x={186} y={88} size={9} anchor="start" muted>inside</T>
      <T x={10} y={104} size={9} anchor="start" muted>fewer bursts of firing</T>

      <T x={10} y={132} size={10} anchor="start" bold>B. The brake: GABA</T>
      <Box x={14} y={144} w={78} h={30} text="GABA" tone="b" />
      <Arrow x1={92} y1={159} x2={150} y2={159} tone="grey" />
      <Box x={152} y={144} w={92} h={30} text="broken down" tone="d" />
      <line x1={112} y1={148} x2={132} y2={170} className="stroke-chart-5" strokeWidth={2.4} />
      <line x1={132} y1={148} x2={112} y2={170} className="stroke-chart-5" strokeWidth={2.4} />
      <T x={10} y={192} size={9} anchor="start" muted>less breakdown, more calming GABA</T>

      <T x={10} y={220} size={10} anchor="start" bold>C. Inside the cell: lithium</T>
      <Box x={14} y={232} w={104} h={30} text="busy signalling" tone="a" />
      <Box x={142} y={232} w={104} h={30} text="body clock genes" tone="a" />
      <circle cx={118} cy={247} r={9} className={`${FILL.n} stroke-foreground`} strokeWidth={1.2} />
      <T x={118} y={250} size={8} bold>Li</T>
      <circle cx={246} cy={247} r={9} className={`${FILL.n} stroke-foreground`} strokeWidth={1.2} />
      <T x={246} y={250} size={8} bold>Li</T>
      <Box x={60} y={284} w={140} h={30} text="steadier mood over months" tone="b" />
      <Arrow x1={66} y1={262} x2={100} y2={284} tone="grey" size={5} />
      <Arrow x1={194} y1={262} x2={160} y2={284} tone="grey" size={5} />
    </g>
  ),
  labels: [
    L("na", "Sodium channel", 96, 60, "A gate in the nerve cell wall that lets sodium in and makes the cell fire. In mania some circuits fire too easily."),
    L("block", "Channel blockers", 134, 53, "Valproate, carbamazepine, oxcarbazepine and lamotrigine sit in or near the channel so fast, repeated firing is damped. These are also epilepsy medicines, which is why they are called anticonvulsant mood stabilisers."),
    L("gaba", "More GABA", 14, 159, "Valproate also slows the breakdown of GABA, the brain's own brake. Valproate harms an unborn baby, so any chance of pregnancy in a girl or woman on it is raised with the psychiatrist at once."),
    L("li", "Lithium inside the cell", 255, 247, "Lithium is a simple salt with no receptor. Inside the cell it slows two enzymes, one that keeps busy signalling going and one linked to the body clock. It is the mood stabiliser with the best evidence for preventing suicide."),
    L("slow", "Steadier mood over months", 200, 299, "All of these work slowly. Their main job is preventing the next episode, so they are taken for years, even when the person feels well."),
  ],
};

/* ---------- 3. what a D2 block does in each pathway ---------- */
// Checked: the four dopamine pathways and the effect of D2 antagonism in each (mesolimbic: fewer positive symptoms;
// mesocortical: may worsen negative and cognitive symptoms; nigrostriatal: extrapyramidal effects; tuberoinfundibular:
// hyperprolactinaemia).
const ROW = (i: number) => 36 + i * 72;
const D2ROWS: [string, string, string][] = [
  ["mesolimbic", "reward, salience", "fewer voices, delusions"],
  ["mesocortical", "drive, thinking", "flatter, slower"],
  ["nigrostriatal", "movement", "stiffness, restlessness"],
  ["tuberoinfundibular", "holds prolactin down", "prolactin rises"],
];
const d2Effects: FigureDef = {
  id: "d2-block-pathways",
  title: "Blocking D2: one medicine, four pathways",
  viewBox: "0 0 270 322",
  summary: "An antipsychotic blocks dopamine D2 receptors in every dopamine pathway at once: the block in the reward pathway helps psychosis, and the same block elsewhere causes flattening, movement side effects and raised prolactin.",
  art: (
    <g>
      <T x={62} y={16} size={9} muted>what it does</T>
      <T x={206} y={16} size={9} muted>when D2 is blocked</T>
      {D2ROWS.map(([, job, effect], i) => (
        <g key={i}>
          <Box x={8} y={ROW(i)} w={108} h={46} tone={i === 0 ? "b" : "a"} text={job} size={9.5} />
          <Arrow x1={118} y1={ROW(i) + 23} x2={146} y2={ROW(i) + 23} tone="grey" size={5} />
          <Box x={148} y={ROW(i)} w={116} h={46} tone={i === 0 ? "b" : "c"} text={effect.split(", ")} size={9.5} />
          <Drug x={132} y={ROW(i) + 23} s={5} />
        </g>
      ))}
      <T x={206} y={ROW(0) + 60} size={9} bold>wanted</T>
      <T x={206} y={ROW(1) + 60} size={9} muted>side effect</T>
      <T x={206} y={ROW(2) + 60} size={9} muted>side effect</T>
      <T x={206} y={ROW(3) + 60} size={9} muted>side effect</T>
    </g>
  ),
  labels: [
    L("meso", "Mesolimbic pathway", 8, ROW(0) + 23, "From the midbrain to the reward centre. Too much dopamine here is linked to delusions and hallucinations; blocking D2 here is the reason antipsychotics work."),
    L("cort", "Mesocortical pathway", 8, ROW(1) + 23, "To the frontal cortex. Dopamine here is often already low in schizophrenia, so blocking it more can flatten emotion and slow thinking, which looks like negative symptoms or depression."),
    L("nigro", "Nigrostriatal pathway", 8, ROW(2) + 23, "To the movement centres. Blocking it causes stiffness, tremor, sudden muscle spasms, a restless urge to move (akathisia) and, after years, tardive dyskinesia. Notice and report new movements or pacing."),
    L("tubero", "Tuberoinfundibular pathway", 264, ROW(3) + 23, "To the pituitary, where dopamine keeps prolactin low. Blocking it raises prolactin: missed periods, breast milk, low sex drive. People rarely mention these unless asked gently."),
    L("same", "Same block everywhere", 264, ROW(1) + 23, "The medicine cannot choose a pathway. Partial agonists such as aripiprazole and loose binders such as quetiapine and clozapine give fewer movement and prolactin problems for this reason."),
  ],
};

/* ---------- 4. lithium level bands ---------- */
// Checked: NICE CG185 and BNF: 12 hour post-dose serum lithium; usual maintenance target 0.6 to 0.8 mmol/L, 0.8 to 1.0 for
// some; toxicity becomes likely above 1.5 and severe above 2.0; toxicity can occur within range in older people, dehydration
// and with NSAIDs, ACE inhibitors and diuretics.
const LY = (v: number) => 296 - v * 108;
const BAR = [122, 158];
/** Bands below 1.5 are named on the right of the bar, the two toxic bands on the left, so no leader line crosses a word. */
const BANDS: [number, number, keyof typeof FILL, string][] = [
  [0, 0.4, "d", "too low to help"],
  [0.4, 0.6, "n", "low; chosen for some"],
  [0.6, 1.0, "b", "usual target range"],
  [1.0, 1.5, "a", "above usual: tell team"],
  [1.5, 2.0, "c", "toxicity: urgent care"],
  [2.0, 2.5, "c", "severe: emergency 112"],
];
const lithiumBands: FigureDef = {
  id: "lithium-levels",
  title: "Lithium blood levels, from too little to danger",
  viewBox: "0 0 280 320",
  summary: "Lithium blood levels in bands: below the usual range lithium may not protect, the psychiatrist chooses a target inside the usual range, and above it side effects and then toxicity become likely, needing urgent and then emergency care.",
  art: (
    <g>
      {BANDS.map(([a, b, tone, text]) => {
        const left = a >= 1.5;
        return (
          <g key={a}>
            <rect x={BAR[0]} y={LY(b)} width={BAR[1] - BAR[0]} height={LY(a) - LY(b)} className={`${FILL[tone]} stroke-foreground`} strokeWidth={1.2} strokeDasharray={left ? "4 2" : undefined} />
            <T x={left ? BAR[0] - 8 : BAR[1] + 8} y={(LY(a) + LY(b)) / 2 + 3} size={9.5} anchor={left ? "end" : "start"} bold={a === 0.6 || left}>{text}</T>
          </g>
        );
      })}
      {[0, 0.4, 0.6, 1.0, 1.5, 2.0, 2.5].map((v) => {
        const left = v <= 1.0;
        return (
          <g key={v}>
            <Line x1={left ? BAR[0] - 6 : BAR[1]} y1={LY(v)} x2={left ? BAR[0] : BAR[1] + 6} y2={LY(v)} />
            <T x={left ? BAR[0] - 9 : BAR[1] + 9} y={LY(v) + 3} size={9} anchor={left ? "end" : "start"} muted>{v.toFixed(1)}</T>
          </g>
        );
      })}
      <T x={140} y={14} size={9} muted>mmol/L, 12 hours after the last dose</T>
    </g>
  ),
  labels: [
    L("low", "Below the usual range", BAR[0], LY(0.2), "Lithium may not protect against relapse. A low level is often a sign of missed doses; ask about it without blame."),
    L("lowband", "Low range, by choice", BAR[0], LY(0.5), "Some older people are kept here on purpose, if the psychiatrist chooses this target."),
    L("target", "Usual target range", BAR[0], LY(0.8), "Most people are kept within this band; the psychiatrist chooses the exact target. The blood test is taken about 12 hours after the last dose, so a morning test after a night dose."),
    L("above", "Above the usual range", BAR[0], LY(1.25), "Above the usual maintenance range. In a manic episode the psychiatrist may aim a little higher, up to about 1.2, for a short time. Otherwise side effects such as worse tremor, thirst and loose stools become likely. Tell the psychiatrist the same day, and always read a level against the prescriber's target and the local lab's range."),
    L("tox", "Toxicity likely", BAR[1], LY(1.75), "Coarse tremor, vomiting, diarrhoea, unsteady walking, slurred speech and confusion. This needs urgent medical care, not a wait for the next clinic."),
    L("severe", "Severe toxicity", BAR[1], LY(2.25), "Fits, drowsiness, kidney failure and heart rhythm problems: call emergency services (112) at once."),
    L("risk", "Toxicity can happen in range", BAR[1], LY(0.93), "Older people, vomiting or diarrhoea, not drinking enough in summer, and new painkillers such as ibuprofen, or some blood pressure tablets and water tablets, can tip a person into toxicity even at a usual level. Ask about new medicines and illness at every visit."),
  ],
};

/* ---------- 5. clozapine monitoring timeline ---------- */
// Checked: blood counts weekly for the first 18 weeks, then every 2 weeks up to one year, then monthly (manufacturer and
// UK monitoring schemes, followed by most Indian services); myocarditis risk mostly in the first 4 to 8 weeks; restart the
// slow titration after more than 48 hours of missed doses; constipation can be life threatening at any time.
/** Weeks to x: the spacing between blood tests widens as the schedule slows (weekly, then every 2 weeks, then monthly). */
const CW = (w: number) => (w <= 18 ? 46 + w * 5 : w <= 52 ? 136 + (w - 18) * 3.3 : Math.min(282, 248 + (w - 52) * 2.5));
const LANE = (i: number) => 44 + i * 44;
const clozMon: FigureDef = {
  id: "clozapine-monitoring",
  title: "Clozapine: what is checked, and when",
  viewBox: "0 0 290 270",
  summary: "Clozapine monitoring over time: blood counts weekly at first, then every two weeks, then monthly for as long as it is taken; close watch for heart inflammation in the first weeks; a slow dose rise at the start; and checks for constipation, weight and sugar throughout.",
  art: (
    <g>
      <T x={8} y={LANE(0) - 4} size={9} anchor="start" muted>blood</T>
      <T x={8} y={LANE(1) - 4} size={9} anchor="start" muted>heart</T>
      <T x={8} y={LANE(2) - 4} size={9} anchor="start" muted>dose</T>
      <T x={8} y={LANE(3) - 4} size={9} anchor="start" muted>gut</T>
      <T x={8} y={LANE(4) - 4} size={9} anchor="start" muted>weight</T>
      {Array.from({ length: 19 }, (_, w) => w).map((w) => <rect key={`a${w}`} x={CW(w) - 1.5} y={LANE(0)} width={3} height={18} className={FILL.e} />)}
      {Array.from({ length: 17 }, (_, i) => 20 + i * 2).map((w) => <rect key={`b${w}`} x={CW(w) - 1.5} y={LANE(0)} width={3} height={18} className={FILL.a} />)}
      {[56, 60, 64].map((w) => <rect key={`c${w}`} x={CW(w) - 1.5} y={LANE(0)} width={3} height={18} className={FILL.a} />)}
      <rect x={CW(0)} y={LANE(1)} width={CW(8) - CW(0)} height={18} rx={3} className={`${FILL.c} stroke-foreground`} strokeWidth={1.2} />
      <path d={`M${CW(0)},${LANE(2) + 18} L${CW(3)},${LANE(2)} L${CW(3)},${LANE(2) + 18} Z`} className={`${FILL.b} stroke-foreground`} strokeWidth={1.2} />
      <rect x={CW(0)} y={LANE(3)} width={CW(80) - CW(0)} height={18} rx={3} className={`${FILL.d} stroke-foreground`} strokeWidth={1.2} />
      {[0, 6, 13, 52].map((w) => <circle key={w} cx={CW(w)} cy={LANE(4) + 9} r={5} className={`${FILL.b} stroke-foreground`} strokeWidth={1.2} />)}
      <Line x1={CW(0)} y1={250} x2={282} y2={250} />
      {[[0, "start"], [18, "18 wk"], [52, "1 yr"]].map(([w, t]) => (
        <g key={String(w)}>
          <Line x1={CW(Number(w))} y1={246} x2={CW(Number(w))} y2={254} />
          <T x={CW(Number(w))} y={265} size={9} muted>{String(t)}</T>
        </g>
      ))}
      <T x={CW(9)} y={LANE(0) - 5} size={9} muted>weekly</T>
      <T x={CW(35)} y={LANE(0) - 5} size={9} muted>every 2 weeks</T>
      <T x={282} y={LANE(0) - 5} size={9} anchor="end" muted>monthly</T>
    </g>
  ),
  labels: [
    L("blood", "Blood counts", CW(4), LANE(0) + 9, "Clozapine can rarely stop the body making white cells that fight infection. Counts are checked weekly at first, then every two weeks, then monthly for as long as it is taken. Fever, sore throat or flu-like illness at any time means a same-day blood count."),
    L("heart", "Heart inflammation watch", CW(8), LANE(1) + 9, "Myocarditis is most likely in the first four to eight weeks. A fast pulse, chest pain, breathlessness or fever in this window is urgent: tell the psychiatrist the same day."),
    L("dose", "Slow start", CW(3), LANE(2) + 9, "The dose is raised slowly over the first weeks to avoid fainting, fits and heart strain. If doses are missed for more than two days, the slow start must begin again, so missed doses are always reported."),
    L("gut", "Constipation, always", CW(40), LANE(3) + 9, "Clozapine slows the gut and can cause a dangerous blockage. Ask about bowel habit at every visit; it is the side effect people are least likely to mention."),
    L("weight", "Weight, sugar and fats", CW(13), LANE(4) + 9, "Weight, waist, blood sugar and fats are checked before starting, in the first months and then at least yearly. Other common effects to ask about: drooling at night, sleepiness and changes when someone starts or stops smoking."),
  ],
};

/* ---------- 6. alcohol withdrawal timeline ---------- */
// Checked: onset of tremor and autonomic signs from about 6 hours; hallucinosis 12 to 48 hours; seizures 6 to 48 hours,
// most around 24 hours; delirium tremens from 48 to 72 hours lasting up to several days; Wernicke encephalopathy at any time,
// thiamine with or before glucose (NICE CG100; DSM-5-TR alcohol withdrawal).
const AX = (h: number) => 30 + h * 2.1;
const AL = (i: number) => 36 + i * 40;
function Lane({ i, from, to, tone, peak, open, dash }: { i: number; from: number; to: number; tone: keyof typeof FILL; peak?: number; open?: boolean; dash?: boolean }) {
  return (
    <g>
      <rect x={AX(from)} y={AL(i)} width={AX(to) - AX(from)} height={20} rx={4} className={`${FILL[tone]} stroke-foreground`} strokeWidth={1.2} strokeDasharray={dash ? "4 3" : undefined} />
      {peak !== undefined ? <path d={`M${AX(peak)},${AL(i) - 4} l-4,-6 l8,0 Z`} className="fill-foreground" /> : null}
      {open ? <Arrow x1={AX(to)} y1={AL(i) + 10} x2={AX(to) + 12} y2={AL(i) + 10} tone="grey" size={5} /> : null}
    </g>
  );
}
const alcohol: FigureDef = {
  id: "alcohol-withdrawal-timeline",
  title: "Alcohol withdrawal: what comes when",
  viewBox: "0 0 300 262",
  summary: "Hours after the last drink: shakiness, sweating and anxiety from about six hours, hallucinations and fits mostly in the first two days, delirium tremens from about the second or third day, and Wernicke's encephalopathy possible at any time.",
  art: (
    <g>
      <Lane i={0} from={6} to={60} tone="b" peak={30} />
      <Lane i={1} from={12} to={48} tone="a" />
      <Lane i={2} from={6} to={48} tone="c" peak={24} />
      <Lane i={3} from={48} to={110} tone="c" open />
      <Lane i={4} from={0} to={120} tone="d" dash />
      <Line x1={AX(0)} y1={238} x2={AX(120)} y2={238} />
      {[0, 24, 48, 72, 96, 120].map((h) => (
        <g key={h}>
          <Line x1={AX(h)} y1={234} x2={AX(h)} y2={242} />
          <T x={AX(h)} y={253} size={9} muted>{h === 0 ? "last drink" : `${h} h`}</T>
        </g>
      ))}
      <T x={AX(96)} y={AL(1) + 14} size={9} muted>▼ = most common</T>
    </g>
  ),
  labels: [
    L("minor", "Shakes, sweats, anxiety", AX(18), AL(0) + 10, "From about six hours: tremor, sweating, fast pulse, nausea, poor sleep and craving. Many people drink in the morning to stop it, a sign of dependence worth asking about."),
    L("halluc", "Hallucinations, clear mind", AX(30), AL(1) + 10, "Usually seen or heard things, with the person otherwise alert and oriented. Different from delirium, where attention and orientation are lost."),
    L("fits", "Withdrawal fits", AX(15), AL(2) + 10, "Generalised fits, most often around the first day. Anyone with past withdrawal fits needs medical care before stopping."),
    L("dt", "Delirium tremens", AX(78), AL(3) + 10, "From about the second or third day: confusion, fluctuating attention, frightening visions, fever and a racing heart. A medical emergency; it can kill if untreated."),
    L("wernicke", "Wernicke's: any time", AX(100), AL(4) + 10, "Confusion, unsteady walking and abnormal eye movements from low thiamine. Doctors give thiamine with or before glucose, never delaying glucose when sugar is low. Untreated, it can leave lasting memory loss (Korsakoff syndrome)."),
    L("plan", "Who acts", AX(0), 238, "Withdrawal is managed by the doctor with a rating scale and medicine. The psychologist's part: notice the timeline in the history, report signs early, and use the admission to build motivation for change."),
  ],
};

export const PHARM2: FigureDef[] = [snri, moodStab, d2Effects, lithiumBands, clozMon, alcohol];
