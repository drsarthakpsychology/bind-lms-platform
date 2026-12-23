/* Module · Medicines one by one, Part II (Beginner level). Original text written for VIBHA School of Psychology. */
import { doseTable, medDoses } from "@/lib/meds/study-table";

export const part2 = String.raw`
# Part II · Beginner: profiles, class by class

## 2.1 SSRIs and SNRIs, profile by profile [core][beginner]
In 1.1 you learned that a medicine can block a recycling pump. SSRIs and SNRIs do exactly that. They share one action, so they look alike on paper. In real people they are not alike, and this section shows the differences.

### One pump, one family
An [[SSRI = a medicine that blocks the serotonin pump, so serotonin stays longer between nerve cells]] blocks the pump that takes serotonin back. That pump is called **SERT**, the serotonin transporter. Compare the gap before and after.

:::widget synapse
{"drug": "ssri", "caption": "An SSRI blocks the serotonin transporter (SERT). Serotonin stays longer in the synapse."}
:::

All SSRIs are used for depression, panic disorder, general and social anxiety, OCD and PTSD. Fluoxetine is also used in bulimia, and several help severe premenstrual mood symptoms.

They share early side effects: nausea, loose stools, headache, jitteriness and changed sleep. Most settle in about two weeks. Three can stay: sexual problems, sweating, and feeling flat. The full mechanism is in [[SSRIs -> antidepressants/2.1]].

### Five dangers to know first
These are uncommon, but you must recognise each one.

{rows}
| Danger | Who, and when | What you may notice |
|---|---|---|
| **Suicidal thoughts** | Under about 25, in the first weeks or after a dose change | New restlessness, new thoughts of dying |
| **Low sodium** | Older people, more with water tablets, in the first weeks | Confusion, nausea, unsteady walking, a fit |
| **Bleeding** | With ibuprofen-type painkillers or blood thinners | Black stools, easy bruising |
| **Serotonin toxicity** | With tramadol, some cough syrups, an MAOI | Shivering, sweating, jerking legs within hours |
| **Switch to mania** | Hidden bipolar disorder | Little sleep, great energy, fast talk |

Why bleeding? Blood platelets need serotonin to clump, and SSRIs stop them from storing it.

:::safety What to do
New suicidal thoughts: assess and tell the prescriber the same day. Sudden confusion, jerking with fever, black stools or a fit: hospital now.
:::

### Sertraline, escitalopram and citalopram
**Sertraline** is the all-rounder. It disturbs few other medicines. It has been studied after heart attacks, and it passes into breast milk only in small amounts. The price is loose stools. It is the usual choice in heart disease, and a common one in pregnancy and breastfeeding.

**Escitalopram** is the most selective: it hardly touches anything but SERT. Many people feel little when they start it. Its limit is the heart. Higher doses lengthen the [[QT interval = the time the heart needs to recharge between beats, seen on a heart tracing]]. So the top dose is 20 mg, and **10 mg over the age of 65**.

**Citalopram** is its older relative, half of it the same molecule. Its effect on QT is stronger, so its top dose is lower than it used to be: 40 mg, and 20 mg in older people.

### Fluoxetine: the one that stays
Fluoxetine leaves in days, but its active product, norfluoxetine, takes a week or more to fall by half. Everything about fluoxetine follows from this.

- **Forgiving.** A missed tablet hardly matters, and stopping rarely causes symptoms.
- **Slow.** A new dose takes weeks to show its full effect.
- **Lingering.** After the last tablet, five weeks must pass before an [[MAOI = an older antidepressant that blocks the enzyme breaking down serotonin, noradrenaline and dopamine]] can be started.

It can feel activating, so it is taken in the morning. It has the best evidence in young people. It also strongly blocks **CYP2D6**, a liver enzyme that clears many other medicines. And it stops two medicines from being switched on: **codeine** for pain and **tamoxifen** after breast cancer.

### Paroxetine and fluvoxamine: handle with care
**Paroxetine** works well in panic and social anxiety, but it is hard to live with. It leaves fast, so missed doses hurt, and it has the **worst stopping symptoms** of the SSRIs. It dries the mouth, adds weight and sedates. Like fluoxetine, it blocks CYP2D6 strongly. Because of a possible link with heart defects, it is avoided in pregnancy.

**Fluvoxamine** is used mostly in OCD. It strongly blocks **CYP1A2** and CYP2C19. That is dangerous for a person on **clozapine**, whose level can rise 5 to 10 times. Olanzapine, theophylline and even coffee build up too.

:::trap "All SSRIs are the same"
For the serotonin pump, nearly. For the other tablets in the person's bag, not at all. Always ask what else is taken before calling one SSRI "just like" another.
:::

### SNRIs add noradrenaline
An [[SNRI = a medicine that blocks both the serotonin and the noradrenaline pumps]] blocks a second pump as well.

:::widget synapse
{"drug": "snri", "caption": "An SNRI blocks both the serotonin and the noradrenaline transporters. In the prefrontal cortex, dopamine is also cleared by the noradrenaline transporter, so SNRIs raise prefrontal dopamine too."}
:::

That second action can help pain, and it brings sweating, a faster pulse and higher blood pressure.

- **Venlafaxine** acts mostly on serotonin at low doses. Noradrenaline joins in from about 150 mg. Blood pressure is checked as the dose goes up. Stopping symptoms are severe, and an overdose is more dangerous than with an SSRI.
- **Duloxetine** blocks both pumps from the start. It is used for nerve pain in diabetes. It is **avoided in liver disease and heavy drinking**.
- **Desvenlafaxine** is the active product of venlafaxine. The liver does little with it, so it meets fewer interactions. The dose is lowered when kidneys are weak.

### One pump or two
Read across the two columns, and decide which person each one suits.

:::widget compare
{"title": "Sertraline and duloxetine: one pump or two", "a": {"label": "Sertraline (SSRI)", "points": ["Blocks the serotonin pump only", "Early nausea and loose stools are common", "Safe after a heart attack; few effects on blood pressure", "Few interactions at usual doses", "Widely used in pregnancy and breastfeeding"], "summary": "A safe, flexible first choice."}, "b": {"label": "Duloxetine (SNRI)", "points": ["Blocks the serotonin and noradrenaline pumps", "Also helps nerve pain and some chronic pain", "Nausea, sweating, a small rise in blood pressure", "Avoided in liver disease and heavy alcohol use", "Discontinuation symptoms if stopped suddenly"], "summary": "Useful when pain and depression come together."}, "caption": "The second pump brings pain relief, and also sweating and a rise in blood pressure."}
:::

Usual adult doses, for learning:

{rows}
${doseTable(["venlafaxine", "duloxetine", "desvenlafaxine"])}

### Doses you will read on prescriptions
These are usual adult doses, for reading and learning. The prescriber decides for each person.

{rows}
${doseTable(["sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "citalopram"])}

In depression, going far beyond the usual dose of an SSRI adds little benefit and more side effects. The starting dose already blocks about 80% of the pumps. With SNRIs, higher doses make more sense, because they add the second pump.

### Doses in OCD: higher and longer
OCD breaks the rule above. It needs higher doses, and a fair trial lasts at least 8 to 12 weeks. Look at the start and the target separately.

{rows}
| OCD | Usual start | Usual target |
|---|---|---|
| Fluoxetine | 20 mg | 40 to 60 mg (up to 80 mg in some countries) |
| Sertraline | 50 mg | 150 to 200 mg |
| Fluvoxamine | 50 mg at night | 100 to 300 mg, divided if above 150 mg |
| Paroxetine | 20 mg | 40 to 60 mg |
| Escitalopram | 10 mg | 20 mg; more only with a specialist and heart tracings |
| Clomipramine (a tricyclic) | 25 mg at night | 100 to 250 mg, with heart tracings |

The dose is raised step by step, every 2 to 4 weeks, as far as the person can tolerate. What a full trial means is in [[treating OCD -> ocd/1.4]].

### Doses in PTSD: a gentle start
A person with PTSD is already on edge, so the early jitteriness hits harder. The start is low. Full benefit often needs a full dose.

{rows}
| PTSD | Usual start | Usual target |
|---|---|---|
| Sertraline | **25 mg** | 50 to 200 mg, raised every 1 to 2 weeks |
| Paroxetine | 10 mg | 20 to 50 mg |
| Fluoxetine | 10 to 20 mg | 20 to 60 mg |
| Venlafaxine, slow release | 37.5 mg | 75 to 225 mg, with blood pressure checks |

In panic disorder the start is low too: sertraline 25 mg, escitalopram 5 mg or paroxetine 10 mg. The first days can feel like a panic attack coming on, so warn the person. How long to wait is in [[treating PTSD -> trauma/3.2]].

### Which one for whom?
Use the portraits. The clue is usually another illness, another tablet or a habit.

:::widget sort
{"prompt": "Which SSRI or SNRI fits each patient best?", "buckets": ["Sertraline", "Fluoxetine", "Fluvoxamine is a problem here", "Duloxetine"], "items": [{"text": "A 58-year-old man with depression six months after a heart attack", "bucket": 0}, {"text": "A 15-year-old with moderate to severe depression after psychological therapy alone has not helped", "bucket": 1}, {"text": "A man stable on clozapine who now needs an SSRI for OCD symptoms", "bucket": 2, "why": "Fluvoxamine can raise clozapine levels several-fold through CYP1A2 inhibition; choose another SSRI or monitor levels very closely."}, {"text": "A woman with depression and painful diabetic neuropathy, normal liver tests, no heavy drinking", "bucket": 3}, {"text": "A woman who keeps forgetting doses and gets dizzy and irritable when she misses one", "bucket": 1, "why": "The long half-life protects against discontinuation symptoms."}, {"text": "A breastfeeding mother with postnatal depression", "bucket": 0}]}
:::

### Mrs Pillai is suddenly confused
Look at her age, her other tablet and the dose before you choose.

:::widget decide
{"scene": "Mrs Pillai, 79, from Thrissur, recently started escitalopram 20 mg for depression. She also takes a thiazide diuretic for blood pressure. Her daughter says she has become confused, unsteady and nauseated over the past few days.", "ask": "What is the most important first step?", "choices": [{"label": "Increase escitalopram because the depression is not yet better", "verdict": "harm", "outcome": "She has a seizure that night. Her sodium is found to be 118 mmol/L.", "why": "Confusion, unsteadiness and nausea in an older woman on an SSRI and a thiazide suggest hyponatraemia from SIADH. The dose is also above the usual maximum for her age."}, {"label": "Check her sodium urgently, stop or reduce the SSRI depending on the result, review the diuretic, and remember that 10 mg is the usual maximum for escitalopram over 65", "verdict": "best", "outcome": "Her sodium is 122 mmol/L. With fluid restriction, stopping escitalopram and changing her diuretic, she recovers. Mirtazapine is later chosen for her depression.", "why": "SSRI-related hyponatraemia is most common in older women, in the first weeks, and with diuretics. Check sodium before and within the first month in at-risk people."}, {"label": "Add a sleeping tablet for her confusion", "verdict": "harm", "outcome": "She falls and fractures her wrist.", "why": "Sedatives worsen confusion and falls; the cause must be found."}]}
:::

:::deeper Why more milligrams rarely help in depression
Brain scans show that the usual starting doses of SSRIs already cover about 80% of the serotonin pumps. Doubling the dose may take that to 85 or 90%. The benefit curve is therefore almost flat, while nausea and sexual problems keep growing.

Why OCD should be different is not known. One idea points to the circuits between the front of the brain and the deep habit areas. They may need a stronger and longer push.
:::

:::recall
1. Which SSRI is often chosen after a heart attack? || Sertraline.
2. Which SSRI has the longest half-life, and what does that mean clinically? || Fluoxetine; fewer discontinuation symptoms but long washout and lasting interactions.
3. Which SSRI has the worst discontinuation symptoms? || Paroxetine.
4. Why is fluvoxamine dangerous with clozapine? || It strongly inhibits CYP1A2 and can raise clozapine levels several-fold.
5. What extra side effects come with the noradrenaline action of SNRIs? || Sweating, raised blood pressure and pulse.
6. How does the starting dose of sertraline in PTSD differ from depression, and why? || About 25 mg in place of 50 mg, because a person already on edge feels the early jitteriness more.
7. What top dose of escitalopram applies over the age of 65, and why? || 10 mg, because higher doses lengthen the QT interval.
:::

:::mcq
Q: An older woman on an SSRI and a thiazide becomes confused and nauseated. The first test should be:
- Thyroid function
- *Serum sodium
- Brain MRI
- Liver biopsy
> Thyroid function matters in depression, but it does not explain sudden confusion after a new tablet. Serum sodium is right: an SSRI with a water tablet can drop it dangerously. A brain MRI comes later if sodium is normal. A liver biopsy has no place here.

Q: Which SSRI is the strongest CYP2D6 inhibitor along with fluoxetine?
- Sertraline
- Escitalopram
- *Paroxetine
- Citalopram
> Sertraline blocks CYP2D6 only weakly. Escitalopram has little effect on it. Paroxetine is right: with fluoxetine, it is the strongest blocker in the family. Citalopram has little effect on it.

Q: Gurpreet, 33, has PTSD and startles at every sound. Her doctor plans sertraline. Which start fits her best?
- 200 mg a day, so that it works sooner
- *25 mg a day, then raised every 1 to 2 weeks
- 25 mg a day, and kept there for a year
- 100 mg a day, only on her worst days
> Starting at 200 mg would make her jittery and she might stop. Starting at 25 mg and raising it every 1 to 2 weeks is right: gentle first, then enough. Keeping 25 mg for a year is usually too little to help. Taking 100 mg only on her worst days cannot work, because the benefit builds slowly with daily use.

Q: Mrs Bose takes tamoxifen after breast cancer and now needs an antidepressant. Which SSRI could weaken the tamoxifen?
- Sertraline, because it upsets the stomach
- Escitalopram, because it acts on the heart
- *Paroxetine, because it blocks CYP2D6
- Citalopram, because it lengthens QT
> Sertraline upsets the stomach, but that does not stop tamoxifen working. Escitalopram acts on the heart, not on the enzyme. Paroxetine is right: CYP2D6 turns tamoxifen into its active form, and paroxetine blocks that enzyme. Citalopram lengthens QT but leaves the enzyme mostly alone.
:::

## 2.2 The other antidepressants [core][beginner]
SSRIs and SNRIs block pumps. Some antidepressants take another road: they act on receptors or on an enzyme. That gives them different side effects, which is exactly why they are useful when an SSRI does not suit.

### A map of first actions
Open the branches one by one. Medicines on the same branch share most side effects.

:::widget flow
{"title": "How the antidepressant classes differ in their first action", "layout": "tree", "nodes": [{"id": "root", "label": "Antidepressants", "detail": "Grouped by their first action in the brain."}, {"id": "reup", "label": "Block reuptake", "detail": "Keep the messenger in the synapse longer.", "parent": "root"}, {"id": "ssri", "label": "SSRIs", "detail": "Serotonin transporter only: sertraline, escitalopram, fluoxetine, paroxetine, fluvoxamine.", "parent": "reup"}, {"id": "snri", "label": "SNRIs", "detail": "Serotonin and noradrenaline transporters: venlafaxine, duloxetine, desvenlafaxine.", "parent": "reup"}, {"id": "ndri", "label": "NDRI", "detail": "Noradrenaline and dopamine transporters: bupropion. No serotonin action, so no sexual side effects.", "parent": "reup"}, {"id": "tca", "label": "Tricyclics", "detail": "Serotonin and noradrenaline reuptake plus many receptor blocks (H1, M1, alpha-1) and sodium channel block: amitriptyline, imipramine, clomipramine, nortriptyline.", "parent": "reup"}, {"id": "rec", "label": "Act on receptors", "detail": "Block or stimulate receptors rather than pumps.", "parent": "root"}, {"id": "mirt", "label": "Mirtazapine", "detail": "Blocks alpha-2 brakes (more serotonin and noradrenaline released), and 5-HT2A, 5-HT2C, 5-HT3 and H1 receptors.", "parent": "rec"}, {"id": "traz", "label": "Trazodone", "detail": "Blocks 5-HT2A strongly, with weak reuptake block, H1 and alpha-1 blockade; sedating.", "parent": "rec"}, {"id": "ago", "label": "Agomelatine", "detail": "Stimulates melatonin MT1 and MT2 receptors and blocks 5-HT2C.", "parent": "rec"}, {"id": "vort", "label": "Vortioxetine", "detail": "Blocks SERT and acts on several serotonin receptors (multimodal).", "parent": "rec"}, {"id": "enz", "label": "Block an enzyme", "detail": "Stop monoamines being broken down.", "parent": "root"}, {"id": "maoi", "label": "MAOIs", "detail": "Monoamine oxidase inhibitors: phenelzine, tranylcypromine (irreversible), moclobemide (reversible, MAO-A).", "parent": "enz"}, {"id": "glu", "label": "Glutamate and GABA", "detail": "Fast-acting newer agents: esketamine (NMDA antagonist), zuranolone and brexanolone (GABA-A neurosteroids). See the Advanced level.", "parent": "root"}], "caption": "Classes that share a first action share most side effects."}
:::

Three questions will place any antidepressant on this map. Does it block a pump, a receptor or an enzyme? Does it make people sleepy or awake? Is it safe if too much is taken?

### Mirtazapine: sleep and appetite
Nerve cells have a brake that says "enough messenger". It is called the **alpha-2 receptor**. Mirtazapine blocks this brake, so more noradrenaline and serotonin are released. It also blocks two serotonin receptors that cause nausea and sexual problems. So it causes little of either.

It blocks histamine strongly. People sleep better, eat more and gain weight. At low doses the histamine effect is almost alone, so **a lower dose can be more sedating than a higher one**.

It suits a thin older person who cannot sleep, or someone who left an SSRI because of nausea. It suits a person with obesity or diabetes poorly. Fever with a sore throat needs a same-day blood count, because very rarely it lowers white cells.

### Bupropion: energy, without sexual problems
Bupropion blocks the pumps for noradrenaline and dopamine, and leaves serotonin alone. That is why it causes **no sexual problems and no weight gain**. It gives energy, and it also helps people to stop smoking. It can worsen anxiety and sleep.

:::safety Bupropion and fits
It makes a fit more likely, and the risk climbs with the dose. It is **not given** in epilepsy, in anorexia or bulimia, or while a person is coming off alcohol or benzodiazepines. Ask about vomiting after meals. People often hide it.
:::

It is also a strong blocker of CYP2D6, like paroxetine. So it raises the level of many medicines taken with it, including vortioxetine and some antipsychotics.

### Trazodone, vortioxetine and agomelatine
- **Trazodone** is used in low doses for sleep and in much higher doses for depression. It can cause dizziness on standing. Rarely it causes [[priapism = a painful erection that does not go away]]. An erection lasting over 4 hours is an emergency.
- **Vortioxetine** blocks the serotonin pump and adjusts several serotonin receptors. Nausea is common early. Sexual problems are fewer than with SSRIs. It may help slowed thinking.
- **Agomelatine** acts on melatonin receptors, the body's night signal, and blocks 5-HT2C. It helps sleep and spares sexual function. It can injure the liver, so **liver tests** are done before starting and at 3, 6, 12 and 24 weeks. It is not combined with fluvoxamine, which raises its level many times.

Doses for all of these are in [[SNRIs, bupropion and mirtazapine -> antidepressants/2.2]] and the section on [[the others -> antidepressants/2.5]].

### Tricyclics: strong, cheap and dangerous in overdose
[[Tricyclics = older antidepressants that block two pumps and several receptors, named after their three-ring shape]] block the serotonin and noradrenaline pumps. They also block histamine, acetylcholine and alpha-1 receptors, so people feel sleepy, dry and dizzy.

- **Amitriptyline**: pain, headache prevention and sleep, in low doses.
- **Clomipramine**: the most serotonergic, used in OCD. Fits are more likely at high doses.
- **Imipramine**: depression, and bedwetting in children with a specialist.
- **Nortriptyline**: the gentlest, with fewer drying effects. Its blood level can be measured.

:::safety Tricyclics and overdose
They block sodium channels in the heart. An overdose can stop the heart, and a person may look well for the first hours. **Any overdose goes to hospital at once.** They are avoided after a recent heart attack and in people at risk of suicide, or given in small supplies.
:::

A heart tracing is done in heart disease and over the age of 50. More is in [[tricyclics -> antidepressants/2.3]].

### MAOIs: the enzyme blockers
Monoamine oxidase, **MAO**, breaks down serotonin, noradrenaline and dopamine. Block it, and all three rise.

:::widget synapse
{"drug": "maoi", "caption": "An MAOI blocks monoamine oxidase, the enzyme that breaks down serotonin, noradrenaline and dopamine inside nerve endings. Levels of all three rise. MAO in the gut also breaks down dietary tyramine; blocking it lets tyramine reach the blood and release noradrenaline, which can push blood pressure dangerously high."}
:::

The older ones, **phenelzine and tranylcypromine**, block the enzyme for good. The body needs about two weeks to make new enzyme. They can help when others fail, but the rules are strict:

- **Food**: no aged cheese, cured meat, soy sauce or strongly fermented food. These hold [[tyramine = a substance in aged and fermented food that can push blood pressure very high on an MAOI]].
- **Medicines**: no other antidepressant, tramadol, pethidine, stimulants, decongestants or cough syrup with dextromethorphan.
- **Waiting**: about two weeks between an MAOI and another antidepressant, three weeks with clomipramine or imipramine, and five weeks after fluoxetine.

**Moclobemide** lets go of the enzyme when tyramine arrives, so it is much safer. Its usual dose is 150 mg twice daily, up to 600 mg.

### Mr Shah and the cough syrup
One small purchase, two dangers. Find both.

:::widget decide
{"scene": "Mr Shah, 45, from Surat, is on phenelzine (an MAOI) for resistant depression, prescribed by a specialist. He has a cold and asks a chemist for a 'strong cough syrup'. The chemist gives him a syrup containing dextromethorphan and a decongestant.", "ask": "What is the danger, and what should have happened?", "choices": [{"label": "No danger; cough syrups are safe with antidepressants", "verdict": "harm", "outcome": "Within hours he becomes agitated, sweaty, feverish, with jerking muscles and a very high blood pressure. He is admitted to intensive care.", "why": "Dextromethorphan (serotonergic) with an MAOI can cause serotonin toxicity, and decongestants (sympathomimetics) can cause a hypertensive crisis."}, {"label": "He should have carried an MAOI warning card, checked every new medicine with a pharmacist or doctor, and used safe alternatives such as steam, saline and paracetamol", "verdict": "best", "outcome": "With the card, the chemist recognises the risk and offers safe symptomatic care.", "why": "People on MAOIs need written lists of forbidden foods and medicines (including many cough and cold remedies, tramadol, pethidine, triptans, other antidepressants and stimulants)."}, {"label": "Halve the cough syrup dose", "verdict": "harm", "outcome": "The reaction still occurs.", "why": "The combination is contraindicated, not dose-dependent in a safe way."}]}
:::

A pounding headache with very high blood pressure is a [[hypertensive crisis = blood pressure so high that it can damage the brain or heart within hours]]. It needs an ambulance, not a rest.

### Three ways to raise one messenger
You have now met a pump blocker, an enzyme blocker and, among stimulants, a releaser. Compare them on one noradrenaline nerve.

:::widget release
{"transmitter": "noradrenaline", "title": "Noradrenaline: three ways in", "caption": "Pick SSRI (blocks reuptake) and picture it on a noradrenaline nerve: this is the pump block of a tricyclic such as nortriptyline, of reboxetine, and part of bupropion's action. Pick MAOI: the stores fill, which is how the older MAOIs raise noradrenaline too. Pick Amphetamine to see why stimulants are different: they push noradrenaline out even with no signal."}
:::

### Which one for whom?
Look for the detail that rules a medicine in or out.

:::widget sort
{"prompt": "Which antidepressant suits each person best?", "buckets": ["Mirtazapine", "Bupropion", "Avoid tricyclics here"], "items": [{"text": "A thin 80-year-old with depression, poor sleep and loss of appetite", "bucket": 0}, {"text": "A man who stopped two SSRIs because of sexual side effects and wants to quit smoking; no seizures", "bucket": 1}, {"text": "A 19-year-old student with depression and a recent paracetamol overdose", "bucket": 2, "why": "Tricyclics are lethal in overdose; choose a safer option and limit supplies."}, {"text": "A woman with depression and obesity who fears weight gain; no eating disorder or seizures", "bucket": 1}, {"text": "A man with depression and a recent heart attack with conduction problems", "bucket": 2, "why": "Tricyclics slow cardiac conduction and are risky after a heart attack."}, {"text": "A woman with depression and insomnia who cannot tolerate SSRI nausea", "bucket": 0}]}
:::

:::recall
1. Why does mirtazapine cause little sexual dysfunction or nausea? || It blocks 5-HT2 and 5-HT3 receptors rather than flooding them.
2. Which antidepressant has no sexual side effects but lowers the seizure threshold? || Bupropion.
3. Why are tricyclics dangerous in overdose? || They block cardiac sodium channels, causing arrhythmias and seizures.
4. What diet is needed with irreversible MAOIs, and why? || A low-tyramine diet, to avoid hypertensive crisis.
5. Which antidepressant needs regular liver tests? || Agomelatine (also duloxetine caution in liver disease).
6. A woman wants bupropion because she fears weight gain. Which two questions must be asked first? || Has she ever had a fit, and does she ever restrict food or vomit after meals? Both make fits more likely.
:::

:::mcq
Q: A patient on an irreversible MAOI eats a large amount of aged cheese and develops a pounding headache and very high blood pressure. The cause is:
- Serotonin syndrome from the cheese
- *Tyramine-induced hypertensive crisis
- Neuroleptic malignant syndrome
- Hyponatraemia from too much salt
> Serotonin syndrome comes from too much serotonin and shows as jerking and sweating, not after cheese. Tyramine-induced hypertensive crisis is right: gut MAO normally destroys tyramine, and the medicine has blocked it. Neuroleptic malignant syndrome follows dopamine blockers. Hyponatraemia is not from salt, and it causes confusion, not very high blood pressure.

Q: Which antidepressant is most suitable for an underweight older adult with insomnia?
- Bupropion
- Fluoxetine
- *Mirtazapine
- Venlafaxine
> Bupropion lowers appetite and can disturb sleep. Fluoxetine is activating and may cut appetite early. Mirtazapine is right, because it brings sleep and appetite. Venlafaxine can raise blood pressure and does not help appetite.

Q: Kabir, 22, has depression and took an overdose last month. He asks for "the cheap tablet my uncle takes for pain", amitriptyline. What is the main worry?
- It would keep him awake at night
- It would make him lose too much weight
- It would raise his blood sodium level
- *It could kill him in an overdose
> It would not keep him awake; it is sedating. Weight usually goes up, not down. Sodium is not raised by it. "It could kill him in an overdose" is right, because tricyclics block the heart's sodium channels, so a safer medicine and small supplies are chosen.
:::

## 2.3 Antipsychotics: pathways and profiles [core][beginner]
In 1.3 you saw one medicine act in several places. Antipsychotics are the clearest case. Nearly all of them act on **dopamine D2 receptors**, and the brain uses dopamine in four different circuits.

### Four pathways, one block
The tablet cannot choose its pathway. Tap each area and note what the person would notice there.

:::widget brainmap
{"title": "Four dopamine pathways and what D2 blockade does in each", "focus": ["basal-ganglia", "prefrontal", "hypothalamus", "amygdala"], "notes": {"amygdala": "Mesolimbic pathway (from the midbrain to the nucleus accumbens and limbic areas): overactivity is linked with hallucinations and delusions. Blocking D2 here treats positive symptoms, and can flatten reward and motivation.", "prefrontal": "Mesocortical pathway: dopamine here is thought to be low in schizophrenia, linked with negative and cognitive symptoms. Blocking D2 here may worsen them; 5-HT2A blockade may release some dopamine.", "basal-ganglia": "Nigrostriatal pathway (substantia nigra to striatum): controls movement. Blocking D2 here causes stiffness, tremor, akathisia, dystonia and, long term, tardive dyskinesia.", "hypothalamus": "Tuberoinfundibular pathway (hypothalamus to pituitary): dopamine normally stops prolactin release. Blocking D2 raises prolactin: breast changes, stopped periods, sexual problems, bone loss."}, "caption": "One action, D2 blockade, gives very different effects depending on where it happens."}
:::

Only the first effect, calmer voices and beliefs, is wanted. The other three are the price. The four names are only addresses. **Mesolimbic** goes to the emotion areas: voices and delusions ease. **Mesocortical** goes to the front of the brain: drive and thinking may dull. **Nigrostriatal** runs the movement circuit: stiffness. **Tuberoinfundibular** goes to the pituitary: prolactin rises.

### What happens at one synapse
Dopamine is still made and still released. The message is only muffled.

:::widget release
{"transmitter": "dopamine", "title": "One synapse, the whole idea of an antipsychotic", "caption": "The receptor is covered, so less of the message gets through. In one pathway that quietens voices. In the movement pathway it causes stiffness, and at the pituitary it raises prolactin."}
:::

This is why antipsychotics calm psychosis but do not cure it. The extra dopamine signal is still there, and it is heard again if the medicine is stopped too soon.

### First and second generation
**First-generation** medicines are older: haloperidol, chlorpromazine, trifluoperazine, fluphenazine, flupentixol and zuclopenthixol. Most block D2 hard, so stiffness and prolactin are the main trouble.

**Second-generation** medicines are newer: risperidone, paliperidone, olanzapine, quetiapine, aripiprazole, amisulpride, lurasidone, ziprasidone, cariprazine and clozapine. Most also block serotonin 2A, or only partly open D2. At usual doses they cause less stiffness. Several cause more **weight gain and diabetes**.

:::widget link
{"home":"antipsychotics/1.1","kind":"pathways","note":"Switch on D2 block, then add 5-HT2A block. Watch the movement and prolactin pathways recover a little."}
:::

:::trap The group name does not choose the medicine
Risperidone and quetiapine are both "second generation". One raises prolactin and stiffens at higher doses. The other makes people sleepy and dizzy. Learn the medicine, not the label.
:::

### Portraits: the strong D2 blockers
Read each row as a short character sketch.

{rows}
| Medicine | Known for | Main trouble |
|---|---|---|
| **Haloperidol** | Strong and quick, little sleepiness. Tablet, injection, depot | Stiffness, spasm, restlessness, prolactin |
| **Chlorpromazine** | The first antipsychotic; very sedating | Falls from low blood pressure, dry mouth, sunburn |
| **Risperidone** | Effective, cheap, also in long-acting form | Prolactin; stiffness above about 6 mg |
| **Paliperidone** | Active form of risperidone; monthly injections and longer | Prolactin; dose depends on the kidneys |
| **Amisulpride** | Blocks only D2 and D3; low doses for negative symptoms | Very high prolactin; dose depends on the kidneys |

### Portraits: the sedating and the light
{rows}
| Medicine | Known for | Main trouble |
|---|---|---|
| **Olanzapine** | Very effective, calming | Weight, diabetes, blood fats |
| **Quetiapine** | Little stiffness; used in bipolar depression | Sleepiness, dizziness, weight |
| **Aripiprazole** | Half opens D2; little weight or prolactin | Restlessness, nausea; rarely gambling or shopping urges |
| **Lurasidone** | Little weight gain; bipolar depression | Must be taken with food; restlessness |
| **Ziprasidone** | Little weight gain; taken twice daily with food | Lengthens QT |
| **Cariprazine** | Half opens D3 and D2; stays for weeks | Restlessness |

**Clozapine** stands apart, and section 2.4 is about it. Usual doses of the others are in [[choosing, dosing and how long to treat -> antipsychotics/1.3]]. Ziprasidone is given as 40 to 80 mg twice daily, and cariprazine as 1.5 to 6 mg once daily.

### Why aripiprazole behaves differently
Haloperidol shuts the dopamine lock. Aripiprazole opens it part of the way and holds on tightly. Compare a full key, a half key and a blocker.

:::widget curve
{"kind": "dose-response", "title": "Full agonist, partial agonist and antagonist at the same receptor", "caption": "The half key has its own ceiling. Aripiprazole gives about a quarter to a third of dopamine's signal, however high the dose.", "show": "partial"}
:::

So the movement circuit and the pituitary still receive some signal. Prolactin stays low, or even falls. That is why aripiprazole is sometimes **added** when another antipsychotic has stopped a woman's periods. The usual complaint is [[akathisia = a tormenting inner restlessness with an urge to keep moving, usually caused by a medicine]].

### Ravi's neck twists
This happens most often in young men, in the first days.

:::widget decide
{"scene": "Ravi, 19, from Pune, was given haloperidol 10 mg yesterday for acute psychosis. Today his neck has twisted to one side, his eyes are rolling upwards and he is frightened and in pain.", "ask": "What is happening and what do you do?", "choices": [{"label": "Acute dystonia: give an anticholinergic (for example procyclidine or promethazine IM, or benztropine), reassure him, and lower the haloperidol dose or switch to an antipsychotic with lower movement risk", "verdict": "best", "outcome": "Within twenty minutes of the injection the spasm eases. He is switched to a lower dose of a second-generation antipsychotic and does not have another episode.", "why": "Acute dystonia is common in young men starting high-potency antipsychotics, usually within the first days. It responds quickly to anticholinergics."}, {"label": "He is pretending; ignore it", "verdict": "harm", "outcome": "The spasm continues for hours; he refuses all future medicine.", "why": "Dystonia is a real, painful and frightening reaction; laryngeal dystonia can threaten breathing."}, {"label": "Increase haloperidol because he is distressed", "verdict": "harm", "outcome": "The dystonia worsens.", "why": "The medicine is causing the problem."}]}
:::

### Four movement problems, four times
The time since starting is your best clue.

{rows}
| Problem | When | What the doctor may do |
|---|---|---|
| **Acute dystonia**, a painful spasm | Hours to days | Promethazine 25 to 50 mg or procyclidine 5 to 10 mg by injection |
| **Akathisia**, restless inside | Days to weeks | Lower the dose; propranolol 10 to 20 mg twice daily; low-dose mirtazapine |
| **Parkinsonism**, slow, stiff, shaky | Weeks | Lower the dose or switch; trihexyphenidyl 2 mg, up to 4 to 6 mg, if needed |
| **Tardive dyskinesia**, chewing and tongue movements | Months to years | Review the need; switch to clozapine or quetiapine |

:::safety Akathisia is linked with suicide
Pacing is easily read as "more agitated", and the dose goes up. That makes it worse. Ask: "Do you feel restless inside?" and then ask about thoughts of suicide. A spasm with noisy breathing is an emergency.
:::

Rating scales and the full picture are in [[movement side effects -> antipsychotics/2.1]].

### Checks, choices and long-acting injections
**Checks.** Weight and waist at the start, every week for six weeks, at 12 weeks, then at least yearly. Blood pressure, blood sugar and blood fats at the start, at about 3 months, then yearly. A heart tracing when there is heart risk. Prolactin when periods stop or milk appears. **Metformin** can reduce the weight gain.

**Choices.** Now match the person to the medicine.

:::widget sort
{"prompt": "Which antipsychotic suits each person best?", "buckets": ["Aripiprazole", "Olanzapine is a poor choice here", "Quetiapine", "Avoid typicals here"], "items": [{"text": "A 24-year-old woman with first-episode psychosis, obese, with a family history of diabetes", "bucket": 1, "why": "Olanzapine has the highest metabolic risk; aripiprazole or lurasidone are better choices."}, {"text": "A woman on risperidone whose periods have stopped and who wants to conceive", "bucket": 0, "why": "Aripiprazole lowers prolactin and is a useful switch or add-on."}, {"text": "A man with Parkinson's disease who has developed hallucinations", "bucket": 2, "why": "Low-dose quetiapine (or clozapine, or pimavanserin where available) causes little worsening of parkinsonism."}, {"text": "An older man with Lewy body dementia and frightening hallucinations", "bucket": 3, "why": "Severe neuroleptic sensitivity; cholinesterase inhibitors first, then very cautious quetiapine if unavoidable."}, {"text": "A woman with bipolar depression and insomnia", "bucket": 2}, {"text": "A young man with schizophrenia who has gained 15 kg on olanzapine", "bucket": 0}]}
:::

### Tablet or long-acting injection
A [[depot = a long-acting injection into a muscle that releases the medicine slowly over weeks]] helps people who cannot take a tablet every day. Compare the two roads.

:::widget journey
{"drug": "paliperidone palmitate", "target": "dopamine D2 and serotonin 2A receptors in the striatum, limbic system and cortex", "routes": ["depot", "oral"], "notes": {"slow": "The palmitate ester dissolves slowly from the muscle over weeks, so one injection lasts a month (longer forms last three or six months).", "out": "Paliperidone is cleared mostly by the kidneys, so doses are reduced in kidney disease."}, "caption": "Compare the depot route with the tablet route. The depot gives steady levels without daily tablets, but side effects also fade slowly."}
:::

A depot is a choice, not a punishment. Its strength is also its weakness: a side effect cannot be taken back once the dose is in. The tablet form is tried first. After olanzapine's long-acting injection, the person is watched for 3 hours, because rarely it causes sudden heavy sleepiness and confusion.

:::recall
1. Name the four dopamine pathways and the effect of D2 blockade in each. || Mesolimbic (treats positive symptoms), mesocortical (may worsen negative and cognitive symptoms), nigrostriatal (movement side effects), tuberoinfundibular (raised prolactin).
2. Which antipsychotic causes the most weight gain after clozapine? || Olanzapine.
3. Which antipsychotics raise prolactin most? || Amisulpride, risperidone, paliperidone, first-generation drugs.
4. What is acute dystonia and how is it treated? || A painful muscle spasm early in treatment; anticholinergic injection.
5. Which antipsychotic is a partial agonist and lowers prolactin? || Aripiprazole.
6. Pacing starts a week after an antipsychotic is raised. What two questions do you ask? || Do you feel restless inside? Have you had thoughts of ending your life?
:::

:::mcq
Q: Raised prolactin from antipsychotics results from D2 blockade in which pathway?
- Mesolimbic pathway
- Mesocortical pathway
- Nigrostriatal pathway
- *Tuberoinfundibular
> The mesolimbic pathway is where block eases voices and delusions. The mesocortical pathway deals with drive and thinking. The nigrostriatal pathway controls movement. Tuberoinfundibular is right: it runs from the hypothalamus to the pituitary, where dopamine holds prolactin down.

Q: A man on haloperidol cannot sit still, paces, and feels inner restlessness. This is:
- Acute dystonia
- *Akathisia
- Tardive dyskinesia
- Neuroleptic malignant syndrome
> Acute dystonia is a painful spasm, not pacing. Akathisia is right: an inner restlessness that forces a person to move. Tardive dyskinesia is chewing and tongue movement after months or years. Neuroleptic malignant syndrome brings fever, rigidity and confusion.

Q: Leela, 24, has taken risperidone for five months. Her voices are quiet, but her periods have stopped and she wants to change. Which switch makes most sense to raise with her doctor?
- *Aripiprazole, because it half opens D2
- Amisulpride, because it blocks D2 and D3
- Paliperidone, because it lasts for a month
- Haloperidol, because it is older and cheaper
> Aripiprazole is right: it keeps some dopamine signal at the pituitary, so prolactin falls. Amisulpride raises prolactin most of all. Paliperidone is the active form of the very medicine she takes. Haloperidol blocks D2 strongly and would keep prolactin high.
:::

## 2.4 Clozapine in depth [core][beginner]
Two antipsychotics have failed, and Mrs Dsouza still hears voices every hour. For her there is one medicine with clear proof. It is also the one people fear most. This section shows how careful checking turns that fear into a plan.

### Why clozapine is worth the trouble
[[Treatment-resistant schizophrenia = schizophrenia that has not improved after two different antipsychotics, each at a good dose for long enough]] affects a large minority of people with the illness. When two medicines have failed, a third ordinary one rarely helps. Clozapine helps roughly 4 to 6 in 10 of them.

It does more. It lowers **suicidal behaviour** in schizophrenia, and it helps severe aggression. In long-term studies, people who take it live longer than those who take no antipsychotic.

Yet it is often started years late, because of fear of its side effects. Every serious one of them has a check that catches it early. Learn them as pairs: the danger, and the check.

### What it touches in the brain
Clozapine is strange. It covers only about 40 to 60% of D2 receptors, less than other antipsychotics need, and it lets go quickly. See where it sits beside the others:

:::widget link
{"figure":"d2-occupancy","title":"The window for D2 block","note":"Clozapine works *below* this window. So D2 block alone cannot explain why it helps."}
:::

It also blocks H1, M1, alpha-1 and 5-HT2C receptors strongly. From 1.3 you can now predict the common side effects: sleepiness, constipation, a fast heart, dizziness and weight gain. Little stiffness and little prolactin is the good side of the same profile.

### The step by step start
Clozapine is never started at a full dose. The heart, the blood pressure and the brain need time. Tap through the steps.

:::widget flow
{"title": "Starting clozapine safely", "layout": "chain", "nodes": [{"id": "a", "label": "Confirm treatment resistance", "detail": "Two adequate trials of different antipsychotics (adequate dose, duration and adherence), with persisting symptoms."}, {"id": "b", "label": "Baseline checks", "detail": "Full blood count with neutrophils, weight, BMI, blood pressure, pulse, temperature, glucose or HbA1c, lipids, ECG; troponin and CRP baseline; bowel habit; smoking status."}, {"id": "c", "label": "Register and consent", "detail": "Register with the blood monitoring service; explain side effects, blood tests and what to report (fever, sore throat, chest pain, constipation)."}, {"id": "d", "label": "Titrate slowly", "detail": "Start with 12.5 mg once or twice on day 1, increase gradually towards a target, often 300 to 450 mg, watching pulse, blood pressure and temperature."}, {"id": "e", "label": "Monitor blood counts", "detail": "Weekly at first, then fortnightly, then monthly, according to the monitoring schedule."}, {"id": "f", "label": "Watch for myocarditis", "detail": "Mostly in the first four weeks: fever, chest pain, fast pulse, breathlessness, raised troponin or CRP. Stop and refer urgently."}, {"id": "g", "label": "Check the level", "detail": "Plasma level after a week at a steady dose if response is poor or side effects appear; usual target about 350 micrograms per litre or above."}, {"id": "h", "label": "Prevent constipation", "detail": "Ask at every visit; prescribe laxatives early. Clozapine-induced gut hypomotility can be fatal."}], "caption": "Most serious problems happen early, so the first weeks are the most closely watched."}
:::

### If doses are missed
The usual steps are these, for learning: ${medDoses("clozapine")}. They hold only while tablets are taken every day.

:::safety Two days missed: start again
If the person misses **more than 48 hours**, they must not go back to the old dose. The body has lost its adjustment, and blood pressure can crash. The doctor starts again from 12.5 mg.
:::

A clinic guide is in [[starting clozapine step by step -> antipsychotics/3.4]].

### Danger one: too few white cells
[[Neutrophils = the white blood cells that fight bacteria first]] can fall. A mild fall is [[neutropenia = too few neutrophils in the blood]]. A near-total loss is [[agranulocytosis = an almost complete loss of the white cells that fight infection]]. It happens in fewer than 1 in 100 people, mostly in the first 18 weeks.

That is the reason for the blood tests: **weekly for at least 18 weeks**, then less often, by the rules of the country and the monitoring service. Fever or a sore throat means a blood count the same day.

Some healthy people, often of African or Middle Eastern origin, naturally have lower counts. They need adjusted limits, not a refusal.

### Danger two: an inflamed heart
[[Myocarditis = inflammation of the heart muscle]] is rare, and it comes early: mostly in weeks two to four. The signs look ordinary: fever, a fast pulse, chest pain, tiredness, breathlessness. So the heart blood tests, **troponin and CRP**, are checked every week for four weeks.

What would you do for her?

:::widget decide
{"scene": "Mrs Dsouza, 36, in Mangaluru, has treatment-resistant schizophrenia. In the third week of clozapine titration she develops a fever of 38.4 degrees, a pulse of 128 and mild chest discomfort. Her neutrophil count is normal.", "ask": "What do you do?", "choices": [{"label": "Assume it is the common benign clozapine fever and continue titration", "verdict": "harm", "outcome": "Two days later she is breathless and hypotensive with heart failure from myocarditis.", "why": "Fever is common early on, but fever with tachycardia and chest symptoms in the first weeks must be treated as possible myocarditis until proven otherwise."}, {"label": "Pause clozapine, check troponin, CRP and ECG urgently, and get a medical or cardiology opinion; restart only if myocarditis is excluded", "verdict": "best", "outcome": "Her troponin and CRP are raised. Clozapine is stopped and she recovers with cardiology care. A careful later rechallenge is discussed in a specialist setting.", "why": "Early recognition of clozapine myocarditis saves lives. Baseline and weekly troponin and CRP in the first month help detect it."}, {"label": "Add paracetamol and increase clozapine faster to finish titration", "verdict": "harm", "outcome": "Her condition worsens.", "why": "Faster titration increases myocarditis risk."}]}
:::

### Danger three: a gut that stops
Constipation sounds harmless. On clozapine it can kill. The gut slows, stool backs up, and the bowel can block or tear. In some surveys this has killed more people than the loss of white cells.

People rarely mention it. So **ask at every visit**: "When did you last pass stool? Is it hard? Any pain or swelling?" Laxatives are started early, and other drying medicines are avoided.

:::safety Go to hospital now
On clozapine, belly pain, swelling or vomiting with no stool is an emergency. No stool for 2 to 3 days, even without pain, needs a doctor the same day. It is not a matter for more isabgol at home.
:::

### Danger four: fits, and why the level matters
Fits become more likely as the dose and the blood level rise. Watch the two lines part.

:::widget curve
{"kind": "dose-response", "title": "Clozapine: why the blood level matters", "caption": "Response becomes more likely once the blood level is around 350 nanograms per millilitre, while the risk of seizures and other side effects keeps climbing at higher levels, especially above about 1000. Measuring the level helps you know whether a poor response means too little drug or the wrong drug.", "show": "harm"}
:::

The useful level starts at about **350 nanograms per millilitre**, which is the same number in micrograms per litre. Above about 600 to 1,000 the danger of fits climbs. Four things move the level without any change of dose:

- **Stopping smoking** raises it, often by half, within about a week. Smokers have lower levels.
- **Infection with fever** raises it.
- **Fluvoxamine or ciprofloxacin** raises it, and so can contraceptive pills.
- **Carbamazepine** lowers it, and it also harms white cells. It is not combined with clozapine.

### Living with clozapine day to day
{rows}
| Trouble | What helps |
|---|---|
| Wet pillow from saliva | A towel, sleeping on the side; hyoscine at night, glycopyrrolate or atropine drops from the doctor |
| Sleepiness | Often eases; most of the dose at night |
| Weight, sugar | Weigh early and often; food and walking plan; metformin |
| Dizziness, fast pulse | Slow increases; stand up slowly |
| Wetting the bed | Ask privately; less fluid in the evening, dose timing |

When the benefit is only partial, doctors may add amisulpride or aripiprazole, or offer [[ECT]].

Your part as a psychologist is large. You see the person more often than anyone. Ask about bowels, fever, smoking and missed days. Then tell the team.

:::recall
1. What is clozapine's unique indication? || Treatment-resistant schizophrenia (two failed adequate trials).
2. Name four serious clozapine risks. || Agranulocytosis, myocarditis, constipation and ileus, seizures.
3. When is myocarditis most likely? || In the first weeks, especially weeks two to four.
4. Why do clozapine levels rise when someone stops smoking? || Tobacco smoke induces CYP1A2; stopping removes the induction.
5. How is clozapine hypersalivation treated? || Hyoscine at night, glycopyrrolate, atropine drops or amisulpride add-on.
6. A man on clozapine missed three days of tablets on a train journey. What should he do? || Not take the old dose. Call the clinic the same day, because it must be started again from 12.5 mg.
:::

:::mcq
Q: A patient on clozapine has had no bowel movement for five days and has abdominal pain. The correct action is:
- Reassure; constipation is harmless on clozapine, and it settles by itself with more water and walking
- *Treat as possible clozapine-induced gut hypomotility: urgent assessment and laxatives, and medical review
- Increase clozapine, because pain with no clear cause may be a new delusion about the body; review in a week
- Add an anticholinergic to relax the bowel, and see the patient again at the next planned blood test
> "Reassure; constipation is harmless on clozapine, and it settles by itself with more water and walking" is the mistake that kills. Treating it as possible gut slowing with urgent assessment is right, because five days with pain may mean a blocked bowel. Increasing clozapine slows the gut further, and pain must not be taken for a delusion. Adding an anticholinergic does not help the bowel move, it slows it further, and the next planned blood test is far too late.

Q: Clozapine levels are typically lower in:
- Non-smokers
- *Smokers
- People taking fluvoxamine
- People with infections
> Non-smokers have higher levels on the same dose. Smokers is right, because smoke speeds up CYP1A2, which clears clozapine. People taking fluvoxamine have much higher levels. People with infections also have higher levels.

Q: Joseph has been steady on clozapine for two years. He stopped smoking ten days ago and is now very sleepy and drooling. What is the best explanation?
- His illness is coming back after two years
- He is missing the calming effect of nicotine
- *His clozapine level has risen without smoke
- His white cells have dropped to a low level
> Returning illness would bring voices or fear, not drooling. Missing nicotine makes people irritable, not drugged. A risen clozapine level is right: smoke had been speeding up its breakdown, and that has stopped. A low white cell count shows as fever and sore throat.
:::

## 2.5 Mood stabilisers, profile by profile [core][beginner]
Antidepressants lift mood, and antipsychotics calm psychosis. A person with bipolar disorder needs something else: mood that stays between the walls. A [[mood stabiliser = a medicine that treats or prevents the highs and lows of bipolar disorder]] does that. The four main ones work in very different ways.

### Lithium travels like salt
Lithium is not a designed molecule. It is a simple salt, a close cousin of sodium. The body cannot tell the two apart well, and that explains almost everything about it. Follow its road, and notice which organ it never needs.

:::widget journey
{"drug": "lithium carbonate", "target": "enzymes inside neurons such as inositol monophosphatase and GSK-3, changing second messenger signalling", "routes": ["oral"], "notes": {"liver": "Lithium is not broken down by the liver at all. Liver enzyme interactions do not matter; kidney interactions matter a great deal.", "blood": "Lithium is not bound to proteins and spreads through body water, so dehydration concentrates it.", "out": "Removed almost entirely by the kidneys, handled like sodium. Anything that makes the kidneys hold on to salt raises the level."}, "caption": "Follow lithium's route and notice where the danger points are: the kidney, not the liver."}
:::

It prevents both mania and depression, treats mania, and helps when an antidepressant alone is not enough. Above all, it **lowers the risk of suicide** more clearly than any other mood stabiliser.

### Living with lithium
Usual long-term blood levels are **0.6 to 0.8 mmol/L**. They are higher in acute mania and lower in older people. The blood is taken 12 hours after the last dose, about 5 to 7 days after any change.

Over years it can affect three glands and organs, so all are tested every six months.

- **Kidney**: thirst and passing much urine; in some people, slow loss of function.
- **Thyroid**: it may become underactive in about 1 or 2 in 10. Thyroxine treats that, and lithium can go on.
- **Parathyroid**: calcium in the blood may rise.

Other common troubles are a fine tremor, weight gain, acne and worse psoriasis. Brands release lithium differently, so the brand is not switched without a new level.

### How the level creeps up
Most poisoning happens on an unchanged dose. The kidney is short of salt or water, so it holds on to both, and lithium stays behind with them. Follow the chain.

:::widget flow
{"title": "How lithium toxicity builds up", "layout": "chain", "nodes": [{"id": "a", "label": "A trigger", "detail": "Vomiting and diarrhoea, a heatwave or fever, a new NSAID painkiller, an ACE inhibitor or thiazide, or a crash diet."}, {"id": "b", "label": "Less lithium leaves the body", "detail": "The kidney handles lithium like sodium. When the body is short of salt or water, it holds on to both."}, {"id": "c", "label": "Level rises", "detail": "Even on an unchanged dose, the blood level climbs above the safe range."}, {"id": "d", "label": "Early signs", "detail": "Coarse tremor, nausea, vomiting, diarrhoea, unsteadiness, slurred speech."}, {"id": "e", "label": "Severe toxicity", "detail": "Confusion, muscle jerks, seizures, heart rhythm problems, kidney failure."}, {"id": "f", "label": "Act", "detail": "Stop lithium, check the level and kidneys urgently, give fluids, treat in hospital; dialysis for severe cases."}], "caption": "Teach patients the triggers and the early signs, and to contact the doctor the same day, and ask before the next dose, if they become unwell."}
:::

Four kinds of medicine do the same: **ibuprofen-type painkillers, ACE inhibitors, angiotensin blockers** and **thiazide** water tablets. The middle two are common blood pressure tablets. Paracetamol is the safer painkiller.

:::safety Lithium toxicity
**Vomiting, loose motions, fever or worse shaking**: call the doctor the same day, and ask before the next dose. **Unsteady, slurred, confused, very drowsy or a fit**: hospital now. Severe cases may need dialysis. Never stop lithium suddenly without advice, because mania can return.
:::

### What lithium does inside the cell
Lithium has no receptor. It slips into the cell and slows two enzymes that carry messages onward: **inositol monophosphatase** and **GSK-3**.

:::widget link
{"figure":"lithium-neuron","title":"Lithium inside a nerve cell","note":"Look for the two enzymes. An overexcited signal is softened inside the cell, whichever messenger started it."}
:::

This may be why it steadies highs and lows alike. How it works is told slowly in [[how lithium works -> stabilisers/5.1]].

### Valproate: fast, strong, and not in pregnancy
Valproate works quickly in mania, also in mixed states. A doctor can start it at a fairly full dose. Common troubles are weight gain, tremor, hair loss, raised liver enzymes and low platelets.

:::safety Valproate and pregnancy
About **1 in 10** exposed babies has a major birth defect. Up to **3 or 4 in 10** have problems with learning and development. Girls and women who could become pregnant should not take it unless nothing else works, and then only with a **pregnancy prevention plan**. A woman who is already pregnant must not stop it alone: she needs her doctor at once.
:::

### Valproate: more to watch
There may also be a small risk to children fathered by men who take it, so men should ask about contraception. Confusion on valproate can come from [[ammonia = a waste product that the liver normally clears; too much causes confusion]], even when liver tests are normal. Vomiting with severe belly pain, yellow eyes or unusual bruising needs urgent care: the pancreas, the liver or the platelets may be in trouble.

Liver tests and a blood count are done at the start and in the first six months. Weight is followed throughout. In young women it can also disturb periods and the ovaries.

### Carbamazepine and oxcarbazepine
Carbamazepine is a second choice for mania. Its great habit is **speeding up the liver**. It clears contraceptive pills, many antipsychotics, lamotrigine and even itself. A woman on the pill may become pregnant without missing one.

It can lower sodium and white cells. Its gravest danger is a severe skin reaction, [[Stevens-Johnson syndrome = a dangerous reaction to a medicine in which skin and mouth blister and peel]]. People with a gene variant called **HLA-B*15:02** carry a much higher risk. It is common in South East Asia and is found in some Indian communities. So the gene test is done before starting, where available.

**Oxcarbazepine** is a close relative. It has fewer interactions, but lowers sodium more often.

### Lamotrigine: slow and steady
Lamotrigine is best at **preventing bipolar depression**. It does little against mania. It adds no weight, and people usually feel well on it. So why is it raised so slowly?

Because going fast raises the risk of the same skin reaction. The usual climb is 25 mg for two weeks, then 50 mg for two weeks, then up. **Valproate doubles its level, so the dose is halved.** Carbamazepine and contraceptive pills with oestrogen lower its level.

:::safety Any rash on lamotrigine or carbamazepine
A rash in the first weeks needs a doctor the same day. With fever, sore eyes, mouth ulcers or blisters: hospital now. If about 5 days of lamotrigine are missed, it is started again from the lowest dose.
:::

### Lithium and lamotrigine side by side
The two protect different ends of the same illness.

:::widget compare
{"title": "Lithium and lamotrigine for long-term care", "a": {"label": "Lithium", "points": ["Best at preventing mania, and also helps depression", "Lowers suicide risk", "Needs blood levels, kidney and thyroid checks", "Narrow safe range; dehydration and some painkillers raise levels", "Tremor, thirst, weight gain"], "summary": "The strongest protector, with the most monitoring."}, "b": {"label": "Lamotrigine", "points": ["Best at preventing bipolar depression, weak against mania", "No routine blood levels", "Slow start to avoid a dangerous rash", "Weight-neutral and usually well tolerated", "Dose halved with valproate, raised with the pill"], "summary": "Easy to live with, aimed at the depressive pole."}, "caption": "The choice often follows the person's pattern: mostly manic relapses, or mostly depressive ones."}
:::

### Who gets which?
Think of the person's pattern, plans for children, kidneys and other tablets. Doses are in [[lithium -> stabilisers/1.1]] and the sections after it.

:::widget sort
{"prompt": "Which mood stabiliser fits each person best?", "buckets": ["Lithium", "Valproate", "Lamotrigine", "Avoid valproate"], "items": [{"text": "A 40-year-old man with bipolar I disorder, frequent manic relapses and a past suicide attempt, normal kidneys", "bucket": 0}, {"text": "A 23-year-old woman with bipolar disorder planning pregnancy next year", "bucket": 3, "why": "Valproate is highly teratogenic; consider lithium, some antipsychotics or lamotrigine depending on her pattern."}, {"text": "A woman whose bipolar disorder is mostly depressive episodes with rare mild hypomania", "bucket": 2}, {"text": "A man with acute mixed mania who needs a rapid effect, no pregnancy risk, normal liver", "bucket": 1}, {"text": "A 30-year-old woman with mania who will not use contraception", "bucket": 3}, {"text": "A man with bipolar disorder who takes daily ibuprofen for arthritis", "bucket": 1, "why": "NSAIDs raise lithium levels; if lithium is chosen, the painkiller plan must change and levels must be watched."}]}
:::

The level of each of these settles only after four to five half-lives, as you saw in 1.2. That is why a lithium level is not checked the next morning.

:::recall
1. Name four medicines that raise lithium levels. || NSAIDs, ACE inhibitors, angiotensin receptor blockers, thiazide diuretics.
2. Give four signs of lithium toxicity. || Coarse tremor, vomiting and diarrhoea, unsteadiness, slurred speech, confusion, seizures.
3. Why should valproate be avoided in women who could become pregnant? || High rates of birth defects and neurodevelopmental harm.
4. Which mood stabiliser is best for preventing bipolar depression? || Lamotrigine.
5. Which gene test should be done before carbamazepine in people of South or Southeast Asian ancestry? || HLA-B*15:02.
6. A woman takes lamotrigine and wants to start a contraceptive pill with oestrogen. What should she know? || The pill can lower her lamotrigine level, so her doctor should know before she starts or stops it.
:::

:::mcq
Q: A woman on lithium starts diclofenac for back pain and develops coarse tremor and vomiting. The most likely cause is:
- Viral gastroenteritis that began by chance
- *Lithium toxicity from reduced lithium excretion
- Hypothyroidism after years of lithium use
- Serotonin syndrome from the two together
> Viral gastroenteritis could cause vomiting, but a coarse shake after a new painkiller points elsewhere. Lithium toxicity from reduced excretion is right: diclofenac makes the kidney hold on to lithium. Hypothyroidism after lithium use develops over months. Serotonin syndrome does not come from these two together; it needs a serotonin medicine.

Q: Lamotrigine must be titrated slowly mainly to reduce the risk of:
- Weight gain and raised blood sugar in time
- *Serious rash such as Stevens-Johnson syndrome
- Kidney damage with thirst and much urine
- Hypothyroidism with tiredness and dry skin
> Weight gain with raised blood sugar is not typical of lamotrigine. Serious rash such as Stevens-Johnson syndrome is right, and a slow start lowers the risk. Kidney damage with thirst belongs to lithium. Hypothyroidism with tiredness also belongs to lithium.

Q: Sunita, 26, has bipolar disorder. She is well on valproate and says she would like a baby next year. What is the best next step?
- Stop valproate tonight, to be on the safe side
- *See her psychiatrist now to plan a change first
- Halve the valproate, because low doses are safe
- Wait until she is pregnant and then decide
> Stopping tonight could bring back mania. Seeing her psychiatrist now to plan a change is right: another medicine is set up before she tries to conceive. Halving is not enough, since the risk is present at every dose. Waiting until she is pregnant is too late, because the baby's spine forms in the first weeks.
:::

## 2.6 Calming, sleep and side-effect medicines [core][beginner]
Many strips on a kitchen shelf in India are not antidepressants at all. They are calming tablets, sleeping tablets, and tablets that treat the side effects of other tablets. Used briefly they help a great deal. Used for years they cause much of the trouble you will see.

### Benzodiazepines press the brake harder
GABA is the brain's brake. A [[benzodiazepine = a calming medicine, such as clonazepam or lorazepam, that makes the brain's brake GABA work better]] does not press the brake itself. It sits **beside** the GABA site and makes GABA's own push stronger. Such a helper is called a [[positive allosteric modulator = a substance that sits at a side site on a receptor and makes the real messenger work better]].

:::widget receptor
{"receptor": "GABA-A", "title": "Benzodiazepines are not agonists", "caption": "Benzodiazepines bind beside the GABA site and make GABA work better (positive allosteric modulation); on their own they open the channel very little. Use the receptor model to compare a full agonist with this kind of booster, and see why flumazenil, an antagonist at the benzodiazepine site, reverses them."}
:::

That is why it works within an hour, in anxiety, agitation, fits, alcohol withdrawal and [[catatonia = a state in which a person stops moving or speaking, or holds strange postures]].

### GABA's site and the side site
On the receptor there are two different places, and that explains one important safety fact.

:::widget link
{"figure":"benzo-gabaa","title":"The GABA-A receptor and its side site","note":"Find GABA's own site, and the side site where benzodiazepines sit. Alcohol and barbiturates use other sites on the same receptor, so the effects add up."}
:::

A benzodiazepine needs GABA to be there. With no GABA, it does almost nothing, so on its own it rarely kills. Barbiturates, an older group, can open the channel without GABA. That made them far more dangerous in overdose, and doctors left them. Add alcohol or an opioid to a benzodiazepine, and this safety is gone.

### The price of quick relief
The same brake slows more than worry. Expect sleepiness, unsteady walking, falls and gaps in memory. New learning suffers, including what is learned in therapy.

:::safety Two deadly mixtures and one deadly stop
**With opioids or alcohol**, benzodiazepines can stop breathing. **Stopped suddenly** after weeks of daily use, they can cause fits. A person who is hard to wake, or breathing slowly, needs an ambulance now.
:::

### How a few nights become five years
Nobody plans to become dependent. Follow the circle once around and find the moment when it could have been broken.

:::widget flow
{"title": "How regular benzodiazepine use becomes dependence", "layout": "cycle", "nodes": [{"id": "a", "label": "Anxiety or insomnia", "detail": "A real problem, often at a stressful time."}, {"id": "b", "label": "Benzodiazepine taken", "detail": "Quick relief; the person feels calm or sleeps."}, {"id": "c", "label": "Brain adapts", "detail": "GABA-A receptors adapt (tolerance). The same dose works less well."}, {"id": "d", "label": "Between-dose rebound", "detail": "As the dose wears off, anxiety and wakefulness return, sometimes worse than before."}, {"id": "e", "label": "Another dose, or a higher one", "detail": "Taken to relieve the rebound, which teaches the brain that the tablet is needed."}], "caption": "The cycle explains why short courses are preferred, and why stopping must be slow."}
:::

The tablet is relieving a problem that the tablet has made. Explain that to the person without blame. Stopping is possible, but slowly, over months: see [[stopping benzodiazepines safely -> stabilisers/2.4]].

### Telling the benzodiazepines apart
Two things matter: how fast it starts, and how long it stays. A fast, short one gives the sharpest relief and the hardest rebound.

{rows}
| Medicine | Speed and stay | Where it is used |
|---|---|---|
| **Alprazolam** | Fast and short | Panic, but best avoided: strong dependence |
| **Lorazepam** | Medium; no active leftovers | Agitation, catatonia, **liver disease** |
| **Clonazepam** | Slow and long | Panic, akathisia, some sleep disorders |
| **Diazepam** | Fast, then very long | Alcohol withdrawal, coming off others |
| **Chlordiazepoxide** | Long | Alcohol withdrawal |
| **Etizolam** | Fast and short; a close cousin | Common in Indian combination tablets; same dependence |

Always read the small print of a "gas and tension" tablet. Many hold a benzodiazepine that the person does not know about.

### Sleep tablets and slower calmers
Sleep is switched on by a small centre deep in the brain that quietens the waking centres. Sleeping tablets push this switch from outside.

- **Zolpidem and zopiclone** act at the same receptor as benzodiazepines and carry similar risks. Some people walk, eat or drive while asleep.
- **Melatonin** tells the body it is night. It helps most with a shifted body clock and in older people.
- **Hydroxyzine and promethazine** are allergy tablets that make people sleepy. They are drying, so they confuse older people.
- **Buspirone** calms general anxiety slowly, over 2 to 4 weeks. No sleepiness to speak of, and **no dependence**. It is useless if taken only "when needed".
- **Pregabalin** helps anxiety and nerve pain. It can be misused, and with opioids it can stop breathing. **Gabapentin** is similar, and is used mainly for nerve pain.

For long-lasting poor sleep, a talking treatment works better than any of these: [[treating insomnia properly -> stabilisers/2.3]].

### Propranolol: calm hands, not a calm mind
Propranolol blocks adrenaline in the heart and muscles. The hands stop shaking and the heart slows, though the worry stays. It helps performance anxiety, akathisia and lithium tremor, often at 10 to 20 mg.

:::safety Not in asthma, and never a large supply
It can close the airways in **asthma**, and it is unsafe with a very slow pulse or heart block. It can hide the warning signs of low sugar in diabetes. An overdose is very dangerous, so it is a poor choice for a person at risk of suicide.
:::

### Tablets for side effects
**Trihexyphenidyl** is given with many antipsychotic strips in India. In the movement circuit, dopamine and acetylcholine balance each other. Block dopamine, and acetylcholine has the upper hand. See how the balance is restored.

:::widget receptor
{"receptor": "muscarinic M1", "title": "Trihexyphenidyl: balancing the movement circuit", "caption": "In the striatum, dopamine and acetylcholine pull in opposite directions. Block dopamine with an antipsychotic and acetylcholine wins: stiffness and dystonia. Pick Antagonist: that is trihexyphenidyl blocking M1 receptors, restoring the balance. It helps dystonia and parkinsonism, not restlessness, can worsen tardive dyskinesia, and brings confusion, constipation and misuse risk, so it is not given routinely."}
:::

It has a cost: dry mouth, constipation, poor memory and confusion. Some people misuse it for a "high". So it is given **when stiffness appears**, not to everybody, and reviewed every few months. It is lowered slowly. Long use in tardive dyskinesia can make the movements worse.

Two other helpers: **metformin**, 500 mg up to 1,000 mg twice daily, cuts antipsychotic weight gain by about 3 kg on average, with kidney and vitamin B12 checks. **Aripiprazole** can be added when prolactin is high.

### Good use or poor use?
Judge each prescription. Ask what it is for, for how long, and with what else.

:::widget sort
{"prompt": "Good use or poor use? Place each prescription.", "buckets": ["Good use", "Poor use"], "items": [{"text": "Lorazepam IM for a man with catatonia", "bucket": 0}, {"text": "Alprazolam nightly for two years for mild insomnia in a 75-year-old", "bucket": 1}, {"text": "Trihexyphenidyl automatically added for everyone starting risperidone", "bucket": 1, "why": "Use anticholinergics only when movement side effects occur."}, {"text": "Propranolol for akathisia in a man with no asthma", "bucket": 0}, {"text": "Diazepam reducing course for alcohol withdrawal", "bucket": 0}, {"text": "Pregabalin and a benzodiazepine for a man on methadone who also drinks", "bucket": 1, "why": "Combining sedatives with opioids and alcohol risks fatal breathing suppression."}, {"text": "Metformin for a young man who gained weight on olanzapine", "bucket": 0}]}
:::

:::recall
1. How do benzodiazepines work? || They enhance GABA at GABA-A receptors (positive allosteric modulation).
2. Name four risks of benzodiazepines. || Sedation and falls, memory problems, dependence and withdrawal seizures, respiratory depression with alcohol or opioids.
3. Which benzodiazepine is preferred in liver disease? || Lorazepam.
4. Why should trihexyphenidyl not be given routinely? || It worsens memory, can be misused and may worsen tardive dyskinesia; use only when movement side effects occur.
5. Which non-sedating anxiolytic has no dependence risk? || Buspirone.
6. A man takes buspirone only on bad days and says it is useless. What do you explain? || It has to be taken every day and works slowly, over 2 to 4 weeks. It is not a rescue tablet.
:::

:::mcq
Q: Which combination carries the greatest risk of fatal respiratory depression?
- Sertraline, propranolol and paracetamol
- *Methadone, a benzodiazepine and alcohol
- Lithium, quetiapine and thyroxine
- Mirtazapine, melatonin and caffeine
> Sertraline, propranolol and paracetamol do not slow breathing. Methadone, a benzodiazepine and alcohol is right: all three slow breathing, and together they can stop it. Lithium, quetiapine and thyroxine need watching, but not for breathing. Mirtazapine and melatonin, with caffeine or without, cause sleepiness, not this danger.

Q: Propranolol should be avoided in a patient with:
- Akathisia
- Lithium tremor
- *Asthma
- Performance anxiety
> Akathisia is one of the reasons to give propranolol. Lithium tremor is another. Asthma is right: propranolol can narrow the airways. Performance anxiety is a common use.

Q: Mrs Khan, 68, has severe liver disease and is shaking in alcohol withdrawal. Why might her doctor choose lorazepam over diazepam?
- Lorazepam cannot cause dependence in anyone
- Lorazepam does not affect breathing at all
- Lorazepam stays in the body for many days
- *Lorazepam leaves no active products behind
> Lorazepam can cause dependence like the others. It can slow breathing, above all with alcohol. It does not stay for many days; diazepam does. "Leaves no active products behind" is right: a weak liver can still clear it, while diazepam and its products would pile up.
:::

## 2.7 Level check · Beginner [core][beginner]
Twelve or more right out of fifteen opens the Advanced level.

:::mcq
Q: Which SSRI is often preferred after a heart attack?
- Paroxetine
- *Sertraline
- Fluvoxamine
- Citalopram at high dose
> Paroxetine is not the one studied after heart attacks. Sertraline is right: it was tested in heart patients and few other medicines clash with it. Fluvoxamine clashes with many medicines. Citalopram at high dose lengthens the QT interval.

Q: Which SSRI has the longest-acting active metabolite?
- Escitalopram
- *Fluoxetine
- Paroxetine
- Sertraline
> Escitalopram has no long-acting product of importance. Fluoxetine is right: norfluoxetine stays for a week or more. Paroxetine leaves quickly. Sertraline has a half-life of about a day.

Q: Which antidepressant blocks alpha-2 receptors and causes sedation and appetite gain?
- Bupropion
- *Mirtazapine
- Vortioxetine
- Duloxetine
> Bupropion acts on noradrenaline and dopamine pumps and wakes people up. Mirtazapine is right: it blocks the alpha-2 brake, and its histamine block brings sleep and hunger. Vortioxetine acts on serotonin. Duloxetine blocks two pumps and does not add appetite.

Q: Which antidepressant should be avoided in a person with a seizure disorder?
- Sertraline
- *Bupropion
- Mirtazapine
- Escitalopram
> Sertraline is generally safe in epilepsy. Bupropion is right, because it makes fits more likely. Mirtazapine carries a low risk. Escitalopram also carries a low risk.

Q: Tyramine-rich foods are dangerous with:
- SSRIs at any dose
- *Irreversible MAOIs
- Mirtazapine at night
- Bupropion tablets
> SSRIs need no special diet. Irreversible MAOIs is right, because they stop the gut from destroying tyramine. Mirtazapine needs no such diet. Bupropion needs no such diet.

Q: D2 blockade in the nigrostriatal pathway causes:
- Raised prolactin
- *Movement side effects
- Improved negative symptoms
- Weight loss
> Raised prolactin comes from the pathway to the pituitary. Movement side effects is right, since this pathway runs the movement circuit. Improved negative symptoms are not produced by blocking this pathway. Weight loss is not an effect of D2 block.

Q: Which antipsychotic has the strongest evidence in treatment-resistant schizophrenia?
- Haloperidol
- Aripiprazole
- *Clozapine
- Quetiapine
> Haloperidol works in ordinary schizophrenia, not in resistant illness. Aripiprazole has no such proof. Clozapine is right, after two good trials have failed. Quetiapine has no such proof.

Q: Fever, fast pulse and chest pain in the third week of clozapine suggest:
- Benign fever only, so just rest
- *Myocarditis until proven otherwise
- Agranulocytosis with an infection
- Akathisia with great restlessness
> "Benign fever only, so just rest" is a dangerous guess in week three: this person needs tests, not just rest. Myocarditis until proven otherwise is right, so troponin, CRP and a heart tracing are done at once. Agranulocytosis shows as fever and sore throat with a low blood count. Akathisia is restlessness, without fever.

Q: Which antipsychotic lowers prolactin?
- Risperidone
- Amisulpride
- *Aripiprazole
- Haloperidol
> Risperidone raises prolactin. Amisulpride raises it most. Aripiprazole is right, because it half opens the dopamine receptor. Haloperidol raises prolactin.

Q: Lithium levels rise with:
- Paracetamol for a headache
- *NSAIDs and thiazide diuretics
- Caffeine from strong coffee
- Theophylline for asthma
> Paracetamol for a headache is the safer painkiller on lithium. NSAIDs and thiazide diuretics is right: both make the kidney hold on to lithium. Caffeine from coffee makes the kidney pass a little more lithium. Theophylline for asthma also lowers the level.

Q: Valproate should be avoided in women of childbearing potential because of:
- Weight loss and poor growth of the hair
- *Teratogenicity and neurodevelopmental harm
- Kidney stones and high blood pressure
- Hypothyroidism with raised calcium
> Weight loss is not the problem, though thinner hair can happen; valproate adds weight. Teratogenicity and neurodevelopmental harm is right: birth defects and learning problems in the child. Kidney stones with high blood pressure are not the reason. Hypothyroidism with raised calcium belongs to lithium.

Q: Lamotrigine's main danger is:
- Weight gain
- *Serious rash
- Hyponatraemia
- QT prolongation
> Weight gain is not typical of lamotrigine. Serious rash is right, and a slow start lowers the risk. Hyponatraemia belongs to carbamazepine and SSRIs. QT prolongation belongs to citalopram and some antipsychotics.

Q: Benzodiazepines act by:
- Blocking dopamine at D2 receptors
- *Enhancing GABA at GABA-A receptors
- Blocking serotonin reuptake
- Blocking glutamate at NMDA receptors
> Blocking dopamine at D2 receptors is what antipsychotics do. Enhancing GABA at GABA-A receptors is right, from a side site. Blocking serotonin reuptake is what SSRIs do. Blocking glutamate at NMDA receptors is what ketamine does.

Q: Acute dystonia is best treated with:
- More haloperidol by injection
- *An anticholinergic injection
- A slow benzodiazepine taper
- Lithium by mouth for a week
> More haloperidol by injection would make the spasm worse. An anticholinergic injection is right, and it works within minutes. A slow benzodiazepine taper is for stopping benzodiazepines. Lithium by mouth has no role in a spasm.

Q: A gene test advised before carbamazepine in people of South Asian ancestry is:
- CYP2D6*4
- *HLA-B*15:02
- APOE e4
- MTHFR C677T
> CYP2D6 affects levels of many medicines, but not this rash. HLA-B*15:02 is right: carriers have a much higher risk of Stevens-Johnson syndrome. APOE is linked with Alzheimer's disease. MTHFR testing has no role here.
:::
`;
