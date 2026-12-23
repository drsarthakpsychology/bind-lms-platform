/* Module · Sensation, attention and perception, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: how the world gets in

## 1.1 From energy to experience [core][starting]
Bite into a mango. Nothing yellow or sweet travels into your head. Light bounces off the fruit, and molecules land on your tongue. Your brain makes "yellow" and "sweet" out of them.

Light, sound waves, molecules and pressure are only **physical energy**. They become colour, music, taste and touch when a nervous system works on them. That work has two steps, and the whole topic is built on them.

### Step one: picking up the signal
**Sensation** is the first step. A sense organ picks up energy and turns it into nerve signals. The cells that do this are called [[receptors = cells in a sense organ that each react to one kind of energy]].

The change from energy into nerve signals is called [[transduction = turning physical energy, such as light or sound, into nerve signals]]. Think of a microphone, which turns a voice into current in a wire. Light-sensitive cells in the eye do it with light. Hair cells in the inner ear do it with vibration.

In the picture, find the layer at the back of the eye. It is called the [[retina = the thin layer at the back of the eye that holds the light-sensitive cells]], and transduction happens there.

:::widget figure
{"id": "eye"}
:::

### Step two: making sense of it
**Perception** is the second step. The brain organises the signals and gives them a meaning. A moving patch of colour becomes "my friend, waving across the platform at Dadar station".

Follow one mango through both steps. Tap each stage.

:::widget flow
{
 "title": "From a mango on the table to 'a ripe mango'",
 "layout": "chain",
 "nodes": [
  {
   "id": "e",
   "label": "Physical energy",
   "detail": "Light of particular wavelengths bounces off the mango and enters the eye."
  },
  {
   "id": "r",
   "label": "Receptors",
   "detail": "Cones in the retina absorb the light. Each kind of receptor is tuned to one kind of energy."
  },
  {
   "id": "t",
   "label": "Transduction",
   "detail": "The receptor turns light into a change in electrical charge, then into nerve impulses."
  },
  {
   "id": "n",
   "label": "Nerve pathway",
   "detail": "Impulses travel along the optic nerve. Every sense except smell relays through the thalamus."
  },
  {
   "id": "c",
   "label": "Sensory cortex",
   "detail": "The visual cortex in the occipital lobe analyses edges, colour, shape and movement."
  },
  {
   "id": "p",
   "label": "Perception",
   "detail": "Knowledge joins in: you recognise a ripe Alphonso mango, and perhaps feel like eating it. Everything up to the cortex is sensation; this last step is perception."
  }
 ],
 "edgeLabels": {
  "t>n": "nerve impulses",
  "n>c": "via the thalamus"
 },
 "caption": "Sensation covers the first five; perception is the meaning the brain adds."
}
:::

One stop in this chain is worth a name. The [[thalamus = a relay station deep in the brain that passes signals from the senses on to the cortex]] passes on every sense except smell. [[How the big areas of the brain divide the work -> brain/1.4]] shows where it sits.

### Tell the two apart
Ask one question of each card. Is a signal only being picked up, or is it being given a meaning?

:::widget sort
{
  "prompt": "Sensation or perception? Sort each moment.",
  "buckets": ["Sensation (picking up the signal)", "Perception (making sense of it)"],
  "items": [
    { "text": "Hair cells in the cochlea bend as sound waves arrive", "bucket": 0 },
    { "text": "You recognise your mother's voice in a crowded wedding hall", "bucket": 1 },
    { "text": "Cones in the retina respond to light of a long wavelength", "bucket": 0 },
    { "text": "You read a blurred shop sign correctly because you know the street", "bucket": 1, "why": "Using knowledge to fill gaps is top-down perception." },
    { "text": "Taste receptor cells fire when salt touches the tongue", "bucket": 0 },
    { "text": "A shadow on the road is seen as a pothole, and you brake", "bucket": 1 }
  ]
}
:::

### Why a bump on the eye makes stars
Press or bump a closed eye and you may "see" light, although no light came in. The nerve from the eye can say only one thing to the brain: light. It says so whatever set it off.

This rule is called the [[law of specific nerve energies = what we feel depends on which nerve is active, not on what set it off]]. Johannes Müller stated it in the 1830s. So each sense has its own receptors, its own nerve route and its own patch of [[cortex = the folded outer layer of the brain]].

The rule matters in clinic. A person whose seizure starts in the visual area may see coloured lights that nobody else sees. Flashes, ringing or a smell that is not there can begin anywhere from the receptor to the cortex. New flashes of light need an eye examination soon, because a tearing retina can cause them.

:::widget brainmap
{
 "title": "Where each sense arrives in the cortex",
 "focus": [
  "occipital",
  "temporal",
  "sensory",
  "thalamus"
 ],
 "notes": {
  "occipital": "Vision: the primary visual cortex at the back of the brain.",
  "temporal": "Hearing: the auditory cortex on the upper surface of the temporal lobe. Smell and taste areas sit nearby, deeper in.",
  "sensory": "Touch, temperature, pain and body position: the somatosensory strip just behind the central groove.",
  "thalamus": "The relay station: every sense except smell passes through it on the way to the cortex."
 }
}
:::

### How the nerve says "stronger"
A louder sound does not make a bigger nerve signal. A nerve cell either fires fully or not at all. A stronger stimulus makes it fire **more often**, and brings **more cells** into play.

Try it. Below the line nothing travels. Above it, every spike is the same size.

:::widget neuron
{
 "title": "From receptor potential to nerve impulse",
 "myelinated": true,
 "caption": "A receptor's graded response must push the sensory neuron past threshold. Below threshold, nothing travels; above it, a full-sized spike fires every time. A stronger stimulus does not make bigger spikes: it makes more of them, and recruits more neurons. That is how intensity is coded. Switch myelin off to see why unmyelinated pain fibres carry slow, dull pain."
}
:::

This is the same all-or-none rule as in [[how a neuron fires -> brain/1.2]].

:::deeper The strange way light signals begin
Most receptors become more active when their stimulus arrives. Rods and cones do the reverse. In the dark they release their messenger steadily. Light starts a chain of chemical steps that closes channels in the cell, so its inside becomes more negative and it releases less.

Hair cells in the ear are faster. Tiny threads join the tips of their hairs. When sound bends the hairs, the threads pull channels open within microseconds. That speed lets us hear very fine differences in timing.

Smell also stands apart. It reaches the smell cortex and the amygdala without first passing the thalamus. This may be one reason why a smell can bring back a memory with so much feeling.
:::

### Two directions: from the data and from the mind
The brain works on a signal in two directions.

- **Bottom-up processing** starts with the raw input and builds upwards: edges, then shapes, then objects.
- **Top-down processing** starts with what you know and expect, and uses it to read the input.

Most of the time you do both. You read a doctor's scrawled prescription partly from the ink. You read the rest because you know which medicine names are likely.

:::widget compare
{"title": "Bottom-up or top-down?", "a": {"label": "Bottom-up", "points": ["Starts with the raw input", "Edges, then shapes, then objects", "Driven by the stimulus", "Wins when the input is clear and new"], "summary": "Bottom-up: the data on your senses build the percept from the ground up."}, "b": {"label": "Top-down", "points": ["Starts with knowledge and expectation", "Fills gaps and settles ambiguity", "Driven by context and experience", "Wins when the input is poor or unclear"], "summary": "Top-down: what you already know shapes what you see. The pharmacist reads the scrawl because she knows which names to expect."}, "caption": "Real perception runs both ways at once."}
:::

Expectation helps when the input is poor. It can also mislead, and [[misreading a real thing -> interview-mse/2.5]] is what we call an illusion in a mental state examination.

### Why the fish smell fades
Walk into a fish market in Kochi and the smell is overwhelming. Ten minutes later you hardly notice it. You also stop feeling your watch and your spectacles.

This is [[sensory adaptation = receptors responding less and less to a stimulus that does not change]]. It keeps the senses free for **change**. A new sound or smell matters more for staying alive than one that has been there all day.

:::widget reveal
{
  "prompt": "If you could hold your eyes perfectly still, what would happen to an image that stayed fixed on the same spot of the retina?",
  "answer": "It would fade within seconds. Experiments with images stabilised on the retina show exactly this. Tiny, constant eye movements (microsaccades) keep refreshing the input so the world does not vanish."
}
:::

:::trap Adaptation is not habituation
**Sensory adaptation** happens in the receptors and early pathways: the signal itself weakens. **Habituation** is learning: the brain decides a stimulus is unimportant and stops responding, even though the signal still arrives. A sudden change (the fan stops) breaks habituation at once.
:::

:::recall
1. What is transduction? || The conversion of physical energy into nerve signals by a sense receptor.
2. Contrast sensation and perception. || Sensation detects and encodes energy; perception organises and interprets the signals into meaningful experience.
3. Define bottom-up and top-down processing. || Bottom-up builds from the raw input; top-down uses knowledge and expectation to interpret it.
4. Why is sensory adaptation useful? || It reduces response to unchanging input so that change stands out.
:::

:::mcq
Q: A pharmacist correctly reads an almost illegible prescription because she knows the doctor's usual medicines. This mainly shows:
- Sensory adaptation
- Transduction
- *Top-down processing
- The law of specific nerve energies
> Knowing what to expect and using it to read the ink is top-down processing. Sensory adaptation is a weaker response to unchanging input. Transduction is only the change of light into nerve signals. The law of specific nerve energies says that each nerve reports its own sense.

Q: Meera bumps her eye on a cupboard door in the dark and sees a flash. Which idea explains the flash best?
- Top-down processing filled in what she expected to see
- Her receptors adapted to the darkness of the room
- Light entered the eye when the door was moving past
- *The visual nerve reports light, whatever set it off
> The visual nerve reports light whatever set it off, which is the law of specific nerve energies. Top-down processing needs an expectation, and she expected nothing. Adapted receptors would explain seeing better in the dark, not a flash. Light entered the eye in none of this, because the room was dark.
:::

## 1.2 Thresholds: how little can you notice? [core][starting]
You now know that receptors pick up energy. The next question is how much energy they need. A phone may buzz so softly that you miss it.

The study of how the strength of a stimulus relates to what we feel is called [[psychophysics = the study of how physical strength relates to what a person experiences]]. **Gustav Fechner** founded it with a book in 1860. It is the oldest experimental part of psychology.

### The least you can detect
The **absolute threshold** is the smallest amount of a stimulus that a person can detect.

The edge is not sharp. Play the same faint tone ten times and a person may hear it on four. So the threshold is set by a count: it is the strength that is detected on **50 percent** of trials.

The table gives rough teaching examples for a healthy adult in perfect conditions. They show how fine the senses are, and they are not exact measurements.

| Sense | Rough absolute threshold |
|---|---|
| Vision | A candle flame far away on a dark, clear night |
| Hearing | The tick of a watch about 6 metres away in silence |
| Taste | One teaspoon of sugar in about 7.5 litres of water |
| Smell | One drop of perfume spread through a six-room flat |
| Touch | A bee's wing falling on your cheek from 1 cm |

:::widget guess
{
  "prompt": "On a perfectly dark, clear night, from how far away could a person with good eyes just detect a single candle flame?",
  "min": 1,
  "max": 80,
  "unit": "km",
  "answer": [40, 55],
  "reveal": "About 48 km (30 miles). The eye, fully dark-adapted, can respond to a handful of photons. Real life, with haze, city lights and an eye that is not dark-adapted, is far less generous.",
  "clinician": "The figure of about 30 miles is a teaching illustration rather than a field measurement. Classic photon-counting experiments in the 1940s showed that a dark-adapted observer can detect a flash when roughly 5 to 14 photons are absorbed by rods, with a single rod able to respond to a single photon."
}
:::

### The smallest change you can feel
The **difference threshold** is the smallest change that a person notices on 50 percent of trials. Its other name is the [[just noticeable difference = the smallest change in a stimulus that a person notices half of the time]], or **JND**.

Hold a 100 gram packet and you may just feel 2 grams more. Hold a 1 kilogram bag of atta and you need about 20 grams more. The amount grew, but the share stayed the same: about 2 in every 100.

**Ernst Weber** found this rule in the 1830s. **Weber's law** says that the JND is a constant **fraction** of the starting stimulus, not a constant amount. For lifted weights the fraction is about 2 percent.

### Use Weber's law yourself
To find the change a person needs, multiply the starting amount by the fraction. For 100 grams that is 100 times 0.02, which gives 2 grams.

:::widget guess
{
  "prompt": "You are holding a 5 kg bag of rice. Weber's fraction for lifted weight is about 2 percent. How much rice must be added before you can just tell it is heavier?",
  "min": 10,
  "max": 500,
  "step": 10,
  "unit": "grams",
  "answer": [90, 110],
  "reveal": "About 100 grams: 2 percent of 5,000 grams. The heavier the starting weight, the bigger the change you need."
}
:::

:::example Weber's law at the sabzi mandi
A vendor who adds one extra tomato to a 250-gram bag makes a difference the buyer can see and feel. The same tomato added to a 5-kilogram sack goes unnoticed. Shopkeepers and buyers use Weber's law without ever naming it.
:::

It works in reverse too. If Farida just notices 10 grams more on a 500 gram packet, her fraction is 10 divided by 500, or 2 percent. On a 2 kilogram packet she needs 40 grams. [[The laws that Fechner and Stevens built on this -> sensation-perception/2.1]] come later.

### Hidden messages: what is true
A stimulus is [[subliminal = too weak or too brief to be noticed consciously]] when it is below the absolute threshold. "Limen" is an old word for threshold.

People often ask whether films and shops can control us this way. Decide first, then open.

:::widget reveal
{"prompt": "A friend says shops flash hidden messages on screens to make you buy drinks without knowing it. Is that how subliminal effects work? Decide, then open.", "answer": "Mostly no. The famous 1957 cinema claim ('Eat popcorn', 'Drink Coca-Cola') was later admitted by its own author to have been made up. In the laboratory, a brief hidden brand name can nudge choice slightly, but only for a short time, and only if the person already has the need: thirsty people may pick the primed drink, people who are not thirsty do not. Hidden messages cannot create a want that is not there."}
:::

Patients may bring this idea as well. "The TV is sending me hidden messages" is a different matter. It is about a special meaning meant for one person, and [[beliefs of that kind -> interview-mse/2.4b]] need a careful interview.

:::recall
1. How is the absolute threshold defined? || The minimum intensity detected on 50 percent of trials.
2. What is a just noticeable difference? || The smallest change in a stimulus detected on 50 percent of trials.
3. State Weber's law in plain words. || The just noticeable difference is a constant fraction of the starting stimulus.
4. Who founded psychophysics, and when? || Gustav Fechner, in 1860.
:::

:::mcq
Q: If the Weber fraction for brightness is about 8 percent, which change is most likely to be noticed?
- From 500 to 510 units
- From 1,000 to 1,050 units
- From 2,000 to 2,100 units
- *From 100 to 110 units
> From 100 to 110 is a change of 10 percent, which is more than 8. From 500 to 510 is only 2 percent. From 1,000 to 1,050 is 5 percent. From 2,000 to 2,100 is also 5 percent, although the amount is the largest.

Q: The absolute threshold is set at 50 percent detection because:
- Below that point a stimulus can never be detected at all
- *Detection rises gradually with intensity, not at one point
- Receptors in every sense fire on only half of all trials
- Weber proved that detection is always exactly 50 percent
> Detection rises gradually, so half of the trials is a convenient point to agree on. Below that point a stimulus is still detected sometimes. Receptors do not fire on a fixed half of trials. Weber studied differences, and proved nothing of this kind.
:::

## 1.3 Attention: the spotlight of the mind [core][starting]
Your senses can pick up far more than your mind can use. As you read this, you can feel your clothes and hear a fan, but only now that they are mentioned.

**Attention** is the set of processes that choose some information for deeper work and leave the rest. **William James** described it as the mind taking hold, clearly and vividly, of one out of several possible things.

### A budget, not a camera
Attention is a limited budget. What you spend on one thing is not there for another. This is why studying with a chat open feels busy and leaves little in memory.

What gets no attention is rarely remembered. [[The first step into memory -> learning-memory/1.4]] depends on it. So when a patient says "my memory is gone", ask yourself whether the words ever got in. Low mood, worry and poor sleep all take from the same budget.

### Four kinds of attention
Attention does different jobs. The names help you to say which one is failing.

| Kind | What it does | Everyday example |
|---|---|---|
| **Selective** | Holds one source and ignores others | Following a friend in a noisy canteen |
| **Divided** | Shares between two tasks | Cooking dal while helping with homework |
| **Sustained** (vigilance) | Stays alert for rare events over time | Watching CCTV screens all night |
| **Executive** (control) | Overrides habits, switches tasks | Leaving the phone alone while you study |

:::widget sort
{"prompt": "Which kind of attention does each moment need most?", "buckets": ["Selective", "Divided", "Sustained", "Executive"], "items": [{"text": "Hearing only your mother's voice on a phone call at a busy railway station", "bucket": 0, "why": "Focusing on one source and shutting out the rest."}, {"text": "Driving a scooter while keeping track of directions on a map app", "bucket": 1, "why": "Two tasks at the same time share attention."}, {"text": "A lab technician scanning blood slides for rare malaria parasites for two hours", "bucket": 2, "why": "Staying alert for rare events over a long time is vigilance."}, {"text": "Stopping yourself from typing your old password after it was changed", "bucket": 3, "why": "Overriding a strong habit is executive control."}, {"text": "A lifeguard watching a calm pool all afternoon", "bucket": 2, "why": "Long watch, rare events: sustained attention."}, {"text": "Switching between answering a patient and writing notes", "bucket": 3, "why": "Switching between tasks on purpose is executive control."}]}
:::

### Your name across a crowded hall
At a wedding you can follow one conversation and tune out the rest. Then someone behind you says your name, and you hear it at once.

This is the [[cocktail party effect = following one voice among many, yet still catching something important such as your own name]]. **Colin Cherry** studied it in the laboratory in the 1950s, and modern research on attention grew from his work.

It holds a puzzle. If you had shut the other voices out, how did your name get in? [[The filter theories -> sensation-perception/2.5]] are different answers to that question.

### What we miss while looking
We feel that we see everything in front of us. We don't. Without attention, a thing in plain view can go unseen.

- [[Inattentional blindness = missing an unexpected thing in plain view because attention is on something else]]: you are busy with one thing and miss another.
- [[Change blindness = missing a change between two views, for example across a blink or a cut in a film]]: something changes during a blink, a film cut or a passing bus, and you do not notice.

:::widget guess
{
  "prompt": "In a famous study, viewers counted basketball passes in a short video. Halfway through, a person in a gorilla suit walked through the game, faced the camera and thumped its chest. What percentage of viewers failed to notice the gorilla?",
  "min": 0,
  "max": 100,
  "unit": "%",
  "answer": [40, 60],
  "reveal": "About half. Attention to the counting task left nothing for the unexpected gorilla, even though it was on screen for several seconds. The harder the counting task, the more people missed it.",
  "clinician": "Across conditions, roughly 46 percent failed to notice; failure was higher when the task was harder and when the gorilla's colour differed from the attended team. Experts miss things too: in a later study, 20 of 24 radiologists missed a gorilla image inserted into a lung CT while searching for nodules."
}
:::

This is not carelessness. It is how attention works in everybody, including doctors and witnesses.

### Phones and driving
Use the idea of a budget to advise a real person.

:::widget decide
{
  "scene": "Arjun, 24, drives an app cab in Hyderabad. He says hands-free calls are safe because “my eyes are on the road and my hands are on the wheel.”",
  "ask": "What does attention research say?",
  "choices": [
    { "label": "He is right: the danger comes only from holding the phone", "verdict": "harm", "outcome": "He keeps taking long calls in traffic and misses a red light at a junction.", "why": "Studies with driving simulators found hands-free and handheld conversations impaired driving about equally. The problem is attention, not hands." },
    { "label": "A conversation takes attention away from the road, even hands-free; short, essential calls only, ideally when stopped", "verdict": "best", "outcome": "He starts letting calls go to voicemail while moving.", "why": "Phone conversation draws on limited central attention. Drivers on calls miss more signals and react more slowly, with or without hands-free." },
    { "label": "Talking to a passenger is just as dangerous, so it makes no difference", "verdict": "ok", "outcome": "Partly true, but it misses a key point.", "why": "Passengers see the road and tend to stop talking when traffic gets difficult. A caller cannot, so phone talk is usually more disruptive." }
  ]
}
:::

:::recall
1. Name the four kinds of attention. || Selective, divided, sustained (vigilance) and executive (control).
2. What is the cocktail party effect? || Following one conversation among many while still catching important unattended input, such as your own name.
3. Contrast inattentional blindness and change blindness. || Inattentional blindness: missing an unexpected object while attending elsewhere. Change blindness: missing a change between two views.
:::

:::mcq
Q: A night-shift nurse must watch an ICU monitor for rare danger signs for hours. Which kind of attention does this need most?
- *Sustained attention
- Selective attention
- Executive attention
- Divided attention
> Watching for rare events over a long time is sustained attention. Selective attention picks one source out of many. Executive attention overrides habits and switches tasks. Divided attention shares between two tasks at once.

Q: Rohan is searching his bag for keys. A classmate in a bright clown wig walks past, and he later says he saw nobody. What happened?
- Change blindness, because the scene was cut
- *Inattentional blindness, because he was busy
- Sensory adaptation, because the wig was bright
- Poor eyesight, because the wig was in view
> Inattentional blindness means missing an unexpected thing while busy with another. Change blindness needs a change between two views, and the scene was not cut here. Sensory adaptation needs a stimulus that stays unchanged for a while. Poor eyesight is not needed to explain it, because people with good eyes miss such things too.
:::

## 1.4 Making sense of shapes, depth and size [core][starting]
Attention chooses what to work on. Now comes the work itself. The image on each retina is flat, upside down and moves whenever you move. Yet you see a steady world of solid things.

Perception does this in three ways. It **groups** the input into objects, uses **clues to depth**, and keeps objects **constant**. When these rules are used where they do not fit, we get illusions.

### Seeing wholes first
Early in the twentieth century **Max Wertheimer**, **Wolfgang Köhler** and **Kurt Koffka** in Germany started the [[Gestalt = a German word for a whole form or shape]] school. Their claim was that the whole is different from the sum of its parts. A melody is still the same melody in another key, though every note has changed. [[How this school grew -> foundations/2.2]] belongs to the history of psychology.

The first thing we do with a scene is to split it into [[figure and ground = the object that stands out, and the background behind it]]. In Rubin's picture either the vase or the faces can be the figure.

:::widget illusion
{"kind": "figure-ground", "caption": "Is it a vase or two faces? Flip it. You can see either, but never both at the same moment: the brain picks one region as figure and treats the other as ground."}
:::

### The grouping rules
The Gestalt psychologists listed the ways in which we group things.

- **Proximity**: things close together belong together.
- **Similarity**: things alike in colour, shape or size belong together.
- **Closure**: we fill gaps to see a complete shape.
- **Good continuation**: we follow smooth lines, not sudden turns.
- **Common fate**: things that move together belong together.
- **Prägnanz**, or good form: we see the simplest and most stable pattern possible. This is the master rule behind the others.

:::widget sort
{
  "prompt": "Which Gestalt principle is at work?",
  "buckets": ["Proximity", "Similarity", "Closure", "Common fate"],
  "items": [
    { "text": "A rangoli made of separate dots is seen as one flower", "bucket": 2, "why": "The mind fills the gaps between dots to make a complete shape." },
    { "text": "In a stadium, fans wearing blue shirts are seen as one block", "bucket": 1 },
    { "text": "A flock of birds turning together is seen as one group", "bucket": 3 },
    { "text": "Three pairs of lines spaced closely are seen as three columns", "bucket": 0 },
    { "text": "A logo made of broken arcs is read as a full circle", "bucket": 2 },
    { "text": "People standing close together at a bus stop look like a family", "bucket": 0 }
  ]
}
:::

The next picture shows closure at its strongest. You see a bright triangle whose edges were never drawn.

:::widget figure
{"id": "kanizsa-triangle"}
:::

### Clues to distance
A flat image holds no distance, so the brain works it out from clues.

**Monocular cues** need only one eye. A near object hides part of a far one. Railway lines seem to meet. Far hills look hazy and blue. **Binocular cues** need both eyes. The two eyes stand apart, so each gets a slightly different view, and the brain uses the difference.

:::widget flow
{"title": "The family of depth cues", "layout": "tree", "nodes": [{"id": "d", "label": "Depth cues", "detail": "The image on each retina is flat. The brain works out distance from clues in the image and from the eyes themselves."}, {"id": "m", "label": "Monocular: one eye is enough", "parent": "d", "detail": "These cues work even with one eye closed, and painters use them to make a flat canvas look deep."}, {"id": "b", "label": "Binocular: needs both eyes", "parent": "d", "detail": "These depend on the two eyes seeing from slightly different places. They work best for near objects."}, {"id": "i", "label": "Interposition", "parent": "m", "detail": "A nearer object blocks part of a farther one."}, {"id": "l", "label": "Linear perspective", "parent": "m", "detail": "Parallel railway lines seem to meet in the distance."}, {"id": "r", "label": "Relative size and texture", "parent": "m", "detail": "Of two similar objects, the smaller image seems farther. Texture packs closer together with distance, like pebbles on a beach."}, {"id": "a", "label": "Aerial perspective", "parent": "m", "detail": "Far hills look hazy and bluish."}, {"id": "p", "label": "Motion parallax", "parent": "m", "detail": "From a moving train, nearby poles rush past while far hills drift slowly."}, {"id": "disp", "label": "Retinal disparity", "parent": "b", "detail": "Each eye gets a slightly different view. The closer the object, the bigger the difference. This is stereopsis, the basis of 3D films."}, {"id": "c", "label": "Convergence", "parent": "b", "detail": "The eyes turn inwards to look at a near object. The brain reads the muscle effort as distance."}], "caption": "Many illusions of depth, like a hallway drawing that makes equal figures look different sizes, come from these cues used where they do not fit."}
:::

Test it: close one eye and try to touch two pen tips together. It is much harder than with both eyes open.

### Your friend does not shrink
When your friend walks away, her image on your retina halves and halves again. You do not see her shrink. Keeping an object the same while its image changes is called [[perceptual constancy = seeing an object as the same although its image on the retina changes]].

:::widget compare
{"title": "What reaches the eye, and what you see", "a": {"label": "Image on the retina", "points": ["Your friend walks away: the image shrinks to half size", "A door opens: the image turns into a narrowing trapezium", "Coal in sunlight reflects more light than paper in shade"], "summary": "The raw image changes all the time."}, "b": {"label": "What you perceive", "points": ["Your friend stays the same height", "The door stays a rectangle", "The coal still looks black and the paper white"], "summary": "The brain corrects for distance, angle and lighting, so objects keep their real size, shape and lightness. This is perceptual constancy."}}
:::

There are three common kinds. **Size constancy** corrects for distance. **Shape constancy** corrects for the angle. **Lightness constancy** corrects for the light, so a white shirt looks white in sun and in shade.

### When the rules fool us
An **illusion** is a perception that does not match the real stimulus. It is not a sign of a careless or ill brain. It shows the normal rules at work in a place where they do not fit.

Look at the two bars. The slanting lines say "distance", so the brain takes the upper bar to be farther away. Size constancy then makes it look bigger.

:::widget illusion
{"kind": "ponzo", "caption": "Two equal bars between converging lines. Linear perspective tells the brain the upper bar is farther away, so size constancy makes it look bigger."}
:::

### Two lines that fool everyone
Decide on your answer before you open it.

:::widget reveal
{
  "prompt": "Two lines are exactly the same length. One has short fins at each end that point back over the line, like arrowheads. The other has fins that point away from the line, like a forked tail. Which looks longer, and why might that be?",
  "answer": "The line with the fins pointing outwards looks longer. This is the Müller-Lyer illusion. One explanation is that we read the fins as the corners of a room (far away) or of a building (near), and apply size constancy, so the 'far' line is scaled up. You will test this idea against cross-cultural evidence at the Advanced level."
}
:::

:::widget illusion
{"kind": "muller-lyer", "caption": "Judge first, then measure. Knowing the lines are equal does not make the illusion go away."}
:::

### Knowing does not repair seeing
You know the lines are equal, and one still looks longer. In clinic the word is used in the same sense: [[an illusion misreads something real -> mse-deep/2.3]], while a hallucination needs nothing real at all.

:::recall
1. State the Gestalt principle of Prägnanz. || We see the simplest, most stable organisation the input allows.
2. Give one monocular and one binocular depth cue. || Monocular: interposition, linear perspective, aerial haze. Binocular: retinal disparity, convergence.
3. What is size constancy? || Seeing an object as the same size despite changes in its retinal image with distance.
4. Why are illusions useful to psychologists? || They reveal the rules perception normally uses.
:::

:::mcq
Q: In Rubin's vase you see a vase, then two faces, but never both together. This illustrates:
- Closure of the gaps
- Common fate
- *Figure-ground organisation
- Shape constancy across views
> Figure-ground organisation makes one region the object and the other the background, and they cannot both be the object at once. Closure fills gaps in a shape. Common fate groups things that move together. Shape constancy keeps an object's shape when the angle changes.

Q: Late in the evening Kabir takes a coat on a hook for a man, then sees that it is a coat. What is this?
- A hallucination, because he saw a man who was not there
- Shape constancy, because the coat kept its outline
- *An illusion, because something real was misread
- Change blindness, because the coat turned into a man
> An illusion misreads something real, and the coat was real. A hallucination needs no real object behind it. Shape constancy would keep the coat looking like a coat. Change blindness means missing a change, and nothing changed here.
:::

## 1.5 Level check · Starting [core][starting]
Score 80 percent or more to open the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: The conversion of light into nerve signals by rods and cones is called:
- *Transduction
- Perception
- Adaptation
- Accommodation
> Transduction turns physical energy into nerve signals. Perception gives those signals a meaning. Adaptation is a weaker response to unchanging input. Accommodation is the change in shape of the eye's lens.

Q: You stop noticing the smell of incense in a temple after a few minutes. This is:
- Inattentional blindness
- *Sensory adaptation
- Perceptual constancy
- Top-down processing
> Sensory adaptation weakens the response to input that does not change. Inattentional blindness is about an unexpected sight. Perceptual constancy keeps objects looking the same. Top-down processing uses knowledge to read the input.

Q: The absolute threshold is the intensity detected on what proportion of trials?
- 25 percent
- 100 percent
- 75 percent
- *50 percent
> By agreement the threshold sits at 50 percent of trials. At 25 percent the stimulus is missed more often than found. At 75 percent it is above threshold. At 100 percent it is far above threshold.

Q: Weber's law says that the just noticeable difference:
- *Is a constant fraction of the starting stimulus
- Is the same amount for every starting stimulus
- Gets smaller as the stimulus gets stronger
- Applies only to vision
> The change needed is a constant fraction of the starting stimulus. The same amount every time would make 2 grams as clear in a sack as in a packet. It does not get smaller, because the amount needed grows with the stimulus. It holds for many senses, not only for vision.

Q: A shopper notices an extra 10 grams on a 500-gram packet. With the same Weber fraction, what change would she need on a 2-kilogram packet?
- 10 grams
- *40 grams
- 20 grams
- 100 grams
> 10 grams of 500 is 2 percent, and 2 percent of 2,000 grams is 40 grams. The answer 10 grams keeps the amount and forgets the fraction. The answer 20 grams is only 1 percent. The answer 100 grams is 5 percent.

Q: Who first wrote about the "cocktail party" problem in the laboratory?
- William James
- Ernst Weber
- *Colin Cherry
- Max Wertheimer
> Colin Cherry played a different message to each ear and asked people to repeat one aloud. William James described attention in words. Ernst Weber studied just noticeable differences. Max Wertheimer was a founder of the Gestalt school.

Q: Missing a large change in a scene interrupted by a brief cut is called:
- Inattentional blindness
- Perceptual defence
- Habituation
- *Change blindness
> Change blindness means missing a change across an interruption. Inattentional blindness means missing an unexpected thing in one unbroken scene. Perceptual defence is a slower recognition of upsetting words. Habituation is learning to ignore something repeated.

Q: A security guard watching CCTV for rare intruders mainly uses:
- Divided attention
- Selective attention
- Top-down attention
- *Sustained attention
> Sustained attention keeps watch for rare events over a long time. Divided attention shares between tasks. Selective attention holds one source among many. Top-down attention means looking for something you have in mind, whatever the length of the watch.

Q: The Gestalt psychologists' central claim was that:
- Perception is built only from tiny sensations added together
- *The whole is perceived as different from the sum of its parts
- Attention is a filter that lets one message through
- Only learning explains how we perceive the world
> For the Gestalt school the whole is different from the sum of its parts. Building perception from tiny sensations was the older view they argued against. Calling attention a filter came later, with Broadbent. They did not say that only learning explains perception.

Q: Fans in the same team colour are seen as one block. Which principle?
- Proximity
- Closure
- *Similarity
- Good continuation
> Similarity groups things that share a colour. Proximity groups things that are near each other. Closure completes a broken shape. Good continuation follows smooth lines.

Q: Seeing a circle in a logo made of broken arcs shows:
- *Closure
- Figure-ground
- Proximity
- Common fate
> Closure fills the gaps between the arcs. Figure-ground separates an object from its background. Proximity groups by nearness. Common fate groups by shared movement.

Q: Which depth cue needs both eyes?
- *Retinal disparity
- Linear perspective
- Interposition
- Aerial perspective
> Retinal disparity compares the views of the two eyes. Linear perspective works with one eye, and so does interposition. Aerial perspective, the haze of far hills, also needs one eye only.

Q: A friend walking away from you does not seem to shrink. This is:
- Shape constancy
- *Size constancy
- Lightness constancy
- An illusion
> Size constancy corrects the shrinking image for distance. Shape constancy corrects for the angle. Lightness constancy corrects for the lighting. An illusion would be a wrong perception, and this one is right.

Q: The best way to describe an illusion is:
- A sign of damage somewhere in the visual pathways of the brain
- A perception that arises with no external stimulus present
- A mistake made mainly by children, who outgrow it with age
- *A misperception of a real stimulus that reveals normal rules
> An illusion misreads a real stimulus and shows the normal rules at work. It is not a sign of damage, because healthy people have it. A perception with no stimulus is a hallucination. It is not outgrown, because adults see the same illusions.
:::
`;
