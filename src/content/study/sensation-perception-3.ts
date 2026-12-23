/* Module · Sensation, attention and perception, Part III (Advanced) and the exam zone. Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part III · Advanced: theories, culture and the clinic

## 3.1 Theories of perception: direct, constructed or predicted? [core][advanced]
Part II showed the pieces: edges, colours, depth cues, constancy. Now ask the large question behind them. When you see a chair, how much came from the light, and how much did your brain add?

**James Gibson** answered "almost nothing had to be added". **Richard Gregory** answered "a great deal". Their dispute still shapes the field.

### Gibson: the light is rich enough
In the Second World War Gibson studied how pilots land. Laboratory cues did not explain it. What helped them was the way the whole scene **flowed** as they moved. He concluded that perception is **direct**. A moving observer picks up what is there, without guessing.

His terms are easiest to learn on a scooter ride.

- **Optic array**: the whole pattern of light that reaches your eye from every side.
- **Optic flow**: as you ride, that pattern streams outwards from the point you are heading to. You steer by it.
- **Invariants**: facts in the pattern that stay the same while you move, such as the way the texture of the road gets finer with distance.

### Affordances: seeing what you can do
Gibson's best-known idea is the [[affordance = what a thing offers a person to do, such as a chair offering a seat]]. You do not see a flat grey surface and then work out its use. You see something to sit on. A handle offers pulling. A ledge offers falling.

What is offered depends on the body. A low stool affords sitting to a child and trouble to someone with a bad knee. Designers and occupational therapists use this every day.

He compared the perceiver to a radio that is tuned to a station. He called this **resonance**.

### Gregory: the brain makes a guess
Gregory began from the opposite fact. The image on the retina is poor and can mean many things. So the brain must **construct** the most likely answer from what it knows. He built on Helmholtz's [[unconscious inference = a conclusion the brain draws from the senses without our noticing it]].

For him perception is **hypothesis testing**. The brain proposes, "that is a face", and checks the proposal against the input. An illusion is a good hypothesis used in the wrong place. In the Müller-Lyer lines the fins are taken for corners, and size constancy is applied where it does not belong. An ambiguous figure flips because two hypotheses fit equally well.

:::widget reveal
{
  "prompt": "A student looks at the inside of a hollow mask of Lord Ganesha, lit from below. She knows it is hollow. Predict what she sees, and say which theory, Gibson's or Gregory's, explains it better.",
  "answer": "She sees a normal face bulging towards her, and as the mask rotates it seems to turn the 'wrong' way. This is the hollow-face illusion, a classic support for Gregory: a strong hypothesis that faces are convex overrides the depth cues, until she comes very close and binocular disparity wins. If perception simply picked up the information in the light, as Gibson proposed, the hollow surface should be seen as hollow."
}
:::

### Weigh the two
Each theory is strong where the other is weak.

| | Gibson | Gregory |
|---|---|---|
| Direction | Bottom-up | Top-down |
| The input is | Rich and enough | Poor and ambiguous |
| Knowledge | Not needed | Central |
| Best evidence | Steering by optic flow | Illusions, ambiguous figures, perceptual set |
| Weak point | Cannot explain illusions, or how affordances are learned | If we only guess, why are we nearly always right? |

:::widget sort
{
  "prompt": "Gibson or Gregory? Sort each claim.",
  "buckets": ["Gibson (direct)", "Gregory (constructivist)"],
  "items": [
    { "text": "A doorway is seen as something you can walk through", "bucket": 0, "why": "Perceiving action possibilities is Gibson's idea of affordances." },
    { "text": "An ambiguous figure flips because the data fit two hypotheses", "bucket": 1 },
    { "text": "The texture gradient of the ground gives distance without inference", "bucket": 0 },
    { "text": "Perception goes beyond the evidence, using stored knowledge", "bucket": 1 },
    { "text": "Laboratory displays flashed for milliseconds misrepresent everyday seeing", "bucket": 0 },
    { "text": "Illusions are the result of misapplied size constancy", "bucket": 1 }
  ]
}
:::

One way to make peace uses [[the two visual streams -> sensation-perception/2.3]]. The dorsal stream guides action quickly and directly, as Gibson described. The ventral stream recognises things with the help of knowledge, as Gregory described. In some studies a size illusion fools people's words more than their grasping hand.

### Neisser: a loop, not a line
**Ulric Neisser** joined the two in the **perceptual cycle**. A [[schema = a mental framework of what we expect and know about something]] directs where you look. Looking samples the world. What you find changes the schema, and the loop goes on.

:::widget flow
{
 "title": "Neisser's perceptual cycle",
 "layout": "cycle",
 "nodes": [
  {
   "id": "sch",
   "label": "Schema",
   "detail": "Your expectation about what is there (for example, 'a friend is waiting at the bus stand')."
  },
  {
   "id": "exp",
   "label": "Exploration",
   "detail": "The schema directs where you look and listen."
  },
  {
   "id": "obj",
   "label": "The world sampled",
   "detail": "You pick up real information from the scene."
  },
  {
   "id": "mod",
   "label": "Schema modified",
   "detail": "What you found confirms or changes the expectation, and the cycle continues."
  }
 ],
 "caption": "Top-down and bottom-up are not rivals here: they take turns in a loop."
}
:::

### Marr: what must be computed?
**David Marr** asked how a machine could see, step by step. He described three stages.

1. **Primal sketch**: edges, bars and blobs, still flat.
2. **Two-and-a-half-D sketch**: the depth and tilt of each surface, from where **you** stand.
3. **3D model representation**: the shape of the object itself, the same from every side.

:::widget layers
{
 "title": "Marr's stages of visual representation",
 "shape": "stack",
 "layers": [
  {
   "label": "3D model representation",
   "detail": "Object-centred: the shape described in its own terms, the same from any viewpoint. Needed for recognition."
  },
  {
   "label": "Two-and-a-half-D sketch",
   "detail": "Viewer-centred: the depth and orientation of the visible surfaces, from your point of view."
  },
  {
   "label": "Primal sketch",
   "detail": "A 2D description of edges, bars, blobs and their grouping, computed from changes in light intensity."
  }
 ],
 "caption": "Read from the bottom up: each level is built from the one beneath it."
}
:::

He also separated three questions that people mix up. **What** problem is solved, and why? By **which steps**? In **what hardware**? A brain scan answers the third, and says little about the first.

### The predictive brain
Today many researchers think the brain is always **predicting** its input. Only the surprise, the [[prediction error = the difference between what the brain expected and what the senses report]], is passed upwards. Errors from a clear signal count for more than errors from a blurred one. What you see is the best explanation so far.

:::widget flow
{"title": "The predictive brain loop", "layout": "cycle", "nodes": [{"id": "m", "label": "Model of the world", "detail": "From past experience, the brain holds a best guess about what is out there."}, {"id": "p", "label": "Prediction sent down", "detail": "Higher areas predict what the senses should be receiving right now."}, {"id": "e", "label": "Compare with input", "detail": "Only the mismatch, the prediction error, is passed upwards. Each error is weighted by how reliable it seems (its precision)."}, {"id": "u", "label": "Update the model", "detail": "Large, reliable errors change the model. Small or noisy ones are ignored. Perception is the model that best explains the input."}], "edgeLabels": {"m>p": "predict", "p>e": "meets the senses", "e>u": "prediction error", "u>m": "learn"}, "caption": "In one account of psychosis, errors are given too much weight, so trivial events feel important and demand an explanation."}
:::

This is Helmholtz and Gregory in mathematical form. It keeps Gibson's point too, because a moving observer is always testing the world.

:::widget timeline
{"prompt": "Put these big ideas about perception in the order they appeared.", "events": [{"label": "Helmholtz: perception is unconscious inference from sensations", "when": "1860s"}, {"label": "Wertheimer's phi phenomenon launches Gestalt psychology", "when": "1912"}, {"label": "Gibson: the light reaching the eye is rich enough for direct perception", "when": "1950 on"}, {"label": "Gregory: perception is hypothesis testing", "when": "1970"}, {"label": "Neisser's perceptual cycle joins the two", "when": "1976"}, {"label": "Marr: vision as computation in stages", "when": "1982"}, {"label": "The predictive brain: perception as controlled prediction", "when": "2000s"}], "why": "The debate swung between 'perception is built by inference' and 'perception is picked up directly', and modern predictive accounts are, in a way, Helmholtz's idea in mathematical form."}
:::

### What this may say about illness
Predictive ideas are used to think about [[psychosis -> psychosis/4.1]]. If small errors are given too much weight, a stranger's cough feels full of meaning, and the mind looks for a story to explain it. In others, expectation may be so strong that a voice is heard with little input.

There is some support. People with schizophrenia are fooled less by the hollow face, so on this task they see **more** correctly. In autism, weaker or less flexible expectations may be one reason why sounds and lights overwhelm. These are ideas under test. They are not established causes, and they are not a test for any diagnosis.

:::recall
1. What are affordances? || Action possibilities the environment offers an organism, perceived directly (Gibson).
2. What is optic flow? || The streaming pattern of the optic array as an observer moves, expanding from the point of heading.
3. How does Gregory explain the Müller-Lyer illusion? || The fins are read as depth cues (corners), so size constancy is misapplied.
4. Name Marr's three stages of visual representation. || Primal sketch, two-and-a-half-D sketch, 3D model representation.
5. What is Neisser's perceptual cycle? || Schemata guide exploration, which samples the world, which updates the schemata.
:::

:::mcq
Q: Which finding most strongly supports Gibson over Gregory?
- *Pilots steering by optic flow when landing
- Perceptual set shaping ambiguous figures
- The hollow-face illusion, seen as bulging out
- The Müller-Lyer illusion in city dwellers
> Steering by optic flow uses information in the light itself. Perceptual set shows expectation at work, which is Gregory's side. The hollow-face illusion shows knowledge beating the input. The Müller-Lyer illusion is Gregory's example of constancy in the wrong place.

Q: According to Marr, which representation is viewer-centred and describes the depth and orientation of visible surfaces?
- The primal sketch
- The 3D model representation
- *The two-and-a-half-D sketch
- The stored template
> The two-and-a-half-D sketch gives the surfaces from where the viewer stands. The primal sketch is only edges and blobs. The 3D model belongs to the object and is the same from every side. A stored template is from another theory, template matching.
:::

## 3.2 Culture, motivation and perceptual defence [core][advanced]
If Gregory is right that knowledge shapes seeing, then people with different lives should see some things differently. So should people with different needs. This section tests both claims, and shows where the evidence is thin.

### A world made by carpenters
City people live among right angles. **Marshall Segall**, **Donald Campbell** and **Melville Herskovits** showed illusions to over 1,800 people in many societies. People from cities with square rooms were fooled more by the Müller-Lyer lines. People from rural African communities with round huts were fooled less.

This is the [[carpentered-world hypothesis = the idea that growing up among right angles teaches people to read angles as depth]].

:::widget compare
{"title": "The carpentered-world hypothesis", "a": {"label": "Carpentered settings", "points": ["Rectangular rooms, straight walls, square corners", "Corners are seen everywhere as cues to depth", "Strongly fooled by the Müller-Lyer illusion"], "summary": "People raised among right angles learn to read angled lines as corners in depth, and the habit makes the Müller-Lyer lines look unequal."}, "b": {"label": "Rounded, open settings", "points": ["Round huts, curved shapes, few right angles", "Less practice reading angles as depth", "Less fooled by the Müller-Lyer illusion"], "summary": "With less experience of carpentered corners, the illusion is weaker. Schooling, picture experience and eye pigmentation may explain part of the difference."}, "caption": "The horizontal-vertical illusion showed the reverse: people from flat, open land were more susceptible."}
:::

A second illusion went the other way. In the **horizontal-vertical illusion** an upright line looks longer than a flat one of the same length. People from wide open plains were fooled more by it.

:::trap One cause or several?
Schooling, practice with pictures and even the amount of pigment in the eye differ between the groups as well. Any of these may explain part of the result. Do not write that the hypothesis is proved.
:::

### Learning to read a picture
We forget that a flat drawing has to be read. **William Hudson** showed people in South Africa a drawing of a hunter, a near antelope and a small, distant elephant. Many who had not been to school said that the hunter aimed at the elephant. They read the picture as flat. With schooling and more pictures, more people saw depth.

**Jan Deregowski** found that some groups preferred "split" drawings, which show all sides of an animal at once.

**Colin Turnbull** told of a man from a dense forest who saw buffalo far across a plain and took them for insects. He had never needed size constancy at such distances. It is one story about one man, so treat it as an illustration.

In clinic this matters. A drawing or a picture test may measure schooling, not the brain.

### The fish or the whole tank
**Takahiko Masuda** and **Richard Nisbett** showed underwater scenes to students. Japanese students said more about the background and how things were related. American students began with the big fish. The first style is called **holistic**, the second **analytic**. These are averages of groups, and tell you nothing sure about one person.

**Herman Witkin** described a related style. In the **rod-and-frame test** a rod must be set upright inside a tilted frame. **Field-dependent** people are pulled by the frame. They also find it harder to spot a shape hidden in a pattern, the **embedded figures test**. **Field-independent** people are less affected.

### Evidence from India
**John Berry** linked such styles to the way people live. **R. C. Mishra**, **Durganand Sinha** and Berry worked with Adivasi communities in Bihar, some living from the forest and some from farming. Skill in finding hidden shapes went with the way of life, with schooling and with contact with towns. It had nothing to do with "race" or inborn ability.

:::widget sort
{
  "prompt": "Which finding goes with which researcher?",
  "buckets": ["Segall, Campbell and Herskovits", "Hudson", "Turnbull", "Masuda and Nisbett"],
  "items": [
    { "text": "Rural communities with round houses were less fooled by the Müller-Lyer lines", "bucket": 0 },
    { "text": "Unschooled participants saw a drawn hunter as aiming at a distant elephant", "bucket": 1 },
    { "text": "A forest dweller took distant buffalo for insects", "bucket": 2 },
    { "text": "Japanese students described the background of an aquarium scene more than Americans did", "bucket": 3 },
    { "text": "The 'carpentered world' hypothesis", "bucket": 0 },
    { "text": "Pictorial depth perception depends on exposure to pictures", "bucket": 1 }
  ]
}
:::

[[How Indian researchers questioned borrowed tests -> foundations/3.3]] is part of the same story.

### Do needs change what we see?
In the late 1940s **Jerome Bruner** and others said yes. The movement was called the **New Look**.

- **Coins** (Bruner and Goodman): ten-year-olds matched a circle of light to the size of coins. They made it too big, and poor children more so than rich ones.
- **Playing cards** (Bruner and Postman): a red six of spades took longer to recognise. Many people "saw" a normal card.
- **Food** (Gilchrist and Nesberg): hungry people judged pictures of food to be brighter.

### Perceptual set
A [[perceptual set = a readiness to see things in one particular way]] comes from expectation, mood, need or culture. **Bugelski and Alampay** used a drawing that can be a rat or a man with glasses. People who had just seen animals saw a rat. People who had seen faces saw a man.

A clinician has a set too. After three patients with panic, the fourth with a racing heart looks like panic as well, and a thyroid problem is missed. Ask, "What else could this be?"

### Perceptual defence
**Elliott McGinnies** flashed words for a very short time and slowly lengthened it. Taboo words needed longer than neutral words before people reported them. Yet their skin had already reacted. He called this [[perceptual defence = the claim that the mind delays the seeing of threatening or shameful words]]. It sounded like [[repression -> defences/2.1]] caught in the laboratory.

:::widget decide
{
  "scene": "You are marking an MA answer that says: “McGinnies proved that the unconscious mind protects us from threatening words.”",
  "ask": "What is the best critical comment?",
  "choices": [
    { "label": "Agree; the skin-conductance data prove unconscious defence", "verdict": "ok", "outcome": "The answer describes the finding but loses the evaluation marks.", "why": "The effect was real in the data, but \"prove\" is too strong: simpler explanations were raised at once and must be discussed." },
    { "label": "Note two alternative explanations: taboo words were less familiar in print, and participants may have seen them but hesitated to say them aloud to an experimenter (response suppression)", "verdict": "best", "outcome": "The answer gains marks for balanced evaluation.", "why": "Word frequency strongly predicts recognition thresholds, and embarrassment can delay report. Later studies controlling these found smaller effects, along with the opposite pattern in some people: perceptual vigilance (sensitisation) to threat." },
    { "label": "Dismiss the study as unscientific because it was done in the 1940s", "verdict": "ok", "outcome": "Age is not a critique.", "why": "Old studies can be well designed; criticise the method and the alternative explanations, not the date." }
  ]
}
:::

### What has survived
The broad idea has held: seeing is not neutral. The modern findings are more modest. Anxious people attend to threat. An upsetting picture can hide what comes just after it. Most of these effects work through **attention**.

:::deeper How to test a claim that feelings change seeing
A well-known critique in 2016 said that nearly every such claim falls into one of a few traps. Use them as a checklist.

- Was only the expected result looked for?
- Did the person **judge** differently, and not see differently?
- Did people guess what the researcher wanted?
- Did the pictures differ in simple things such as brightness?
- Was it only attention going to another place?
- Was it memory, because the answer came later?

Those who believe in the predictive brain disagree. They expect knowledge to reach down into seeing everywhere. The argument is still open.
:::

:::recall
1. State the carpentered-world hypothesis. || Growing up among rectangular buildings makes people read angles as depth cues, increasing Müller-Lyer susceptibility.
2. What did Hudson's pictures reveal? || Unschooled participants often read pictures as flat, ignoring pictorial depth cues.
3. What did Bruner and Goodman find? || Poor children overestimated the size of coins more than rich children.
4. Define perceptual set and give one study. || A readiness to perceive in a particular way; Bugelski and Alampay's rat-man figure.
5. Give two criticisms of McGinnies' perceptual defence study. || Taboo words were less familiar in print; participants may have hesitated to say them aloud.
:::

:::mcq
Q: People living in environments with few right angles were less susceptible to the Müller-Lyer illusion. This supports:
- The theory of direct perception
- The idea of perceptual defence
- The opponent-process theory
- *The carpentered-world hypothesis
> The carpentered-world hypothesis says that life among right angles trains the reading that causes the illusion. Direct perception would expect no difference between groups. Perceptual defence is about threatening words. The opponent-process theory is about colour.

Q: Participants primed with animal pictures see an ambiguous figure as a rat; those primed with faces see a man. This demonstrates:
- Perceptual defence
- *Perceptual set
- Sensory adaptation
- Inattentional blindness
> Perceptual set is a readiness created by what came before, here animals or faces. Perceptual defence would delay a threatening word. Sensory adaptation is a weaker response to steady input. Inattentional blindness would mean not seeing the figure at all.
:::

## 3.3 Modern attention science: networks, blinks and limits [core][advanced]
Part II asked where the filter sits. Modern research asks other questions. Which parts of the brain do the work? How fast can attention recover? And what can practice change?

### Three networks
**Michael Posner** and **Steven Petersen** proposed that attention is three systems, not one. Think of a guard at night. He must stay awake, turn to the right place, and decide what to do.

| Network | Job | Key places | Main messenger |
|---|---|---|---|
| **Alerting** | Being ready | Locus coeruleus, right frontal and parietal cortex | Noradrenaline |
| **Orienting** | Choosing a place or thing | Parietal cortex, temporoparietal junction, frontal eye fields | Acetylcholine |
| **Executive control** | Settling conflict | Anterior cingulate, side of the prefrontal cortex | Dopamine |

:::widget brainmap
{
 "title": "Posner's three attention networks",
 "focus": [
  "brainstem",
  "parietal",
  "prefrontal"
 ],
 "notes": {
  "brainstem": "Alerting: the locus coeruleus releases noradrenaline to get and keep you ready.",
  "parietal": "Orienting: superior parietal cortex and the temporoparietal junction move the spotlight, using acetylcholine.",
  "prefrontal": "Executive control: anterior cingulate and lateral prefrontal cortex resolve conflict, using dopamine."
 },
 "caption": "The right temporoparietal junction, part of orienting, is the region most linked to neglect."
}
:::

One messenger for one network is a simplification that helps you to learn. In truth they overlap.

:::widget link
{"figure":"ras","title":"The arousal system of the brainstem","note":"The alerting network rests on this system. If it fails, no other kind of attention can work, which is why you check the level of consciousness first."}
:::

### Testing the three networks
The **Attention Network Test** measures all three in one short task. A cue tells you when or where something will come. Then you see five arrows in a row and report the direction of the **middle** one. If its neighbours point the other way, they pull at your answer. This part, the [[flanker task = answering to a middle item while its neighbours suggest another answer]], measures executive control.

**Maurizio Corbetta** and **Gordon Shulman** divided orienting in two.

- The **dorsal attention network** sends attention where you want it. It works on both sides of the brain.
- The **ventral attention network** breaks in when something unexpected matters, like a circuit breaker. It lies mostly on the right, around the temporoparietal junction.

Damage to the second helps to explain [[neglect of the left side -> sensation-perception/3.4]].

### Attention blinks
Letters flash in one place, about ten a second. You must report two targets. If the second comes about 200 to 500 milliseconds after the first, you will often miss it. This is the [[attentional blink = missing a second target that comes shortly after a first]]. Your mind is still busy storing the first one.

:::widget guess
{
  "prompt": "In the attentional blink, how long after the first target is the second target most likely to be missed?",
  "min": 0,
  "max": 1000,
  "step": 50,
  "unit": "ms",
  "answer": [200, 500],
  "reveal": "Between about 200 and 500 milliseconds. Before that, the second target can slip in with the first (lag-1 sparing); after about half a second, attention has recovered. Emotional words (and your own name) are less likely to be 'blinked'."
}
:::

There is a surprise in it. A second target that comes **at once**, within about 100 milliseconds, is often caught. This is called **lag-1 sparing**.

### One decision at a time
Give a person two signals close together, each with its own response. The second response is slow. The nearer the signals are, the slower it gets. This is the [[psychological refractory period = the slowing of a second response when two signals come close together]].

**Harold Pashler** explained it with a **central bottleneck**. You can see two things at once, and move two hands at once. You can't **choose** two responses at the same moment. One waits in the queue. Practice makes the queue shorter and seldom removes it.

This is what happens to a driver on the phone when a child runs into the road.

### What practice can do
**Elizabeth Spelke**, **William Hirst** and **Ulric Neisser** trained two students to read stories while writing down dictated words. At first the reading fell apart. After weeks they read at normal speed and understood what they read.

So doing two things together is partly a **skill**. Did their capacity grow, or did writing become automatic? That is still debated. Only two people took part.

### Phones, switching and the honest answer
Moving between tasks has a price each time, the [[switch cost = the time and accuracy lost each time a person changes from one task to another]]. Use this for a real decision.

:::widget decide
{
  "scene": "A school in Delhi plans to let students keep phones on their desks, silenced and face down, during classes, arguing that “if they don't touch them, there's no harm”.",
  "ask": "What does attention research suggest?",
  "choices": [
    { "label": "No effect: an untouched phone takes no attention", "verdict": "ok", "outcome": "The school goes ahead and teachers notice no clear change, but the question has not really been tested.", "why": "Some studies report that the mere presence of a phone lowers working-memory scores, but large replications found smaller or no effects. The honest answer is uncertainty, not 'no harm'." },
    { "label": "Notifications and checking are the proven harm; keeping phones out of reach removes the temptation to switch tasks", "verdict": "best", "outcome": "Phones go into bags during class; teachers report fewer interruptions.", "why": "Task switching carries well-established costs, and frequent media multitaskers tend to do worse on attention tasks. Reducing opportunities to switch is the evidence-based step, whatever the 'mere presence' debate concludes." },
    { "label": "Ban all technology from schools, because screens damage attention permanently", "verdict": "harm", "outcome": "Useful learning tools are removed on the basis of an overstated claim.", "why": "There is no good evidence of permanent attention damage from screens in general. Specific, distracting uses are the problem." }
  ]
}
:::

The phone that merely lies on the table is a useful lesson in itself. The first study was reported everywhere. Larger ones found little or nothing. [[Why findings shrink when they are repeated -> research-methods/3.5]] is worth knowing before you quote one.

### Tests of control in clinic
Executive attention is tested with the Stroop task, the Trail Making Test part B, the Wisconsin Card Sorting Test and flanker tasks. Part B asks the person to join numbers and letters in turn. It is unfair to someone who does not know the English alphabet. The **Colour Trails Test** uses colours in place of letters, and suits many Indian patients better.

:::recall
1. Name Posner's three attention networks and their main chemicals. || Alerting (noradrenaline), orienting (acetylcholine), executive control (dopamine).
2. What is the attentional blink? || Missing a second target presented about 200 to 500 ms after a first.
3. What is the psychological refractory period? || Slowing of the response to a second stimulus presented soon after a first, implying a central bottleneck in response selection.
4. What did Spelke, Hirst and Neisser show? || With extensive practice, people could read with comprehension while writing to dictation.
5. Which network is right-lateralised and acts as a circuit breaker? || The ventral attention network (temporoparietal junction).
:::

:::mcq
Q: In the Attention Network Test, the flanker arrows mainly measure which network?
- Alerting
- *Executive control
- Orienting
- Ventral attention
> The arrows on each side create conflict, and settling conflict is the work of executive control. Alerting is measured by a warning cue. Orienting is measured by a cue that shows the place. Ventral attention is a brain network for unexpected events and is not what the arrows measure.

Q: The finding that a second target is often missed 300 ms after a first, but caught at 100 ms, describes:
- Inhibition of return to an old place
- Change blindness between two views
- The psychological refractory period
- *The attentional blink with lag-1 sparing
> Missing a target at 300 milliseconds and catching it at 100 is the attentional blink with lag-1 sparing. Inhibition of return is slowness at a place already visited. Change blindness is missing a change between two views. The psychological refractory period slows a second response and does not hide a target.
:::

## 3.4 Perception and attention in the clinic [core][advanced]
Everything so far now meets the ward. When perception goes wrong, start with one question. Is it the **eye or ear**, the **brain**, the **attention**, or a **mental illness**?

:::safety Sudden change is an emergency
Sudden loss of vision, a sudden loss of half of the field, sudden trouble recognising things, or sudden neglect of one side can be a **stroke**. Note the time it began and send the person to a hospital at once. Do not wait to see whether it passes.
:::

### Neglect: half the world is gone
A person with [[hemispatial neglect = failing to attend to one side of space although basic vision may be normal]] eats the food on one half of the plate and shaves half of the face. Usually it is the **left** half, after damage to the **right** parietal lobe or temporoparietal junction.

This is not blindness. The fields of vision may be full. Two bedside tests show it:

- **Line bisection**: asked to mark the middle of a line, the person marks far to the right.
- **Cancellation**: asked to cross out every star on a sheet, the person leaves those on the left.

Many do not know that anything is wrong. This is [[anosognosia = not being aware of one's own disability because of brain damage]]. It is not stubbornness.

:::widget decide
{
  "scene": "Mr Desai, 71, from Vadodara, is on a stroke ward. He eats only the right half of his thali, ignores visitors who stand on his left and insists he is “perfectly fine”. His visual fields to confrontation are full when tested one side at a time.",
  "ask": "What is the most likely problem, and the best first step for the team?",
  "choices": [
    { "label": "Left hemianopia: patch the right eye to force use of the left field", "verdict": "harm", "outcome": "His function does not improve and he is frustrated and unsafe walking.", "why": "Visual fields are full; the problem is attention, not sight. Patching is the wrong treatment for the wrong diagnosis." },
    { "label": "Left hemispatial neglect after a right parietal stroke; test with line bisection and cancellation, approach from the right at first, and use scanning training and cues to the left", "verdict": "best", "outcome": "Assessment confirms neglect; staff learn to cue him leftwards, and rehabilitation (visual scanning, prism adaptation trials) begins.", "why": "Ignoring the left with full fields, plus denial, is classic neglect. Formal tests document it, and cueing helps safety. Anosognosia predicts slower recovery." },
    { "label": "Mild confusion; reassure the family it will pass", "verdict": "ok", "outcome": "Some neglect does improve, but unrecognised neglect leads to falls and injuries.", "why": "Delirium is possible after stroke, but the lateralised pattern needs specific assessment and management." }
  ]
}
:::

### Where the damage sits
Two maps help here. The first is the road from the eye to the brain.

:::widget link
{"figure":"visual-pathway","title":"The visual pathway, name the parts","note":"Now as a quiz. Damage along this road takes away part of the field. Damage beyond it leaves the field and takes away meaning.","with":{"quiz":true}}
:::

The second shows what is lost when a later area fails.

:::widget brainmap
{
 "title": "Where perception breaks down",
 "focus": [
  "parietal",
  "temporal",
  "occipital"
 ],
 "notes": {
  "parietal": "Right parietal lobe: hemispatial neglect. Both parieto-occipital regions: Balint's syndrome.",
  "temporal": "Fusiform region on the underside: prosopagnosia and associative agnosia. Area MT near the junction with the occipital lobe: akinetopsia.",
  "occipital": "Primary visual cortex: a blind half-field, sometimes with blindsight."
 }
}
:::

:::widget sort
{
  "prompt": "Match each problem to the usual site of damage.",
  "buckets": ["Right parietal lobe", "Fusiform region (ventral temporal)", "Primary visual cortex", "Area MT (V5)"],
  "items": [
    { "text": "Ignores the left side of space", "bucket": 0 },
    { "text": "Cannot recognise familiar faces", "bucket": 1 },
    { "text": "Denies seeing in one half-field but points to stimuli there above chance", "bucket": 2 },
    { "text": "Sees moving cars as a series of still snapshots", "bucket": 3 },
    { "text": "Line bisection mark shifted far to the right", "bucket": 0 }
  ]
}
:::

### Seeing without knowing
In [[visual agnosia = being unable to recognise things by sight although eyesight is good enough]] the eyes work and the meaning is missing. **Heinrich Lissauer** described two forms.

- **Apperceptive**: the person cannot put the parts together. She **cannot copy** a drawing.
- **Associative**: she **copies it well** and still cannot say what it is.

If she knows the key as soon as she holds it, the knowledge itself is safe. Only the road from sight is cut.

**Prosopagnosia** is the form for faces, which [[you met with Leela -> sensation-perception/2.7]].

### Knowing without seeing
**Blindsight** is the strange reverse. After damage to the primary visual cortex a patient known as D. B. said that he saw nothing in half of his field. Asked to guess, he pointed to lights there far better than chance. **Lawrence Weiskrantz** studied him for years. Some visual information reaches other areas by a side road, without awareness.

**Balint's syndrome** follows damage to the parieto-occipital area on both sides. The person sees one object at a time (**simultanagnosia**), reaches wrongly (**optic ataxia**) and has trouble moving the gaze (**oculomotor apraxia**). It may look like blindness or confusion.

### Illusion or hallucination?
In a mental state examination an **illusion** misreads something real. A **hallucination** is a perception with nothing real behind it, felt as real and out there in space.

:::widget sort
{"prompt": "Illusion or hallucination?", "buckets": ["Illusion", "Hallucination"], "items": [{"text": "In a dim ward at night, a coat on a hook is seen as a man standing there", "bucket": 0, "why": "A real stimulus is misperceived."}, {"text": "A man hears two voices discussing him when nobody is present", "bucket": 1, "why": "A perception without any stimulus, here a third-person auditory hallucination."}, {"text": "A delirious patient sees the flowers on the curtain as crawling insects", "bucket": 0, "why": "The curtain pattern is real; it is misread. Illusions are common in delirium."}, {"text": "A woman of 80 with macular degeneration sees small people in bright clothes on her table, and knows they are not real", "bucket": 1, "why": "No stimulus is there. This is Charles Bonnet syndrome, a hallucination with preserved insight."}, {"text": "A healthy student hears her name called just as she is falling asleep", "bucket": 1, "why": "A hypnagogic hallucination: a true hallucination, but a normal one at sleep onset."}, {"text": "Seeing a face in the pattern of a tiled floor while looking straight at it", "bucket": 0, "why": "Pareidolia: an illusion that persists even when you attend to it."}]}
:::

### When it points to delirium
Illusions and visual hallucinations that come at night, in a person whose attention comes and goes, suggest [[delirium -> neurocognitive/2.1]]. It has a physical cause and needs a doctor the same day.

Hearing a dead father's voice in grief, or an experience in a religious setting, is not an illness by itself. Ask what it means to the person and the family, and whether it brings distress or danger. Then decide. Research on [[criterion and voices -> sensation-perception/2.2]] shows how thin the line of "yes, I heard it" can be.

### Charles Bonnet syndrome
Asha is 79 and has cataracts in both eyes. For weeks she has seen small, silent people in bright clothes on her wall. She knows they are not real. She has told no one, for fear of being called mad.

This is [[Charles Bonnet syndrome = seeing things that are not there because of poor eyesight, while knowing they are not real]]. It is common in older people with serious loss of sight. So ask every such person, "Do you sometimes see things that others don't?" Explain it, have the eyes treated, and improve the light.

Look again at the diagnosis if she loses insight, hears voices as well, is confused, or has memory loss, stiffness or falls. Then think of delirium, dementia with Lewy bodies, or a medicine.

### Attention in mental illness
Poor attention is found in most mental illnesses, so it can't give you the diagnosis. The pattern helps.

| Condition | What is found |
|---|---|
| **ADHD** | Attention fades, reactions vary, answers come too soon |
| **Schizophrenia** | Repeated sounds are filtered less, attention does not hold |
| **Anxiety** | Attention jumps to threat |
| **Depression** | Attention gets stuck on sad things |
| **Delirium** | Attention fails and fluctuates through the day |

Two tasks show the bias in anxiety. In the **dot-probe task** a dot appears where a threat word or a neutral word stood. Anxious people find it faster behind the threat word. In the **emotional Stroop**, they are slower to name the ink colour of threat words.

:::deeper Can attention be retrained?
Computer training that leads attention away from threat raised high hopes. Better trials found small effects, so it is not a treatment on its own.

For neglect, practice in scanning to the left and training with prism glasses have the best evidence. It is modest.

In schizophrenia, a second click normally gives a smaller brain response than the first. Many patients show less of this reduction. A soft sound just before a loud one also calms the startle less. Such findings are true of groups and are not used to diagnose a person.
:::

### Test attention fairly
In suspected delirium a simple attention test carries much of the weight. Ask for the months of the year backwards, or the days of the week if the person has had little schooling. In intensive care the person squeezes your hand at every letter A in a spoken list. Choose tasks in the person's own language, and check glasses and hearing aids first.

:::recall
1. Where is the lesion in hemispatial neglect, and which side is ignored? || Usually the right parietal lobe or temporoparietal junction; the left side of space.
2. Distinguish apperceptive and associative agnosia. || Apperceptive: cannot form a percept or copy. Associative: can copy but cannot recognise or name.
3. What is blindsight? || Above-chance responses to stimuli in a field the person reports as blind, after primary visual cortex damage.
4. What is Charles Bonnet syndrome? || Vivid visual hallucinations with insight, in people with visual loss.
5. Name two tasks that show attentional bias in anxiety. || The dot-probe task and the emotional Stroop.
:::

:::mcq
Q: A patient can make an accurate copy of a drawing of a pressure cooker but cannot say what it is or what it is for. This is:
- Apperceptive agnosia
- Prosopagnosia
- *Associative agnosia
- Simultanagnosia
> In associative agnosia the copy is good and the meaning is missing. In apperceptive agnosia the copy itself fails. Prosopagnosia is about faces, not cookers. Simultanagnosia means seeing only one object at a time.

Q: An 80-year-old woman with dense cataracts sees small, brightly dressed figures on her bedroom wall. She knows they are not real and is not otherwise unwell. The most likely explanation is:
- *Charles Bonnet syndrome
- Delirium
- Late-onset schizophrenia
- Hemispatial neglect
> Poor sight, vivid silent figures and full insight make Charles Bonnet syndrome. Delirium would bring confusion and attention that comes and goes. Late-onset schizophrenia usually brings voices and beliefs, and the person is convinced. Hemispatial neglect means missing one side, not seeing extra things.
:::

## 3.5 In the lab: classic perception and attention practicals [core][advanced]
You learn a theory best by testing it on a friend. These classic experiments are part of many university courses. Each one teaches a method from Part II.

### The Müller-Lyer illusion, measured
Use the **method of average error**. One line has fins and a fixed length. The participant slides a second line until the two look equal. After many trials you calculate two numbers.

- **Constant error**: the average distance from the true length. This is the **size of the illusion**.
- **Variable error**: how widely the settings spread. This shows how **steady** the person is.

Two habits can spoil the result. In half of the trials start with the line too long, and in half too short. That balances **movement error**, the habit of stopping too early or too late. Put the adjustable line on the left in half of the trials and on the right in the others. That balances **space error**, a leaning to one side.

### Write it up
Work through the numbers as you would in a practical record.

:::widget worked
{
  "title": "Writing up a Müller-Lyer practical",
  "steps": [
    { "q": "The standard line is 10 cm. Across 20 trials with outward fins on the standard, the participant's average setting of the plain line is 11.4 cm, with a standard deviation of 0.3 cm. What are the constant and variable errors?", "a": "Constant error is 11.4 minus 10, which is plus 1.4 cm: the standard looked 14 percent longer. Variable error is 0.3 cm: settings were fairly consistent." },
    { "q": "What controls should the design include, and why?", "a": "Half the trials starting too long and half too short (to balance movement or direction errors), the standard on the left and right equally (space errors), and rest breaks (fatigue). Randomise or counterbalance their order." },
    { "q": "How might you link the result to theory in the discussion?", "a": "Explain Gregory's misapplied size-constancy account, the carpentered-world findings of Segall's team, and a critique (the illusion persists with circles instead of fins, which have no depth meaning). Note the small sample and possible practice effects." }
  ],
  "yourTurn": [
    { "q": "In a repeat with 20 more trials, the constant error falls to plus 0.8 cm. Suggest two explanations.", "a": "Practice and learning about the illusion (known to reduce Müller-Lyer magnitude with repeated trials), or fatigue and changed strategy (for example ignoring the fins). Compare the first and second halves and ask the participant about strategy to tell them apart." }
  ]
}
:::

### Two points or one?
Touch the skin with one or two points of a blunt compass, an **aesthesiometer**, while the eyes are closed. The [[two-point threshold = the smallest distance at which two touches are felt as two]] is only a few millimetres on the fingertips and lips. On the back and thigh it is several centimetres.

:::widget guess
{
  "prompt": "On the middle of the back, roughly how far apart must two points be before a person feels two touches rather than one?",
  "min": 1,
  "max": 80,
  "unit": "mm",
  "answer": [35, 60],
  "reveal": "About 40 to 50 mm (several centimetres), compared with about 2 to 3 mm on the fingertip. The difference reflects receptor density and how much cortex each body part has: the 'sensory homunculus' has huge lips and hands."
}
:::

The skin with the finest touch has the most receptors and the largest piece of the [[body map in the cortex -> brain/3.4]].

Mix in some trials with a single point. If the person says "two" there, you have found a guesser. These **catch trials** are the false alarms of signal detection theory. Use blunt, clean points only.

### How much in one glance?
A **tachistoscope** shows a picture for a very short, fixed time. About 100 milliseconds is too short to move the eyes. Flash some dots and ask how many there were. The **span of apprehension** is the largest number reported correctly in half of the trials, usually about 6 to 8.

Up to about four you know the number at once, without counting. This is [[subitising = knowing the number of a small set at once without counting]]. Dots in groups raise the span, just as the Gestalt rules would predict.

### Two tasks together
The participant crosses out a letter on a printed sheet for one minute. Then he does it again while adding numbers aloud. Compare the two scores. A **division index** gives the dual-task score as a share of the single-task score. A lower index means a higher price for dividing attention. With practice the price falls.

### From the laboratory to the ward
These are not only student exercises. A hearing test is the method of limits. A neurologist uses two points on the fingertip: if light touch is felt but two points are not told apart, the sensory cortex may be damaged. Older people who stop walking when they start talking have a higher risk of falls, and that is a dual task.

For each practical you should be able to name three things: what was measured, which error was controlled, and one way in which it differs from real life. [[Validity and its threats -> research-methods/2.4]] gives you the words.

:::recall
1. In the method of average error, what are the constant and variable errors? || Constant error: average deviation from the true value (the bias or illusion size). Variable error: spread of settings (precision).
2. Where is the two-point threshold smallest? || Fingertips and lips.
3. What is subitising? || Instantly perceiving the number of a small set (about four) without counting.
4. How is the cost of divided attention measured in a typical practical? || By comparing performance on a task alone with performance while doing a second task.
:::

:::mcq
Q: In a Müller-Lyer practical, balancing trials that start with the variable line too long and too short controls for:
- Space (left or right) error
- The constant error itself
- *Movement (direction) error
- Subitising error in counting
> Starting too long and too short in turn balances movement error, the tendency to stop early or late. Space error is controlled by changing sides, left and right. The constant error is the size of the illusion, which you want to measure and not remove. Subitising is about counting dots at a glance.
:::

# Part IV · Exam zone

## 4.1 Q&A bank · Starting [starting]

:::qa What is the difference between sensation and perception? Give an everyday example. [starting]
### Short answer
Sensation is detecting physical energy and turning it into nerve signals. Perception is organising and interpreting those signals so that they mean something.

### Step by step
1. **Energy arrives**: light, sound waves, molecules, pressure.
2. **Receptors transduce it**: rods and cones, hair cells, taste and smell receptors, skin receptors.
3. **Signals travel** to the thalamus (except smell) and the sensory cortex.
4. **Perception adds meaning**, using both the input (bottom-up) and what you already know and expect (top-down).

| | Sensation | Perception |
|---|---|---|
| Question it answers | "Is something there?" | "What is it, and what does it mean?" |
| Main machinery | Receptors and sensory nerves | Cortex, memory, attention |
| Shaped by expectation? | Very little | A great deal |

### Example
At a busy railway station, sound waves from hundreds of voices reach your ears: that is sensation. Picking out the announcement of your train, and knowing it means "platform 4, hurry", is perception.
:::

:::qa Why is the absolute threshold defined as the level detected on 50 percent of trials, rather than the level at which a person first detects something? [starting]
### Short answer
Because detection does not switch on at one exact point. As intensity rises, the chance of detection rises gradually, so a fixed percentage is the only fair way to define a threshold.

### Why detection is gradual
- The nervous system always has some random background activity (noise), so the same weak stimulus sometimes stands out and sometimes does not.
- Attention, fatigue and expectation vary from trial to trial.
- Plotting "percent detected" against intensity gives an S-shaped curve, not a step.

### Why 50 percent
- It sits at the steepest part of the curve, where small changes in intensity make the biggest difference, so it is measured most precisely.
- It allows fair comparison between people, senses and conditions.

:::note Link forward
[[Signal detection theory -> sensation-perception/2.2]] goes further: it shows that the "threshold" also depends on how ready a person is to say "yes".
:::
:::

:::qa Explain Weber's law with a worked example. Why is it useful? [starting]
### Short answer
Weber's law says the smallest change you can notice (the just noticeable difference) is a constant fraction of the starting amount, not a constant amount.

### Worked example
- The Weber fraction for lifted weight is about 2 percent.
- Holding 500 grams, you need about 10 grams more to notice a change (2 percent of 500).
- Holding 5 kilograms, you need about 100 grams more (2 percent of 5,000).

### Why it matters
- It was one of the first **laws** in psychology, linking a physical quantity to experience with a simple rule.
- It explains everyday design: dimmer switches, volume controls and price changes are noticed in proportional, not absolute, steps.
- It lets us compare senses: a smaller fraction means a sharper sense (pitch is far sharper than brightness).
:::

:::qa What is inattentional blindness, and what does it teach us about attention? [starting]
### Short answer
It is failing to notice an unexpected object in plain view because attention is busy with something else. It shows that we see clearly only what we attend to.

### Key evidence
- In the "invisible gorilla" study, about half of viewers counting basketball passes missed a person in a gorilla suit walking through the scene.
- Expert radiologists searching CT scans for lung nodules missed a gorilla image inserted into the scan.

### Lessons
1. Attention is **selective** and **limited**.
2. Looking is not seeing: eyes can point at something that the mind never registers.
3. Harder tasks leave less attention for the unexpected.
4. Practical uses: road safety (drivers on phone calls), eyewitness accounts, clinical checklists that force a deliberate look for the unexpected.
:::

:::qa Name and explain four Gestalt principles of perceptual organisation, with Indian examples. [starting]
### Short answer
Gestalt principles describe how the brain groups parts into wholes. Four common ones are proximity, similarity, closure and common fate, all guided by the master principle of Prägnanz (simplest organisation).

| Principle | What it says | Indian example |
|---|---|---|
| **Proximity** | Close items are grouped | Dots in a kolam spaced in rows are read as lines |
| **Similarity** | Similar items are grouped | A stadium section in the same team colour looks like one block |
| **Closure** | Gaps are filled to see complete shapes | A rangoli of separate dots is seen as one flower |
| **Common fate** | Items moving together are grouped | A flock of birds over the Chilika lake turning as one |

### Why it matters
These rules explain why logos, signs and teaching slides are read quickly when they follow them, and confusingly when they do not.
:::

:::qa What is transduction? Explain it for two senses. [starting]
### Short answer
Transduction is the conversion of physical energy into electrical signals in the nervous system. Every sense has receptors specialised for one kind of energy.

| Sense | Energy | Receptor | What happens |
|---|---|---|---|
| Vision | Light | Rods and cones | Light changes a pigment molecule, which changes the cell's electrical charge |
| Hearing | Pressure waves | Hair cells in the cochlea | Bending of tiny hairs opens channels and creates a signal |
| Touch | Pressure | Mechanoreceptors in the skin | Stretching the membrane opens channels |
| Taste and smell | Chemicals | Taste and olfactory receptors | Molecules bind to receptor proteins |

### Why it matters
Whatever the energy, the brain receives only nerve impulses. Which sense you experience depends on which pathway is active, not on the stimulus (the law of specific nerve energies).
:::

:::qa What is sensory adaptation, and why is it useful? Give two examples. [starting]
### Short answer
Sensory adaptation is a fall in response when a stimulus stays the same. It frees the senses to detect change, which usually matters more.

### Examples
- The strong smell of a fish market fades after a few minutes.
- You stop feeling your watch or spectacles.
- Cold water in a swimming pool feels warmer after a minute.

### Why it is useful
1. Change often signals danger or opportunity; a steady background rarely does.
2. It saves processing for new information.
3. It lets each sense work across a huge range of intensities.

### Adaptation versus habituation
Adaptation happens in the receptors and early pathways; habituation is learning in the brain to ignore an unimportant stimulus.
:::

:::qa What is the difference between bottom-up and top-down processing? Give an everyday example where both work together. [starting]
### Short answer
Bottom-up processing builds perception from the raw input upwards. Top-down processing uses knowledge, expectation and context to interpret that input.

| | Bottom-up | Top-down |
|---|---|---|
| Starts from | Features in the stimulus | What you know and expect |
| Direction | Data-driven | Concept-driven |
| Example | Detecting the edges and colours of a sign | Reading a smudged sign because you know the shop |

### Both together
Reading handwritten notes: the ink shapes give bottom-up information; your knowledge of words and of the topic fills gaps. Neither alone would be enough.
:::

:::qa What is the cocktail party effect, and what does it show about attention? [starting]
### Short answer
It is the ability to follow one conversation in a noisy room while still noticing important sounds, such as your own name, from conversations you were ignoring.

### What it shows
1. Attention is **selective**: we can focus on one stream among many.
2. Ignored information is **not completely blocked**: some of it is processed enough to catch important words.
3. Physical cues (voice, location) help separate one speaker from others.

### Where it leads
These observations started the scientific study of attention and the debate about whether selection happens early (before meaning) or late (after meaning). [[The filter models -> sensation-perception/2.5]] take it up.
:::

:::qa Name and explain four kinds of attention, with examples from daily life. [starting]
### Short answer
Selective attention picks one source, divided attention shares, sustained attention lasts, and executive attention controls. All four spend from the same limited budget.

| Kind | What it does | Example |
|---|---|---|
| **Selective** | Focuses on one source, ignoring others | Listening to the teacher while the class next door is noisy |
| **Divided** | Shares attention between tasks | Stirring the dal while talking on the phone |
| **Sustained** | Stays alert for rare events over time | A night guard watching CCTV |
| **Executive** | Overrides habits, switches and plans | Not checking your phone during a viva |

### Key points
- All four draw on a **limited** capacity.
- Performance on divided tasks drops when both tasks use the same kind of resource.
- Sustained attention falls within the first half hour of a dull watch.
:::

:::qa What are depth cues? Explain three monocular cues and one binocular cue. [starting]
### Short answer
Depth cues are pieces of information the brain uses to judge distance and three-dimensional shape from a flat retinal image.

### Monocular cues (one eye is enough)
- **Interposition**: a nearer object hides part of a farther one.
- **Linear perspective**: parallel lines, like railway tracks, seem to meet in the distance.
- **Aerial perspective**: distant hills look hazy and bluish.

### Binocular cue
- **Retinal disparity**: each eye sees a slightly different view; the brain combines them into a vivid sense of depth (stereopsis). 3D films work by giving each eye a different image.

### Why it matters
Artists use monocular cues to create depth on a flat canvas; people who lose sight in one eye can still judge depth fairly well using them.
:::

:::qa What are perceptual constancies? Describe size, shape and lightness constancy. [starting]
### Short answer
Perceptual constancy is seeing an object as stable in size, shape, brightness or colour even though its image on the retina keeps changing.

| Constancy | Stays the same | Despite | Example |
|---|---|---|---|
| Size | Perceived size | A shrinking image with distance | A bus driving away does not seem to shrink |
| Shape | Perceived shape | A changing image as it turns | An opening door still looks rectangular |
| Lightness | Perceived whiteness | Changes in light | A white kurta looks white in sun and shade |

### Why it matters
Without constancy, the world would seem to change size, shape and colour every time we moved. Constancy depends on judging distance, angle and lighting, which is why some illusions fool it.
:::

:::qa What is the difference between an illusion and a hallucination? [starting]
### Short answer
An illusion is a misperception of something that is really there. A hallucination is a perception with no external stimulus at all.

| | Illusion | Hallucination |
|---|---|---|
| Stimulus present? | Yes | No |
| Who has it? | Everyone, under the right conditions | Uncommon; occurs in illness, sleep deprivation, drugs, grief and some healthy people |
| Example | Equal lines looking unequal (Müller-Lyer); a coat on a hook seen as a person in the dark | Hearing a voice when nobody is speaking |
| Meaning | Shows the brain's normal rules misapplied | May need clinical assessment |

### Clinical note
In delirium and severe fear, illusions become common. Context matters: some experiences, such as hearing a dead relative's voice during grief, are culturally understood and not always signs of illness.
:::

:::qa Why do we have a blind spot, and why don't we notice it? [starting]
### Short answer
The blind spot is where the optic nerve leaves the eye. There are no rods or cones there, so light falling on it is not detected.

### Why we don't notice it
1. The two blind spots fall on different parts of the scene, so each eye covers the other's gap.
2. Even with one eye, the brain **fills in** the missing area using surrounding colour and pattern.
3. The eyes move constantly, so no part of the scene stays in the gap.

### What it teaches
Perception is not a direct copy of the retinal image. The brain constructs a complete, seamless picture from incomplete input.
:::

## 4.2 Q&A bank · Beginner [beginner]

:::qa How does signal detection theory improve on classical threshold theory? Use the four outcomes and d′ in your answer. [beginner]
### Short answer
Classical theory assumes one fixed threshold. Signal detection theory shows that every detection decision mixes two separate things: **sensitivity** (how well signal can be told from noise) and **response bias** (how willing the person is to say "yes"). It measures each separately.

### The four outcomes
| | Says "yes" | Says "no" |
|---|---|---|
| Signal present | Hit | Miss |
| Signal absent | False alarm | Correct rejection |

### The two measures
- **d′ (sensitivity)**: the distance between the noise and signal-plus-noise distributions; z(hit rate) minus z(false-alarm rate).
- **Criterion (bias)**: where the observer sets the cut-off for saying "yes". Liberal means more hits and more false alarms; conservative means fewer of both.

### Why it is better
1. Explains why thresholds shift with rewards, costs and expectations.
2. Separates what training or better equipment can change (d′) from what instructions and payoffs change (criterion).
3. Provides the ROC curve and the area under it, now standard for judging diagnostic tests.

### Example
Two radiologists may be equally sensitive, but the one told "never miss a cancer" reports more positives. Only SDT can show that her eyes did not change; her criterion did.
:::

:::qa Compare the trichromatic and opponent-process theories of colour vision. How are they reconciled? [beginner]
### Short answer
Trichromatic theory explains colour at the level of the cones; opponent-process theory explains it at the level of later neurons. Both are correct at different stages, which is the dual-process view.

| | Trichromatic (Young, Helmholtz) | Opponent-process (Hering) |
|---|---|---|
| Claim | Three cone types, peaking near 420, 530 and 560 nm | Three opposing channels: red-green, blue-yellow, black-white |
| Explains | Colour matching with three primaries; most colour deficiency | Negative afterimages; why no "reddish green" exists; some patterns of deficiency |
| Cannot explain | Afterimages; the four "unique" hues | Why there are three cone types |

### The reconciliation
- At the **retina**, three cone types code wavelength (trichromatic).
- In **ganglion cells and the thalamus**, cone signals are combined into opponent pairs.
- Hurvich and Jameson called this the **dual-process** theory.

### Clinical and design note
Red-green deficiency is common in men, so teaching materials and charts should never rely on colour alone.
:::

:::qa Trace the debate between early and late selection theories of attention. Which experiments moved the debate forward? [beginner]
### Short answer
Broadbent placed the filter early, before meaning. Evidence that some unattended meaning gets through led Treisman to an attenuation model, and Deutsch and Deutsch to late selection. Modern views say selection is flexible and depends on load.

### The sequence
1. **Cherry**: shadowing one ear; almost nothing of the other ear's content is remembered, but physical changes are noticed.
2. **Broadbent**: a filter on physical features; split-span data fit.
3. **Challenges**: Moray (own name noticed by about a third), Gray and Wedderburn ("Dear Aunt Jane"), Treisman (following a story across ears), Corteen and Wood (skin responses to shock-linked words).
4. **Treisman**: unattended input is weakened; a dictionary of thresholds lets important words through.
5. **Deutsch and Deutsch, with Norman**: everything is analysed for meaning; selection is by importance near response.
6. **Johnston and Heinz; Lavie**: selection can be early or late. High perceptual load forces early selection; low load allows late selection.

### Evaluation
Brain recordings show attention changing sensory responses within about a tenth of a second (early effects) and some meaning extracted from ignored words (late effects). The question "early or late?" is now "when, and under what load?".
:::

:::qa A student says "the visual cliff proves depth perception is innate". Evaluate this claim. [beginner]
### Short answer
The visual cliff shows depth is perceived early, not that it is innate in humans, because the crawling infants tested already had months of visual experience.

### What the study found
- Of 36 infants aged 6 to 14 months, nearly all who moved crawled to their mothers over the shallow side; only 3 crossed the deep side.
- Newborn animals that walk at birth (chicks, kids, lambs) avoided the deep side at once.

### Why it does not prove innateness
1. Human infants cannot be tested until they crawl, by which time they have learned a great deal.
2. Later studies found that pre-crawling infants placed over the deep side showed **heart-rate slowing** (interest, so they perceive a difference), while **fear** (heart-rate rise) appeared only after crawling experience.

### Balanced conclusion
Perceiving depth develops very early, possibly with an inborn basis; fearing heights depends on experience of moving around by oneself.
:::

:::qa Explain the gate control theory of pain. What everyday and clinical observations does it explain? [beginner]
### Short answer
Melzack and Wall proposed a "gate" in the spinal cord that controls how much pain signal reaches the brain. Small pain fibres open it; large touch fibres and messages from the brain can close it.

### The mechanism
- **Location**: the dorsal horn of the spinal cord.
- **Opening**: activity in thin A-delta and C fibres.
- **Closing**: activity in thick A-beta touch fibres (rubbing a knock).
- **Descending control**: attention, mood, expectation and meaning, sent down from the brain.

### What it explains
| Observation | Explanation |
|---|---|
| Rubbing a bumped elbow helps | Touch fibres close the gate |
| Distraction, hypnosis and calm reduce pain | Descending signals close the gate |
| Anxiety and catastrophising worsen pain | Descending signals open the gate |
| TENS machines relieve pain | Electrical stimulation of large fibres |
| Severe wounds in battle sometimes hurt little at first | Meaning and arousal close the gate |

### Limitation
Phantom limb pain shows pain can arise with no input at all, which led to Melzack's later idea of a brain-wide pain network (the neuromatrix).
:::

:::qa Compare the three classical psychophysical methods. Which would you use to measure a hearing threshold quickly, and which for a research study? [beginner]
### Short answer
Use limits when you need an answer quickly, and constant stimuli when you need an exact one. The three methods differ in who changes the stimulus and in which order.

| Method | Procedure | Strength | Weakness |
|---|---|---|---|
| Limits | Stimulus raised or lowered in steps until the response changes | Quick | Habituation and expectation errors; needs ascending and descending series |
| Constant stimuli | Fixed intensities presented many times at random | Most accurate; no order errors | Slow and tiring |
| Adjustment | Participant adjusts the stimulus | Fast and engaging | Least precise |

### Choice
- **Quick clinical threshold**: a modified method of limits, as in audiometry, often as an adaptive staircase.
- **Research**: constant stimuli, to plot a full psychometric function and read its 50 percent point.
:::

:::qa Calculation: the Weber fraction for loudness is 0.05. A tone is at 60 units. What is the JND? What would it be at 240 units? [beginner]
### Working
1. JND equals k times I.
2. At 60 units: 0.05 × 60 = **3 units**.
3. At 240 units: 0.05 × 240 = **12 units**.

### Interpretation
Four times the starting intensity needs four times the change. The proportion (5 percent) stays the same, which is Weber's law.

:::trap Watch the base
Always multiply the fraction by the **starting** (standard) intensity, not by the changed value.
:::
:::

:::qa Calculation: using Stevens' power law, how much does perceived brightness change if light intensity is multiplied by 8, given an exponent of about 0.33? [beginner]
### Working
1. Sensation is proportional to intensity raised to n.
2. Ratio of sensations = 8 raised to 0.33.
3. 8 raised to one-third = **2**.

### Interpretation
Eight times the light looks only about twice as bright. Brightness is strongly compressive, which protects vision across the huge range from starlight to sunlight. By contrast, with an exponent of about 3.5, doubling an electric shock makes it feel roughly eleven times stronger.
:::

:::qa Calculation: in a detection task, an observer has a hit rate of 0.69 and a false-alarm rate of 0.31. The z-scores are about +0.5 and minus 0.5. Find d′ and describe the bias. [beginner]
### Working
1. d′ = z(hit rate) minus z(false-alarm rate).
2. d′ = 0.5 minus (minus 0.5) = **1.0**.

### Bias
Misses (0.31) equal false alarms (0.31), so the criterion is **neutral**, halfway between the two distributions.

### Interpretation
A d′ of 1 is modest sensitivity: the signal and noise distributions overlap a lot. Compare with a d′ of 2, where they are well separated.
:::

:::qa Distinguish the place, frequency and volley theories of pitch. Which range does each explain? [beginner]
### Short answer
Frequency theory explains low tones by timing, place theory explains high tones by position, and the volley principle fills the middle, where fibres take turns.

| Theory | Claim | Best for |
|---|---|---|
| Place (Helmholtz; von Békésy) | Each frequency vibrates the basilar membrane most at a particular place; high near the base, low near the apex | High frequencies |
| Frequency (Rutherford) | Nerve fibres fire at the same rate as the sound wave | Low frequencies, up to about 1,000 Hz |
| Volley (Wever and Bray) | Groups of fibres fire in turn, together following faster rhythms | About 1,000 to 4,000 or 5,000 Hz |

### Modern view
All three operate: timing codes low tones, place codes high tones, and both combine in the middle. Cochlear implants use the place principle by stimulating different points along the cochlea.
:::

:::qa Describe Hubel and Wiesel's discoveries and explain their importance for theories of pattern recognition. [beginner]
### Short answer
They found cells in the visual cortex that each respond to one feature, such as a line at one angle. This gave feature theories of recognition a basis in the brain.

### Findings
- **Simple cells** respond to a bar of a particular orientation in a particular position.
- **Complex cells** respond to that orientation anywhere in a region, often when moving.
- **Hypercomplex (end-stopped) cells** respond to bars of a particular length or to corners.
- Cells are arranged in orientation columns and ocular dominance columns.
- Early visual deprivation (one eye closed in kittens) permanently changes these columns, showing a sensitive period.

### Importance
1. Physiological support for **feature analysis** theories such as Pandemonium.
2. A model of **hierarchical** processing from simple to complex features.
3. Clinical relevance: amblyopia ("lazy eye") must be treated early, during the sensitive period.
:::

:::qa Explain Kahneman's capacity model of attention and how it differs from filter models. [beginner]
### Short answer
Kahneman described attention as a limited pool of mental effort that can be shared between tasks, rather than a filter on a single channel.

### Components
- **Available capacity**, which rises and falls with arousal.
- **Allocation policy**, shaped by enduring dispositions (sudden movement, your name), momentary intentions and an evaluation of demands.
- **Possible activities**, each drawing on the pool.

### How it differs
| | Filter models | Capacity model |
|---|---|---|
| Question | Where is information selected? | How is effort shared? |
| Explains | Dichotic listening results | Dual-task performance; effects of arousal and practice |
| Weakness | Rigid; one channel | One pool cannot explain why some task pairs interfere little (multiple resources) |
:::

:::qa What is feature integration theory? Describe the evidence from visual search and illusory conjunctions. [beginner]
### Short answer
Treisman proposed that simple features are registered in parallel without attention, and that focused attention is needed to bind features into objects.

### Evidence
1. **Feature search**: a red target among green items pops out; search time stays flat as distractors increase.
2. **Conjunction search**: a red T among red Xs and green Ts needs serial checking; search time rises steeply with distractors.
3. **Illusory conjunctions**: with attention overloaded, people report wrong combinations, such as a blue X when a blue O and red X were shown.
4. **Balint's syndrome**: patients with parietal damage show many binding errors.

### Later revisions
Wolfe's guided search showed that feature information can guide attention during conjunction search, softening the strict two-stage split.
:::

:::qa Describe the major monocular and binocular depth cues and say which work at long and short distances. [beginner]
### Short answer
Pictures give cues that work at any distance or far away. The eye muscles work only close by. Comparing the two eyes is best at near and middle distances.

| Cue | Type | Range |
|---|---|---|
| Interposition | Pictorial | Any distance |
| Relative and familiar size | Pictorial | Any distance |
| Linear perspective, texture gradient | Pictorial | Medium to long |
| Aerial perspective | Pictorial | Long (kilometres) |
| Motion parallax | Movement | Short to medium |
| Accommodation | Oculomotor | Very short (about 2 metres) |
| Convergence | Oculomotor, binocular | Short (a few metres) |
| Retinal disparity | Binocular | Short to medium; strongest within about 30 metres |

### Key idea
No single cue is enough. The brain combines cues, weighting each by its reliability at that distance.
:::

:::qa Explain the phi phenomenon and the autokinetic effect. Why are they important in the history of psychology? [beginner]
### Short answer
Both are movement seen where nothing moves. Phi launched Gestalt psychology. The autokinetic effect gave Sherif a way to study how groups form norms.

### Phi phenomenon
Lights flashing on and off in sequence are seen as one light moving. Wertheimer's study of it in 1912 founded Gestalt psychology, because the movement is a property of the whole pattern, not of any single light. Film, LED signboards and festival chaser lights rely on it.

### Autokinetic effect
A still point of light in a completely dark room seems to drift, because there is no frame of reference and the eyes make small movements.

### Historical importance
| Phenomenon | Used by | Showed |
|---|---|---|
| Phi | Wertheimer | Perception of wholes; Gestalt psychology |
| Autokinetic | Sherif | How group norms form when reality is ambiguous: estimates of movement converged in groups |
:::

## 4.3 Q&A bank · Advanced [advanced]
These questions ask you to compare, to weigh evidence and to apply it to a person. Plan your answer on paper first, then open the model.

:::qa Critically compare Gibson's direct theory and Gregory's constructivist theory of perception, and show how modern accounts reconcile them. [advanced]
### Short answer
Gibson argued that the light reaching a moving observer contains all the information needed, picked up directly. Gregory argued that input is ambiguous, so the brain builds hypotheses from knowledge. Each explains different evidence, and modern two-stream and predictive accounts give each a role.

### Gibson
- His key terms are the optic array, optic flow, invariants such as texture gradients, affordances and resonance.
- Best evidence: pilots and drivers steering by optic flow; real, moving observers in rich environments.
- Weakness: cannot explain illusions or how knowledge changes what we see.

### Gregory
- He built on Helmholtz's unconscious inference. Perception is hypothesis testing, and illusions are good hypotheses in the wrong place.
- Best evidence: hollow-face illusion, ambiguous figures, perceptual set, Müller-Lyer.
- Weakness: relies on brief, impoverished displays; if perception is guesswork, why is it usually so accurate?

### Reconciliations
| Account | How it combines them |
|---|---|
| Neisser's perceptual cycle | Schemata guide exploration; exploration samples the world; samples update schemata |
| Milner and Goodale's two streams | Dorsal "vision for action" is fast and direct; ventral "vision for recognition" uses knowledge |
| Predictive processing | The brain predicts input and processes the prediction error, weighting priors against the reliability of the evidence |

### Conclusion
The theories answer different questions: Gibson asks what information is available to an active observer; Gregory asks how the brain interprets incomplete input. Both are needed.
:::

:::qa Does culture shape perception? Evaluate the evidence. [advanced]
### Short answer
Yes, for some aspects of perception, especially the interpretation of pictures, susceptibility to certain illusions, and perceptual style. Basic sensory processes are largely universal.

### Evidence for cultural influence
1. **Carpentered-world hypothesis**: Segall, Campbell and Herskovits found people in urban, rectangular environments more susceptible to the Müller-Lyer illusion than people in rural communities with round houses.
2. **Pictorial depth**: Hudson found many unschooled South African participants read drawings as flat; schooling and exposure to pictures increased 3D readings.
3. **Size constancy over distance**: Turnbull's account of a forest dweller taking distant buffalo for insects.
4. **Holistic versus analytic attention**: Japanese students described backgrounds and relationships more than Americans did.
5. **Ecology and cognitive style**: Berry's eco-cultural studies and Mishra, Sinha and Berry's work with Adivasi communities in Bihar linked disembedding skills to ecology, schooling and contact with towns.

### Cautions
- Differences in schooling, test familiarity and even eye pigmentation can explain part of the findings.
- Some cultural differences reflect judgment and description rather than perception itself.
- Colour perception and basic depth cues are broadly universal.

### Conclusion
Culture shapes how people use and interpret perceptual information, and what they attend to, through experience and learning. It is a strong argument for a constructive, learned element in perception.
:::

:::qa How can signal detection theory be applied to hallucinations and to clinical diagnosis? [advanced]
### Short answer
SDT treats a hallucination as a "false alarm": reporting a signal when none is present. Research shows that hallucination-prone people differ mainly in **criterion** (a more liberal bias), not in sensitivity. The same logic underlies how diagnostic tests are judged.

### Hallucinations
- In a classic study, students prone to hallucinations listened to noise that sometimes contained a voice. They said "yes, a voice" more often, but their d′ was no different: a **liberal response bias**.
- This fits models in which expectations (priors) are too strong, or monitoring of the source of inner speech is weak.
- Clinical implication: therapy can work on beliefs and expectations about voices (CBT for psychosis), not only on "faulty hearing".

### Diagnosis and screening
| SDT idea | Clinical equivalent |
|---|---|
| Hit rate | Sensitivity of a test |
| Correct-rejection rate | Specificity |
| Criterion | Cut-off score |
| ROC curve and its area | How well a test separates cases from non-cases across all cut-offs |

### Example
A depression questionnaire with a low cut-off finds more people who are ill, and flags many who are not. Where to set it depends on the cost of each error and on what follows a positive result. For suicide the lesson is stricter: no score is good enough to decide who is safe or who gets help. [[Why suicide cannot be predicted -> suicide/4.1]] explains this.
:::

:::qa Describe hemispatial neglect: its features, cause, assessment and theories. [advanced]
### Short answer
Neglect is a failure to attend to one side of space, usually the left after right parietal damage, with intact basic vision. It is a disorder of attention, not of sight.

### Features
- Eats from one half of the plate, shaves or dresses one side, ignores people on the left.
- Line bisection marked to the right; cancellation tests with left omissions; drawings missing the left side.
- Often denial of the problem (anosognosia).
- Can affect imagined space too: patients asked to describe a familiar square from memory omit the left side of the image.

### Cause
Right inferior parietal lobe and temporoparietal junction, part of the right-lateralised ventral attention network. Left-sided damage rarely causes lasting neglect because the right hemisphere attends to both sides.

### Assessment
Line bisection, star and letter cancellation, copying and drawing tasks, observation of daily activities.

### Theories
1. **Attentional bias**: the intact hemisphere pulls attention to the right.
2. **Disengagement deficit**: difficulty moving attention away from the right to the left (shown in cueing tasks).
3. **Representational**: the internal map of space is damaged, explaining neglect of imagined scenes.

### Management
Cue the person to the left, train scanning, and consider prism training. Plan for safety: no driving, and help with walking, hot stoves and crossing roads. If the neglect is new, treat it as a stroke emergency.
:::

:::qa "Perception is a constructive process." Discuss with reference to illusions, perceptual set and the New Look. [advanced]
### Short answer
Much evidence shows that perception goes beyond the input, using knowledge, expectation and motivation, but critics warn that some "top-down" effects are effects on judgment rather than on seeing.

### Evidence for construction
- **Illusions**: Müller-Lyer, Ponzo and the moon illusion follow from depth and constancy rules applied where they do not fit.
- **Ambiguous figures and the hollow face**: one stimulus, different perceptions driven by expectation.
- **Perceptual set**: primed with animals, people see a rat in the rat-man figure.
- **New Look**: poor children overestimating coin sizes; incongruous playing cards misperceived; hungry people judging food pictures brighter.
- **Perceptual defence**: higher recognition thresholds and early skin responses for taboo words.

### Critique
1. Taboo words are rarer in print and may be withheld from report, explaining much of perceptual defence.
2. Many New Look effects may be changes in **judgment**, memory or response bias, not perception.
3. A 2016 critique listed pitfalls (demand effects, low-level stimulus differences, attention effects) that explain most claimed top-down effects.

### Conclusion
Perception is constructive in its use of context, expectation and attention, as predictive accounts suggest, but claims that wishes and moods directly change what we see need careful, well-controlled evidence.
:::

:::qa Compare Weber's, Fechner's and Stevens' laws. Why did Stevens' law replace Fechner's for many purposes? [advanced]
### Short answer
Weber describes the smallest noticeable change, Fechner builds a scale from it, and Stevens measures the feeling directly. Stevens' law won because it also fits senses that grow faster than the stimulus.

| Law | Statement | Method | Shape |
|---|---|---|---|
| Weber | JND is a constant fraction of intensity | Difference thresholds | Linear growth of the JND |
| Fechner | Sensation grows with the logarithm of intensity | Derived by adding up JNDs | Always compressive |
| Stevens | Sensation grows as intensity raised to a power n | Magnitude estimation | Compressive (n below 1), linear (n = 1) or expansive (n above 1) |

### Why Stevens replaced Fechner
1. Fechner assumed every JND is an equal step of sensation; direct scaling showed it is not.
2. Fechner's law cannot explain expansive senses such as electric shock.
3. Magnitude estimation gave consistent power functions across many dimensions, and cross-modal matching confirmed them.

### Critiques of Stevens
Exponents shift with the range of stimuli, the first number given and the response scale, so they are context-dependent descriptions rather than fixed constants.
:::

:::qa What is an ROC curve? How is it used to compare diagnostic tests? [advanced]
### Short answer
A receiver operating characteristic curve plots the hit rate against the false-alarm rate as the criterion moves from strict to lenient. Its shape shows sensitivity independent of bias.

### Reading it
- The diagonal is chance (d′ of zero).
- Curves bowing towards the top-left show better discrimination.
- The **area under the curve** runs from 0.5 (chance) to 1.0 (perfect).

### Use in clinical work
| Use | Example |
|---|---|
| Choosing a cut-off | A depression screening questionnaire: lower cut-offs catch more cases but flag more non-cases |
| Comparing tests | Two dementia screens compared by area under the curve |
| Showing the trade-off | Sensitivity and specificity move in opposite directions along the curve |

### Point
A test is not "good" at one cut-off; its value is the whole curve, and the best cut-off depends on the costs of misses and false alarms.
:::

:::qa Explain Lavie's load theory. How does it resolve the early versus late selection debate? [advanced]
### Short answer
Load theory says the stage of selection depends on perceptual load. When the main task is perceptually demanding, no capacity is left for distractors, so they are filtered early. When the task is easy, spare capacity spills over to distractors, which are processed late.

### Two kinds of load
| Load | Effect on distractors | Reason |
|---|---|---|
| High perceptual load | Less interference | No capacity left to perceive them |
| High cognitive (working memory) load | More interference | Control processes that keep priorities are weakened |

### Evidence
Flanker interference falls as the number of items in the search display rises; brain imaging shows reduced visual responses to distractors under high load.

### Applications
Tasks that are perceptually rich can protect against distraction, while stress and memory load make people more distractible. This helps explain distraction in anxiety and ADHD.
:::

:::qa Explain Milner and Goodale's two visual streams. What evidence supports them? [advanced]
### Short answer
The ventral stream (to the temporal lobe) supports vision for perception and recognition; the dorsal stream (to the parietal lobe) supports vision for action, guiding reaching and grasping in real time.

### Evidence
1. **Patient D. F.**, with ventral damage from carbon monoxide poisoning, could not report the orientation of a slot but could post a card through it accurately.
2. **Optic ataxia**, with dorsal damage, shows the reverse: recognition is fine but reaching is inaccurate.
3. In some studies, grasp size is less affected by size illusions than verbal judgments of size.

### Importance
It refines the earlier "what versus where" model, offers a way to reconcile Gibson (dorsal, direct, action-based) and Gregory (ventral, knowledge-based), and explains dissociations seen after stroke.
:::

:::qa Explain the attentional blink and the psychological refractory period. What do they tell us about the limits of attention? [advanced]
### Short answer
Both show that attention needs time to recover. In the blink a second target is not **seen**. In the refractory period a second response is only **late**.

| | Attentional blink | Psychological refractory period |
|---|---|---|
| Task | Report two targets in a rapid stream | Respond to two stimuli in quick succession |
| Finding | Second target missed 200 to 500 ms after the first; spared just after (lag-1 sparing) | Second response delayed; delay shrinks as the gap grows |
| Explanation | Processing the first target ties up consolidation into working memory | A central bottleneck in choosing a response |
| What it shows | A limit in time on conscious report | A limit on making two decisions at once |

### Wider lesson
Attention has limits at several stages: perception (load), consolidation (blink) and response selection (bottleneck). Practice reduces but rarely removes them.
:::

:::qa Discuss the clinical significance of attentional bias in anxiety, and evaluate attention bias modification. [advanced]
### Short answer
Anxious people attend to threat more quickly, and this helps to keep anxiety going. Training attention away from threat has small effects and is not enough as a treatment.

### Attentional bias
Anxious people detect and dwell on threat faster: in the **dot-probe** task, they respond faster to probes replacing threat words; in the **emotional Stroop**, they are slower to name the ink of threat words. Bias helps maintain anxiety by repeatedly confirming that danger is everywhere.

### Attention bias modification
Computer training that places probes mostly behind neutral stimuli, to train attention away from threat.

### Evaluation
| For | Against |
|---|---|
| Early trials showed reduced anxiety | Later meta-analyses found small effects, shrinking with better-quality trials |
| Cheap and scalable | Many people show no measurable bias to begin with |
| Plausible mechanism | Effects on real-world symptoms are inconsistent |

### Conclusion
Attentional bias is a real maintaining factor, but training it alone is not an adequate treatment; CBT with exposure remains first-line.
:::

:::qa How would you explain Charles Bonnet syndrome to an older patient and family, and how does it differ from psychosis? [advanced]
### Short answer
Explain that poor sight, not madness, causes the pictures, and that the person who sees them knows they are not real. In psychosis that knowledge is usually lost.

### What to say
"When the eyes send less information to the brain, the visual parts of the brain can produce pictures of their own. It is like the brain filling in a blank screen. It is common in people with poor eyesight and is not a sign of madness or of dementia."

### Differences from psychosis
| Feature | Charles Bonnet syndrome | Psychosis |
|---|---|---|
| Insight | Knows the images are not real | Often believes they are real |
| Modality | Visual, often detailed (patterns, small people, faces) | Mostly auditory |
| Associated | Visual loss (cataract, glaucoma, macular degeneration) | Delusions, disorganisation, mood change |
| Distress | Often fear of being thought mad | Varies |

### Management
Explain and reassure. Send the person to an eye clinic, since cataract surgery may end the images. Improve the light, and suggest blinking or moving the eyes when images appear. Rule out delirium, dementia and medicine effects, and look again if insight is lost.
:::

:::qa Design an experiment to test whether expertise affects inattentional blindness. Include variables, design and controls. [advanced]
### Short answer
Compare experts and beginners on the same search task, slip in one unexpected object, and count who notices it.

### Hypothesis
Experts will miss an unexpected object that has nothing to do with their task more often than beginners do, because their search is more focused.

### Design
- **Participants**: radiologists and medical students. They come already grouped by expertise, so this is a quasi-experiment.
- **Task**: search chest CT slices for nodules; on a critical trial a small gorilla image appears.
- **Independent variable**: expertise (expert versus novice).
- **Dependent variables**: proportion noticing the unexpected image; nodule detection accuracy; eye-tracking fixations on the image.

### Controls
1. Same images and timing for both groups.
2. Ask "Did you see anything unusual?" only after the critical trial, so expectation is not raised.
3. Eye tracking to separate "did not look" from "looked but did not see".
4. Counterbalance image order.

### Ethics and limits
Tell participants beforehand that the full purpose will be explained at the end, and do explain it. Expertise can't be given out at random, so age and fatigue may also explain a difference.
:::

:::qa Evaluate the New Look approach to perception. Which findings have survived? [advanced]
### Short answer
The broad claim, that seeing is not neutral, has survived. The strong claim, that wishes change what we see, mostly has not. Attention explains most of what remains.

### The claim
Needs, values and emotions shape perception itself.

### Classic studies
- Poor children overestimated coin sizes more than rich children.
- Hungry people judged food pictures brighter.
- Incongruous playing cards (a red spade) were misperceived.
- Taboo words had higher recognition thresholds (perceptual defence).

### Problems
1. Word frequency and reluctance to say taboo words aloud explain perceptual defence.
2. Many effects are on **judgment or memory**, not perception.
3. Small samples and weak controls; some results did not replicate.

### What survived
| Survived | In modern form |
|---|---|
| Expectation shapes perception | Perceptual set, priming, predictive processing |
| Emotion grabs attention | Attentional bias to threat; emotion-induced blindness |
| Motivation affects what we notice | Effects mainly via attention rather than altered sensation |

### Conclusion
Perception is not neutral. But most of the effect comes from where we attend and how we decide, not from a change in seeing itself.
:::

## 4.4 Long answers and short notes [core]
:::example Q1. Explain signal detection theory. How does it improve on classical threshold theory? Give applications. (15 marks)
1. Define the classical threshold and its assumption of a fixed cut-off; note the 50 percent rule.
2. The problem: detection depends on expectations and payoffs as well as the senses.
3. SDT basics: noise and signal-plus-noise distributions; the four outcomes (draw the 2 by 2 table); d′ (sensitivity) and the criterion (c or beta); liberal and conservative observers.
4. A worked number: hit rate 0.84 and false-alarm rate 0.16 give d′ of about 2.
5. The ROC curve and area under the curve.
6. Applications: radiology and screening, airport security, eyewitness line-ups, recognition memory, proneness to hallucinations, vigilance.
7. Evaluation: assumes normal, equal-variance distributions; needs many trials; strength is separating sensory from decision factors.
:::

:::example Q2. Compare early and late selection theories of attention, with experimental evidence. (15 marks)
1. Define selective attention; Cherry's dichotic listening and shadowing.
2. Broadbent's filter model (diagram: sensory buffer, filter on physical features, limited-capacity channel) and the split-span result.
3. Challenges: Moray's own name, Gray and Wedderburn, Treisman's ear switching, Corteen and Wood.
4. Treisman's attenuation model and the dictionary of thresholds.
5. Deutsch and Deutsch, and Norman: late selection by importance and pertinence.
6. Resolution: Johnston and Heinz's flexible model; Lavie's load theory; brain-wave evidence that attention acts within a tenth of a second.
7. Conclusion with an applied example (driving, classroom).
:::

:::example Q3. Critically compare the perceptual theories of Gibson and Gregory. (15 marks)
1. The central question: how much does the brain add to the input?
2. Gibson: optic array, optic flow, invariants, texture gradients, affordances; evidence from pilots and moving observers.
3. Gregory: Helmholtz's unconscious inference; perception as hypothesis; illusions, ambiguous figures, the hollow face.
4. Comparison table: direction, view of the stimulus, role of knowledge, evidence, weaknesses.
5. Reconciliations: Neisser's perceptual cycle; Milner and Goodale's two streams; predictive processing.
6. Culture and perception as evidence for learning (Segall and colleagues, Hudson, Turnbull).
:::

### Short notes (5 marks each)
Weber's law · Stevens' power law · Methods of psychophysics · Opponent-process theory · Place and frequency theories of hearing · Gate control theory of pain · Feature integration theory · Kahneman's capacity model · Depth cues · Visual cliff · Perceptual constancy · Perceptual defence · Carpentered-world hypothesis · Hemispatial neglect · Pandemonium.

:::word Short note: Weber's law
Weber found that the just noticeable difference is a constant proportion of the starting stimulus: ΔI divided by I equals k. The Weber fraction k differs by sense (about 0.02 for lifted weight, 0.08 for brightness, 0.003 for pitch); a smaller fraction means a finer sense. Example: 2 grams is noticed on 100 grams, but 20 grams is needed on 1 kilogram. The law holds well in the middle range and fails near threshold and at extreme intensities. Fechner built on it to propose that sensation grows with the logarithm of intensity.
:::

:::word Short note: feature integration theory
Treisman and Gelade proposed two stages. In a pre-attentive stage, simple features (colour, orientation, size, movement) are registered in parallel across the visual field, so a target defined by one feature pops out regardless of the number of distractors. In a focused-attention stage, attention binds features at one location into an object, so conjunction search is slow and serial. Evidence: flat versus steep search slopes; illusory conjunctions when attention is overloaded; binding problems in Balint's syndrome. Later work (Wolfe's guided search) showed feature information can guide attention, softening the strict two-stage split.
:::

:::word Short note: gate control theory of pain
Melzack and Wall proposed a gate in the substantia gelatinosa of the dorsal horn. Small-diameter fibres (A-delta, C) carry pain and open the gate; large-diameter touch fibres (A-beta) close it; descending signals from the brain (attention, mood, expectation, meaning) can open or close it. It explains why rubbing helps, why distraction and hypnosis reduce pain, why anxiety worsens it, and why TENS works. Later, Melzack's neuromatrix theory explained phantom limb pain as generated by the brain's body map.
:::

## 4.5 Viva rapid-fire [core]
:::viva
Who founded psychophysics? :: Gustav Fechner, in 1860.
Define the absolute threshold. :: The intensity detected on 50 percent of trials.
Weber fraction for lifted weight? :: About 0.02.
Which law uses magnitude estimation? :: Stevens' power law.
Stevens' exponent for electric shock? :: About 3.5.
What does d′ measure? :: Sensitivity, separate from response bias.
What does an ROC curve plot? :: Hit rate against false-alarm rate across criteria.
Which cells give night vision? :: Rods.
Where are cones densest? :: The fovea.
Who discovered feature detectors? :: Hubel and Wiesel.
Name the two visual streams. :: Ventral (what) to temporal; dorsal (where or how) to parietal.
Which colour theory explains afterimages? :: Hering's opponent-process theory.
Peak wavelengths of the three cones? :: About 420, 530 and 560 nm.
Who won the Nobel for the travelling wave in the cochlea? :: Georg von Békésy.
Who proposed the volley principle? :: Wever and Bray.
What is the fifth basic taste? :: Umami.
Gate control theory, by whom? :: Melzack and Wall, 1965.
Who studied the cocktail party problem? :: Colin Cherry, 1953.
Early-selection theorist? :: Donald Broadbent, 1958.
Attenuation theorist? :: Anne Treisman.
Late-selection theorists? :: Deutsch and Deutsch; Norman.
Kahneman's model of attention? :: A capacity (effort) model with an allocation policy.
What pops out in visual search? :: A target defined by a single feature.
What binds features in Treisman's theory? :: Focused attention.
What is inhibition of return? :: Slower responses to a recently cued location after a reflexive cue.
Who made the clock test of vigilance? :: Norman Mackworth, 1948.
Attentional blink window? :: About 200 to 500 ms.
Three attention networks? :: Alerting, orienting and executive control (Posner and Petersen).
Founding phenomenon of Gestalt psychology? :: The phi phenomenon (Wertheimer, 1912).
Master Gestalt principle? :: Prägnanz.
Who built the visual cliff? :: Eleanor Gibson and Richard Walk, 1960.
Selfridge's model? :: Pandemonium.
Biederman's components? :: Geons.
Name two binocular cues. :: Retinal disparity and convergence.
Emmert's law? :: Afterimage size grows with perceived distance.
Who proposed affordances? :: James Gibson.
Who called perception hypothesis testing? :: Richard Gregory.
Marr's three stages? :: Primal sketch, 2.5D sketch, 3D model.
Carpentered-world hypothesis, by whom? :: Segall, Campbell and Herskovits.
Who coined perceptual defence? :: Elliott McGinnies, 1949.
Coin-size study? :: Bruner and Goodman, 1947.
Rat-man figure study? :: Bugelski and Alampay, 1961.
Lesion in left neglect? :: Right parietal lobe or temporoparietal junction.
Hallucinations with insight in visual loss? :: Charles Bonnet syndrome.
Core attentional feature of delirium? :: Inattention, fluctuating.
:::

## 4.6 Module test [core]
Answer every question before checking. Your best score is saved.

:::mcq
Q: The process by which a sense receptor converts physical energy into neural signals is:
- Perception
- *Transduction
- Accommodation
- Adaptation
> Transduction happens at the receptor and turns energy into nerve signals. Perception comes later and adds meaning. Accommodation is the lens changing shape. Adaptation is a weaker response to steady input.

Q: If the Weber fraction for weight is 0.02, the JND for a 3-kilogram load is about:
- 6 grams
- 20 grams
- 600 grams
- *60 grams
> 0.02 times 3,000 grams is 60 grams. The answer 6 grams has a decimal place wrong. The answer 20 grams is the JND for 1 kilogram. The answer 600 grams is a fifth of the whole load.

Q: Which method of psychophysics is most vulnerable to errors of habituation and expectation?
- *Method of limits
- Method of constant stimuli
- Magnitude estimation
- Method of paired comparison
> In the method of limits the steps come in order, so people persist too long or jump too early. Constant stimuli come at random, which prevents both. Magnitude estimation asks for numbers and has no such series. Paired comparison asks which of two is stronger.

Q: Fechner's law is best summarised as:
- *Sensation grows with the logarithm of intensity
- Sensation equals intensity raised to a power
- Sensation is proportional to stimulus intensity
- The JND is constant in absolute units
> Fechner's law is logarithmic. Intensity raised to a power is Stevens' law. Direct proportion would mean that double the light looks double. A JND constant in absolute units contradicts Weber, on whom Fechner built.

Q: Statement I: Stevens' power law has an exponent below 1 for brightness. Statement II: This means brightness grows more slowly than light intensity. Which is correct?
- Only Statement I is correct
- Only Statement II is correct
- Both are incorrect, as the exponent is above 1
- *Both are correct, and II explains I
> Both statements are true, and an exponent of about 0.33 is under 1 exactly because brightness grows more slowly than light. So neither statement stands alone, and "both are incorrect" fails too.

Q: A radiologist's hit rate rises from 0.70 to 0.90 and her false-alarm rate from 0.10 to 0.30 after she is told missed cancers lead to lawsuits. The most likely change is in her:
- d′
- *Criterion
- Absolute threshold
- Weber fraction
> Hits and false alarms rose together, which is a more liberal criterion. Her d′ stayed about the same, near 1.8. The absolute threshold is not what the warning changed. The Weber fraction concerns noticing a difference.

Q: A d′ of zero indicates:
- Perfect discrimination of signal from noise
- A strongly conservative response bias
- *Inability to discriminate signal from noise
- A strongly liberal response bias
> With a d′ of zero, hits and false alarms are equal, so signal can't be told from noise. Perfect discrimination would give a very large d′. A conservative bias and a liberal bias are both about the criterion, not about d′.

Q: Match the theory to its claim: (a) trichromatic, (b) opponent process, (c) dual process. (i) Three cone types; (ii) paired antagonistic channels; (iii) cones are trichromatic, later stages opponent.
- a-ii, b-i, c-iii
- a-i, b-iii, c-ii
- a-iii, b-ii, c-i
- *a-i, b-ii, c-iii
> Trichromatic theory has three cone types (i), opponent process has paired channels (ii), and dual process joins them in stages (iii). Every other order gives at least one theory the wrong claim.

Q: Which cells in visual cortex respond to a bar of a specific orientation anywhere within a region, often when moving?
- Simple cells
- Ganglion cells
- *Complex cells
- Bipolar cells
> Complex cells respond to their angle anywhere in an area. Simple cells need it in one exact place. Ganglion cells and bipolar cells lie in the retina and prefer spots, not lines.

Q: A 4 kHz notch on the audiogram of a factory worker most likely reflects:
- *Noise-induced damage to cochlear hair cells
- A middle-ear infection with fluid
- Presbycusis, the hearing loss of normal ageing
- A stroke in the auditory cortex
> Years of loud noise damage the hair cells tuned to about 4 kHz. Middle-ear fluid lowers hearing across many pitches, mostly low ones. Presbycusis slopes down towards the highest pitches. A stroke in the auditory cortex seldom changes the tone test in this way.

Q: Which is NOT a monocular depth cue?
- Texture gradient
- *Retinal disparity
- Interposition
- Motion parallax
> Retinal disparity needs two eyes. Texture gradient and interposition can be seen in a photograph. Motion parallax needs movement and only one eye.

Q: Moray's finding that about a third of participants heard their own name in the unattended ear was most damaging to:
- Treisman's attenuation model
- Lavie's load theory
- Deutsch and Deutsch's late selection
- *Broadbent's filter model
> A filter that blocks before meaning can't let a name through, so Broadbent's model suffers most. Treisman explains it by a low threshold. Lavie would point to spare capacity. Deutsch and Deutsch expect all words to be understood.

Q: Assertion (A): In Treisman's model, the word "fire" can break through an unattended channel. Reason (R): Important words have permanently lowered thresholds in the mental dictionary.
- A is true, R is false
- *Both true, and R explains A
- Both true, but R does not explain A
- A is false, R is true
> Both statements are true, and the low threshold is the reason why a weakened "fire" is still recognised. So the options that call A or R false are wrong, and so is the one that denies the link.

Q: Which theory predicts that distractors are processed more when the main task is easy?
- *Lavie's load theory
- Feature integration theory
- Broadbent's filter
- Multiple resource theory
> Lavie's load theory says that an easy task leaves capacity that spills over to distractors. Feature integration theory is about joining features. Broadbent's filter does not depend on how easy the task is. Multiple resource theory is about which two tasks clash.

Q: Kahneman's model differs from filter models mainly because it treats attention as:
- A switch between the two ears
- A set of cortical feature detectors
- *A limited pool of effort shared among tasks
- A short-term store that holds recent items
> Kahneman describes a limited pool of effort that tasks share. A switch between the ears is closer to Broadbent. Feature detectors belong to Hubel and Wiesel. A short-term store is a model of memory.

Q: Searching for a green T among green Xs and brown Ts takes longer as distractors are added. This is because:
- The target pops out after a short delay
- *Attention must bind features item by item
- Inhibition of return slows each look
- Sensory adaptation to the colour green
> The target is defined by two features together, so attention must check item by item. It does not pop out, because no single feature is unique. Inhibition of return helps search and is not the cause. Sensory adaptation to green is not involved.

Q: The phi phenomenon is:
- *Apparent movement produced by lights flashing in sequence
- Apparent movement of a still light in a dark room
- The aftereffect of staring at a waterfall
- Movement of the moon behind clouds
> Phi is movement seen between lights that flash in turn. A still light that wanders in the dark is the autokinetic effect. The waterfall gives the motion aftereffect. The moon behind clouds is induced motion.

Q: Arrange in historical order: (1) Treisman's attenuation model, (2) Cherry's cocktail party study, (3) Lavie's load theory, (4) Broadbent's filter model.
- 1, 2, 4, 3
- 4, 2, 1, 3
- 2, 1, 4, 3
- *2, 4, 1, 3
> Cherry's study came first, then Broadbent's filter in 1958, Treisman's model in 1964 and load theory in 1995. The other orders place an answer before the finding or model that it answered.

Q: Which theorist proposed that perception picks up invariants in the optic array without inference?
- Gregory
- Helmholtz
- *Gibson
- Marr
> Gibson held that invariants are picked up directly. Gregory held the opposite, that the brain makes hypotheses. Helmholtz spoke of unconscious inference. Marr described stages of computation.

Q: The hollow-face illusion is commonly cited as evidence for:
- Gibson's direct perception
- *Top-down hypothesis-driven perception
- Opponent processing of colour
- The gate control of sensory input
> Knowing that faces stick out beats the real depth cues, which is top-down. Direct perception would predict seeing the hollow as it is. Opponent processing is about colour. Gate control is about pain.

Q: Poor children overestimating coin sizes more than rich children is a finding from:
- McGinnies
- Segall and colleagues
- Bugelski and Alampay
- *Bruner and Goodman
> Bruner and Goodman did the coin study. McGinnies studied taboo words. Segall's team studied illusions across cultures. Bugelski and Alampay used the rat-man drawing.

Q: A strong critique of McGinnies' perceptual defence study is that:
- The neutral words were much longer than the taboo words
- Skin conductance cannot be measured during word recognition
- *Taboo words are less frequent in print and may be withheld from report
- The participants were young children who could not read well
> Taboo words are rarer in print, so they are harder to recognise, and people may hold back from saying them. The word lengths were not the known problem. Skin conductance can be measured during such a task. The participants were students, not young children.

Q: Field-dependent individuals are most likely to:
- *Be influenced by the tilted frame in the rod-and-frame test
- Find shapes hidden in embedded figures unusually quickly
- Show no Müller-Lyer illusion at all, in any setting
- Usually have an inherited red-green colour deficiency
> Field-dependent people are pulled by the tilted frame. Finding hidden shapes quickly is a mark of field independence. The style does not remove the Müller-Lyer illusion. It has no link with red-green colour deficiency.

Q: In the attention network model, the alerting network relies mainly on:
- *Noradrenaline
- Acetylcholine
- Serotonin
- Dopamine
> The alerting network depends on noradrenaline from the locus coeruleus. Acetylcholine goes with orienting. Dopamine goes with executive control. Serotonin is not one of the three in this model.

Q: A stroke patient shaves only the right side of his face and marks the centre of a line far to the right. The likely lesion is:
- Left occipital lobe
- Cerebellum
- Left temporal lobe
- *Right parietal lobe
> Ignoring the left side points to the right parietal lobe. A left occipital lesion takes away part of the right field of vision. The cerebellum guides coordination. The left temporal lobe serves language and memory for words.

Q: A patient denies seeing anything in his left visual field after an occipital stroke, yet guesses the direction of moving dots there well above chance. This is:
- Neglect
- *Blindsight
- Associative agnosia
- Charles Bonnet syndrome
> Blindsight is responding above chance without the feeling of seeing. Neglect is a failure to attend, and the person can often see on that side. Associative agnosia is seeing without recognising. Charles Bonnet syndrome is seeing things that are not there.

Q: Hallucination-prone participants in a signal detection task typically show:
- A higher d′ for faint voices in noise
- A more conservative criterion than controls
- *A liberal bias with similar sensitivity
- Lower absolute thresholds for all sounds
> They say "yes, a voice" more readily and hear no better, a liberal bias with similar sensitivity. A higher d′ would mean better detection. A more conservative criterion would mean fewer reports. Lower thresholds for all sounds were not found.

Q: The two-point threshold is smallest on the:
- Middle of the back
- Front of the thigh
- *Fingertips
- Upper arm
> Fingertips have the most touch receptors and a large map in the cortex. The back, the thigh and the upper arm have far fewer, so two points must be centimetres apart.

Q: In a Müller-Lyer practical, the average difference between the participant's settings and the true length is the:
- Variable error
- *Constant error
- Space error
- Standard error
> The constant error is the average distance from the truth, the size of the illusion. The variable error is the spread. Space error comes from the side on which the line is placed. The standard error is a figure used in statistics.

Q: Which statement about inattentional blindness is correct?
- *It increases when the primary task is more demanding
- It occurs only in people with brain damage
- It is the same thing as change blindness
- Experts in a field are immune to it
> A harder main task leaves less attention for the unexpected. It happens in healthy people, not only after brain damage. Change blindness needs a change between two views. Experts are not immune, as the radiologists showed.
:::
`;
