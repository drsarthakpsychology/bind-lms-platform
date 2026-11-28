import type { FigureDef } from "../types";
import { Arrow, Box, FILL, L, Line, P, T, plot } from "./kit";
import { fz } from "../text-size";

/**
 * Clinical work pictures: milestones, the MSE, risk, the law (MHCA 2017 and
 * POCSO), personality disorder clusters, and telling delirium, dementia and
 * depression apart. Flowcharts keep their box words short; the labels carry
 * the teaching.
 */

/* ---------- 1. developmental milestones ---------- */
// Checked: typical ages for gross motor, fine motor, language and social milestones and the usual red flags (no words by
// 16 months, not walking by 18 months, no two-word phrases by 24 months, any loss of skills) (IAP and CDC milestone
// guidance; Nelson Textbook of Pediatrics).
const TICKS = [0, 3, 6, 9, 12, 18, 24, 36, 48, 60];
const TICKNAME = ["0", "3m", "6m", "9m", "1y", "18m", "2y", "3y", "4y", "5y"];
export function ageX(m: number): number {
  let i = 0;
  while (i < TICKS.length - 2 && m > TICKS[i + 1]) i++;
  return 40 + (i + (m - TICKS[i]) / (TICKS[i + 1] - TICKS[i])) * 26;
}
const LANES = [54, 108, 162, 216];
const LANE_NAME = ["moving", "hands", "talking", "people"];
const MS: [number, number, string, boolean][] = [
  [0, 3, "head up", false], [0, 7, "sits", true], [0, 12, "walks", false], [0, 24, "stairs", true], [0, 48, "hops", false],
  [1, 5, "grasps", false], [1, 10, "pincer", true], [1, 15, "scribbles", false], [1, 36, "circle", true], [1, 48, "square", false],
  [2, 3, "coos", false], [2, 6, "babbles", true], [2, 12, "words", false], [2, 24, "2 words", true], [2, 36, "sentences", false], [2, 48, "stories", true],
  [3, 2, "smiles", false], [3, 9, "strangers", true], [3, 18, "pretend", false], [3, 36, "shares", true],
];
const RF = 262;
const milestones: FigureDef = {
  id: "milestones-timeline",
  title: "Developmental milestones, birth to five",
  viewBox: "0 0 300 306",
  summary: "Typical ages for milestones in movement, hand use, talking and relating to people from birth to five years, with the red flags that need a referral.",
  art: (
    <g>
      {LANES.map((y, i) => (
        <g key={y}>
          <T x={40} y={y - 20} size={9} anchor="start" muted bold>{LANE_NAME[i]}</T>
          <Line x1={40} y1={y} x2={ageX(60)} y2={y} tone="grey" w={1} />
        </g>
      ))}
      {MS.map(([lane, m, text, above]) => (
        <g key={`${lane}${m}`}>
          <circle cx={ageX(m)} cy={LANES[lane]} r={4} className={`${FILL.b} stroke-foreground`} strokeWidth={1.2} />
          <T x={ageX(m)} y={LANES[lane] + (above ? -8 : 15)} size={9}>{text}</T>
        </g>
      ))}
      <T x={40} y={RF - 14} size={9} anchor="start" muted bold>red flags</T>
      <rect x={ageX(0)} y={RF - 3} width={ageX(60) - ageX(0)} height={6} className="fill-none stroke-chart-5" strokeWidth={1.2} strokeDasharray="4 3" />
      {[16, 18, 24].map((m) => (
        <path key={m} d={`M${ageX(m)},${RF - 9} l6,11 l-12,0 Z`} className="fill-chart-5 stroke-foreground" strokeWidth={1} />
      ))}
      <Line x1={40} y1={284} x2={ageX(60)} y2={284} />
      {TICKS.map((m, i) => (
        <g key={m}>
          <Line x1={ageX(m)} y1={281} x2={ageX(m)} y2={287} />
          <T x={ageX(m)} y={298} size={9} muted>{TICKNAME[i]}</T>
        </g>
      ))}
    </g>
  ),
  labels: [
    L("motor", "Gross motor", ageX(7), LANES[0], "Holds the head steady by about 3 months, sits without support by 6 to 8 months, walks alone by 12 to 15 months, climbs stairs by 2 years and hops on one foot by 4."),
    L("fine", "Fine motor", ageX(10), LANES[1], "Reaches and grasps by about 5 months, picks up a small object between thumb and finger by 9 to 10 months, scribbles by 15 months, copies a circle by 3 years and a square by 4."),
    L("lang", "Language", ageX(12), LANES[2], "Coos by 2 to 3 months, babbles by 6, first real words around 12 months, two-word phrases by 2 years, short sentences by 3, and tells simple stories by 4. Children learning two languages at home reach these at the usual ages."),
    L("social", "Social", ageX(9), LANES[3], "Social smile by 6 to 8 weeks, wary of strangers around 8 to 9 months, pretend play by 18 months to 2 years, shares and takes turns with other children by 3 to 4."),
    L("rf", "Red flags", ageX(18), RF - 3, "No words by 16 months, not walking by 18 months, or no two-word phrases by 2 years. Refer for hearing, developmental and medical assessment, and look for other signs of autism such as little pointing, eye contact or response to name."),
    L("rf-loss", "Loss of skills, any age", ageX(54), RF, "Losing words or skills a child once had is always a red flag and needs prompt referral to the paediatrician and psychiatrist."),
  ],
};

/* ---------- 2. MSE overview ---------- */
// Checked: standard order of the mental status examination (appearance and behaviour, speech, mood and affect, thought form,
// thought content, perception, cognition, insight and judgement).
const MROW = (i: number) => 10 + i * 40;
const MSE: [string, string, keyof typeof FILL][] = [
  ["appearance", "dress, eye contact, rapport", "a"],
  ["speech", "rate, volume, flow", "a"],
  ["mood, affect", "their word and what you see", "a"],
  ["thought form", "how ideas link", "b"],
  ["thought content", "worries, beliefs, suicide", "b"],
  ["perception", "voices, visions", "b"],
  ["cognition", "orientation, attention, memory", "d"],
  ["insight", "do they see a problem?", "n"],
];
const mse: FigureDef = {
  id: "mse-overview",
  title: "The mental status examination, top to bottom",
  viewBox: "0 0 290 334",
  summary: "The parts of the mental status examination in order, grouped by how each is gathered: what you see and hear, what you ask, what you test and what you weigh up.",
  art: (
    <g>
      {MSE.map(([name, ex, tone], i) => (
        <g key={name}>
          <Box x={26} y={MROW(i)} w={98} h={32} tone={tone} text={name} size={9.5} />
          <Box x={128} y={MROW(i)} w={158} h={32} tone="n" text={ex} size={9} thin />
        </g>
      ))}
      {[[0, 2, "see, hear"], [3, 5, "ask"], [6, 6, "test"], [7, 7, "weigh"]].map(([a, b, t]) => {
        const y0 = MROW(Number(a)) + 2;
        const y1 = MROW(Number(b)) + 30;
        return (
          <g key={String(t)}>
            <Line x1={18} y1={y0} x2={18} y2={y1} w={1.4} />
            <text x={11} y={(y0 + y1) / 2} textAnchor="middle" style={fz(9)} className="fill-muted-foreground" transform={`rotate(-90 11 ${(y0 + y1) / 2})`}>{String(t)}</text>
          </g>
        );
      })}
    </g>
  ),
  labels: [
    L("app", "Appearance and behaviour", 26, MROW(0) + 16, "Write what you saw, not what you concluded: 'unwashed hair, sari worn inside out, looked at the door often' rather than 'poor self care, paranoid'. Note rapport and any odd movements."),
    L("speech", "Speech", 26, MROW(1) + 16, "Rate, volume, amount and how easy it is to follow. Pressured speech is hard to interrupt; poverty of speech gives very short answers."),
    L("mood", "Mood and affect", 26, MROW(2) + 16, "Mood is the person's own word, in quotes ('udaas', sad). Affect is what you observe: its range, whether it fits the topic and whether it shifts. Record both."),
    L("form", "Thought form", 26, MROW(3) + 16, "How ideas are linked: goal directed, circumstantial, tangential, flight of ideas or loosened associations. Quote a short sample."),
    L("content", "Thought content", 286, MROW(4) + 16, "Preoccupations, obsessions, overvalued ideas and delusions, and always suicidal and homicidal thoughts, asked directly."),
    L("percep", "Perception", 286, MROW(5) + 16, "Hallucinations in any sense, illusions and feelings of unreality. Note whether the person seems to respond to voices during the interview."),
    L("cog", "Cognition", 286, MROW(6) + 16, "Consciousness, orientation, attention (serial sevens or months backwards), memory and, where needed, a short screening test. Poor attention points to delirium."),
    L("insight", "Insight and judgement", 286, MROW(7) + 16, "Does the person see a problem, accept it is an illness, and accept help? Judgement is shown by real choices, not by a test question. Both guide the plan."),
  ],
};

/* ---------- 3. suicide risk: what the trainee does ---------- */
// Checked: asking directly about suicide does not increase risk; assess plan, intent, means, past attempts and protective
// factors; trainees always inform the supervising psychiatrist; Tele-MANAS 14416 and emergency 112 (NICE NG225; MoHFW).
const risk: FigureDef = {
  id: "risk-assessment-flow",
  title: "Suicide risk: ask, weigh, act",
  viewBox: "0 0 280 344",
  summary: "A flow for a trainee hearing about suicidal thoughts: ask directly, then ask about plan, intent, means and past attempts; with thoughts but no plan, tell the psychiatrist the same day and make a safety plan; with a plan, intent, a recent attempt or means at hand, stay with the person and tell the psychiatrist at once.",
  art: (
    <g>
      <Box x={8} y={8} w={264} h={34} tone="n" text={["'Have you had thoughts of ending your life?'"]} size={9.5} />
      <T x={140} y={56} size={9} muted>if no: ask again when things change</T>
      <Arrow x1={140} y1={60} x2={140} y2={74} tone="grey" size={5} />
      <T x={150} y={70} size={9} anchor="start" muted bold>yes</T>
      <Box x={8} y={76} w={264} h={44} tone="a" text={["plan? intent? means at hand?", "past attempts? what keeps them going?"]} size={9.5} />
      <Arrow x1={74} y1={120} x2={74} y2={140} tone="grey" size={5} />
      <Arrow x1={206} y1={120} x2={206} y2={140} tone="grey" size={5} />
      <Box x={8} y={142} w={128} h={50} tone="d" text={["thoughts, but no", "plan or intent"]} size={9.5} />
      <Box x={144} y={142} w={128} h={50} tone="c" text={["plan, intent, recent", "attempt or means"]} size={9.5} />
      <Arrow x1={74} y1={192} x2={74} y2={210} tone="grey" size={5} />
      <Arrow x1={206} y1={192} x2={206} y2={210} tone="grey" size={5} />
      <Box x={8} y={212} w={128} h={70} tone="n" text={["tell psychiatrist", "today; safety plan;", "family, with consent"]} size={9.5} />
      <Box x={144} y={212} w={128} h={70} tone="n" text={["stay with them;", "tell psychiatrist", "now; remove means"]} size={9.5} />
      <Box x={8} y={294} w={264} h={42} tone="d" text={["Tele-MANAS 14416, any hour", "emergency 112"]} size={9.5} />
    </g>
  ),
  labels: [
    L("ask", "Ask directly", 8, 25, "Use plain words, in the person's language. Asking about suicide does not put the idea in their head; many people feel relief at being asked."),
    L("detail", "Weigh the details", 8, 98, "Plan, intent, access to means (pesticide, pills, a height), past attempts, recent losses, alcohol, hopelessness, and what stops them. Ask family separately too; their account may differ."),
    L("lower", "Thoughts without a plan", 8, 167, "Still serious. Agree a written safety plan: warning signs, things that help, people to call, how to make means safer. Tell the psychiatrist the same day."),
    L("higher", "Plan, intent or means", 272, 167, "Do not leave the person alone. Tell the psychiatrist now, even mid-session, and involve family to remove means. Confidentiality gives way when life is at risk."),
    L("never", "You are never alone with this", 272, 247, "A trainee never holds suicide risk alone or decides it is low on their own. Write down exactly what was said and what you did."),
    L("help", "Crisis numbers", 272, 315, "Tele-MANAS on 14416 is free, all day, in many Indian languages. For immediate danger, 112. Give numbers in writing, not only aloud."),
  ],
};

/* ---------- 4. MHCA 2017 admission pathways ---------- */
// Checked: Mental Healthcare Act 2017: independent admission (s.85 and 86), minors (s.87), supported admission up to 30 days
// (s.89), beyond 30 days up to 90 days (s.90), emergency treatment up to 72 hours (s.94).
const mhcaFlow: FigureDef = {
  id: "mhca-admission-pathways",
  title: "Mental Healthcare Act 2017: routes into hospital",
  viewBox: "0 0 280 410",
  summary: "The routes to admission under India's Mental Healthcare Act 2017: an adult who can decide, with support if needed, is admitted as an independent patient; an adult who cannot, with severe illness and recent risk, may be given supported admission for up to 30 days and then up to 90; minors and emergencies have their own rules.",
  art: (
    <g>
      <Box x={8} y={8} w={264} h={32} tone="n" text="needs inpatient care for mental illness" size={9.5} />
      <Arrow x1={140} y1={40} x2={140} y2={56} tone="grey" size={5} />
      <Box x={8} y={58} w={264} h={34} tone="a" text="can they decide, with support if needed?" size={9.5} />
      <Arrow x1={70} y1={92} x2={70} y2={112} tone="grey" size={5} />
      <Arrow x1={210} y1={92} x2={210} y2={112} tone="grey" size={5} />
      <T x={78} y={106} size={9} anchor="start" muted bold>yes</T>
      <T x={218} y={106} size={9} anchor="start" muted bold>no</T>
      <Box x={8} y={114} w={126} h={46} tone="b" text={["independent", "admission"]} size={9.5} />
      <Box x={146} y={114} w={126} h={46} tone="c" text={["severe illness and", "recent risk or no", "self care"]} size={9} />
      <Arrow x1={210} y1={160} x2={210} y2={176} tone="grey" size={5} />
      <Box x={146} y={178} w={126} h={40} tone="e" text={["supported, up to", "30 days"]} size={9.5} />
      <Arrow x1={210} y1={218} x2={210} y2={234} tone="grey" size={5} />
      <Box x={146} y={236} w={126} h={40} tone="e" text={["longer, up to", "90 days"]} size={9.5} />
      <Line x1={8} y1={290} x2={272} y2={290} tone="grey" dash w={1} />
      <T x={8} y={306} size={9} anchor="start" muted bold>special routes</T>
      <Box x={8} y={314} w={126} h={40} tone="d" dash text={["under 18: via a", "representative"]} size={9.5} />
      <Box x={146} y={314} w={126} h={40} tone="d" dash text={["emergency: up to", "72 hours"]} size={9.5} />
      <T x={140} y={374} size={9} muted>every route: rights explained in writing;</T>
      <T x={140} y={388} size={9} muted>advance directive and nominated</T>
      <T x={140} y={401} size={9} muted>representative respected</T>
    </g>
  ),
  labels: [
    L("cap", "Capacity, with support", 8, 75, "The first question is not 'is the illness severe' but 'can this person decide, perhaps with help'. Capacity is about this decision, now, and is assumed unless shown otherwise."),
    L("indep", "Independent admission", 8, 137, "The person chooses to come in, consents to treatment and can leave on request; a short hold of up to 24 hours is allowed only to assess for supported admission (sections 85, 86, 88)."),
    L("crit", "Criteria for supported admission", 272, 137, "Severe mental illness, plus recent threat or attempt of harm to self or others, or recent inability to care for self, and the person cannot make the decision even with support."),
    L("s89", "Supported, up to 30 days", 272, 198, "On assessment by a psychiatrist and a second professional, requested by the nominated representative. The Review Board is told within 3 days for a woman or a minor, 7 days for others (section 89)."),
    L("s90", "Beyond 30 days", 272, 256, "Needs two psychiatrists and Review Board approval, up to 90 days, then longer extensions with review (section 90)."),
    L("minor", "Minors", 8, 334, "Admission of a person under 18 is applied for by the nominated representative, after examination by two professionals including a psychiatrist, as a last resort. The nominated representative or an attendant they appoint stays with the child, and the Review Board is told within 72 hours (section 87)."),
    L("emerg", "Emergency treatment", 272, 334, "Any registered medical practitioner may treat for up to 72 hours to prevent death or serious harm, with the nominated representative's consent where available, including taking the person to hospital. ECT is not allowed in an emergency (section 94)."),
  ],
};

/* ---------- 5. POCSO reporting ---------- */
// Checked: POCSO Act 2012: anyone who knows or suspects an offence must report to the Special Juvenile Police Unit or local
// police (s.19); failure to report is an offence (s.21); the child's identity is protected (s.23); medical examination
// (s.27); Childline 1098 and the Child Welfare Committee for care and protection.
const pocso: FigureDef = {
  id: "pocso-reporting-flow",
  title: "When a child discloses abuse: POCSO steps",
  viewBox: "0 0 280 346",
  summary: "Steps when a child discloses or you suspect sexual abuse: listen calmly without questioning in detail or promising secrecy, make the child safe, tell your supervisor the same day, report to the police as the law requires, and connect the child to Childline 1098 and care.",
  art: (
    <g>
      <Box x={8} y={8} w={264} h={32} tone="n" text="a child tells you, or you suspect" size={9.5} />
      <Arrow x1={140} y1={40} x2={140} y2={54} tone="grey" size={5} />
      <Box x={8} y={56} w={264} h={50} tone="b" text={["listen calmly and believe; write their", "exact words; no detailed questions;", "never promise to keep it secret"]} size={9.5} />
      <Arrow x1={140} y1={106} x2={140} y2={120} tone="grey" size={5} />
      <Box x={8} y={122} w={170} h={36} tone="a" text="in danger right now?" size={9.5} />
      <Arrow x1={178} y1={140} x2={196} y2={140} tone="red" size={5} />
      <Box x={198} y={122} w={74} h={36} tone="c" text={["yes: 112"]} size={9.5} />
      <Arrow x1={93} y1={158} x2={93} y2={172} tone="grey" size={5} />
      <Box x={8} y={174} w={264} h={36} tone="a" text="tell your supervisor the same day" size={9.5} />
      <Arrow x1={140} y1={210} x2={140} y2={224} tone="grey" size={5} />
      <Box x={8} y={226} w={264} h={44} tone="e" text={["report to the police or the Special", "Juvenile Police Unit: it is the law"]} size={9.5} />
      <Arrow x1={140} y1={270} x2={140} y2={284} tone="grey" size={5} />
      <Box x={8} y={286} w={264} h={50} tone="d" text={["care: Childline 1098, medical care,", "Child Welfare Committee, counselling"]} size={9.5} />
    </g>
  ),
  labels: [
    L("start", "Disclosure or suspicion", 8, 24, "Children often tell in pieces, test the adult first, or show it through behaviour, play or drawings. A suspicion is enough to act; you do not need proof."),
    L("listen", "Listen, do not investigate", 8, 81, "Stay calm, thank them for telling, say it is not their fault. Do not ask leading or repeated questions; that is the police and court's job and can harm the case. Write down their exact words, the date and time."),
    L("danger", "Immediate safety", 8, 140, "If the child is at risk tonight, for example the abuser lives at home, call 112 and your supervisor at once."),
    L("super", "Supervisor, same day", 272, 192, "Tell your supervising psychiatrist or the institution's lead the same day. They help you report, but your own duty to report remains."),
    L("report", "Mandatory report", 272, 248, "Under POCSO anyone who knows or suspects sexual abuse of a child must report it to the police or the Special Juvenile Police Unit. Not reporting is itself an offence. The child's name and identity must never be made public."),
    L("care", "Care and support", 272, 311, "Childline 1098 works all day. The Child Welfare Committee decides on care and protection, a doctor gives medical care, and the child needs ongoing support. Keep seeing the child kindly; do not make them retell the story."),
  ],
};

/* ---------- 6. personality disorder clusters ---------- */
// Checked: DSM-5-TR clusters A (paranoid, schizoid, schizotypal), B (antisocial, borderline, histrionic, narcissistic) and
// C (avoidant, dependent, obsessive-compulsive); ICD-11 6D10 personality disorder by severity with trait domain qualifiers
// and a borderline pattern specifier.
const PCOL = [4, 99, 194];
const CL: [string[], string[][]][] = [
  [["A: odd,", "eccentric"], [["paranoid"], ["schizoid"], ["schizotypal"]]],
  [["B: dramatic,", "erratic"], [["antisocial"], ["borderline"], ["histrionic"], ["narcissistic"]]],
  [["C: anxious,", "fearful"], [["avoidant"], ["dependent"], ["obsessive", "compulsive"]]],
];
const pdClusters: FigureDef = {
  id: "pd-clusters",
  title: "Personality disorders in three clusters",
  viewBox: "0 0 290 266",
  summary: "The ten personality disorders grouped into three clusters, odd and eccentric, dramatic and erratic, anxious and fearful, with the newer approach that rates one personality disorder by severity and its main traits.",
  art: (
    <g>
      {CL.map(([head, items], c) => (
        <g key={c}>
          <Box x={PCOL[c]} y={8} w={92} h={40} tone={(["d", "c", "a"] as const)[c]} text={head} size={10} />
          {items.map((t, i) => (
            <Box key={i} x={PCOL[c] + 4} y={56 + i * 36} w={84} h={t.length > 1 ? 32 : 30} tone="n" text={t} size={9.5} thin />
          ))}
        </g>
      ))}
      <Box x={4} y={208} w={282} h={50} tone="b" text={["newer way: one personality disorder,", "mild, moderate or severe, with its main traits"]} size={9.5} />
    </g>
  ),
  labels: [
    L("a", "Cluster A", 4, 28, "Odd or eccentric: suspicion of others (paranoid), little wish for closeness (schizoid), odd beliefs and speech with social anxiety (schizotypal). Schizotypal is grouped with the schizophrenia spectrum in ICD-11."),
    L("b", "Cluster B", 145, 194, "Dramatic, emotional or erratic: disregard for others' rights (antisocial), unstable relationships, self-image and mood with self-harm (borderline), attention seeking (histrionic), grandiosity and need for admiration (narcissistic)."),
    L("c", "Cluster C", 286, 28, "Anxious or fearful: avoids people for fear of rejection (avoidant), needs others to decide and fears being alone (dependent), rigid perfectionism and control (obsessive-compulsive, which is not the same as OCD)."),
    L("bpd", "Borderline: ask about risk", 145, 92, "Self-harm and suicide attempts are common. Dialectical behaviour therapy and steady, predictable care help; diagnosis needs a long-standing pattern, not one crisis."),
    L("icd", "Severity and traits", 4, 233, "ICD-11 drops the separate types for one personality disorder graded mild, moderate or severe, described by trait domains such as negative affectivity, detachment, dissociality, disinhibition and anankastia, with a borderline pattern option."),
    L("care", "Use with care", 286, 240, "These patterns start by early adulthood and show across settings. Avoid the diagnosis in teenagers mid-crisis, and never use it as a label for a 'difficult' patient."),
  ],
};

/* ---------- 7. delirium, dementia or depression ---------- */
// Checked: delirium: acute onset, fluctuating, inattention, a medical cause; dementia: insidious, progressive, attention
// preserved early; depression in older people: weeks, low mood, effortful "don't know" answers, improves with treatment
// (DSM-5-TR; NICE CG103 and NG97).
const PANEL = (i: number) => 10 + i * 96;
const PX = (u: number) => 30 + u * 128;
const PY = (i: number, c: number) => PANEL(i) + 14 + (1 - c) * 58;
const DEL = (u: number) => (u < 0.2 ? 0.9 : u > 0.82 ? 0.85 : 0.45 + 0.22 * Math.sin((u - 0.2) * 34));
const DEM = (u: number) => 0.92 - 0.72 * u;
const DEP = (u: number) => (u < 0.25 ? 0.88 : u < 0.4 ? 0.88 - (u - 0.25) * 2.6 : u < 0.7 ? 0.5 : Math.min(0.85, 0.5 + (u - 0.7) * 1.8));
const PANELS: [string, string, (u: number) => number, string[]][] = [
  ["delirium", "hours to days", DEL, ["attention lost", "worse at night", "a medical cause"]],
  ["dementia", "months to years", DEM, ["memory first", "alert, attentive", "slow, steady"]],
  ["depression", "weeks", DEP, ["low mood first", "'don't know' replies", "lifts with care"]],
];
const ddd: FigureDef = {
  id: "delirium-dementia-depression",
  title: "Delirium, dementia or depression?",
  viewBox: "0 0 290 300",
  summary: "Thinking and memory over time in three conditions that confuse older people: delirium falls suddenly and swings through the day, dementia declines slowly over years, and depression dips over weeks and lifts with treatment.",
  art: (
    <g>
      {PANELS.map(([name, span, fn, notes], i) => (
        <g key={name}>
          <rect x={4} y={PANEL(i)} width={282} height={88} rx={8} className={`${FILL.n} stroke-foreground`} strokeWidth={1.2} />
          <T x={12} y={PANEL(i) + 13} size={10} anchor="start" bold>{name}</T>
          <Line x1={PX(0)} y1={PY(i, 0)} x2={PX(1)} y2={PY(i, 0)} w={1} />
          <Line x1={PX(0)} y1={PY(i, 0)} x2={PX(0)} y2={PY(i, 1)} w={1} />
          <P d={plot(fn, 0, 1, PX, (c) => PY(i, c), 120)} tone={i === 0 ? "red" : i === 1 ? "ink" : "acc"} w={2.4} dash={i === 0} />
          <T x={PX(0.5)} y={PY(i, 0) + 10} size={9} muted>{span}</T>
          {notes.map((t, k) => (
            <T key={k} x={168} y={PANEL(i) + 34 + k * 16} size={9.5} anchor="start">{t}</T>
          ))}
        </g>
      ))}
    </g>
  ),
  labels: [
    L("del", "Delirium", PX(0.4), PY(0, DEL(0.4)), "Starts over hours or days and swings through the day, often worse at night. The core sign is poor attention. Always a medical emergency with a cause: infection, dehydration, medicines, alcohol withdrawal, low sugar or sodium."),
    L("dem", "Dementia", PX(0.6), PY(1, DEM(0.6)), "Starts so slowly that families date it only roughly, and declines over years. Attention and alertness are kept until late, except in Lewy body dementia, where attention and alertness swing early, much like delirium. Memory for recent events usually goes first."),
    L("dep", "Depression in an older person", PX(0.55), PY(2, DEP(0.55)), "Develops over weeks, with low mood, poor sleep and slowness first. Answers are often 'I don't know' with little effort, and the person complains of poor memory. It improves with treatment, so it must not be missed."),
    L("overlap", "They overlap", 286, PANEL(1) + 44, "Delirium on top of dementia is very common, and depression can be the first sign of dementia. Ask the family exactly when and how fast things changed: the time course is the strongest clue."),
    L("screen", "Test attention first", 286, PANEL(0) + 44, "Months of the year backwards or serial sevens. If attention fails, think delirium and tell the doctor at once, before any memory testing."),
  ],
};

export const CLINICAL: FigureDef[] = [milestones, mse, risk, mhcaFlow, pocso, pdClusters, ddd];
