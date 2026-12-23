/* Module · Sensation, attention and perception, Part II (Beginner level). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part II · Beginner: the classic science

## 2.1 Psychophysics: methods and laws [core][beginner]
At the Starting level you met the absolute threshold and the just noticeable difference. Now you learn how to measure them, and what they tell us about a bigger question. **How does an experience grow as its stimulus grows?** If you light a second lamp, does the room look twice as bright?

### Three ways to find a threshold
Imagine that you must find the faintest tone Anil can hear. Fechner gave us three ways to do it.

1. **Method of limits.** You turn the tone down in small steps until he says "no". Then you come up from silence until he says "yes".
2. **Method of constant stimuli.** You choose a few fixed strengths and play each one many times in random order.
3. **Method of adjustment**, also called the method of average error. Anil turns the dial himself until he can just hear the tone.

:::widget sort
{
  "prompt": "Which classical method is being used?",
  "buckets": ["Method of limits", "Method of constant stimuli", "Method of adjustment"],
  "items": [
    { "text": "An audiologist turns a tone down in 5 dB steps until the patient stops hearing it, then up again", "bucket": 0 },
    { "text": "Seven tone intensities are each played 50 times in random order", "bucket": 1 },
    { "text": "A student turns a knob until a test light matches a standard light", "bucket": 2 },
    { "text": "The experimenter alternates ascending and descending series to cancel habituation and expectation errors", "bucket": 0 },
    { "text": "The threshold is read off an S-shaped curve of percent 'yes' responses", "bucket": 1 }
  ]
}
:::

### What each method gets right and wrong
Each way pays for its strength. In the method of limits people fall into two habits. In [[habituation error = giving the same answer for too long as the steps go by]] they keep on saying "yes" after the tone has gone. In [[expectation error = changing the answer too early, because a change is expected]] they jump too soon. Running series both upwards and downwards balances the two.

| Method | Strength | Weakness |
|---|---|---|
| **Limits** | Quick | Habituation and expectation errors |
| **Constant stimuli** | Most accurate, random order removes both errors | Slow and tiring |
| **Adjustment** | Fast, keeps the person interested | Least precise, depends on hand skill and patience |

With constant stimuli you can draw the [[psychometric function = the S-shaped curve of how often a stimulus is detected at each strength]]. Its height is the percentage of "yes" answers. The threshold is the strength at which the curve crosses 50 percent.

### Weber's law: the change you need
**Weber's law** says that the JND is a constant fraction of the starting strength. In symbols, ΔI divided by I equals k. Here ΔI is the JND, I is the starting strength and k is the **Weber fraction**.

A small fraction means a sharp sense. Compare the first row with the last.

| What is judged | Weber fraction, about |
|---|---|
| Pitch of a tone | 0.003 |
| Electric shock | 0.01 |
| Lifted weight | 0.02 |
| Line length | 0.03 |
| Loudness | 0.05 |
| Brightness, saltiness | 0.08 |

The law works well in the middle range. It fails close to the absolute threshold and at very high strengths.

### Work with the fraction
Follow the steps, then do the last one yourself.

:::widget worked
{
  "title": "Using Weber's law",
  "steps": [
    { "q": "A sweet-shop owner tasting syrup with 20 grams of sugar per litre can just tell that a batch with 21.6 grams is sweeter. What is her Weber fraction?", "a": "The JND is 21.6 minus 20, which is 1.6 grams. Divide by the standard: 1.6 divided by 20 is 0.08." },
    { "q": "With the same fraction, what is the JND for a cup with 50 grams per litre?", "a": "0.08 times 50, which is 4 grams." },
    { "q": "What does a smaller Weber fraction mean?", "a": "A more sensitive sense: a smaller proportional change can be detected." }
  ],
  "yourTurn": [
    { "q": "A listener can just detect a change from 400 Hz to 401.2 Hz. What is the Weber fraction for pitch, and what would the JND be at 2,000 Hz?", "a": "1.2 divided by 400 is 0.003. At 2,000 Hz the JND would be about 6 Hz (0.003 times 2,000). In reality the fraction for pitch rises at high frequencies, so Weber's law is only an approximation here." }
  ]
}
:::

### Fechner's law: equal steps cost more and more
Fechner went one step further in 1860. Suppose that every JND adds the same small step to what we feel. Each new step then needs a bigger change in the world. So sensation grows with the **logarithm** of the strength: S equals k log I.

In plain words, **multiplying** the stimulus only **adds** to the feeling. Suppose going from 1 lamp to 10 lamps adds one step. The next equal step needs 100 lamps. The decibel scale for sound is built in this way.

### Stevens' law: ask the person
**S. S. Stevens** doubted that every JND feels the same. In the 1950s he simply asked. "If this light is 10, what number is that one?" This is [[magnitude estimation = asking a person to give numbers to how strong a sensation feels]].

He found that sensation equals k times the strength raised to a power, n. This is **Stevens' power law**. Equal ratios in the stimulus give equal ratios in the feeling, and n, the exponent, differs for each sense.

| What is judged | Exponent, about | What you feel |
|---|---|---|
| Brightness | 0.33 | Grows far more slowly than the light |
| Loudness | 0.67 | Grows more slowly than the sound |
| Line length | 1.0 | Grows in step |
| Heaviness | 1.45 | Grows faster than the weight |
| Electric shock | 3.5 | Shoots up |

An exponent under 1 is called **compressive**, and one above 1 is called **expansive**.

:::widget guess
{
  "prompt": "In Stevens' experiments, by roughly how many times did the felt intensity of an electric shock grow when the current was doubled?",
  "min": 1,
  "max": 15,
  "unit": "times",
  "answer": [9, 13],
  "reveal": "About 11 times. With an exponent near 3.5, doubling the current multiplies the sensation by 2 raised to 3.5, which is about 11. For brightness (exponent about 0.33) doubling the light increases brightness by only about a quarter. Expansive exponents suit dangerous stimuli: a little more harm should feel like a lot more."
}
:::

### The three laws side by side
Weber describes the smallest change you can notice. Fechner builds a scale out of those changes. Stevens measures the feeling directly.

:::widget flow
{"title": "Three laws of psychophysics, side by side", "layout": "tree", "nodes": [{"id": "q", "label": "How does felt intensity relate to physical intensity?", "detail": "Psychophysics asked this question for every sense, and three answers became laws."}, {"id": "w", "label": "Weber's law", "parent": "q", "detail": "The just noticeable difference is a fixed fraction of the starting intensity. Holding 2 kg, you notice about 40 g more; holding 20 kg, you need about 400 g more."}, {"id": "f", "label": "Fechner's law", "parent": "q", "detail": "Sensation grows with the logarithm of intensity. Each doubling of the stimulus adds the same step to experience, so experience grows ever more slowly."}, {"id": "s", "label": "Stevens' power law", "parent": "q", "detail": "Sensation equals intensity raised to a power. When the power is below 1 (brightness, loudness), sensation grows slowly. When it is above 1 (electric shock), sensation grows faster than the stimulus."}], "caption": "Weber describes the smallest noticeable change, Fechner builds a scale from it, and Stevens measured sensation directly by asking people for numbers."}
:::

You meet this science whenever a patient has a hearing test. The audiologist lowers a tone in steps and raises it again, which is a form of the method of limits. Tests of the visual field, and of feeling in the feet in diabetes, measure thresholds as well.

:::deeper What critics say about Stevens' numbers
Fechner's law follows from Weber's law only if every JND feels like an equal step. Stevens showed that this is often untrue, and power curves fit people's numbers better.

His own law has weak points too. The exponent changes with the range of strengths shown, with the first number the person is given, and with the kind of scale. So researchers now treat an exponent as true for a given setting, not as a fixed property of a sense.

Modern tests often use a staircase. The computer makes the task harder after right answers and easier after a wrong one. It settles near the threshold in few trials. It is a cleverer form of the method of limits.
:::

:::recall
1. Name Fechner's three classical methods. || Limits, constant stimuli, adjustment (average error).
2. Which method avoids habituation and expectation errors, and why? || Constant stimuli, because intensities come in random order.
3. State Fechner's law. || Sensation grows with the logarithm of stimulus intensity.
4. What is magnitude estimation, and whose law came from it? || People assign numbers to the intensity of sensations; Stevens' power law.
5. What does an exponent above 1 mean in Stevens' law? || Sensation grows faster than intensity (expansive), as for electric shock.
:::

:::mcq
Q: Which law predicts that equal ratios of stimulus intensity produce equal ratios of sensation, with the exponent varying by sense?
- Weber's law
- Fechner's law
- *Stevens' power law
- The law of specific nerve energies
> Stevens' power law links equal ratios of strength to equal ratios of feeling, with an exponent for each sense. Weber's law is only about the smallest noticeable change. Fechner's law turns equal ratios into equal steps, not equal ratios. The law of specific nerve energies says which sense is felt, not how strongly.

Q: In the method of limits, a participant keeps saying "yes, I hear it" for several steps after the tone has become inaudible. This is an error of:
- Expectation
- *Habituation
- Adjustment
- Criterion
> Habituation error means giving the same answer for too long. Expectation error is the reverse, changing the answer too early. Adjustment is another method, in which the person turns the dial. Criterion is how readily someone says yes, an idea from signal detection theory.
:::

## 2.2 Signal detection theory [core][beginner]
The methods in 2.1 treat a threshold as a fixed line. Real people do not behave like that. You wait for an important call, and you "hear" the phone in the shower. Your ears did not improve. You became readier to say yes.

**Signal detection theory** was brought into psychology from radar work in the 1950s and 1960s. It pulls apart two things that a threshold mixes together:

1. **Sensitivity**: how well a person can tell the signal from the background.
2. **Response bias**, set by the **criterion**: how ready the person is to say "yes".

### Four things that can happen
A signal is there or it is not. The person says yes or no. That gives four outcomes.

| | Says "Yes, present" | Says "No, absent" |
|---|---|---|
| **Signal present** | **Hit** | **Miss** |
| **Signal absent** | **False alarm** | **Correct rejection** |

:::widget sort
{
  "prompt": "Label each outcome for a radiologist reading chest X-rays for tuberculosis.",
  "buckets": ["Hit", "Miss", "False alarm", "Correct rejection"],
  "items": [
    { "text": "TB present; she reports TB", "bucket": 0 },
    { "text": "TB present; she reports a normal film", "bucket": 1 },
    { "text": "No TB; she reports TB", "bucket": 2 },
    { "text": "No TB; she reports a normal film", "bucket": 3 },
    { "text": "A cricket umpire gives a batter out who was not out", "bucket": 2, "why": "Saying 'signal present' (out) when it was absent is a false alarm." },
    { "text": "An airport scanner operator lets a knife through", "bucket": 1 }
  ]
}
:::

### Two hills and a line
There is always some [[noise = random activity in the nerves and the surroundings that can be mistaken for a signal]]. So even with no signal the observer has some feeling of "maybe". On a day with a signal, the feeling is stronger on average, but the two overlap.

Draw both as hills. The left hill is noise alone, the right hill is signal with noise. The observer draws a line, the **criterion**. Evidence to the right of the line gets a "yes".

:::widget figure
{"id": "signal-detection"}
:::

- **d prime (d′)** is the distance between the centres of the two hills, counted in [[standard deviations = the usual unit for how widely scores are spread]]. It measures sensitivity. Zero means guessing.
- **The criterion** measures bias. It is written as c or beta.

### Liberal and conservative observers
A **liberal** observer puts the line far to the left and says "yes" easily. A **conservative** observer waits until very sure. Neither is better in itself. It depends on which mistake costs more.

:::widget compare
{"title": "Same eyes, different criterion", "a": {"label": "Liberal observer", "points": ["Says 'yes, it is there' readily", "More hits", "More false alarms", "Few misses"], "summary": "Liberal: right when missing a case is costly, such as screening for tuberculosis or a suicide risk question."}, "b": {"label": "Conservative observer", "points": ["Says 'yes' only when very sure", "Fewer hits", "Few false alarms", "More misses"], "summary": "Conservative: right when a false alarm is costly, such as a test that leads to surgery or a jury deciding guilt."}, "caption": "Moving the criterion changes the balance of errors, not sensitivity. Only better input or a better observer raises d prime."}
:::

Now move the line yourself. Watch the hits and the false alarms rise together. Then pull the hills apart and see what changes.

:::widget curve
{
 "kind": "sdt",
 "title": "Move the criterion, then change d′",
 "caption": "A bigger d′ separates the curves, and you can have more hits with fewer false alarms. Only sensitivity changes the trade-off itself."
}
:::

### What moves the line, and what does not
Expectations, rewards and costs move the criterion. Tell a radiologist that missing TB would be a disaster, and she calls more films positive. Her hits rise and her false alarms rise with them. Her d′ is the same as before. Only better training, better images or a second reader can raise her sensitivity.

:::widget decide
{
  "scene": "A district screening camp in rural Maharashtra uses a quick tuberculosis symptom check followed by a sputum test for anyone flagged. The camp coordinator wants to set the symptom-check criterion.",
  "ask": "Which criterion makes most sense for this first-stage screen?",
  "choices": [
    { "label": "A liberal criterion: flag anyone with even mild symptoms", "verdict": "best", "outcome": "More people go on to the confirmatory test. Few true cases are missed; the false alarms are sorted out by the sputum test.", "why": "In a first-stage screen, misses are costly (untreated, infectious TB) and false alarms are cheap because a second test follows. That favours a liberal criterion." },
    { "label": "A conservative criterion: flag only people with clear, severe symptoms", "verdict": "harm", "outcome": "Many early cases are sent home and keep spreading the infection.", "why": "A conservative criterion trades misses for fewer false alarms, the wrong trade when a cheap confirmatory test exists." },
    { "label": "It makes no difference; only sensitivity matters", "verdict": "ok", "outcome": "The team does not think about the trade-off and the criterion drifts.", "why": "Sensitivity matters, but where you set the criterion decides which errors you get. Both must be chosen deliberately." }
  ]
}
:::

A risk question works in the same way. If you ask about suicide only when you feel sure, your criterion is conservative, and you will miss people. Ask everyone in distress. [[Asking does not plant the idea -> suicide/0.2]], so a "false alarm" costs little.

### Calculate d prime
Take the z-score of the hit rate and subtract the z-score of the false-alarm rate. A [[z-score = how many standard deviations a value lies from the average]] can be read from a table.

:::widget worked
{
  "title": "Calculating d′ from a detection experiment",
  "steps": [
    { "q": "Over 100 signal trials a listener says 'yes' 84 times; over 100 noise trials she says 'yes' 16 times. What are her hit and false-alarm rates?", "a": "Hit rate 0.84; false-alarm rate 0.16." },
    { "q": "The z-score for 0.84 is about +1.0 and for 0.16 about minus 1.0. What is d′?", "a": "d′ equals z(hits) minus z(false alarms): 1.0 minus (minus 1.0), which is about 2.0. Good sensitivity." },
    { "q": "Is she biased? (Hint: compare misses and false alarms.)", "a": "Misses (16) equal false alarms (16), so her criterion is neutral, halfway between the two curves." }
  ],
  "yourTurn": [
    { "q": "A second listener has a hit rate of 0.98 and a false-alarm rate of 0.50. The z-scores are about +2.0 and 0. What is his d′, and what kind of criterion does he have?", "a": "d′ is about 2.0, the same sensitivity as the first listener. But he says 'yes' to half of the noise trials, so his criterion is liberal. Same ears, different willingness to say yes." }
  ]
}
:::

### The ROC curve
Let one observer use many different criteria and plot hits against false alarms each time. The points make a **receiver operating characteristic curve**, or [[ROC curve = a graph of hits against false alarms as the criterion is moved]].

If the curve runs along the diagonal, the person is guessing. The more it bows to the top left corner, the better the sensitivity.

:::widget figure
{"id": "roc-curve"}
:::

The **area under the curve** sums this up in one number, from 0.5 for guessing to 1 for perfect. Medicine uses it to compare tests. [[What a cut-off score does to true and false results -> assessment/2.1]] uses the same logic.

:::deeper Voices, memory and signal detection
In one well-known study, students listened for a voice hidden in noise. Those who scored high on proneness to hallucinations said "yes, a voice" more readily. They were no better at detecting it. Their criterion differed, not their ears. This suggests one step on the way to hearing voices: a guess of the mind is accepted as real.

The theory is used for memory too. "Have you seen this word before?" is also a signal in noise. When the two hills have different widths, the simple d′ misleads, and the area measure is used.
:::

:::recall
1. What two things does signal detection theory separate? || Sensitivity (d′) and response bias (criterion).
2. Name the four outcomes. || Hit, miss, false alarm, correct rejection.
3. How is d′ calculated? || z-score of the hit rate minus z-score of the false-alarm rate.
4. What does a liberal criterion do to hits and false alarms? || Raises both.
5. What does an ROC curve plot? || Hit rate against false-alarm rate as the criterion changes.
:::

:::mcq
Q: Two security staff are equally good at spotting weapons, but one flags many more harmless bags. In signal detection terms they differ in:
- d′
- Absolute threshold
- *Criterion
- Weber fraction
> They differ in criterion, because one says yes more readily. Their d′ is the same, since both spot weapons equally well. An absolute threshold does not separate skill from readiness. A Weber fraction is about noticing a change in strength.

Q: An observer with a hit rate of 0.50 and a false-alarm rate of 0.50 has:
- *A d′ of zero, meaning chance performance
- High sensitivity with a liberal bias
- A conservative criterion with few false alarms
- A d′ of 1, meaning good detection
> With equal hit and false-alarm rates d′ is zero, so the person is guessing. High sensitivity would give far more hits than false alarms. A conservative observer would have few false alarms, not half. A d′ of 1 would need the two rates to lie apart.
:::

## 2.3 Vision and colour [core][beginner]
You can now measure what a person sees. Next comes how the eye and brain do it. Follow the light inwards.

### The way in
Light enters through the clear **cornea** and passes the **pupil**, whose size is set by the coloured **iris**. The **lens** focuses it on the **retina**. To focus on near things the lens becomes rounder, which is called [[accommodation = the lens changing its shape to focus on near or far things]].

The image on the retina is upside down. The brain does not have to turn it round. It learns which part of the retina goes with which part of the world.

Name the parts from memory.

:::widget link
{"figure":"eye","title":"The eye, name the parts","note":"The same eye as in the first section, now as a quiz: try each label before you open it.","with":{"quiz":true}}
:::

### Rods and cones
The retina has two kinds of light receptor, and they divide the day between them.

- **Rods**, about 120 million in each eye, lie mostly away from the centre. They work in dim light and see no colour.
- **Cones**, about 6 million, are packed in the centre. They need bright light, and give colour and fine detail.

The **fovea** is the small central pit of the retina where vision is sharpest. Each cone there has almost its own line to the brain, so detail is kept. Many rods share one line. That makes them sensitive to faint light but poor at detail.

Where the optic nerve leaves the eye there are no receptors. This is the **blind spot**. You never notice it, because the other eye covers it and the brain fills it in.

:::widget compare
{"title": "Rods and cones", "a": {"label": "Rods", "points": ["About 120 million in each eye", "Mostly in the periphery, none in the fovea", "Work in very dim light", "No colour, low detail"], "summary": "Rods: night vision. This is why a faint star is easier to see when you look slightly to one side of it."}, "b": {"label": "Cones", "points": ["About 6 million in each eye", "Packed into the fovea", "Need bright light", "Three types give colour and fine detail"], "summary": "Cones: day vision, colour and sharp detail for reading and faces."}}
:::

### Getting used to the dark
Walk from a sunny street into a cinema and you see almost nothing. Slowly the seats appear. This is [[dark adaptation = the eye becoming more sensitive during time spent in the dark]].

Cones adapt first and soon reach their limit. Rods are slower, and become far more sensitive in the end. On a graph the place where rods take over makes a bend, the **rod-cone break**.

:::widget guess
{
  "prompt": "After entering a completely dark room, roughly how long does it take for your eyes to reach close to full sensitivity?",
  "min": 1,
  "max": 60,
  "unit": "minutes",
  "answer": [20, 40],
  "reveal": "About 20 to 30 minutes, sometimes longer. Cones finish adapting in the first several minutes; the rod system keeps improving for the next 20 minutes or so. Red light preserves dark adaptation, because rods are insensitive to long wavelengths, which is why ships' bridges and observatories use it."
}
:::

Difficulty seeing at night, more than other people have, is a symptom. In a child it can mean a lack of vitamin A, which threatens sight and needs treatment quickly.

### From the eye to the cortex
Receptors pass their signal to [[bipolar cells = nerve cells in the retina that link the light receptors to the ganglion cells]], and these pass it to [[ganglion cells = nerve cells of the retina whose long fibres form the optic nerve]].

At the **optic chiasm** the fibres from the inner half of each retina cross over. So each side of the brain sees the opposite half of the world. The **lateral geniculate nucleus** of the thalamus passes the signal to the **primary visual cortex**, or V1, at the back of the head.

:::widget figure
{"id": "visual-pathway"}
:::

:::widget flow
{
 "title": "The visual pathway",
 "layout": "chain",
 "nodes": [
  {
   "id": "ret",
   "label": "Retina",
   "detail": "Rods and cones transduce light; bipolar and ganglion cells begin processing contrast and colour."
  },
  {
   "id": "on",
   "label": "Optic nerve",
   "detail": "The axons of ganglion cells leave the eye at the blind spot."
  },
  {
   "id": "ch",
   "label": "Optic chiasm",
   "detail": "Fibres from the nasal half of each retina cross, so each hemisphere receives the opposite half of the visual field."
  },
  {
   "id": "lgn",
   "label": "Lateral geniculate nucleus",
   "detail": "The thalamic relay for vision, organised in layers that keep the two eyes separate."
  },
  {
   "id": "v1",
   "label": "Primary visual cortex (V1)",
   "detail": "Simple and complex cells detect orientation, edges and movement."
  },
  {
   "id": "str",
   "label": "Two streams",
   "detail": "Ventral stream to the temporal lobe: what an object is. Dorsal stream to the parietal lobe: where it is and how to act on it."
  }
 ],
 "caption": "A lesion at each step gives a different pattern of visual loss."
}
:::

### Cells that look for lines
**David Hubel** and **Torsten Wiesel** recorded single cells in the visual cortex of cats and monkeys. By chance they found a cell that fired to the edge of a glass slide, and only at one angle. Their work won a Nobel Prize in 1981.

Such cells are [[feature detectors = nerve cells that fire only to one feature, such as a line at one angle]]:

- **Simple cells** want a line at one angle in one place.
- **Complex cells** want that angle anywhere in an area, often moving.
- **Hypercomplex cells** want a line of a certain length, or a corner.

So the brain first takes the picture apart. How it puts it together again is the subject of [[pattern recognition -> sensation-perception/2.7]].

### Two streams: what and where
Beyond V1 the signal takes two main roads.

- The **ventral stream** runs down to the temporal lobe. It answers "**what** is this?": objects and faces.
- The **dorsal stream** runs up to the parietal lobe. It answers "**where** is it, and how do I act on it?"

A person may lose one and keep the other. Farida, after a stroke, names the cup in front of her and still misses it with her hand. Her "what" road works, and her "where" road is damaged. [[The story of the opposite patient -> brain/3.4]] is told with the cortex.

### Colour: two theories, both right
**Trichromatic theory** came from **Thomas Young** and **Hermann von Helmholtz** in the nineteenth century. There are three kinds of cone, most sensitive to short, medium and long waves (about 420, 530 and 560 nanometres). We call them blue, green and red cones. Every colour is a pattern across the three. This explains why three coloured lights can match any colour.

**Opponent-process theory** came from **Ewald Hering**. Colour is coded in pairs that pull against each other: red with green, blue with yellow, black with white. This explains why nobody sees a reddish green. It also explains [[negative afterimages = colours in the opposite of what you stared at, seen after you look away]].

:::widget reveal
{
  "prompt": "Stare for 30 seconds at the centre of an Indian flag printed in the 'wrong' colours: blue on top, black in the middle and red at the bottom. Then look at a white wall. What do you predict, and which theory does it support?",
  "answer": "A faint flag in roughly the right colours: the blue stripe leaves a yellow-orange (saffron-like) afterimage, the black leaves white, and the red leaves green. Cells in each opponent pair that were driven hard for 30 seconds are fatigued, so their partner dominates when you look at white. This is the opponent-process theory at work."
}
:::

### How the two fit together
In the 1950s **Leo Hurvich** and **Dorothea Jameson** joined the theories. The cones work as Young and Helmholtz said. The next cells, in the retina and thalamus, compare the cones in pairs, as Hering said. This is the **dual-process theory**.

:::widget flow
{"title": "Colour coding in two stages", "layout": "chain", "nodes": [{"id": "l", "label": "Light of mixed wavelengths", "detail": "A ripe mango reflects mostly long and medium wavelengths."}, {"id": "c", "label": "Three cone types", "detail": "Short, medium and long wavelength cones each respond by a different amount. This is the trichromatic stage."}, {"id": "o", "label": "Opponent channels", "detail": "Ganglion cells and the thalamus compare the cone signals: red against green, blue against yellow, light against dark. This is the opponent stage, and it explains afterimages."}, {"id": "v", "label": "Colour areas of the cortex", "detail": "Higher visual areas combine these signals with context to give stable colour, such as a yellow banana under both tube light and sunset."}], "edgeLabels": {"l>c": "absorbed", "c>o": "compared", "o>v": "interpreted"}, "caption": "Both old theories were right, but about different stages of the visual system."}
:::

### When colours look alike
**Colour deficiency** is usually a red-green problem and is inherited on the X chromosome. Men have only one X, so it is far commoner in them: about 8 in 100 men of North European origin, and a few in 100 Indian men. Seeing no colour at all is very rare. The **Ishihara plates** screen for red-green deficiency.

A colour problem that is **new** is different. It needs an eye examination. Ethambutol for TB and long use of hydroxychloroquine can harm the eye. Vision and colour are checked before ethambutol and during it. New trouble with colour or vision means contacting the doctor the same day.

:::deeper Colour loss from the eye, and from the brain
Most people with a colour deficiency still have three kinds of cone, but one kind is tuned to a slightly wrong wave. Lacking a kind of cone altogether is rarer.

Trouble with blue and yellow is seldom inherited. Glaucoma, diabetes of the eye and damage to the optic nerve can cause it.

Damage on both sides to the lower back part of the brain, near the area called V4, can take colour away while sharpness stays. The person describes a world in shades of grey. This is cerebral achromatopsia.
:::

:::recall
1. Contrast rods and cones on number, location, light needed and colour. || Rods: about 120 million, periphery, dim light, no colour. Cones: about 6 million, fovea, bright light, colour.
2. What is the rod-cone break? || The bend in the dark-adaptation curve where rods take over from cones.
3. What did Hubel and Wiesel discover? || Feature-detecting cells in visual cortex: simple, complex and hypercomplex.
4. What do the ventral and dorsal streams do? || Ventral, to temporal lobe: what an object is. Dorsal, to parietal lobe: where it is and how to act on it.
5. Which colour theory explains negative afterimages? || Opponent-process theory.
:::

:::mcq
Q: Which observation is best explained by the opponent-process theory rather than the trichromatic theory?
- Any colour can be matched by mixing three primary lights
- There are three types of cone
- Colour vision fades in dim light, when only rods work
- *After staring at yellow, a white surface looks bluish
> Seeing blue after staring at yellow shows a pair of colours that oppose each other. Matching any colour with three lights is what trichromatic theory predicts. Three types of cone are its starting point too. Colour fades in dim light because only rods work then, which neither theory was made to explain.

Q: A patient recovering from a stroke can see objects but cannot reach accurately for them. The damage most likely involves the:
- Ventral stream in the temporal lobe
- Optic chiasm
- *Dorsal stream in the parietal lobe
- Lateral geniculate nucleus only
> The dorsal stream guides reaching. Damage to the ventral stream would harm naming, and he can see and recognise objects. Damage at the optic chiasm removes part of the visual field. The lateral geniculate nucleus is a relay, and damage there also leaves a gap in the field.
:::

## 2.4 Hearing and the other senses [core][beginner]
The eye turns light into signals. The other senses follow the same plan: a receptor, transduction, a nerve route and a place in the cortex. We start with hearing, because speech depends on it.

### What sound is
Sound is a wave of pressure in the air. Three physical facts become three experiences.

| In the air | What you hear |
|---|---|
| Frequency, in hertz (waves a second) | **Pitch**, high or low |
| Amplitude, in decibels (size of the wave) | **Loudness** |
| The mix of frequencies | **Timbre**, sitar or guitar |

Young people hear from about **20 to 20,000 hertz**. The upper limit falls with age, which is called [[presbycusis = the slow loss of hearing for high sounds that comes with age]].

### Through the ear
The outer ear leads sound to the **eardrum**. Three tiny bones, the **malleus, incus and stapes**, make the push stronger and pass it to the **cochlea**, a coiled tube filled with fluid. Along the cochlea runs the [[basilar membrane = the strip inside the cochlea that vibrates in different places for different pitches]]. The hair cells on it do the transduction.

:::widget figure
{"id": "ear"}
:::

:::widget flow
{
 "title": "How sound becomes hearing",
 "layout": "chain",
 "nodes": [
  {
   "id": "pin",
   "label": "Outer ear",
   "detail": "The pinna funnels sound waves down the ear canal; its folds also help tell front from back."
  },
  {
   "id": "drum",
   "label": "Eardrum",
   "detail": "Vibrates in step with the pressure wave."
  },
  {
   "id": "oss",
   "label": "Middle-ear bones",
   "detail": "Malleus, incus and stapes amplify the vibration onto the small oval window of the cochlea."
  },
  {
   "id": "coch",
   "label": "Cochlea",
   "detail": "Fluid waves travel along the basilar membrane; high frequencies peak near the base, low near the apex."
  },
  {
   "id": "hair",
   "label": "Hair cells",
   "detail": "Bending of their tips opens channels: this is transduction. Loud noise damages them for good."
  },
  {
   "id": "ac",
   "label": "Auditory cortex",
   "detail": "Via the brainstem and thalamus to the temporal lobe, where pitch maps are laid out in order."
  }
 ]
}
:::

From the cochlea the signal climbs through the brainstem and thalamus to the temporal lobe.

:::widget figure
{"id": "auditory-pathway"}
:::

### How the ear codes pitch
How can one membrane tell a drum from a whistle? There are three answers, and each is right for part of the range.

- **Place theory** (Helmholtz, then **Georg von Békésy**): each frequency shakes one place on the membrane the most. High tones peak near the base, low tones near the far end, the apex.
- **Frequency theory** (**William Rutherford**), also called temporal theory: the nerve fires in step with the wave. One fibre can't fire faster than about 1,000 times a second, so this suits low tones.
- **Volley principle** (**Ernest Wever** and **Charles Bray**): groups of fibres take turns, like people clapping in relay. Together they can follow up to about 4,000 to 5,000 hertz.

:::widget sort
{"prompt": "Which account of pitch does most of the work for each sound?", "buckets": ["Frequency (timing)", "Volley principle", "Place"], "items": [{"text": "A deep 100 Hz hum from a ceiling fan motor", "bucket": 0, "why": "Low tones: nerve fibres can fire in step with each wave."}, {"text": "A 3,000 Hz tone in a hearing test", "bucket": 1, "why": "Too fast for one fibre, so groups of fibres take turns; place coding also helps in this range."}, {"text": "A 12,000 Hz mosquito whine", "bucket": 2, "why": "High tones are coded by the place on the basilar membrane that vibrates most, near the base."}, {"text": "The lowest note on a harmonium", "bucket": 0, "why": "Low frequency: timing of firing carries pitch."}, {"text": "A shrill whistle that first fades in noise-induced hearing loss", "bucket": 2, "why": "Damage starts at the high-frequency end near the base of the cochlea, which is coded by place."}]}
:::

Low tones are coded by timing, high tones by place, and the middle by both.

### Where a sound comes from
You have two ears, and the brain compares them. A sound on your right reaches the right ear **a little earlier**. This difference in time helps most with low sounds. It is also **louder** there, because the head throws a "sound shadow". This difference in level helps most with high sounds.

A sound straight ahead or straight behind reaches both ears equally. That is why you turn your head to find it.

### When hearing is the hidden problem
Hearing loss is easily mistaken for something else: not listening, low mood, even dementia. Consider this man.

:::widget decide
{
  "scene": "Ramesh, 42, has worked for 18 years in a textile mill in Surat without ear protection. He says he can hear people fine in quiet rooms but cannot follow conversation at family gatherings. His audiogram shows a dip in hearing at about 4,000 Hz in both ears.",
  "ask": "What is the most likely explanation?",
  "choices": [
    { "label": "Noise-induced hearing loss: hair cells in the region of the cochlea tuned to around 4,000 Hz have been damaged", "verdict": "best", "outcome": "He is referred for hearing aids and the mill is asked to provide ear protection to all workers.", "why": "Chronic loud noise characteristically damages the hair cells coding around 4 kHz, giving a 'notch' on the audiogram. Speech in noise suffers first. Damaged hair cells do not regrow." },
    { "label": "Normal ageing; nothing to do", "verdict": "harm", "outcome": "His hearing worsens and he begins to withdraw from social life.", "why": "Age-related loss usually slopes down at the highest frequencies rather than notching at 4 kHz, and he is only 42. Hearing loss in mid-life is also a modifiable risk factor for later dementia." },
    { "label": "He is not paying attention; it is psychological", "verdict": "harm", "outcome": "He feels dismissed and stops seeking help.", "why": "Difficulty in noisy places with a 4 kHz notch is a classic physical finding. Attention matters, but rule out the ear first." }
  ]
}
:::

Before you test memory or write "poor attention", check that the person can hear you. Ask about hearing aids and speak facing them. Hearing loss late in life also makes voices and suspicion more likely.

### Taste and smell
There are five basic tastes: **sweet, sour, salty, bitter** and **umami**, the savoury taste. Most of what we call taste is really smell. Hold your nose, and mango and guava taste much alike.

:::widget figure
{"id": "taste"}
:::

Humans have about 400 kinds of working smell receptor. Smell reaches the smell cortex and the amygdala without first passing the thalamus. The first rain on dry earth can bring back a whole childhood.

:::widget figure
{"id": "olfaction"}
:::

Loss of smell can follow a viral infection or a head injury. It can also come years before the movement signs of Parkinson's disease. A sudden bad smell that nobody else notices, lasting seconds and coming again and again, may be a seizure.

### Touch, position and balance
The skin has separate receptors for pressure, vibration, temperature and pain. Two more senses are easy to forget.

- [[Kinaesthesis = the sense of where your limbs are and how they move]] uses receptors in muscles, tendons and joints. It is closely related to proprioception.
- The **vestibular sense** in the inner ear keeps your balance. The **semicircular canals** notice the head turning. The **otolith organs** notice gravity and movement in a straight line.

On a winding ghat road your eyes, fixed on a book, say "still" and your inner ear says "moving". Motion sickness is thought to come from that conflict.

:::widget sort
{
  "prompt": "Which sense system is doing the work?",
  "buckets": ["Vestibular", "Kinaesthesis", "Smell", "Taste"],
  "items": [
    { "text": "Feeling dizzy after spinning on a playground roundabout", "bucket": 0, "why": "Fluid in the semicircular canals keeps moving after the spin stops." },
    { "text": "Touching your nose with your eyes closed", "bucket": 1 },
    { "text": "The first rain on dry earth brings back a childhood memory", "bucket": 2 },
    { "text": "Knowing the lift has started going up without looking", "bucket": 0, "why": "The otolith organs detect straight-line acceleration." },
    { "text": "A dancer knowing exactly where her raised arm is in a Bharatanatyam pose", "bucket": 1 },
    { "text": "Detecting the savoury note in a tomato rasam", "bucket": 3, "why": "Umami, from glutamate in tomatoes, is one of the five basic tastes." }
  ]
}
:::

### Pain and its gate
You bang your shin and rub it, and it hurts less. **Ronald Melzack** and **Patrick Wall** explained why with the **gate control theory**. Think of a gate in the back part of the spinal cord. Thin pain fibres open it. Thick touch fibres help to close it. Messages coming down from the brain can do either.

:::widget flow
{"title": "The pain gate", "layout": "chain", "nodes": [{"id": "i", "label": "Injury", "detail": "You knock your elbow on a door frame."}, {"id": "t", "label": "Thin pain fibres fire", "detail": "Small, slow fibres carry the injury signal and tend to open the gate in the dorsal horn of the spinal cord."}, {"id": "g", "label": "The gate in the spinal cord", "detail": "Thick touch fibres, fired when you rub the elbow, tend to close it. Signals coming down from the brain, such as calm, distraction or fear, can also close or open it."}, {"id": "b", "label": "Pain felt in the brain", "detail": "How much pain you feel depends on how much passes the gate, not only on the size of the injury."}], "edgeLabels": {"i>t": "signal", "t>g": "opens", "g>b": "what passes"}, "caption": "This is why rubbing a bump helps, and why attention, mood and meaning change pain."}
:::

So attention, mood and meaning change pain, and the pain is still real. Never tell a patient that it is "only in the mind". [[Pain, distress and the body -> more-disorders/1.3]] go together in clinic.

After an amputation many people feel pain in the missing limb. This is **phantom limb pain**. It shows that the brain keeps its own map of the body. In mirror therapy the person watches the reflection of the healthy limb moving. It helps some people.

:::recall
1. What are the physical bases of pitch, loudness and timbre? || Frequency, amplitude and the mix of frequencies.
2. Which pitch theory explains low and which high frequencies? || Frequency (temporal) theory for low; place theory for high; the volley principle for the middle.
3. Name two cues for locating sound. || Interaural time difference and interaural level difference.
4. Name the five basic tastes. || Sweet, sour, salty, bitter, umami.
5. Summarise gate control theory. || A spinal gate modulates pain: small fibres open it, large touch fibres and descending brain signals can close it.
:::

:::mcq
Q: Which theory best explains how we hear a 15,000 Hz tone?
- Frequency theory
- *Place theory
- Volley principle
- Opponent-process theory
> Place theory explains very high tones, by the spot that vibrates most. Frequency theory fails above about 1,000 hertz, because one fibre can't fire faster. The volley principle fails above about 5,000 hertz. Opponent-process theory is about colour.

Q: Rubbing your shin after banging it reduces the pain. According to gate control theory this is because:
- The vestibular system is activated
- Pain receptors adapt immediately
- Endorphins are released from the shin
- *Large touch fibres help close the spinal gate
> Rubbing drives the large touch fibres, and these help to close the gate in the spinal cord. The vestibular system is about balance. Pain receptors do not adapt at once, which is why pain lasts. Endorphins are made in the brain and body, but they are not released from the shin.
:::

## 2.5 Selective attention: where is the filter? [core][beginner]
The senses in 2.3 and 2.4 deliver far more than the mind can use. Something must choose. The famous debate is about **where** the choosing happens. Is it early, before the meaning of a message is known? Or is it late, after everything has been understood?

### The method: one message in each ear
Put headphones on Sana. A story plays in her left ear and another in her right. This is [[dichotic listening = hearing a different message in each ear at the same time]]. Ask her to repeat the right one aloud as it comes. This is [[shadowing = repeating aloud one message while another is ignored]], and it keeps her attention on one side.

**Colin Cherry** did this. Afterwards people knew almost nothing about the ignored ear. They missed a change of language, and even speech played backwards. They did notice a change from a man's to a woman's voice, or a plain tone. Physical features got in. Meaning seemed not to.

### Broadbent: a gate that shuts early
**Donald Broadbent** built the first model on this in 1958. Everything enters a brief store, the [[sensory buffer = a very short store that holds all input before it is understood]]. Then a **selective filter** lets one channel through. It chooses by physical features, such as ear, pitch or place. Only what passes is analysed for meaning.

:::widget flow
{
 "title": "Broadbent's filter model (early selection)",
 "layout": "chain",
 "nodes": [
  {
   "id": "in",
   "label": "Both ears' input",
   "detail": "Two messages arrive at once, one in each ear."
  },
  {
   "id": "buf",
   "label": "Sensory buffer",
   "detail": "Holds everything briefly, before meaning is extracted."
  },
  {
   "id": "fil",
   "label": "Selective filter",
   "detail": "Lets through one channel, chosen by physical features such as ear, pitch or location. The rest is blocked."
  },
  {
   "id": "cap",
   "label": "Limited-capacity channel",
   "detail": "Only the selected message is analysed for meaning here."
  },
  {
   "id": "out",
   "label": "Memory and response",
   "detail": "What you can report afterwards: almost nothing of the unattended ear."
  }
 ],
 "edgeLabels": {
  "buf>fil": "everything",
  "fil>cap": "one channel only"
 },
 "caption": "Compare this with Treisman's model below: the filter becomes a volume knob."
}
:::

His evidence was the **split-span** task. People heard pairs of digits, such as 7 in the left ear with 3 in the right, then 4 with 9. They liked to report ear by ear (7, 4, then 3, 9), and not pair by pair. The channel mattered.

### Four findings that did not fit
If the gate shuts before meaning, nothing meaningful should slip through. It did.

:::widget guess
{
  "prompt": "Neville Moray slipped each participant's own name into the ear they were told to ignore. What percentage of people noticed their name?",
  "min": 0,
  "max": 100,
  "unit": "%",
  "answer": [25, 40],
  "reveal": "About a third. That is too many for a filter that blocks all meaning, yet far from everyone. It suggested that some unattended input is processed for meaning, at least for highly important words.",
  "clinician": "Later replications found the same rate of about a third, and another study found that people with low working-memory span noticed their name far more often (about 65 percent) than high-span people (about 20 percent), suggesting the cocktail-party effect partly reflects lapses of attentional control rather than deep unattended processing."
}
:::

- **Own name**: about a third of Moray's listeners heard it in the ignored ear.
- **"Dear Aunt Jane"**: **Gray and Wedderburn** played "Dear 7 Jane" to one ear and "9 Aunt 6" to the other. People reported "Dear Aunt Jane". They grouped by meaning, across the ears.
- **The jumping story**: Treisman moved a story from the shadowed ear to the ignored one. People followed it for a few words without noticing.
- **City names**: some city names had earlier been paired with a mild shock. Played to the ignored ear, they made the skin sweat a little, although people were not aware of them.

### Treisman: a volume knob
**Anne Treisman** kept the filter early but changed what it does. The ignored message is not blocked. It is [[attenuated = turned down, so that it is weaker but not gone]].

The weak signal then reaches a **mental dictionary**. Each word there needs a certain strength before it is recognised. Your name, "help" and "fire" need very little, always. Other words need less for a moment when the context points to them. That is why the jumping story could be followed.

:::widget flow
{
 "title": "Treisman's attenuation model",
 "layout": "chain",
 "nodes": [
  {
   "id": "in",
   "label": "Both ears' input",
   "detail": "Two messages arrive at once."
  },
  {
   "id": "att",
   "label": "Attenuator",
   "detail": "The unattended message is turned down, not switched off."
  },
  {
   "id": "dic",
   "label": "Mental dictionary",
   "detail": "Each word has a recognition threshold. Your name, 'help' and 'fire' have permanently low thresholds; context lowers others for a moment."
  },
  {
   "id": "aw",
   "label": "Awareness",
   "detail": "Attended words, plus any weakened words strong enough to cross their threshold, reach awareness."
  }
 ],
 "edgeLabels": {
  "att>dic": "attended at full strength, unattended weakened"
 },
 "caption": "This is why about a third of people hear their own name in the ignored ear."
}
:::

### Deutsch and Deutsch: choose late
**J. Anthony Deutsch** and **Diana Deutsch** went further in 1963. **All** input is analysed for meaning. The choice comes late, just before we respond or remember, and the most **important** item wins. **Donald Norman** added that strength and relevance to the moment count together.

Sort each statement by its model. Ask when the choice is made, and whether the other message is blocked, weakened or fully understood.

:::widget sort
{
  "prompt": "Which model fits each statement?",
  "buckets": ["Broadbent: early filter", "Treisman: attenuation", "Deutsch and Deutsch: late selection"],
  "items": [
    { "text": "Unattended input is blocked before any meaning is extracted", "bucket": 0 },
    { "text": "Unattended input is weakened, and words with low thresholds can still break through", "bucket": 1 },
    { "text": "Every input is analysed for meaning; selection happens just before response", "bucket": 2 },
    { "text": "Selection is based on physical features such as which ear", "bucket": 0 },
    { "text": "A 'dictionary' of word thresholds, lowered by importance and context", "bucket": 1 },
    { "text": "Selection is based on the importance of the input, after full analysis", "bucket": 2 }
  ]
}
:::

### Test the three models yourself
Then test the models with your own ears.

:::widget attention
{"caption": "Attend to one ear, then hear your name in the ignored ear. Which of the three models can explain hearing it?"}
:::

### It depends on the load
Later work showed that the filter has no fixed place. **Johnston and Heinz** found that people can choose early or late as the task demands, and that a late choice costs more effort.

**Nilli Lavie** explained when. In her [[load theory = the idea that a demanding main task leaves nothing over to notice distractors]], what counts is how much there is to **see or hear** in the main task.

- **High perceptual load** uses everything up. Distractors are not taken in. Selection is early.
- **Low load** leaves capacity over, and it spills on to distractors. Selection is late.

So Rahul, copying a crowded table, does not notice the TV. Copying one line, he does.

:::trap Not every kind of load protects
Only load on **seeing or hearing** shuts distractors out. Load on **working memory**, such as holding a phone number in mind, does the reverse. Control gets weaker and distractors get in more. A worried person, or one with ADHD, often carries that second kind.
:::

:::deeper What brain waves say
Sensors on the scalp show that attention strengthens the brain's response to a sound or sight within a tenth of a second. That supports an early effect. Other studies show that ignored words can still speed up the reading of related words, which supports some late processing. Most researchers now see "early or late" as the wrong question. Selection can act at several stages.
:::

:::recall
1. What is shadowing? || Repeating aloud one message in dichotic listening, to control which ear is attended.
2. What did Broadbent's split-span task show? || People prefer to recall ear by ear, supporting selection by physical channel.
3. How does Treisman's model differ from Broadbent's? || Unattended input is attenuated, not blocked; important words with low thresholds can break through.
4. What did Gray and Wedderburn show? || People grouped words by meaning across ears ("Dear Aunt Jane"), against a purely physical filter.
5. State Lavie's load theory. || High perceptual load leaves no capacity for distractors (early selection); low load lets them be processed.
:::

:::mcq
Q: Participants shadowing one ear report "Dear Aunt Jane" when the words were split across both ears. This finding most directly challenges:
- *Broadbent's filter model
- Treisman's attenuation model
- Lavie's load theory
- Late selection theory
> Broadbent's filter blocks the ignored ear before meaning, so people could not have joined words by meaning. Treisman's model allows weak words with a fitting context to get in. Lavie's load theory is about how full the main task is. Late selection theory expects meaning to be known for both ears.

Q: In Treisman's model, why does your own name break through from an unattended ear?
- Your name travels along a separate pathway of its own
- All words in both ears are fully processed for meaning
- The filter switches to meaning when you are bored
- *It has a permanently low threshold in the mental dictionary
> Your own name has a permanently low threshold, so a weak signal is enough. The model has no separate pathway for names. Full processing of all words is the late selection view. The filter does not switch to meaning out of boredom.
:::

## 2.6 Capacity, automaticity and searching [core][beginner]
Section 2.5 pictured attention as a gate. Another picture is a purse. You have only so much to spend, and the question is what you spend it on.

### Kahneman's pool of effort
**Daniel Kahneman** described attention as one limited pool of [[mental effort = the limited capacity that all demanding tasks have to share]]. Two tasks get in each other's way when together they need more than the pool holds.

How full the pool is depends on **arousal**, how awake and alert you are. How it is shared out depends on an **allocation policy**, shaped by three things:

- lasting tendencies: a sudden movement or your name pulls attention
- the plan of the moment: the task you chose
- a judgement of how much each task needs

:::widget link
{"home":"motivation-emotion/1.2","kind":"curve","title":"Arousal and performance","note":"For Kahneman, arousal also sets the size of the pool. A sleepy student and a panicking student both have little to spend."}
:::

### Several pools, not one
Walking and listening to a podcast go well together. Driving and reading a message do not, even if each is easy. **Christopher Wickens** explained this with **multiple resource theory**. There are partly separate pools: for seeing and hearing, for places and words, and for answering by hand and by voice.

Tasks clash most when they draw on the same pool. Reading and driving both need the eyes.

### Automatic and controlled
Think of Aditi in her first driving lesson. Every gear change needs all her attention. A year later she changes gear while talking. **Walter Schneider** and **Richard Shiffrin** named the two states.

:::widget compare
{"title": "Controlled and automatic processing", "a": {"label": "Controlled", "points": ["Slow and effortful", "One step at a time", "Limited by capacity", "Easy to stop or change", "A learner driver changing gear"], "summary": "Controlled processing is flexible but costly. It is what new or changing tasks need."}, "b": {"label": "Automatic", "points": ["Fast and effortless", "Many things in parallel", "Barely uses capacity", "Hard to stop, as in the Stroop effect", "An experienced driver changing gear while talking"], "summary": "Automatic processing is built by long, consistent practice. It frees capacity but resists change."}}
:::

Long practice with the same rule turns **controlled processing** into **automatic processing**. The gain is free capacity. The price is that a habit is hard to stop.

### The Stroop effect
Say the ink colour of each word on the card, not the word itself.

:::widget figure
{"id": "stroop-card"}
:::

The word RED printed in green slows you down, because reading starts by itself and gets in the way. A row of XXXX in green is easy. This is the [[Stroop effect = being slower to name an ink colour when the word itself names another colour]], found by **J. Ridley Stroop** in 1935.

Clinicians use it to test whether a person can hold back a habit. [[Frontal lobe tests -> brain/3.5]] often include it.

:::widget decide
{
  "scene": "A clinical psychology trainee in Bengaluru wants a quick bedside task to test whether a patient can override an automatic response. She has a Hindi-speaking patient who reads Devanagari fluently.",
  "ask": "Which task fits best?",
  "choices": [
    { "label": "A Stroop task with colour words printed in Devanagari in mismatching inks", "verdict": "best", "outcome": "The patient is slow and error-prone on mismatching items, giving a measure of response inhibition.", "why": "The Stroop effect depends on reading being automatic in that script. Using the patient's fluent script keeps the interference real." },
    { "label": "A Stroop task with English colour words, which the patient reads slowly", "verdict": "ok", "outcome": "Interference is small, and the trainee wrongly concludes inhibition is excellent.", "why": "If reading is not automatic, there is little to inhibit. Stroop interference shrinks for less fluent readers and scripts." },
    { "label": "Asking the patient to count backwards from 100", "verdict": "ok", "outcome": "Useful for working memory, but it does not test overriding a prepotent response.", "why": "Serial subtraction taps concentration and working memory, not inhibition of an automatic habit." }
  ]
}
:::

### Moving the spotlight
**Michael Posner** asked people to press a key when a target appeared on the left or right. Before it came a cue. A **valid** cue pointed to the right place and made people faster. An **invalid** cue pointed to the wrong place and made them slower. Their eyes had not moved, so attention can shift on its own. This is [[covert attention = shifting attention to a place without moving the eyes]].

Attention is moved in two ways:

- **Exogenous**: a flash or bang pulls it, quickly and by reflex.
- **Endogenous**: you send it, more slowly, because an arrow or your own goal tells you to.

After a pull by a flash there is a short gain, then the same spot becomes slower. This **inhibition of return** pushes the search on to new places.

### Searching a crowd
**Anne Treisman** and **Garry Gelade** asked people to find a target among other items.

In **feature search** the target differs in one thing, such as one red letter among green ones. It **pops out**. More items hardly slow you down. In **conjunction search** the target is a mix: a red T among red Xs and green Ts. Now you check item by item, and each extra item costs time.

Their **feature integration theory** says why. Single features are picked up everywhere at once. Joining them into one object needs **focused attention**, which works like glue.

:::widget flow
{
 "title": "Feature integration theory in two stages",
 "layout": "chain",
 "nodes": [
  {
   "id": "sc",
   "label": "The scene",
   "detail": "A red T among red Xs and green Ts."
  },
  {
   "id": "fm",
   "label": "Feature maps (parallel)",
   "detail": "Colour, orientation, size and movement are registered everywhere at once, without attention. A single odd feature pops out here."
  },
  {
   "id": "fa",
   "label": "Focused attention (serial)",
   "detail": "The spotlight visits one location at a time and glues that location's features together."
  },
  {
   "id": "obj",
   "label": "Bound object",
   "detail": "Only now do you see 'a red T'. Without attention, features can recombine wrongly: illusory conjunctions."
  }
 ],
 "caption": "Pop-out happens at the second step; conjunction search needs the third."
}
:::

When attention is overloaded the glue fails. Shown a red X and a blue O for a moment, a person may report a blue X. That is an [[illusory conjunction = features of different objects wrongly joined into one]].

### Watching for a long time
**Norman Mackworth** studied radar watchers who had to notice a rare signal. Guess how long they stayed sharp.

:::widget guess
{
  "prompt": "In Mackworth's 'clock test', people watched a pointer for a rare double jump over two hours. When did their detection rate drop clearly?",
  "min": 5,
  "max": 120,
  "step": 5,
  "unit": "minutes",
  "answer": [20, 35],
  "reveal": "Within the first half hour. Detection then stayed low. This vigilance decrement is why air traffic controllers, CCTV monitors and ICU staff work in shifts with breaks, and why long, uneventful watches are risky.",
  "clinician": "The vigilance decrement is driven by both sensitivity loss (especially at high event rates and with memory load) and a conservative criterion shift as signals prove rare. The Continuous Performance Test and the Digit Vigilance Test in the NIMHANS neuropsychological battery are clinical descendants of this paradigm."
}
:::

The fall is called the [[vigilance decrement = the drop in noticing rare signals as a long watch goes on]]. Part of it is lower sensitivity. Part is a more conservative criterion, because signals turn out to be rare ([[the same two parts as in signal detection -> sensation-perception/2.2]]). Staff who watch monitors or a person at risk need short turns and breaks.

:::recall
1. What are the two main parts of Kahneman's capacity model? || A limited pool of effort, set by arousal, and an allocation policy that shares it among tasks.
2. Contrast automatic and controlled processing. || Automatic: fast, effortless, parallel, hard to stop. Controlled: slow, effortful, serial, flexible.
3. What does the Stroop effect show? || That reading is automatic and interferes with naming ink colour.
4. Contrast exogenous and endogenous orienting. || Exogenous: reflexive, captured by sudden events. Endogenous: voluntary, guided by goals or symbols.
5. In feature integration theory, what is the role of attention? || To bind separate features into a single object.
:::

:::mcq
Q: Finding a single red flower among many yellow ones is quick no matter how many yellow flowers there are. This is:
- Conjunction search
- Inhibition of return
- *Pop-out in feature search
- An illusory conjunction
> One flower with its own colour pops out, whatever the number around it. Conjunction search would need a mix of features and would get slower. Inhibition of return is slowness at a place just looked at. An illusory conjunction is a wrong joining of features.

Q: Listening to music while jogging interferes less than texting while driving. Which theory explains this best?
- *Wickens' multiple resources
- Broadbent's filter model
- Feature integration theory
- Signal detection theory
> Wickens' multiple resources explain it: music and jogging use different pools, while texting and driving share the eyes and hands. Broadbent's filter model is about choosing one message. Feature integration theory is about searching and binding. Signal detection theory is about sensitivity and criterion.
:::

## 2.7 Recognising patterns, objects and faces [core][beginner]
Feature integration theory in 2.6 ended with a bound object, "a red T". But how do you know that it is a T? You read the letter A in hundreds of fonts, and your friend's face in any light. This is **pattern recognition**: matching what you see with what you know.

### Does the brain keep copies?
The simplest idea is [[template matching = comparing the input with an exact stored copy]]. You would hold a copy of every A and look for the one that fits.

It fails quickly. Turn the letter, stretch it, or let a doctor write it, and no copy fits. You would need an endless store. It works only where the shape never changes, as in machines that read the printed numbers on cheques.

### Building from features
**Feature analysis** says that we break a pattern into parts, such as lines, angles and curves, and see which letter has those parts. **Oliver Selfridge** drew it as a noisy court of demons, and called it **Pandemonium**.

- **Image demons** record what came in.
- **Feature demons** each look for one feature.
- **Cognitive demons** each stand for one letter, and shout louder the more of their features are found.
- The **decision demon** picks the loudest.

The line cells found by [[Hubel and Wiesel -> sensation-perception/2.3]] behave much like feature demons.

### Matching to a best example
Ask a child to draw a bird and you get something like a sparrow, not an ostrich. **Prototype theory** says that we store a [[prototype = the average or best example of a category]] and match new things to it.

In a well-known experiment people learned distorted versions of a dot pattern. Later they felt sure they had seen the original, which had never been shown. Their minds had worked out the average. You will meet prototypes again in [[how we form concepts -> thinking-language/2.1]].

### Objects from simple blocks
**Irving Biederman** turned to solid objects. In **recognition by components** an object is built from about 36 simple three-dimensional shapes called [[geons = simple solid shapes, such as cylinders and cones, that objects are built from]]. A cup is a cylinder with a curved handle at its side. Put the handle on top, and it is a bucket.

You can rub out much of a line drawing and still know the object, if the joints between the blocks are left.

:::widget flow
{
 "title": "Four theories of pattern recognition",
 "layout": "tree",
 "nodes": [
  {
   "id": "root",
   "label": "How do we recognise a pattern?"
  },
  {
   "id": "tm",
   "label": "Template matching",
   "parent": "root",
   "detail": "Compare with exact stored copies. Fails with variation; fine for machine-read cheque numbers."
  },
  {
   "id": "fa",
   "label": "Feature analysis",
   "parent": "root",
   "detail": "Detect lines and angles, then combine them (Selfridge's Pandemonium)."
  },
  {
   "id": "pr",
   "label": "Prototype matching",
   "parent": "root",
   "detail": "Compare with a stored average or best example."
  },
  {
   "id": "rbc",
   "label": "Recognition by components",
   "parent": "root",
   "detail": "Break objects into about 36 simple 3D parts called geons."
  }
 ]
}
:::

### Context lends a hand
You have seen recognition from below. Knowledge helps from above.

:::widget reveal
{
  "prompt": "THE CHT: in many handwritten notes the middle letter of both words is the same ambiguous shape, halfway between H and A. Why do readers see 'THE CAT'?",
  "answer": "Context. Each word activates its likely letters, and the ambiguous shape is resolved differently in each slot. Selfridge used this very example. It shows that recognition is not purely bottom-up."
}
:::

A letter is identified better inside a real word, such as K in WORK, than alone or in a string that is no word. This is the [[word superiority effect = seeing a letter better when it is inside a real word]]. Knowing the word helps you to see its letters.

### Why faces are special
A face is taken in as a whole, not feature by feature. Turn a picture of a house upside down and you still know it. Turn a face, and you are lost. This is the **face inversion effect**. In the **Thatcher illusion** the eyes and mouth of a face are turned over. Upside down, the picture looks almost normal. Upright, it is a shock.

An area under the temporal lobe, the **fusiform face area**, responds strongly to faces.

:::widget figure
{"id": "brodmann", "focus": ["ba37", "ba19"]}
:::

### When faces lose their names
Some people see a face clearly and do not know whose it is, even their own child's. This is [[prosopagnosia = being unable to recognise faces although eyesight and thinking are normal]]. It can follow damage near the fusiform area. About 2 in 100 people have a milder form from birth. They manage by voice, walk and clothes.

:::widget decide
{
  "scene": "Leela, 68, a retired teacher in Pune, had a stroke three months ago. Her family say she “doesn't know us any more”. In clinic she names a watch, a pen and keys immediately, describes her son's shirt correctly, and recognises him the moment he speaks.",
  "ask": "What is the best working description?",
  "choices": [
    { "label": "She has dementia and has forgotten her family", "verdict": "harm", "outcome": "The family is told to plan for decline, and grieves needlessly.", "why": "She recognises her son instantly by voice and names objects, so knowledge of people is intact. The problem is specific to faces." },
    { "label": "Acquired prosopagnosia: face recognition is lost, but object recognition and knowledge of people are spared", "verdict": "best", "outcome": "The family learns to say their names as they greet her, and she is relieved to understand what is happening.", "why": "Recognition through voice with intact object naming points to a face-specific deficit, typically after damage to the fusiform region." },
    { "label": "She is depressed and not making an effort", "verdict": "ok", "outcome": "Depression after stroke is common and worth screening for, but it does not explain the pattern.", "why": "Low mood does not selectively abolish face recognition while sparing voice recognition." }
  ]
}
:::

### Not the same as a double
Do not mix this up with the belief that a wife has been replaced by a double. There the face is recognised, and the feeling of knowing her is missing. [[Beliefs about doubles -> mse-deep/2.2]] are delusions.

If the trouble with faces came on suddenly, treat it as a possible stroke and send the person to hospital at once.

:::recall
1. Why does template matching fail as a general theory? || It cannot handle the endless variation in size, angle and form of real patterns.
2. Describe Selfridge's Pandemonium. || Image demons record input; feature demons detect features; cognitive demons shout for their pattern; a decision demon picks the loudest.
3. What are geons? || The roughly 36 basic 3D components in Biederman's recognition-by-components theory.
4. What is the word superiority effect? || Letters are identified better within real words than alone.
5. What is the face inversion effect? || Inverting faces impairs recognition far more than inverting other objects.
:::

:::mcq
Q: People shown only distorted versions of a dot pattern later confidently "recognise" the undistorted original they never saw. This supports:
- Template theory
- *Prototype theory
- Recognition by components
- Gate control theory
> Prototype theory explains it: the mind stored the average, and the original matches the average best. Template theory would need a copy of the original, which they never saw. Recognition by components is about solid objects and their blocks. Gate control theory is about pain.
:::

## 2.8 Depth, movement, constancy and illusions [core][beginner]
In section 1.4 you met depth cues, constancy and illusions in plain words. Now you get the full set, the famous experiments and the names.

### Cues in a still picture
These **pictorial cues** need only one eye. A painter uses all of them. Look for each one on your next train journey.

| Cue | What tells you the distance |
|---|---|
| **Interposition** | A near thing hides part of a far one |
| **Relative size** | Of two similar things, the smaller image is farther |
| **Familiar size** | You know how big a car or person is |
| **Linear perspective** | Railway tracks seem to meet |
| **Texture gradient** | A wheat field looks finer and denser far away |
| **Aerial perspective** | Far hills look hazy and blue |

Two more are **relative height**, since things nearer the horizon look farther, and **shading**. We expect light from above, so shadows show bumps and dents.

### Cues from moving and from two eyes
One more cue needs only one eye, but you must move. In [[motion parallax = near things sweeping past faster than far things as you move]] the poles rush past the train and the hills drift.

The eye muscles give two weak cues, for near things only:

- **Accommodation**: the lens gets rounder for near things.
- **Convergence**: both eyes turn inwards for near things.

The strongest cue for near distances is **retinal disparity**, also called binocular disparity. The two eyes get slightly different images. The brain turns the difference into [[stereopsis = vivid depth seen by comparing the images of the two eyes]]. A 3D film sends one image to each eye.

:::widget sort
{
  "prompt": "Monocular or binocular?",
  "buckets": ["Monocular (one eye is enough)", "Binocular (needs both eyes)"],
  "items": [
    { "text": "Parallel railway lines meeting at the horizon", "bucket": 0 },
    { "text": "The slightly different views of the two eyes", "bucket": 1 },
    { "text": "Near electric poles flashing past a train window while hills move slowly", "bucket": 0, "why": "Motion parallax works with one eye; it needs movement, not two eyes." },
    { "text": "Eyes turning inwards to look at a needle you are threading", "bucket": 1 },
    { "text": "Distant mountains looking hazy and blue", "bucket": 0 },
    { "text": "A nearer bus hiding part of a farther auto-rickshaw", "bucket": 0 }
  ]
}
:::

### The visual cliff
Do we learn to see depth, or are we born with it? **Eleanor Gibson** and **Richard Walk** built a glass table. On one side a chequered cloth lay right under the glass. On the other it lay far below, so that it looked like a drop. Mothers called their crawling babies across.

:::widget guess
{
  "prompt": "Of 36 infants aged 6 to 14 months who were called by their mothers, how many crawled onto the glass over the deep side?",
  "min": 0,
  "max": 36,
  "unit": "infants",
  "answer": [2, 4],
  "reveal": "Only 3. Of 27 who moved at all, nearly all crawled to their mothers over the shallow side and avoided the deep side, many crying. Newborn animals that walk at birth (chicks, kids, lambs) also avoided it at once. So depth perception is present early.",
  "clinician": "Crawling infants had already had months of visual experience, so the study cannot show depth perception is innate in humans. Later studies found that pre-crawling infants placed over the deep side showed heart-rate *slowing* (interest, a sign they perceive the difference), whereas fear (heart-rate acceleration) appeared only after crawling experience. Perceiving depth comes early; fearing heights needs self-produced movement."
}
:::

:::widget figure
{"id": "visual-cliff", "quiz": true}
:::

Kids and lambs, which walk soon after birth, avoided the drop at once. The babies had already seen the world for months. So the study shows that depth is seen **early**. It can't show that it is inborn in humans. Younger babies placed over the drop seem interested, and fear comes after they have begun to crawl.

### Seeing things move
Real movement is picked up by special cells, above all in an area called **MT**, or V5. With damage there on both sides the world becomes a row of still pictures. Tea seems frozen as it is poured. This rare condition is [[akinetopsia = being unable to see movement, although still things are seen]].

We also see movement where there is none.

- **Phi phenomenon**: lights that flash in turn look like one moving light. **Max Wertheimer** studied it in 1912, and Gestalt psychology began there. Film uses a related effect, **stroboscopic motion**.
- **Autokinetic effect**: one still light in the dark seems to wander. **Muzafer Sherif** used it to study [[how groups form norms -> social/2.2]].
- **Induced motion**: your train seems to move when the next one leaves.
- **Motion aftereffect**: after a waterfall, the rocks seem to drift upwards.

:::widget sort
{"prompt": "Name the kind of seen movement.", "buckets": ["Phi phenomenon", "Autokinetic effect", "Induced motion", "Motion aftereffect"], "items": [{"text": "Diwali chaser lights seem to run round the balcony", "bucket": 0, "why": "Lights flashing in sequence look like one moving light."}, {"text": "A single glowing dot in a pitch-dark room seems to drift", "bucket": 1, "why": "With no frame of reference, a still light seems to wander."}, {"text": "Your parked train seems to move when the one beside it pulls out", "bucket": 2, "why": "Movement of the surroundings is seen as your own movement."}, {"text": "After watching a river flow, the bank seems to drift the other way", "bucket": 3, "why": "Motion detectors for one direction tire, so the opposite direction wins for a moment."}, {"text": "The moon seems to race behind passing clouds", "bucket": 2, "why": "The moving clouds induce motion in the still moon."}]}
:::

### The four constancies
Constancy keeps things the same while the image changes.

| Constancy | Stays the same | Although this changes |
|---|---|---|
| **Size** | How big it looks | The image shrinks with distance |
| **Shape** | Its form | The image changes with the angle |
| **Lightness** | How white or black | The light gets stronger or weaker |
| **Colour** | Its colour | The colour of the light |

Size constancy needs a guess about distance. You can catch the brain at it. Look at a bright shape until it leaves an afterimage, then look at your hand, then at a far wall. On the wall it looks bigger. The image on the retina is the same, but the brain scales it up with distance. This is **Emmert's law**.

### Fooled by a room
The **Ames room** looks like an ordinary room from one peephole. In truth one far corner is much farther away. The brain trusts the walls and not the people, so a person seems to grow while crossing the floor.

:::widget amesroom
{"title": "The Ames room", "caption": "Two people of the same height. Look through the peephole, swap them, then step aside to see the room's real shape and why size constancy fails."}
:::

The **moon illusion** may have a similar cause. The moon looks bigger near the horizon than high up, though its image is the same. Fields and houses make the horizon seem far, so size constancy makes the moon bigger. This is one explanation, and the matter is not closed.

### More illusions to know
You have met the **Müller-Lyer** lines and the **Ponzo** bars. In the **Ebbinghaus** illusion, size is judged against the neighbours.

:::widget illusion
{"kind": "ebbinghaus", "caption": "Two equal circles, one among big circles and one among small ones. Size is judged relative to the surroundings."}
:::

:::widget link
{"home":"sensation-perception/1.4","kind":"illusion","n":2,"title":"The Ponzo bars","note":"Look again, now with the right names: linear perspective gives the distance, and size constancy does the rest."}
:::

- **Ambiguous figures**, such as the Necker cube or the old and young woman, allow two views, and they flip.
- **Impossible figures**, such as the Penrose triangle, look right corner by corner and can't exist as a whole.

:::recall
1. Name five monocular depth cues. || Interposition, relative size, linear perspective, texture gradient, aerial perspective (also relative height, shading, motion parallax).
2. What did the visual cliff show, and what can it not show? || Crawling infants avoid an apparent drop, so depth is perceived early; it cannot show innateness because they already had visual experience.
3. What is the phi phenomenon? || Apparent movement from lights flashing in sequence (Wertheimer, 1912).
4. State Emmert's law. || An afterimage's perceived size grows with the perceived distance of the surface it is projected on.
5. Give one explanation of the moon illusion. || The horizon moon seems farther, so size constancy makes it look larger.
:::

:::mcq
Q: A child in a moving car notices that nearby trees rush past while distant temples seem to move slowly in the same direction as the car. This depth cue is:
- Retinal disparity
- Linear perspective
- *Motion parallax
- Accommodation
> Motion parallax makes near things sweep past while far ones move slowly. Retinal disparity compares the two eyes and needs no movement. Linear perspective is about lines that meet in the distance. Accommodation is the change in shape of the lens.

Q: Muzafer Sherif's classic study of group norm formation used which perceptual phenomenon?
- The phi phenomenon
- *The autokinetic effect
- Induced motion
- The motion aftereffect
> Sherif used the autokinetic effect, a still light that seems to wander, because no answer is correct and people lean on each other. The phi phenomenon needs lights that flash in turn. Induced motion needs moving surroundings. The motion aftereffect needs a moving scene to stare at first.
:::

## 2.9 Level check · Beginner [core][beginner]
Score 80 percent or more to open the Advanced level.

:::mcq
Q: Which classical psychophysical method is most accurate but slowest?
- *Method of constant stimuli
- Method of adjustment (average error)
- Method of limits
- Magnitude estimation of sensations
> Constant stimuli gives the best estimate, because fixed strengths come many times in random order, and that takes time. Adjustment is fast but the least precise. The method of limits is quick, with two known errors. Magnitude estimation measures how strong a sensation feels, not a threshold.

Q: Fechner's law states that sensation:
- Is proportional to intensity
- Is unaffected by intensity
- Grows with intensity raised to a power
- *Grows with the logarithm of intensity
> Fechner took equal noticeable steps and got a logarithm. Growing in direct proportion would mean that twice the light looks twice as bright. Unaffected by intensity cannot be right, as stronger stimuli feel stronger. Intensity raised to a power is Stevens' law.

Q: Which Stevens exponent indicates the most expansive growth of sensation?
- Brightness, about 0.33
- *Electric shock, about 3.5
- Line length, about 1.0
- Loudness, about 0.67
> Electric shock, with 3.5, grows fastest. Brightness, at 0.33, is compressed the most. Line length, at 1.0, grows in step. Loudness, at 0.67, is also compressed.

Q: In signal detection theory, d′ reflects:
- *How far apart the noise and signal curves are
- The observer's willingness to say yes
- The intensity detected on half of all trials
- The number of hits, ignoring the false alarms
> d′ is the distance between the noise curve and the signal curve. Willingness to say yes is the criterion. The intensity detected on half of all trials is the absolute threshold. The number of hits alone misleads, because a person can get many by always saying yes.

Q: A doctor reading mammograms is told that missing a cancer is far worse than a false alarm. Her likely change is:
- A higher d′, because she now looks harder
- No change, because payoffs do not affect detection
- A more conservative criterion, with fewer false alarms
- *A more liberal criterion, with more hits and more false alarms
> A more liberal criterion brings more hits and more false alarms. A higher d′ would need better training or better images, not a warning. Payoffs do affect what people report, so "no change" is wrong. A more conservative criterion would miss more cancers.

Q: The volley principle explains how pitch is coded for:
- Only very high frequencies, above about 10,000 Hz
- *Mid-range frequencies beyond the firing limit of single neurons
- Very low frequencies below the range of human hearing
- Timbre, the mixture of frequencies, rather than pitch
> Groups of nerve cells take turns, and so follow mid-range tones that are too fast for one cell. Very high frequencies are coded by place. Sounds below the range of hearing are not heard as pitch. Timbre is the mix of frequencies, a different matter.

Q: Which theory holds that unattended messages are weakened rather than blocked?
- Broadbent's filter model
- Deutsch and Deutsch's late selection
- *Treisman's attenuation model
- Kahneman's capacity model
> Treisman's model turns the ignored message down. Broadbent's filter blocks it. Deutsch and Deutsch say that all messages are understood in full. Kahneman's model is about a pool of effort, not a filter.

Q: Late-selection theory places the selection of information:
- At the sensory buffer, on physical features
- *After meaning is analysed, before response
- Before any meaning has been extracted
- In the retina and other receptor organs
> Late selection comes after meaning and before response. Choosing at the sensory buffer on physical features is Broadbent's early filter. Before any meaning is also early selection. The retina picks up signals and does not choose messages.

Q: According to load theory, a distractor is least likely to be processed when:
- The main task is easy and leaves capacity free
- Working memory is heavily loaded at the time
- *The main task has high perceptual load
- The distractor is very familiar to the person
> A main task with high perceptual load uses everything up, so the distractor is not taken in. An easy main task leaves capacity that spills over. A loaded working memory weakens control and lets distractors in. A very familiar distractor is noticed more easily, not less.

Q: In feature integration theory, a conjunction search is slow because:
- *Focused attention must bind features object by object
- Single features cannot be detected before attention
- The target pops out but must then be checked
- Inhibition of return blocks the target location
> Focused attention has to join features one object at a time. Single features are in fact detected before attention. A target that pops out belongs to feature search. Inhibition of return is slowness at a place already visited, and does not block the target.

Q: Naming the ink colour of the word "BLUE" printed in red is slow. This is the:
- Word superiority effect
- Attentional blink
- Cocktail party effect
- *Stroop effect
> In the Stroop effect the word is read by itself and disturbs the naming of the ink. The word superiority effect is about seeing letters better inside words. The attentional blink is missing a second target that follows quickly. The cocktail party effect is about following one voice.

Q: Selfridge's Pandemonium is an example of which approach to pattern recognition?
- Template matching
- *Feature analysis
- Prototype matching
- Direct perception
> Pandemonium is feature analysis, since its demons look for lines and angles. Template matching compares whole copies. Prototype matching compares with an average. Direct perception is Gibson's idea that the world gives enough information by itself.

Q: Which depth cue is binocular?
- Texture gradient
- Interposition
- *Retinal disparity
- Relative height
> Retinal disparity needs two eyes to compare. Texture gradient works with one eye. Interposition works with one eye as well. Relative height is another cue in a flat picture.

Q: Gibson and Walk's visual cliff showed that:
- Depth perception is entirely learned through crawling
- Infants cannot perceive depth before 18 months
- Animals and humans differ completely
- *Most crawling infants avoid an apparent drop
> Most crawling babies refused the side that looked deep. "Entirely learned through crawling" goes too far, as young animals avoid it at once. Babies saw the depth well before 18 months. Animals and humans behaved alike, not completely differently.

Q: A white shirt looks white both in bright sun and in shade. This is:
- *Lightness constancy
- Shape constancy
- Size constancy
- Colour afterimage
> Lightness constancy keeps white white when the light changes. Shape constancy is about the angle. Size constancy is about distance. A colour afterimage is what you see after staring at a colour.
:::
`;
