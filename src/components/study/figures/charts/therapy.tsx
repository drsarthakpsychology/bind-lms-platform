import type { FigureDef } from "../types";
import { Arrow, Axes, Box, FILL, L, Line, P, T, polar } from "./kit";
import { smooth } from "./course";
import { fz } from "../text-size";

/**
 * Therapy and formulation pictures: the CBT five areas, the 5 Ps, attachment,
 * the panic and OCD cycles, the window of tolerance and the defence ladder.
 * Each one carries a worked example in the drawing, so it teaches rather than
 * decorates. Meaning is in words and position, never colour alone.
 */

/* ---------- 1. hot cross bun ---------- */
// Checked: the five areas (hot cross bun) model: situation or environment around four linked parts, thoughts, emotions,
// body sensations and behaviour (Padesky and Mooney; Greenberger and Padesky).
const HC = { x: 135, y: 150 };
const HR = 86;
const QUAD: [number, number, string[]][] = [
  [-46, -32, ["'I will fail", "and they'll be", "ashamed of me'"]],
  [46, -32, ["anxious,", "ashamed"]],
  [46, 40, ["racing heart,", "no appetite"]],
  [-46, 40, ["stays in bed,", "skips revision"]],
];
const QNAME = ["thoughts", "feelings", "body", "behaviour"];
const outerArrow = (a: number) => {
  const [x1, y1] = polar(HC.x, HC.y, HR + 10, a - 18);
  const [x2, y2] = polar(HC.x, HC.y, HR + 10, a + 18);
  const [cx, cy] = polar(HC.x, HC.y, HR + 24, a);
  return <Arrow key={a} x1={x1} y1={y1} x2={x2} y2={y2} cx={cx} cy={cy} both tone="grey" size={5} />;
};
const hotCrossBun: FigureDef = {
  id: "cbt-hot-cross-bun",
  title: "The CBT five areas: the hot cross bun",
  viewBox: "0 0 270 268",
  summary: "The CBT five areas model, drawn as a hot cross bun: a situation around four linked parts, thoughts, feelings, body sensations and behaviour, each one feeding the others, with a student's exam worry as the example.",
  art: (
    <g>
      <rect x={6} y={6} width={258} height={256} rx={10} className={`${FILL.d} stroke-foreground`} strokeWidth={1.5} />
      <T x={135} y={24} size={10} bold>Situation: results come out tomorrow</T>
      <circle cx={HC.x} cy={HC.y} r={HR} className={`${FILL.n} stroke-foreground`} strokeWidth={1.8} />
      <Line x1={HC.x} y1={HC.y - HR} x2={HC.x} y2={HC.y + HR} w={1.8} />
      <Line x1={HC.x - HR} y1={HC.y} x2={HC.x + HR} y2={HC.y} w={1.8} />
      {QUAD.map(([dx, dy, lines], i) => (
        <g key={i}>
          <T x={HC.x + dx} y={HC.y + dy - 16 + (i > 1 ? -2 : 0)} size={9} muted bold>{QNAME[i]}</T>
          {lines.map((t, k) => (
            <T key={k} x={HC.x + dx} y={HC.y + dy + k * 12} size={9.5}>{t}</T>
          ))}
        </g>
      ))}
      {[0, 90, 180, 270].map(outerArrow)}
    </g>
  ),
  labels: [
    L("sit", "Situation", 6, 40, "Where, when and with whom. Life events, family pressure and culture sit here too: in a joint family the 'situation' may be a whole household waiting for the results."),
    L("thought", "Thoughts", ...polar(HC.x, HC.y, HR, 300), "What went through the mind, including images and predictions. CBT asks the person to catch these and test them, not to argue them away."),
    L("feel", "Feelings", ...polar(HC.x, HC.y, HR, 60), "Emotions, each named in one word and rated 0 to 100. Many people describe feelings as body complaints first ('ghabrahat', heaviness), so ask both ways."),
    L("body", "Body sensations", ...polar(HC.x, HC.y, HR, 120), "What the body did: heart, stomach, sleep, appetite, tension. Body sensations can be read as danger and push anxious thoughts further."),
    L("act", "Behaviour", ...polar(HC.x, HC.y, HR, 240), "What the person did or stopped doing. Avoidance brings short relief and keeps the problem going, so this is often the easiest place to start change."),
    L("links", "Every part feeds the others", HC.x, HC.y - HR - 18, "The arrows go both ways: change any one part and the others shift. Drawing this with the person, in their words, is often the first piece of CBT formulation."),
  ],
};

/* ---------- 2. the 5 Ps formulation ---------- */
// Checked: the five Ps formulation (presenting, predisposing, precipitating, perpetuating, protective) as used in
// psychiatric and psychological case formulation (Macneil and colleagues; Royal College of Psychiatrists teaching).
const fivePs: FigureDef = {
  id: "formulation-5ps",
  title: "The 5 Ps formulation, filled in",
  viewBox: "0 0 280 316",
  summary: "A 5 Ps formulation as a picture: predisposing factors from before, a precipitating trigger, the presenting problem now, perpetuating factors that keep it going in a loop, and protective factors that support recovery, with a student's depression as the example.",
  art: (
    <g>
      <T x={10} y={16} size={9} anchor="start" muted bold>before</T>
      <Box x={8} y={22} w={264} h={40} tone="d" text={["mother's depression; strict, high", "pressure schooling; shy as a child"]} size={9.5} />
      <Arrow x1={140} y1={62} x2={140} y2={80} tone="grey" size={5} />
      <T x={10} y={88} size={9} anchor="start" muted bold>trigger</T>
      <Box x={8} y={94} w={264} h={36} tone="a" text={["failed one paper; friend moved away"]} size={9.5} />
      <Arrow x1={140} y1={130} x2={140} y2={148} tone="grey" size={5} />
      <T x={10} y={156} size={9} anchor="start" muted bold>now</T>
      <Box x={8} y={162} w={264} h={44} tone="b" text={["low mood for 6 weeks, poor sleep,", "skipping college, 'I am a burden'"]} size={9.5} />
      <T x={10} y={228} size={9} anchor="start" muted bold>keeps it going</T>
      <Box x={8} y={234} w={128} h={66} tone="c" text={["stays in bed;", "parents scold;", "hides it"]} size={9.5} />
      <T x={146} y={228} size={9} anchor="start" muted bold>helps</T>
      <Box x={144} y={234} w={128} h={66} tone="n" text={["close to sister;", "likes music;", "came for help"]} size={9.5} />
      <Arrow x1={112} y1={234} x2={112} y2={208} cx={98} cy={220} tone="red" both size={5} />
      <Arrow x1={208} y1={234} x2={208} y2={208} tone="ink" size={5} />
    </g>
  ),
  labels: [
    L("predis", "Predisposing", 8, 42, "What made the person vulnerable long before: genes and family history, early experiences, temperament, chronic illness. They explain 'why this person', not 'why now'."),
    L("precip", "Precipitating", 8, 112, "The triggers just before onset: a loss, an exam, a move, a medical illness, starting or stopping a substance. They answer 'why now'."),
    L("present", "Presenting problem", 272, 184, "The difficulty today in the person's and family's words, with how long and how severe. Include risk: here 'I am a burden' calls for a direct question about suicidal thoughts."),
    L("perpet", "Perpetuating", 8, 280, "What keeps it going, often in a loop with the problem: avoidance, family criticism, secrecy, substance use, poor sleep. Therapy targets these first, because they can change."),
    L("protect", "Protective", 272, 268, "Strengths and supports: a trusted person, interests, faith, a job or course to return to, and help-seeking itself. Name them to the person; they are part of the plan."),
  ],
};

/* ---------- 3. attachment styles ---------- */
// Checked: two-dimension model of adult attachment (anxiety and avoidance; Bartholomew and Horowitz; Brennan and
// colleagues) with the corresponding infant Strange Situation patterns (Ainsworth A, B, C; Main and Solomon D).
const AC = { x: 150, y: 128 };
const attachment: FigureDef = {
  id: "attachment-styles",
  title: "Attachment styles: two questions, four patterns",
  viewBox: "0 0 280 268",
  summary: "Attachment drawn on two axes, worry about closeness and avoidance of closeness, giving four patterns: secure, anxious, avoidant and fearful, each with its matching infant pattern.",
  art: (
    <g>
      <rect x={40} y={20} width={110} height={108} className={FILL.a} />
      <rect x={150} y={20} width={110} height={108} className={FILL.c} />
      <rect x={40} y={128} width={110} height={108} className={FILL.b} />
      <rect x={150} y={128} width={110} height={108} className={FILL.d} />
      <rect x={40} y={20} width={220} height={216} className="fill-none stroke-foreground" strokeWidth={1.5} />
      <Line x1={AC.x} y1={20} x2={AC.x} y2={236} />
      <Line x1={40} y1={AC.y} x2={260} y2={AC.y} />
      <T x={95} y={66} size={10.5} bold>anxious</T>
      <T x={95} y={82} size={9} muted>child: resistant</T>
      <T x={205} y={66} size={10.5} bold>fearful</T>
      <T x={205} y={82} size={9} muted>child: disorganised</T>
      <T x={95} y={176} size={10.5} bold>secure</T>
      <T x={95} y={192} size={9} muted>child: secure</T>
      <T x={205} y={176} size={10.5} bold>avoidant</T>
      <T x={205} y={192} size={9} muted>child: avoidant</T>
      <Axes x={40} y={236} w={228} h={224} />
      <T x={150} y={252} size={9} muted>avoids closeness: low to high</T>
      <text x={26} y={128} textAnchor="middle" style={fz(9)} className="fill-muted-foreground" transform="rotate(-90 26 128)">worries about closeness: low to high</text>
    </g>
  ),
  labels: [
    L("secure", "Secure", 95, 160, "Comfortable with closeness and with being alone. As infants they protest at separation, seek the carer on return and settle quickly. A sensitive, responsive carer is the usual root."),
    L("anxious", "Anxious (preoccupied)", 95, 50, "Wants closeness but fears being left, so watches the relationship closely. As infants: very upset at separation and hard to settle, clinging and angry at once (resistant or ambivalent)."),
    L("avoidant", "Avoidant (dismissing)", 205, 160, "Values independence and plays down needs. As infants: little visible distress at separation and turning away on return, though their heart rate shows stress."),
    L("fearful", "Fearful (disorganised)", 205, 50, "Wants closeness and fears it at once. As infants: odd, frozen or contradictory behaviour on reunion, often where the carer was frightening or frightened, for example with abuse or unresolved loss."),
    L("change", "Styles can change", AC.x, AC.y, "These are patterns, not diagnoses. A safe relationship, including a steady therapy relationship, can move a person toward security. Use them to understand, never to label a family."),
  ],
};

/* ---------- 4. the panic cycle ---------- */
// Checked: Clark's (1986) cognitive model of panic: trigger, perceived threat, apprehension, body sensations, catastrophic
// misinterpretation, back to threat; safety behaviours maintain it.
const PC = { x: 140, y: 152 };
const PR = 88;
const PNODE: [number, string[], keyof typeof FILL][] = [
  [0, ["feels in danger"], "c"],
  [90, ["anxiety", "rises"], "a"],
  [180, ["heart races,", "dizzy, breathless"], "a"],
  [270, ["'I'm having", "a heart attack'"], "c"],
];
const panic: FigureDef = {
  id: "panic-cycle",
  title: "The panic cycle",
  viewBox: "0 0 280 284",
  summary: "The cognitive cycle of panic: a trigger brings a sense of danger, anxiety rises, the body reacts, the sensations are read as a catastrophe, which feeds the danger, while safety behaviours stop the person learning that the catastrophe does not happen.",
  art: (
    <g>
      <Box x={4} y={6} w={86} h={30} tone="d" text={["crowded metro"]} size={9.5} />
      <Arrow x1={90} y1={22} x2={100} y2={PC.y - PR - 4} tone="grey" size={5} />
      {PNODE.map(([a, lines, tone]) => {
        const [x, y] = polar(PC.x, PC.y, PR, a);
        return <Box key={a} x={x - 48} y={y - 19} w={96} h={38} tone={tone} text={lines} size={9.5} />;
      })}
      {[0, 90, 180, 270].map((a) => {
        const [x1, y1] = polar(PC.x, PC.y, PR, a + 30);
        const [x2, y2] = polar(PC.x, PC.y, PR, a + 60);
        const [cx, cy] = polar(PC.x, PC.y, PR + 26, a + 45);
        return <Arrow key={a} x1={x1} y1={y1} x2={x2} y2={y2} cx={cx} cy={cy} w={2} />;
      })}
      <Box x={PC.x - 40} y={PC.y - 22} w={80} h={44} tone="n" dash text={["sits down,", "leaves, holds on"]} size={9} />
    </g>
  ),
  labels: [
    L("trigger", "Trigger", 4, 21, "A place, a thought or a body sensation such as a skipped beat. Later in panic disorder the attacks seem to come out of the blue, because the trigger is inside the body."),
    L("threat", "Sense of danger", PC.x + 48, PC.y - PR, "A feeling that something terrible is about to happen."),
    L("anx", "Anxiety rises", PC.x + PR + 48, PC.y, "Adrenaline is released: the normal alarm response."),
    L("sens", "Body sensations", PC.x + 48, PC.y + PR, "Pounding heart, breathlessness, dizziness, tingling, chest tightness. These are real and frightening, but harmless."),
    L("cat", "Catastrophic reading", PC.x - PR - 48, PC.y, "The key step: sensations are read as dying, collapsing or going mad. That raises the danger, so the cycle spins faster. CBT tests this reading with the person, after medical causes have been checked."),
    L("safety", "Safety behaviours", PC.x + 20, PC.y + 22, "Sitting down, holding on, leaving, carrying water or a pill. They feel protective but stop the person learning that the feared disaster does not happen. Therapy drops them step by step."),
  ],
};

/* ---------- 5. OCD: ritual versus exposure ---------- */
// Checked: the anxiety reduction model of exposure and response prevention: compulsions bring quick relief that reinforces
// them; staying with the obsession without the ritual lets anxiety fall by itself, and less with each repeat (NICE CG31).
const OX = (t: number) => 40 + t * 4;
const OY = (a: number) => 200 - a * 17;
const RIT: [number, number][] = [[0, 1], [4, 6], [8, 8.2], [10, 8.4], [12, 2.4], [16, 1.8], [22, 2], [27, 6.5], [30, 8.3], [32, 8.4], [34, 2.5], [38, 1.8], [44, 2], [49, 6.6], [52, 8.4], [54, 8.5], [56, 2.5], [60, 2]];
const ERP: [number, number][] = [[0, 1], [5, 6.2], [10, 8], [16, 8.1], [24, 7], [34, 5.2], [44, 3.6], [52, 2.9], [60, 2.5]];
const LATER: [number, number][] = [[0, 1], [5, 4.4], [10, 5.4], [18, 4.2], [28, 2.6], [40, 1.7], [60, 1.2]];
const ocd: FigureDef = {
  id: "ocd-ritual-vs-exposure",
  title: "OCD: why rituals keep it going, and how exposure works",
  viewBox: "0 0 300 236",
  summary: "Anxiety over an hour in OCD: a ritual brings quick relief, but the urge comes back again and again; staying with the fear without the ritual, anxiety peaks and then falls by itself; on later practice the peak is lower and falls faster.",
  art: (
    <g>
      <P d={smooth(RIT.map(([t, a]) => [OX(t), OY(a)]))} tone="red" w={2.2} dash />
      <P d={smooth(ERP.map(([t, a]) => [OX(t), OY(a)]))} tone="acc" w={2.8} />
      <P d={smooth(LATER.map(([t, a]) => [OX(t), OY(a)]))} tone="grey" w={2.2} />
      <Axes x={40} y={200} w={248} h={180} xl="minutes" yl="anxiety, 0 to 10" />
      {[0, 15, 30, 45, 60].map((t) => (
        <T key={t} x={OX(t)} y={212} size={9} muted>{`${t}`}</T>
      ))}
      <T x={OX(14)} y={26} size={9} anchor="start" muted>dashed: doing the ritual</T>
      <T x={OX(14)} y={37} size={9} anchor="start" muted>thick: exposure, no ritual</T>
      <T x={OX(14)} y={48} size={9} anchor="start" muted>thin: a later practice</T>
    </g>
  ),
  labels: [
    L("obs", "Obsession and rising anxiety", OX(4), OY(6), "An unwanted thought, image or urge, such as 'my hands are dirty and I will make my family ill'. Anxiety climbs fast."),
    L("relief", "Ritual brings quick relief", OX(12), OY(2.4), "Washing, checking, praying or asking for reassurance drops anxiety within minutes. That relief teaches the brain the ritual is needed."),
    L("back", "The urge comes back", OX(30), OY(8.3), "Relief does not last. The next doubt starts the loop again, and rituals take longer each time. Family members who answer reassurance questions are often pulled into it."),
    L("peak", "Exposure: stay with it", OX(16), OY(8.1), "In exposure and response prevention the person meets the fear on purpose, step by step, and does not do the ritual. Anxiety peaks, which is expected and safe."),
    L("falls", "Anxiety falls by itself", OX(46), OY(3.4), "Without the ritual, anxiety settles on its own. The person learns the feared outcome does not happen and that they can bear the feeling."),
    L("later", "Lower each time", OX(10), OY(5.4), "With repeated practice the peak is lower and passes sooner. This is why practice between sessions matters as much as the session itself."),
  ],
};

/* ---------- 6. window of tolerance ---------- */
// Checked: Siegel's window of tolerance; hyperarousal and hypoarousal outside it; trauma can narrow the window and
// stabilisation and grounding widen it (trauma-informed care teaching).
const WX = (t: number) => 30 + t * 2.5;
const UP = (t: number) => (t < 50 ? 96 : t > 70 ? 66 : 96 - ((t - 50) / 20) * 30);
const LO = (t: number) => (t < 50 ? 136 : t > 70 ? 166 : 136 + ((t - 50) / 20) * 30);
const band = (f: (t: number) => number, edge: number) => {
  const pts = Array.from({ length: 21 }, (_, i) => i * 5).map((t) => `${WX(t)},${f(t)}`);
  return `M${WX(0)},${edge} L${pts.join(" L")} L${WX(100)},${edge} Z`;
};
const AROUSAL: [number, number][] = [[0, 116], [8, 112], [14, 72], [18, 56], [24, 70], [30, 150], [36, 184], [42, 162], [48, 118], [56, 116], [66, 114], [76, 100], [82, 78], [88, 104], [94, 118], [100, 116]];
const windowTol: FigureDef = {
  id: "window-of-tolerance",
  title: "The window of tolerance",
  viewBox: "0 0 300 226",
  summary: "Arousal over time with the window of tolerance in the middle: after trauma the window is narrow, so a reminder throws the person into hyperarousal and then a crash into shutdown; grounding brings them back, and with therapy the window widens so the same reminder can be held.",
  art: (
    <g>
      <path d={band(UP, 26)} className={FILL.c} />
      <path d={band(LO, 206)} className={FILL.a} />
      <path d={`M${WX(0)},${UP(0)} ${Array.from({ length: 21 }, (_, i) => i * 5).map((t) => `L${WX(t)},${UP(t)}`).join(" ")} ${Array.from({ length: 21 }, (_, i) => 100 - i * 5).map((t) => `L${WX(t)},${LO(t)}`).join(" ")} Z`} className={FILL.b} />
      <P d={Array.from({ length: 21 }, (_, i) => i * 5).map((t, i) => `${i ? "L" : "M"}${WX(t)},${UP(t)}`).join(" ")} w={1.2} />
      <P d={Array.from({ length: 21 }, (_, i) => i * 5).map((t, i) => `${i ? "L" : "M"}${WX(t)},${LO(t)}`).join(" ")} w={1.2} />
      <P d={smooth(AROUSAL.map(([t, y]) => [WX(t), y]))} tone="ink" w={2.6} />
      <T x={WX(100) - 4} y={40} size={9} anchor="end" muted>too much: hyperarousal</T>
      <T x={WX(0) + 4} y={131} size={9} anchor="start" muted>window</T>
      <T x={WX(0) + 4} y={200} size={9} anchor="start" muted>too little: hypoarousal</T>
      <Line x1={WX(12)} y1={52} x2={WX(12)} y2={206} tone="grey" dash w={1} />
      <Line x1={WX(80)} y1={52} x2={WX(80)} y2={206} tone="grey" dash w={1} />
      <T x={WX(12)} y={220} size={9} muted>reminder</T>
      <T x={WX(80)} y={220} size={9} muted>same reminder</T>
    </g>
  ),
  labels: [
    L("window", "Window of tolerance", WX(60), 116, "The zone where a person can feel strong emotion and still think, talk and stay present. Therapy, and learning, happen here."),
    L("hyper", "Hyperarousal", WX(18), 56, "Above the window: panic, rage, racing thoughts, flashbacks, feeling unsafe. Fight or flight."),
    L("hypo", "Hypoarousal", WX(36), 184, "Below the window: numb, blank, frozen, far away, cannot speak or move. This shutdown can look like calm or 'not caring', so watch for a fixed stare or a flat voice."),
    L("ground", "Grounding brings them back", WX(44), 140, "Slow breathing, naming five things in the room, feet on the floor, a cold drink: simple steps back into the window. Pause the history taking until the person is back."),
    L("narrow", "Narrow after trauma", WX(30), UP(30), "Trauma, especially repeated or early trauma, leaves a narrow window: small reminders tip the person out of it. Do not push for trauma details in a first meeting."),
    L("wider", "Wider with therapy", WX(88), LO(88), "Stabilisation, a safe relationship and skills widen the window, so later the same reminder can be felt and talked about without tipping over."),
  ],
};

/* ---------- 7. defence mechanisms, from immature to mature ---------- */
// Checked: Vaillant's hierarchy of defences (psychotic, immature, neurotic, mature) and the DSM-IV defensive functioning
// scale.
const DROW = (i: number) => 26 + i * 64;
const LEVELS: [string, string[], keyof typeof FILL][] = [
  ["mature", ["humour, sublimation,", "altruism, suppression"], "b"],
  ["neurotic", ["repression, displacement,", "reaction formation"], "a"],
  ["immature", ["projection, acting out,", "passive aggression"], "c"],
  ["psychotic", ["denial of reality,", "delusional projection"], "d"],
];
const defences: FigureDef = {
  id: "defence-levels",
  title: "Defence mechanisms, from least to most mature",
  viewBox: "0 0 280 290",
  summary: "Defence mechanisms arranged in four levels, from psychotic defences that distort reality, through immature and neurotic defences, up to mature defences that deal with feelings in healthy ways.",
  art: (
    <g>
      <Arrow x1={14} y1={276} x2={14} y2={24} tone="grey" size={6} />
      <text x={10} y={150} textAnchor="middle" style={fz(9)} className="fill-muted-foreground" transform="rotate(-90 10 150)">more adaptive</text>
      {LEVELS.map(([name, ex, tone], i) => (
        <g key={name}>
          <Box x={28} y={DROW(i)} w={74} h={52} tone={tone} text={name} size={10} />
          <Box x={108} y={DROW(i)} w={166} h={52} tone="n" text={ex} size={9.5} />
        </g>
      ))}
    </g>
  ),
  labels: [
    L("mature", "Mature", 28, DROW(0) + 26, "Feelings are faced and used well: a joke that eases tension, turning anger into sport or art, helping others, choosing to set a worry aside until later. Common in healthy adults."),
    L("neurotic", "Neurotic", 28, DROW(1) + 26, "Feelings are kept from awareness or moved elsewhere: forgetting a painful event, shouting at a younger brother after a scolding by the boss, being over-sweet to someone you resent. Common in everyone under stress."),
    L("immature", "Immature", 28, DROW(2) + 26, "Feelings are put onto others or acted out: blaming others for one's own anger, acting on feelings at once, such as fights or other sudden harmful acts, sulking instead of saying no. Self-harm is first a sign of distress and risk; ask about it directly. Splitting, seeing people as all good or all bad, belongs near here and is common in borderline personality."),
    L("psychotic", "Psychotic", 274, DROW(3) + 26, "Reality itself is bent: denying an obvious fact, or turning an unbearable feeling into a fixed false belief. Seen in psychosis and in severe stress."),
    L("use", "How to use it", 274, DROW(2) + 26, "Notice the defence and the feeling it protects, not the person's 'level'. Name it gently, with an example from what the person said, and only once trust is built."),
  ],
};

export const THERAPY: FigureDef[] = [hotCrossBun, fivePs, attachment, panic, ocd, windowTol, defences];
