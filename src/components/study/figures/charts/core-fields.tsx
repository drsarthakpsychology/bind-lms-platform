import type { FigureDef } from "../types";
import { Arrow, Axes, Box, FILL, L, Line, P, T } from "./kit";
import { fz } from "../text-size";

/* Core psychology fields: the spike, stage ladders, attribution and emotion theories, and the five sheaths. */

/* ---------- 1. The action potential ---------- */
// Checked: resting potential about -70 mV, threshold about -55 mV, peak about +30 to +40 mV, brief undershoot below rest
// (standard neurophysiology; Hodgkin and Huxley 1952).
const AY = (mv: number) => 30 + (40 - mv) * 1.25; // +40 mV at y 30, -80 mV at y 180
const AP_PATH = `M44,${AY(-70)} L96,${AY(-70)} Q110,${AY(-70)} 116,${AY(-55)} L126,${AY(35)} Q130,${AY(38)} 134,${AY(30)} L150,${AY(-70)} Q156,${AY(-80)} 168,${AY(-77)} Q190,${AY(-72)} 214,${AY(-70)} L266,${AY(-70)}`;
const actionPotential: FigureDef = {
  id: "action-potential",
  title: "One action potential",
  viewBox: "0 0 280 214",
  summary: "The voltage inside a neuron over a few milliseconds: resting near minus 70, rising to threshold, shooting up as sodium enters, falling as potassium leaves, dipping below rest, then settling.",
  art: (
    <g>
      <Axes x={44} y={190} w={228} h={170} xl="time (a few milliseconds)" yl="voltage inside (mV)" xlGap={18} ylGap={30} />
      <Line x1={44} y1={AY(-55)} x2={266} y2={AY(-55)} tone="grey" dash w={1} />
      <Line x1={44} y1={AY(0)} x2={266} y2={AY(0)} tone="grey" w={0.8} />
      <rect x={126} y={40} width={42} height={142} className={FILL.d} opacity={0.6} />
      <T x={40} y={AY(30) + 3} size={9} anchor="end" muted>+30</T>
      <T x={40} y={AY(0) + 3} size={9} anchor="end" muted>0</T>
      <T x={40} y={AY(-55) + 3} size={9} anchor="end" muted>-55</T>
      <T x={40} y={AY(-70) + 8} size={9} anchor="end" muted>-70</T>
      <P d={AP_PATH} tone="acc" w={2.6} draw />
    </g>
  ),
  labels: [
    L("rest", "Resting potential", 70, AY(-70), "About minus 70 mV. The sodium potassium pump keeps the inside negative, with more potassium inside and more sodium outside."),
    L("threshold", "Threshold", 112, AY(-60), "About minus 55 mV. Inputs add up to this point at the axon hillock, and voltage gated sodium channels open. Below it nothing travels."),
    L("depol", "Depolarisation: sodium in", 121, AY(0), "Sodium rushes in and the inside swings positive within a fraction of a millisecond. The spike is all or none: it is the same size every time."),
    L("repol", "Repolarisation: potassium out", 142, AY(-30), "Sodium channels shut and potassium channels open. Potassium flows out and the inside turns negative again."),
    L("hyper", "Hyperpolarisation", 162, AY(-78), "A brief dip below resting while the slow potassium channels close. Firing is harder for a moment."),
    L("refractory", "Refractory period", 147, 46, "The shaded time. At first no new spike is possible at all (absolute); then only a stronger input can fire one (relative). This caps how fast a neuron can fire and keeps spikes moving one way."),
  ],
};

/* ---------- 2. Erikson's eight stages as a ladder ---------- */
// Checked: Erikson (1950, 1963) eight psychosocial stages, their crises and basic virtues (hope, will, purpose, competence,
// fidelity, love, care, wisdom); ages are approximate.
const EROW = (i: number) => 14 + i * 38;
const ERIKSON: [string, string, string, string, string][] = [
  ["integrity", "65 on", "Integrity or despair", "Wisdom", "Looking back on life with acceptance rather than regret. Life review and reminiscence help here."],
  ["generativity", "40 to 65", "Generativity or stagnation", "Care", "Giving to the next generation through children, work, mentoring or community; failing that, self-absorption."],
  ["intimacy", "18 to 40", "Intimacy or isolation", "Love", "Forming close, committed bonds without losing one's identity."],
  ["identity", "12 to 18", "Identity or role confusion", "Fidelity", "Working out who one is and where one is going: career, values, beliefs. Marcia's identity statuses grew from this stage."],
  ["industry", "6 to 12", "Industry or inferiority", "Competence", "School years: pride in learning skills and finishing tasks, or a sense of being no good."],
  ["initiative", "3 to 6", "Initiative or guilt", "Purpose", "Planning games and trying things; heavy scolding for trying leaves guilt."],
  ["autonomy", "1 to 3", "Autonomy or shame and doubt", "Will", "Toilet training, feeding oneself, saying 'no': a sense of control over one's own body and choices."],
  ["trust", "0 to 1", "Trust or mistrust", "Hope", "Reliable, warm care teaches the baby that the world is safe and needs will be met."],
];
const eriksonLadder: FigureDef = {
  id: "erikson-ladder",
  title: "Erikson's eight stages, from birth to old age",
  viewBox: "0 0 280 320",
  summary: "Erikson's psychosocial stages stacked from infancy at the bottom to old age at the top, each with its age, its crisis and the strength gained when it goes well.",
  art: (
    <g>
      <Arrow x1={12} y1={308} x2={12} y2={16} tone="grey" size={6} />
      <text x={8} y={160} textAnchor="middle" style={fz(9)} className="fill-muted-foreground" transform="rotate(-90 8 160)">age</text>
      {ERIKSON.map(([id, age, crisis], i) => (
        <g key={id}>
          <Box x={24} y={EROW(i)} w={58} h={32} tone={i % 2 ? "a" : "b"} text={age} size={9.5} />
          <Box x={88} y={EROW(i)} w={186} h={32} tone="n" text={crisis} size={10} />
        </g>
      ))}
    </g>
  ),
  labels: ERIKSON.map(([id, , , virtue, about], i) => L(id, virtue, i % 2 ? 88 : 274, EROW(i) + 16, `Strength gained: ${virtue.toLowerCase()}. ${about}`)),
};

/* ---------- 3. Kohlberg's three levels and six stages ---------- */
// Checked: Kohlberg (1958, 1981): preconventional (1 punishment and obedience, 2 instrumental exchange), conventional
// (3 interpersonal conformity, 4 law and order), postconventional (5 social contract, 6 universal ethical principles).
const KROW = (i: number) => 14 + i * 46;
const KSTAGES: [string, string, string, string][] = [
  ["s6", "6  universal principles", "Universal ethical principles", "Right is following self chosen principles of justice and dignity, even against the law. Very rare; later scoring dropped it."],
  ["s5", "5  social contract", "Social contract", "Laws are agreements that serve people and can be changed when they fail to protect rights such as life."],
  ["s4", "4  law and order", "Law and order", "Right is doing one's duty and keeping the rules so society holds together. Common in adults."],
  ["s3", "3  good boy, good girl", "Interpersonal conformity", "Right is what pleases others and earns approval: being a 'good' son, daughter or friend."],
  ["s2", "2  what's in it for me", "Self interest", "Right is a fair deal that serves one's own needs: 'you scratch my back, I scratch yours'."],
  ["s1", "1  avoid punishment", "Punishment and obedience", "Right is whatever avoids punishment from people with power. Typical of young children."],
];
const KLEVELS: [string, string, keyof typeof FILL][] = [
  ["postconv", "postconventional", "b"],
  ["conv", "conventional", "a"],
  ["preconv", "preconventional", "d"],
];
const kohlbergLadder: FigureDef = {
  id: "kohlberg-ladder",
  title: "Kohlberg's stages of moral reasoning",
  viewBox: "0 0 280 290",
  summary: "Kohlberg's six stages of moral reasoning in three levels: preconventional at the bottom, conventional in the middle and postconventional at the top.",
  art: (
    <g>
      <Arrow x1={12} y1={282} x2={12} y2={16} tone="grey" size={6} />
      <text x={8} y={150} textAnchor="middle" style={fz(9)} className="fill-muted-foreground" transform="rotate(-90 8 150)">more mature reasoning</text>
      {KLEVELS.map(([id, name, tone], i) => (
        <Box key={id} x={24} y={KROW(i * 2)} w={92} h={86} tone={tone} text={name} size={9.5} />
      ))}
      {KSTAGES.map(([id, text], i) => (
        <Box key={id} x={122} y={KROW(i)} w={152} h={40} tone="n" text={text} size={9.5} />
      ))}
    </g>
  ),
  labels: [
    ...KSTAGES.map(([id, , name, about], i) => L(id, name, 274, KROW(i) + 20, about)),
    L("postconv", "Postconventional", 24, KROW(0) + 43, "Reasoning from principles that stand above any one society's rules. Reached by a minority of adults."),
    L("conv", "Conventional", 24, KROW(2) + 43, "Reasoning from what family, group and society expect. Most teenagers and adults reason here."),
    L("preconv", "Preconventional", 24, KROW(4) + 43, "Reasoning from rewards and punishments to oneself. Typical before about age 9."),
  ],
};

/* ---------- 4. Kelley's covariation model ---------- */
// Checked: Kelley (1967, 1973): low consensus, low distinctiveness, high consistency gives a person (internal) attribution;
// high consensus, high distinctiveness, high consistency gives an entity (external) attribution; low consistency suggests circumstance.
const KY = [52, 100, 148];
const KROWS = ["consensus", "distinctiveness", "consistency"];
const kelleyGrid: FigureDef = {
  id: "kelley-covariation",
  title: "Kelley's covariation model: person or situation?",
  viewBox: "0 0 280 196",
  summary: "Three questions about a behaviour, consensus, distinctiveness and consistency, and the two patterns of answers that point to the person or to the situation.",
  art: (
    <g>
      <T x={186} y={20} size={9.5} muted>the cause seems to be</T>
      <T x={151} y={40} size={9.5} bold>the person</T>
      <T x={235} y={40} size={9.5} bold>the situation</T>
      {KROWS.map((r, i) => (
        <g key={r}>
          <Box x={8} y={KY[i]} w={98} h={40} tone="d" text={r} size={9.5} />
          <Box x={112} y={KY[i]} w={78} h={40} tone="c" text={i === 2 ? "high" : "low"} size={10} />
          <Box x={196} y={KY[i]} w={78} h={40} tone="a" text="high" size={10} />
        </g>
      ))}
    </g>
  ),
  labels: [
    L("consensus", "Consensus", 57, KY[0] + 20, "Do other people act the same way in this situation? Low consensus means only this person does it."),
    L("distinct", "Distinctiveness", 57, KY[1] + 20, "Does the person act this way only in this situation, or everywhere? Low distinctiveness means they do it in many settings."),
    L("consistency", "Consistency", 57, KY[2] + 20, "Does it happen every time in this situation? If consistency is low, people put it down to passing circumstances."),
    L("person", "Person attribution", 151, KY[1] + 20, "Low consensus, low distinctiveness and high consistency: 'Ravi is late everywhere, every day, and no one else is late'. The cause seems to be Ravi."),
    L("situation", "Situation attribution", 235, KY[1] + 20, "High consensus, high distinctiveness and high consistency: 'every intern is late only to this clinic, every day'. The cause seems to be the clinic, such as its timing."),
    L("naive", "People as naive scientists", 186, 16, "Kelley built on Heider's idea that people explain behaviour like scientists looking at what varies together. In daily life people rarely have all three kinds of information."),
  ],
};

/* ---------- 5. Four theories of emotion as sequences ---------- */
// Checked: James (1884) and Lange (1885); Cannon (1927) and Bard; Schachter and Singer (1962) two factor theory;
// Lazarus (1966, 1991) cognitive appraisal.
const EROW2 = (i: number) => 14 + i * 56;
const EX = (k: number) => 8 + k * 72;
const ESEQ: [string, (string | string[])[]][] = [
  ["jl", ["event", "body change", "feeling"]],
  ["cb", ["event", "thalamus", ["feeling and", "body"]]],
  ["ss", ["event", "arousal", "label", "feeling"]],
  ["lz", ["event", "appraisal", ["body and", "feeling"]]],
];
const emotionTheories: FigureDef = {
  id: "emotion-theories",
  title: "Four theories of emotion, step by step",
  viewBox: "0 0 296 236",
  summary: "The order of events in four theories of emotion: body before feeling, body and feeling together, arousal plus a label, and appraisal first.",
  art: (
    <g>
      {ESEQ.map(([id, steps], i) => (
        <g key={id}>
          {steps.map((t, k) => (
            <g key={k}>
              <Box x={EX(k)} y={EROW2(i)} w={60} h={40} tone={k === 0 ? "d" : k === steps.length - 1 ? "b" : "a"} text={t} size={9} />
              {k < steps.length - 1 ? <Arrow x1={EX(k) + 61} y1={EROW2(i) + 20} x2={EX(k + 1) - 1} y2={EROW2(i) + 20} size={5} /> : null}
            </g>
          ))}
        </g>
      ))}
    </g>
  ),
  labels: [
    L("jl", "James-Lange", 38, EROW2(0) + 20, "We feel afraid because we tremble: the feeling is the perception of the body's change. Cannon objected that many emotions share the same arousal."),
    L("cb", "Cannon-Bard", 38, EROW2(1) + 20, "The thalamus sends signals to the cortex and to the body at the same time, so feeling and arousal happen together and neither causes the other."),
    L("ss", "Schachter-Singer", 38, EROW2(2) + 20, "Two factors: general arousal plus a cognitive label from the situation. In their study, people given adrenaline felt happy or angry depending on a stooge."),
    L("label", "The cognitive label", 182, EROW2(2) + 20, "The same racing heart can become fear, anger or excitement depending on how the situation is read. This is why reappraisal can change a feeling."),
    L("lz", "Lazarus", 38, EROW2(3) + 20, "Appraisal comes first: is this a threat to me (primary), and can I cope (secondary)? Zajonc argued that some feelings come before any thought."),
  ],
};

/* ---------- 6. The five sheaths (panchakosha) ---------- */
// Checked: Taittiriya Upanishad 2.1 to 2.5: annamaya, pranamaya, manomaya, vijnanamaya and anandamaya koshas,
// outermost to innermost (Handbook of Indian Psychology, 2008).
const KOSHA: [string, string, string, string, keyof typeof FILL][] = [
  ["anna", "Annamaya", "body", "The sheath 'made of food': the physical body, kept up by food, exercise and rest.", "d"],
  ["prana", "Pranamaya", "breath", "The vital sheath of breath and energy. Pranayama works here, and slow breathing calms arousal.", "a"],
  ["mano", "Manomaya", "mind", "The sheath of the everyday mind: senses, feelings, wishes and thoughts. Most counselling works at this level.", "e"],
  ["vijnana", "Vijnanamaya", "intellect", "The sheath of discernment: judgement, insight and values, which can guide the mind below it.", "b"],
  ["ananda", "Anandamaya", "bliss", "The innermost sheath of bliss and deep peace, glimpsed in deep sleep and meditation.", "n"],
];
const panchakosha: FigureDef = {
  id: "panchakosha",
  title: "The five sheaths of the person",
  viewBox: "0 0 280 240",
  summary: "Five nested sheaths from the Taittiriya Upanishad: the physical body outermost, then breath, mind, intellect and bliss, with the self at the centre beyond them all.",
  art: (
    <g>
      {KOSHA.map(([id, , word, , tone], i) => (
        <g key={id}>
          <rect x={10 + i * 22} y={10 + i * 22} width={260 - i * 44} height={220 - i * 44} rx={14} className={`${FILL[tone]} stroke-foreground`} strokeWidth={1.5} />
          <T x={140} y={i === 4 ? 112 : 25 + i * 22} size={9.5} muted>{word}</T>
        </g>
      ))}
    </g>
  ),
  labels: [
    ...KOSHA.map(([id, name, , about], i) => L(id, name, 21 + i * 22, 130 + i * 4, about)),
    L("atman", "The self beyond the sheaths", 140, 132, "Vedanta teaches that the self (atman) is not any sheath; the sheaths cover it like layers. Knowing this is part of the path to freedom."),
  ],
};

export const CORE_FIELD_CHARTS: FigureDef[] = [actionPotential, eriksonLadder, kohlbergLadder, kelleyGrid, emotionTheories, panchakosha];
