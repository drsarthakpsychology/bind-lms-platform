/**
 * How each medicine works: its main targets (receptor level, for the
 * clinician view, with a plain consequence for students), the receptor shown
 * in the animated receptor explainer, and the routes shown in the animated
 * journey. Hand-written, one entry per medicine in the reference.
 */
export type Route = "oral" | "iv" | "nasal" | "depot" | "sublingual";

export type Target = {
  /** The receptor, pump, enzyme or channel. */
  target: string;
  /** What the medicine does there (clinician words). */
  action: string;
  /** What that means for the person (plain words). */
  effect: string;
};

export type Mechanism = {
  /** One plain sentence: how it works. */
  plain: string;
  targets: Target[];
  /**
   * The receptor drawn in the receptor explainer. When `messenger` is absent the
   * medicine itself binds this receptor and `pick` is what the medicine does there.
   * When `messenger` is set, the medicine does not bind this receptor at all (it
   * works on a pump, an enzyme, a channel or a second site): the picture then shows
   * the body's own messenger, which is always the full agonist, and never carries
   * the medicine's name. Name "a receptor" means no receptor picture at all.
   */
  receptor: { name: string; pick: "Full agonist" | "Partial agonist" | "Antagonist" | "Inverse agonist"; note: string; messenger?: string };
  /** Routes shown in the journey, and where it acts in the brain. */
  routes: Route[];
  site: string;
  /** Optional text for journey stages (mouth, gut, liver, blood, bbb, out, vein, nose, muscle, slow). */
  notes?: Record<string, string>;
};

const SERT: Target = { target: "Serotonin pump (SERT)", action: "Reuptake inhibition", effect: "More serotonin in the synapse: mood and anxiety improve over weeks; early nausea and sexual side effects" };
const NET: Target = { target: "Noradrenaline pump (NET)", action: "Reuptake inhibition", effect: "More energy and pain relief; sweating, faster pulse, higher blood pressure" };
const H1: Target = { target: "Histamine H1", action: "Antagonist (inverse agonist)", effect: "Sleepiness and more appetite" };
const M1: Target = { target: "Muscarinic M1 to M3", action: "Antagonist", effect: "Dry mouth, constipation, blurred vision, confusion in older people" };
const A1: Target = { target: "Alpha-1 adrenergic", action: "Antagonist", effect: "Dizziness on standing, falls" };
const D2X: Target = { target: "Dopamine D2", action: "Antagonist", effect: "Fewer voices and delusions; stiffness and raised prolactin at higher occupancy" };
const HT2A: Target = { target: "Serotonin 5-HT2A", action: "Antagonist (inverse agonist)", effect: "Fewer movement side effects; better sleep" };
const GABA: Target = { target: "GABA-A receptor (benzodiazepine site)", action: "Positive allosteric modulator", effect: "Calm, sleep, muscle relaxation, stops seizures; tolerance and dependence with regular use" };

const ssri = (extra: Target[], note: string): Mechanism => ({
  plain: "It blocks the serotonin recycling pump, so serotonin stays longer between nerve cells. The brain then adapts over weeks, and that adaptation lifts mood.",
  targets: [SERT, ...extra],
  receptor: { name: "5-HT1A", pick: "Full agonist", note, messenger: "Serotonin" },
  routes: ["oral"],
  site: "serotonin pumps on nerve endings in the cortex and limbic system, and on raphe cell bodies",
});

const bzd = (note: string, routes: Route[]): Mechanism => ({
  plain: "It makes GABA, the brain's own brake, work harder, so nerve cells fire less. Calm comes quickly, but the brain adapts within weeks.",
  targets: [GABA],
  receptor: { name: "GABA-A", pick: "Full agonist", note, messenger: "GABA" },
  routes,
  site: "the benzodiazepine site on GABA-A receptors in the amygdala, cortex, thalamus and brainstem",
});

const stdD2 = (plain: string, extra: Target[], routes: Route[], note: string): Mechanism => ({
  plain,
  targets: [D2X, ...extra],
  receptor: { name: "D2", pick: "Antagonist", note },
  routes,
  site: "dopamine D2 receptors in the striatum (and serotonin 2A receptors in the cortex for second-generation drugs)",
});

export const MECHANISMS: Record<string, Mechanism> = {
  sertraline: ssri([{ target: "Dopamine pump (DAT)", action: "Weak reuptake inhibition at higher doses", effect: "Possibly a little more drive; looser stools" }, { target: "Sigma-1", action: "Binding", effect: "Uncertain; possibly anxiety relief" }], "Serotonin itself is the full agonist at 5-HT1A. More serotonin first acts on these brake receptors; over weeks they desensitise, and serotonin release rises."),
  escitalopram: ssri([], "The most selective SSRI: it acts almost only at SERT. Serotonin, the full agonist, then acts at 5-HT1A and other receptors."),
  fluoxetine: ssri([{ target: "Serotonin 5-HT2C", action: "Weak antagonist", effect: "Activation, less appetite early" }, { target: "CYP2D6 enzyme", action: "Strong inhibitor", effect: "Raises levels of many other medicines" }], "Serotonin is the full agonist. Fluoxetine's very long half-life means this effect fades slowly after stopping."),
  paroxetine: ssri([{ target: "Muscarinic", action: "Weak antagonist", effect: "Dry mouth, constipation; worse withdrawal" }, { target: "CYP2D6 enzyme", action: "Strong, irreversible inhibitor", effect: "Raises levels of many other medicines" }], "Serotonin is the full agonist. Paroxetine's short half-life makes the signal fall quickly if doses are missed."),
  fluvoxamine: ssri([{ target: "Sigma-1", action: "Agonist", effect: "Possibly anti-anxiety and anti-inflammatory" }, { target: "CYP1A2 and CYP2C19 enzymes", action: "Strong inhibitor", effect: "Raises clozapine, olanzapine and caffeine levels" }], "Serotonin is the full agonist at 5-HT1A."),
  venlafaxine: { plain: "It blocks the serotonin pump, and at higher doses the noradrenaline pump too, so both messengers stay longer between nerve cells.", targets: [SERT, { ...NET, action: "Reuptake inhibition, rising with dose" }], receptor: { name: "alpha-2", pick: "Full agonist", messenger: "Noradrenaline", note: "Extra noradrenaline acts as the full agonist at alpha-2 brake receptors and at heart and blood vessel receptors, which is why blood pressure can rise at higher doses." }, routes: ["oral"], site: "serotonin and noradrenaline pumps in the cortex, limbic system and spinal cord" },
  desvenlafaxine: { plain: "The active product of venlafaxine: it blocks serotonin and noradrenaline pumps.", targets: [SERT, NET], receptor: { name: "alpha-2", pick: "Full agonist", messenger: "Noradrenaline", note: "Noradrenaline is the full agonist; more of it in the synapse explains both energy and the rise in blood pressure." }, routes: ["oral"], site: "serotonin and noradrenaline pumps in the cortex, limbic system and spinal cord" },
  duloxetine: { plain: "It blocks both the serotonin and noradrenaline pumps at usual doses, which also strengthens the spinal cord's own pain brake.", targets: [SERT, NET], receptor: { name: "alpha-2", pick: "Full agonist", messenger: "Noradrenaline", note: "Noradrenaline, the full agonist at spinal alpha-2 receptors, damps pain signals: one reason duloxetine helps nerve pain." }, routes: ["oral"], site: "serotonin and noradrenaline pumps in the brain and in the spinal cord's pain pathways" },
  mirtazapine: { plain: "It blocks the brake receptors that limit noradrenaline and serotonin release, and blocks histamine, so it raises mood while causing sleepiness and hunger.", targets: [{ target: "Alpha-2 adrenergic", action: "Antagonist", effect: "More noradrenaline and serotonin released" }, { target: "Serotonin 5-HT2A, 5-HT2C, 5-HT3", action: "Antagonist", effect: "Better sleep, little nausea or sexual side effects; more appetite" }, H1], receptor: { name: "alpha-2", pick: "Antagonist", note: "Mirtazapine is an antagonist at the alpha-2 brake, so the brake signal drops and more noradrenaline and serotonin are released." }, routes: ["oral"], site: "alpha-2 receptors on noradrenaline and serotonin nerve endings, and histamine receptors in the hypothalamus" },
  bupropion: { plain: "It weakly blocks the noradrenaline and dopamine pumps, with no action on serotonin: energising, with little weight gain or sexual side effects.", targets: [{ target: "Dopamine pump (DAT)", action: "Weak reuptake inhibition", effect: "More drive and reward; helps stop smoking" }, NET, { target: "Nicotinic receptors", action: "Antagonist", effect: "Less nicotine reward" }, { target: "CYP2D6 enzyme", action: "Strong inhibitor", effect: "Raises levels of many other medicines" }], receptor: { name: "D2", pick: "Full agonist", messenger: "Dopamine", note: "Bupropion does not bind dopamine receptors. Dopamine, the full agonist, stays longer in the synapse. High doses lower the seizure threshold." }, routes: ["oral"], site: "noradrenaline and dopamine pumps in the prefrontal cortex and reward circuits" },
  trazodone: { plain: "At low doses it blocks histamine, alpha-1 and serotonin 2A receptors (sleep); at higher doses it also blocks the serotonin pump (mood).", targets: [HT2A, H1, A1, { ...SERT, action: "Weak reuptake inhibition at higher doses" }], receptor: { name: "5-HT2A", pick: "Antagonist", note: "Trazodone blocks 5-HT2A. That, with histamine and alpha-1 block, explains deep sleep, dizziness and rare priapism." }, routes: ["oral"], site: "serotonin 2A, histamine and alpha-1 receptors in the cortex and sleep centres" },
  amitriptyline: { plain: "It blocks serotonin and noradrenaline pumps, plus many other receptors that cause its side effects, and heart sodium channels that make overdose dangerous.", targets: [SERT, NET, H1, M1, A1, { target: "Cardiac sodium channels", action: "Block", effect: "Slowed heart conduction; dangerous in overdose" }], receptor: { name: "muscarinic M1", pick: "Antagonist", note: "Amitriptyline is a strong antagonist at muscarinic receptors. That single action explains dry mouth, constipation and confusion." }, routes: ["oral"], site: "serotonin and noradrenaline pumps, and histamine and muscarinic receptors throughout the brain" },
  imipramine: { plain: "A tricyclic: it blocks serotonin and noradrenaline pumps, with extra receptor blocks that cause side effects.", targets: [SERT, NET, H1, M1, A1, { target: "Cardiac sodium channels", action: "Block", effect: "Dangerous in overdose" }], receptor: { name: "muscarinic M1", pick: "Antagonist", note: "Like other tricyclics, imipramine blocks muscarinic receptors." }, routes: ["oral"], site: "serotonin and noradrenaline pumps in the cortex and limbic system" },
  clomipramine: { plain: "The most serotonin-focused tricyclic: it strongly blocks the serotonin pump, which is why it helps OCD, plus the usual tricyclic side-effect receptors.", targets: [{ ...SERT, action: "Strong reuptake inhibition" }, NET, H1, M1, A1], receptor: { name: "5-HT1A", pick: "Full agonist", messenger: "Serotonin", note: "Serotonin is the full agonist; clomipramine raises its level strongly, so watch for serotonin syndrome with other serotonergic drugs." }, routes: ["oral"], site: "serotonin pumps in the frontal and basal ganglia circuits involved in OCD" },
  agomelatine: { plain: "It switches on melatonin receptors and blocks serotonin 2C receptors, resetting the body clock and releasing dopamine and noradrenaline in the frontal cortex.", targets: [{ target: "Melatonin MT1 and MT2", action: "Agonist", effect: "Resets sleep timing" }, { target: "Serotonin 5-HT2C", action: "Antagonist", effect: "More frontal dopamine and noradrenaline: mood and energy" }], receptor: { name: "MT1 (melatonin)", pick: "Full agonist", note: "Agomelatine acts as a full agonist at melatonin receptors." }, routes: ["oral"], site: "melatonin receptors in the body clock (suprachiasmatic nucleus) and 5-HT2C receptors in the cortex" },
  vortioxetine: { plain: "It blocks the serotonin pump and acts directly on several serotonin receptors, switching some on and blocking others.", targets: [SERT, { target: "Serotonin 5-HT1A", action: "Agonist", effect: "Turns down the autoreceptor brake" }, { target: "Serotonin 5-HT1B", action: "Partial agonist", effect: "Fine-tunes release" }, { target: "Serotonin 5-HT3, 5-HT7, 5-HT1D", action: "Antagonist", effect: "Less nausea over time; possible help with thinking" }], receptor: { name: "5-HT1A", pick: "Full agonist", note: "Vortioxetine acts as an agonist at 5-HT1A. At 5-HT1B it is a partial agonist." }, routes: ["oral"], site: "serotonin pumps and several serotonin receptors in the cortex and hippocampus" },

  haloperidol: stdD2("It blocks dopamine D2 receptors strongly and tightly, which quietens psychosis but often causes stiffness.", [], ["oral", "iv", "depot"], "Haloperidol is a strong D2 antagonist. Above about 80% of receptors blocked, movement side effects appear."),
  chlorpromazine: stdD2("It blocks dopamine D2 receptors, and also histamine, acetylcholine and alpha-1 receptors, so it is very sedating.", [H1, M1, A1], ["oral", "iv"], "Chlorpromazine is a D2 antagonist. Its extra receptor blocks cause sleepiness, dry mouth and dizziness."),
  trifluoperazine: stdD2("A potent first-generation drug that blocks dopamine D2 receptors.", [], ["oral"], "Trifluoperazine is a D2 antagonist. High potency means stiffness is common."),
  risperidone: stdD2("It blocks serotonin 2A and dopamine D2 receptors; at low doses movement side effects are few, but prolactin often rises.", [HT2A, A1], ["oral", "depot"], "Risperidone is a D2 antagonist. Its serotonin 2A block protects against stiffness at low doses."),
  paliperidone: stdD2("The active product of risperidone: it blocks D2 and serotonin 2A receptors, mostly leaving the body unchanged through the kidneys.", [HT2A, A1], ["oral", "depot"], "Paliperidone is a D2 antagonist. Its depot forms keep the block steady for one, three or six months."),
  olanzapine: stdD2("It blocks dopamine D2 and serotonin 2A receptors, and strongly blocks histamine and serotonin 2C, so it calms quickly but causes hunger and weight gain.", [HT2A, H1, M1, { target: "Serotonin 5-HT2C", action: "Antagonist", effect: "More appetite, weight gain" }], ["oral", "depot"], "Olanzapine is a D2 antagonist."),
  quetiapine: { plain: "It binds dopamine D2 loosely and briefly, blocks serotonin 2A, and strongly blocks histamine; its breakdown product blocks the noradrenaline pump, helping depression.", targets: [{ ...D2X, action: "Weak, fast-off antagonist", effect: "Few movement side effects; little prolactin rise" }, HT2A, H1, A1, { target: "Noradrenaline pump (via norquetiapine)", action: "Reuptake inhibition", effect: "Antidepressant effect" }], receptor: { name: "H1", pick: "Antagonist", note: "At low doses quetiapine is mainly an H1 blocker. That is why low doses sedate without much antipsychotic effect." }, routes: ["oral"], site: "histamine, serotonin 2A and D2 receptors in the cortex and striatum" },
  aripiprazole: { plain: "It switches dopamine D2 receptors partly on: lowering the signal where dopamine is too high and keeping some where it is low.", targets: [{ target: "Dopamine D2 and D3", action: "Partial agonist", effect: "Less psychosis; little prolactin rise; akathisia" }, { target: "Serotonin 5-HT1A", action: "Partial agonist", effect: "Possible help with anxiety and mood" }, HT2A], receptor: { name: "D2", pick: "Partial agonist", note: "Aripiprazole is a D2 partial agonist: the signal settles in the middle." }, routes: ["oral", "depot"], site: "dopamine D2 receptors in the striatum and pituitary, and serotonin receptors in the cortex" },
  amisulpride: { plain: "It blocks dopamine D2 and D3 receptors only. At low doses it mainly blocks the brakes on dopamine release, helping negative symptoms.", targets: [{ ...D2X, action: "Selective antagonist (D2 and D3)" }], receptor: { name: "D2", pick: "Antagonist", note: "Amisulpride is a D2 antagonist. It enters the brain poorly, so the pituitary (outside the barrier) sees more drug: high prolactin." }, routes: ["oral"], site: "D2 and D3 receptors in limbic areas; strongly at the pituitary" },
  lurasidone: stdD2("It blocks D2, serotonin 2A and serotonin 7 receptors and partly switches on 5-HT1A, with little effect on weight.", [HT2A, { target: "Serotonin 5-HT7", action: "Antagonist", effect: "Possible help with mood and thinking" }, { target: "Serotonin 5-HT1A", action: "Partial agonist", effect: "Possible help with mood" }], ["oral"], "Lurasidone is a D2 antagonist."),
  clozapine: { plain: "It binds dopamine D2 loosely and briefly, and acts on many other receptors (serotonin, histamine, acetylcholine, adrenaline). This mix works when other medicines fail.", targets: [{ ...D2X, action: "Weak, fast-off antagonist", effect: "Very few movement side effects" }, HT2A, H1, M1, A1, { target: "Muscarinic M4 (via norclozapine)", action: "Partial agonist", effect: "May contribute to its unique effect" }], receptor: { name: "D2", pick: "Antagonist", note: "Clozapine is a weak D2 antagonist, and it lets go every few seconds. It blocks only about half the receptors." }, routes: ["oral"], site: "many receptors across the cortex and striatum, with weak D2 binding" },
  flupentixol: stdD2("A first-generation drug that blocks D1 and D2 receptors; low doses are sometimes used for low mood.", [{ target: "Dopamine D1", action: "Antagonist", effect: "Uncertain" }], ["oral", "depot"], "Flupentixol is a D2 antagonist."),

  lithium: { plain: "Lithium is a simple salt. It binds no receptor; inside nerve cells it slows enzymes that drive overactive signalling and body-clock genes.", targets: [{ target: "Inositol monophosphatase", action: "Inhibition", effect: "Quietens the busiest signalling pathways" }, { target: "GSK-3 beta", action: "Inhibition", effect: "Neuroprotection; steadier body clock" }, { target: "Kidney sodium handling", action: "Reabsorbed like sodium", effect: "Dehydration and some medicines raise levels" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Lithium does not act at receptors at all: other medicines fit a lock; lithium works inside the cell." }, routes: ["oral"], site: "enzymes inside neurons throughout the brain", notes: { liver: "Nothing happens here: lithium is not broken down by the liver at all.", blood: "Lithium is not bound to proteins. It spreads through body water, so dehydration concentrates it.", out: "The kidneys filter lithium and take most of it back with sodium. Heat, vomiting, diarrhoea, water tablets and painkillers like ibuprofen make them keep more, so the level rises." } },
  valproate: { plain: "It reduces nerve cell over-firing by blocking sodium channels and raising GABA, and it changes how some genes are read.", targets: [{ target: "Voltage-gated sodium channels", action: "Block", effect: "Less over-firing: fewer seizures, calmer mania" }, { target: "GABA breakdown", action: "Reduced", effect: "More calming GABA" }, { target: "Histone deacetylase", action: "Inhibition", effect: "Changes gene expression; part of its harm in pregnancy" }], receptor: { name: "GABA-A", pick: "Full agonist", messenger: "GABA", note: "Valproate does not bind the GABA-A receptor; it raises GABA itself, the full agonist." }, routes: ["oral", "iv"], site: "sodium channels and GABA systems across the cortex" },
  carbamazepine: { plain: "It blocks sodium channels in fast-firing nerve cells, calming mania and seizures; it also speeds up the liver's breakdown of many medicines.", targets: [{ target: "Voltage-gated sodium channels", action: "Use-dependent block", effect: "Less over-firing" }, { target: "CYP3A4 and other enzymes", action: "Strong inducer", effect: "Lowers many other medicines, including the pill" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Carbamazepine's main target is a channel, not a receptor. It acts like an antagonist that blocks the channel only when it is busy." }, routes: ["oral"], site: "sodium channels in fast-firing neurons" },
  oxcarbazepine: { plain: "Like carbamazepine, it blocks sodium channels, with fewer liver interactions but more low sodium.", targets: [{ target: "Voltage-gated sodium channels", action: "Block", effect: "Less over-firing" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Its main target is a sodium channel, blocked when neurons fire fast." }, routes: ["oral"], site: "sodium channels in fast-firing neurons" },
  lamotrigine: { plain: "It blocks sodium channels and reduces the release of glutamate, the brain's accelerator, mainly preventing bipolar depression.", targets: [{ target: "Voltage-gated sodium channels", action: "Block", effect: "Less glutamate released" }], receptor: { name: "NMDA", pick: "Full agonist", messenger: "Glutamate", note: "Lamotrigine does not block the glutamate receptor; it lowers how much glutamate, the full agonist, is released onto it." }, routes: ["oral"], site: "presynaptic sodium channels on glutamate neurons in the cortex" },
  lorazepam: bzd("Lorazepam does not open the GABA-A channel on its own. It sits at a second place on the receptor, the benzodiazepine site, and makes each GABA signal stronger. Flumazenil reverses it.", ["oral", "iv"]),
  clonazepam: bzd("Clonazepam does not open the GABA-A channel on its own. It sits at the benzodiazepine site and makes each GABA signal stronger.", ["oral"]),
  alprazolam: bzd("Alprazolam does not open the GABA-A channel on its own. It sits at the benzodiazepine site and makes each GABA signal stronger. Its short half-life makes the effect rise and fall quickly.", ["oral"]),
  diazepam: bzd("Diazepam does not open the GABA-A channel on its own. It sits at the benzodiazepine site and makes each GABA signal stronger. Its long-lived products keep the effect going for days.", ["oral", "iv"]),
  chlordiazepoxide: bzd("Chlordiazepoxide does not open the GABA-A channel on its own. It sits at the benzodiazepine site and makes each GABA signal stronger.", ["oral"]),
  zolpidem: { plain: "It acts on the same GABA-A receptors as benzodiazepines, mainly the type that causes sleep, so it brings sleep quickly with little anxiety relief.", targets: [{ ...GABA, action: "Positive allosteric modulator, alpha1-preferring", effect: "Sleep; complex sleep behaviours; dependence" }], receptor: { name: "GABA-A", pick: "Full agonist", note: "Zolpidem does not open the GABA-A channel on its own. It sits at the benzodiazepine site, mainly on receptors with an alpha1 part, and makes each GABA signal stronger.", messenger: "GABA" }, routes: ["oral"], site: "alpha1-containing GABA-A receptors in the thalamus and cortex" },
  melatonin: { plain: "It copies the body's own night-time hormone, telling the body clock that it is night.", targets: [{ target: "Melatonin MT1 and MT2", action: "Agonist", effect: "Easier sleep onset; shifts the body clock" }], receptor: { name: "MT1 (melatonin)", pick: "Full agonist", note: "Melatonin is the natural full agonist at its own receptors." }, routes: ["oral"], site: "melatonin receptors in the body clock in the hypothalamus" },
  propranolol: { plain: "It blocks adrenaline's beta receptors, calming a racing heart and shaking hands; it does not change anxious thoughts directly.", targets: [{ target: "Beta-1 and beta-2 adrenergic", action: "Antagonist", effect: "Slower pulse, less tremor, less akathisia" }], receptor: { name: "beta-adrenergic", pick: "Antagonist", note: "Propranolol is a beta antagonist." }, routes: ["oral", "iv"], site: "beta receptors in the heart, muscles and brain" },
  buspirone: { plain: "It switches serotonin 1A receptors partly on, easing worry slowly without sedation or dependence.", targets: [{ target: "Serotonin 5-HT1A", action: "Partial agonist", effect: "Less worry over weeks" }, { target: "Dopamine D2", action: "Weak antagonist", effect: "Little effect at usual doses" }], receptor: { name: "5-HT1A", pick: "Partial agonist", note: "Buspirone is a 5-HT1A partial agonist." }, routes: ["oral"], site: "5-HT1A receptors in the raphe and limbic system" },
  pregabalin: { plain: "It binds a part of calcium channels in overactive nerve cells, reducing the release of excitatory messengers.", targets: [{ target: "Alpha-2-delta subunit of calcium channels", action: "Binding", effect: "Less glutamate and noradrenaline released: calmer, less pain; misuse risk" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Pregabalin's target is part of a calcium channel; its effect is like turning down the volume of overactive nerve endings." }, routes: ["oral"], site: "calcium channels on overactive nerve endings in the brain and spinal cord" },
  methylphenidate: { plain: "It blocks the dopamine and noradrenaline pumps, so these messengers stay longer in the frontal brain circuits that control attention.", targets: [{ target: "Dopamine pump (DAT)", action: "Reuptake inhibition", effect: "Better focus; appetite loss; misuse risk" }, NET], receptor: { name: "D1", pick: "Full agonist", messenger: "Dopamine", note: "Methylphenidate does not bind dopamine receptors. Dopamine is the full agonist; methylphenidate keeps more of it available in the prefrontal cortex." }, routes: ["oral"], site: "dopamine and noradrenaline pumps in the prefrontal cortex and striatum" },
  atomoxetine: { plain: "It blocks the noradrenaline pump; in the frontal cortex this also raises dopamine, improving attention without being a stimulant.", targets: [NET], receptor: { name: "alpha-2A", pick: "Full agonist", messenger: "Noradrenaline", note: "Atomoxetine does not bind these receptors. Noradrenaline is the full agonist at prefrontal alpha-2A receptors, which strengthen attention circuits." }, routes: ["oral"], site: "noradrenaline pumps in the prefrontal cortex" },
  donepezil: { plain: "It slows the enzyme that breaks down acetylcholine, so this memory messenger lasts longer.", targets: [{ target: "Acetylcholinesterase", action: "Reversible inhibition", effect: "Slightly better memory and function; nausea, slow pulse, vivid dreams" }], receptor: { name: "muscarinic M1", pick: "Full agonist", messenger: "Acetylcholine", note: "Donepezil does not bind this receptor. Acetylcholine is the full agonist; donepezil keeps more of it around." }, routes: ["oral"], site: "acetylcholine synapses in the cortex and hippocampus" },
  memantine: { plain: "It partly blocks NMDA glutamate channels when they are over-stimulated, protecting nerve cells while leaving normal signals through.", targets: [{ target: "NMDA receptor channel", action: "Low-affinity, use-dependent blocker", effect: "Modest benefit in moderate to severe Alzheimer's" }], receptor: { name: "NMDA", pick: "Antagonist", note: "Memantine is an NMDA antagonist of a special kind: it plugs the open channel rather than the glutamate slot, and leaves quickly, so normal signals still pass." }, routes: ["oral"], site: "NMDA receptors in the cortex and hippocampus" },
  naltrexone: { plain: "It blocks opioid receptors, so alcohol and opioids give less pleasure and reward.", targets: [{ target: "Mu opioid", action: "Antagonist", effect: "Less craving and reward from alcohol; blocks opioids" }], receptor: { name: "mu opioid", pick: "Antagonist", note: "Naltrexone is a mu opioid antagonist." }, routes: ["oral", "depot"], site: "opioid receptors in the brain's reward circuits" },
  acamprosate: { plain: "It helps calm the over-excited glutamate system that follows stopping alcohol, reducing the urge to drink.", targets: [{ target: "Glutamate (NMDA) system", action: "Modulation", effect: "Less craving and discomfort after stopping alcohol" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Acamprosate's exact action is not fully known. Its overall effect is like a gentle brake on over-active glutamate signalling after alcohol is stopped." }, routes: ["oral"], site: "glutamate synapses in reward and stress circuits" },
  disulfiram: { plain: "It blocks an enzyme that breaks down alcohol, so drinking causes a toxic build-up and a very unpleasant reaction.", targets: [{ target: "Aldehyde dehydrogenase", action: "Irreversible inhibition", effect: "Flushing, vomiting, palpitations if alcohol is taken" }, { target: "Dopamine beta-hydroxylase", action: "Inhibition", effect: "More dopamine, less noradrenaline; rare psychosis" }], receptor: { name: "a receptor", pick: "Antagonist", note: "Disulfiram acts on an enzyme in the liver, not on a brain receptor." }, routes: ["oral"], site: "the liver enzyme that clears acetaldehyde (and a brain enzyme that makes noradrenaline)" },
  buprenorphine: { plain: "It switches opioid receptors partly on and binds very tightly, easing craving and withdrawal with a ceiling on breathing suppression.", targets: [{ target: "Mu opioid", action: "High-affinity partial agonist", effect: "Less craving and withdrawal; blocks other opioids; safer ceiling" }, { target: "Kappa opioid", action: "Antagonist", effect: "Possible help with low mood" }], receptor: { name: "mu opioid", pick: "Partial agonist", note: "Buprenorphine is a mu opioid partial agonist. Given too soon after heroin, it can trigger withdrawal by pushing the full agonist out." }, routes: ["sublingual", "depot"], site: "opioid receptors in reward and breathing centres", notes: { mouth: "The tablet is held under the tongue until it dissolves, and passes through the thin lining there straight into the blood. Swallowed, almost all of it would be lost on the first pass through the liver.", out: "The liver (CYP3A4) clears it slowly, which is why one dose can last a day or longer.", muscle: "A monthly injection under the skin forms a small reservoir.", slow: "Buprenorphine seeps out of the reservoir for weeks, so there are no daily doses to miss or divert." } },
  trihexyphenidyl: { plain: "It blocks acetylcholine receptors, rebalancing dopamine and acetylcholine in the movement circuits.", targets: [{ ...M1, effect: "Less stiffness and tremor; dry mouth, constipation, memory problems; misuse" }], receptor: { name: "muscarinic M1", pick: "Antagonist", note: "Trihexyphenidyl is a muscarinic antagonist." }, routes: ["oral"], site: "muscarinic receptors in the striatum (and, unwantedly, in memory circuits)" },
};

/**
 * The labelled study figure that best shows how each medicine works
 * (src/components/study/figures). Shown on the medicine page after the
 * receptor picture, on the website and in the app.
 */
const SSRI_FIG = ["sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine"];
const SNRI_FIG = ["venlafaxine", "desvenlafaxine", "duloxetine"];
const TCA_FIG = ["amitriptyline", "imipramine", "clomipramine"];
const D2_FIG = ["haloperidol", "chlorpromazine", "trifluoperazine", "risperidone", "paliperidone", "olanzapine", "quetiapine", "amisulpride", "lurasidone", "flupentixol"];
const STAB_FIG = ["valproate", "carbamazepine", "oxcarbazepine", "lamotrigine"];
const BZD_FIG = ["lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide", "zolpidem"];
export const MECHANISM_FIGURE: Record<string, string> = {
  ...Object.fromEntries(SSRI_FIG.map((id) => [id, "ssri-synapse"])),
  ...Object.fromEntries(SNRI_FIG.map((id) => [id, "snri-synapse"])),
  ...Object.fromEntries(TCA_FIG.map((id) => [id, "tca-synapse"])),
  ...Object.fromEntries(D2_FIG.map((id) => [id, "d2-block-pathways"])),
  ...Object.fromEntries(STAB_FIG.map((id) => [id, "mood-stabiliser-targets"])),
  ...Object.fromEntries(BZD_FIG.map((id) => [id, "benzo-gabaa"])),
  aripiprazole: "partial-agonist",
  clozapine: "clozapine-monitoring",
  lithium: "lithium-levels",
  methylphenidate: "stimulant-synapse",
  memantine: "nmda-receptor",
};

export function mechanismFigure(id: string): string | undefined {
  return MECHANISM_FIGURE[id];
}

export function mechanismOf(id: string): Mechanism | undefined {
  return MECHANISMS[id];
}
