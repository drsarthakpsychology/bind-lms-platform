/* Module · Learning and memory, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: how experience changes us

## 1.1 What counts as learning [core][starting]
A child touches a hot tawa once. She never touches it again. Nobody gave her a lesson; one experience changed what she does. That is learning, and this topic begins there because every later idea, from fear to addiction to therapy, is built on it.

### What the word learning means
:::define Learning
A fairly lasting change in behaviour, or in what a person is able to do, that comes from experience.
:::

Each piece of that sentence does some work.
- **Fairly lasting**: feeling sleepy after lunch passes by itself, so it is not learning. Exam answers say "relatively permanent".
- **Able to do**: you may learn the way to a friend's house in Jaipur today and use it only next year.
- **From experience**: something happened to the person, or they did something.

The second point matters more than it looks. What you know and what you show are two things. What you show is called [[performance = what a person actually does at a given moment, which may be less than what they have learned]]. A student who freezes in a viva has poor performance, and may have learned everything.

### Changes that are not learning
Behaviour also changes for other reasons. A baby walks at about one year because her nerves and muscles are ready. This ripening of the body is called [[maturation = change that comes from the body growing up, with little need for practice]]. Tiredness, illness, injury and drugs change behaviour too, without teaching anything.

For each card, ask one question. Did an experience cause this change, or did the body?

:::widget sort
{
  "prompt": "Learning, or a change with another cause?",
  "buckets": ["Learning", "Not learning (maturation, fatigue, drugs, injury)"],
  "items": [
    { "text": "A child starts to walk at about 12 months", "bucket": 1, "why": "Walking appears when the nervous system and muscles mature, across cultures, with little teaching." },
    { "text": "A trainee learns to ask about suicide without flinching", "bucket": 0 },
    { "text": "A batsman's reflexes slow at the end of a long, hot innings", "bucket": 1, "why": "Fatigue is temporary and lifts with rest." },
    { "text": "Your dog runs to the kitchen when it hears the fridge door", "bucket": 0 },
    { "text": "A man becomes talkative after two drinks", "bucket": 1 },
    { "text": "You stop flinching at the noise of the ceiling fan in a new hostel room", "bucket": 0, "why": "Habituation is the simplest form of learning." }
  ]
}
:::

### Getting used to things: habituation
The simplest learning is about one single thing in the world, not a link between two.

On your first night in a flat beside a Mumbai road, every horn wakes you. After a week you sleep through. The sound came again and again and nothing followed, so your brain stopped answering it. This is [[habituation = responding less and less to a harmless thing that keeps repeating]].

It saves effort: attention stays free for what is new. If the noise suddenly changes, you notice it again. That return of the response is [[dishabituation = the return of a faded response when something new or different happens]].

### Becoming jumpy: sensitisation
The opposite also happens. After a near accident on the highway, every horn makes you jump, even a soft one far away. One strong or painful event has turned up your reactions to many things. This is [[sensitisation = reacting more strongly to many things after a strong or painful event]].

Slide between the two and look at what comes first: a harmless thing repeated, or one shock.

:::widget compare
{"title": "Slide between the two simplest kinds of learning", "a": {"label": "Habituation", "points": ["A harmless stimulus repeats again and again", "The response gets weaker each time", "Example: the ceiling fan's hum stops bothering you", "A new or changed sound brings the response back (dishabituation)"], "summary": "Habituation: you learn that a repeated thing does not matter, so you stop reacting to it."}, "b": {"label": "Sensitisation", "points": ["A strong or painful event happens once", "Responses to many other stimuli get bigger", "Example: after a near-accident, every horn makes you jump", "It usually fades over hours or days"], "summary": "Sensitisation: one shock puts you on alert, so you react more to everything."}, "caption": "Both are non-associative: you learn about one stimulus, not a link between two."}
:::

You will meet both again in the clinic. People with post-traumatic stress startle easily at small sounds, as described in [[the four symptom clusters of PTSD -> trauma/1.2]]. Lasting pain can also make the nerves more sensitive.

### Learning that links two things
Most learning joins one thing to another. There are three families, and the rest of this topic follows them.

{rows}
| Family | What gets linked | Names to know |
|---|---|---|
| **Classical conditioning** | A signal and what it predicts | Pavlov, Watson |
| **Operant conditioning** | What you do and what follows | Thorndike, Skinner |
| **Cognitive and observational learning** | Knowledge, expectations and what others do | Tolman, Köhler, Bandura |

Here is a quick way to tell the first two apart. In classical conditioning things happen **to** you: the bell rings and food comes, whatever you do. In operant conditioning what happens **depends on** you: press the lever, and food comes.

:::deeper How do nerve cells habituate?
Habituation and sensitisation were the first kinds of learning to be traced to single nerve cells, in a sea slug. When the slug habituates, one cell releases less messenger onto the next. When it is sensitised, more is released. [[The sea slug experiments -> learning-memory/4.2]] come later.

Sensitisation has also been used to explain addiction. With repeated drug use, the cues of the drug may pull harder and harder, even when the drug itself gives less pleasure.
:::

:::recall
1. Define learning. || A relatively permanent change in behaviour, or capacity for behaviour, resulting from experience.
2. Why is walking at 12 months not learning? || It is mainly maturation.
3. Distinguish habituation from sensitisation. || Habituation: response to a repeated harmless stimulus weakens. Sensitisation: after a strong event, responses to many stimuli increase.
4. Name the three families of associative and cognitive learning. || Classical conditioning, operant conditioning, cognitive and observational learning.
:::

:::mcq
Q: Which of these is the best example of learning rather than maturation?
- An infant begins to babble at about six months
- *A child stops touching a hot tawa after a burn
- A teenager's voice deepens during puberty
- A toddler's first steps appear at about one year
> Avoiding the tawa follows one painful experience, so it is learned. Babbling at six months, a voice that deepens at puberty and first steps at about one year all come mainly from the growing body.
:::

## 1.2 Classical conditioning: learning what predicts what [core][starting]
Now take the first family. You learn that one thing is a sign of another. The smell of rain tells you to bring in the washing. Nobody rewards you for knowing it; the two simply came together often enough.

### Pavlov and the drooling dogs
Ivan Pavlov was a Russian physiologist. He won the Nobel Prize in 1904, not for learning, but for his work on digestion. To study digestion he collected the saliva of dogs.

Then something spoiled his measurements. The dogs began to drool **before** the food came, at the sight of the assistant or the sound of his steps. The body was reacting to a sign of food. Pavlov saw that this was worth studying. In the picture, find where the saliva was collected, and what the dog could hear.

:::widget figure
{"id": "pavlov-apparatus"}
:::

### Five names you will always need
Learning a signal in this way is [[classical conditioning = learning that one thing signals another, so that the signal alone brings on a reaction]]. It has five words of its own. "Conditioned" simply means learned, and "unconditioned" means not learned.

{rows}
| Term | What it is | Pavlov's dog |
|---|---|---|
| **Unconditioned stimulus (UCS)** | Brings a reaction with no learning | Food in the mouth |
| **Unconditioned response (UCR)** | The natural reaction to it | Drooling at the food |
| **Neutral stimulus (NS)** | Means nothing yet | The bell at first |
| **Conditioned stimulus (CS)** | The same bell, once it has become a signal | The bell after training |
| **Conditioned response (CR)** | The learned reaction to the signal | Drooling at the bell |

A [[stimulus = anything a person or animal can sense and react to]] is something you sense; a response is what you do or feel. The learned response is often weaker than the natural one. Sometimes it is a preparation for what is coming, not a copy.

### Try it with the dog
Give the bell alone, pair it with food, then ring the bell alone again. Find the moment when the bell begins to work without food.

:::widget conditioning
{"kind": "classical", "title": "Watch Pavlov's dog learn", "caption": "Notice the moment the bell alone starts the drooling, and what happens when the bell keeps ringing with no food."}
:::

### Try it at home
Now use the five names on your own evening. Ask first: which thing would work on a newborn baby? That one is unconditioned.

:::widget sort
{
  "prompt": "Every evening at 7, your pressure cooker whistles three times, and dinner follows. Now you feel hungry at the whistle even when someone else is cooking. Label each part.",
  "buckets": ["UCS", "UCR", "CS", "CR"],
  "items": [
    { "text": "The food", "bucket": 0 },
    { "text": "Hunger and salivation when you eat", "bucket": 1 },
    { "text": "The cooker whistle, after many evenings", "bucket": 2 },
    { "text": "Feeling hungry at the whistle", "bucket": 3 }
  ]
}
:::

The same story in three stages is the diagram to draw in an exam.

### Before, during and after
Follow the bell. It is the same sound in every box; only its meaning changes.

:::widget flow
{
 "title": "Classical conditioning in three stages",
 "layout": "chain",
 "nodes": [
  {
   "id": "b1",
   "label": "Before: food brings salivation",
   "detail": "The unconditioned stimulus (food) produces the unconditioned response (salivation) with no learning."
  },
  {
   "id": "b2",
   "label": "Before: bell brings nothing",
   "detail": "The bell is a neutral stimulus. The dog may turn its head, but does not salivate."
  },
  {
   "id": "d",
   "label": "During: bell, then food",
   "detail": "The bell is sounded just before food arrives, many times. The bell comes to predict food."
  },
  {
   "id": "a",
   "label": "After: bell brings salivation",
   "detail": "The bell is now a conditioned stimulus, and salivation to it is a conditioned response."
  }
 ]
}
:::

### Learning the signal, and losing it
Five things happen in nearly every experiment. The first three are about time.
- **Acquisition**: the response grows as signal and food keep coming together. It grows fastest when the signal comes just **before** the food and is a sign you can trust.
- **Extinction**: the bell rings again and again with no food, and the drooling fades.
- **Spontaneous recovery**: after a rest, the faded response comes back by itself, usually weaker.

The third one is a surprise with a large meaning. If [[extinction = the fading of a learned response when the signal keeps coming without what it predicted]] had wiped out the learning, nothing could come back. So the old learning is only held down. Put the steps in order.

:::widget timeline
{"prompt": "Put the steps of a Pavlov-style experiment in the order they happen in the lab.", "events": [{"label": "Bell alone: the dog only pricks up its ears", "when": "Before"}, {"label": "Bell rings, then food arrives, many times", "when": "Pairing"}, {"label": "Bell alone now makes the dog salivate", "when": "Test"}, {"label": "Bell rings again and again with no food, and salivation fades", "when": "Extinction"}, {"label": "After a night's rest, the bell brings back some salivation", "when": "Next day"}], "why": "Neutral at first, then paired, then a conditioned response, then extinction, then spontaneous recovery. The last step is the clue that extinction hides the old learning rather than wiping it out."}
:::

### How much comes back overnight?
Guess before you look. Then think of a patient whose fear has gone after good treatment.

:::widget guess
{
  "prompt": "A dog's salivation to a bell has been completely extinguished. The dog rests overnight. Next morning the bell rings again. What percentage of the original salivation do you predict will return?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [20, 60],
  "reveal": "Some of it comes back, usually less than the original: this is spontaneous recovery. The exact amount varies, but it is rarely zero. The lesson for therapy is important: a fear that has 'gone' after exposure can return, so relapse prevention matters."
}
:::

### Spreading and telling apart
The other two things are about likeness.
- **Generalisation**: things that resemble the signal bring the response too. The closer the likeness, the stronger it is.
- **Discrimination**: with practice, the animal reacts to the true signal only, because the look-alikes were never followed by food.

After a bite from one black dog, a child fears every dog in the lane. That is generalisation. A year with a neighbour's gentle dog teaches her which dogs are safe. That is discrimination. Here the word has nothing to do with treating people unfairly.

### Little Albert: a fear that was taught
In 1920 John B. Watson and Rosalie Rayner showed an 11-month-old boy, called Albert, a white rat. He reached for it happily. Then, each time he touched the rat, they struck a steel bar loudly behind him. After seven pairings he cried and crawled away at the sight of the rat alone. The fear spread to a rabbit, a dog, a fur coat and a Santa Claus mask.

Look for the UCS in the picture. It is the noise, not the rat.

:::widget figure
{"id": "little-albert"}
:::

:::trap Little Albert is famous, not a model study
One child, no proper measurement, no attempt to take the fear away before he left, and serious harm to a baby. No ethics committee would allow it today. Use it to show how fear can be learned, and always add this criticism.
:::

### Conditioning around you
:::example Three signals in ordinary life
A girl was shouted at in mathematics class. Now her stomach tightens at the smell of chalk. A man had chemotherapy in a ward that smelt of one disinfectant, and feels sick when he meets that smell in a shop. A child gets a sweet each time the temple bell rings, and smiles at the sound.
:::

None of them chose this. Learned signals work by themselves, in the body, without a decision. So "just don't be afraid" does not help. What does help is new experience, and [[how a fear is learned and unlearned -> anxiety/1.2]] shows the same steps in patients.

:::recall
1. In Pavlov's study, what were the UCS, UCR, CS and CR? || Food; salivation to food; the bell after pairing; salivation to the bell.
2. What is extinction? || The fading of the CR when the CS is repeatedly given without the UCS.
3. What does spontaneous recovery show? || Extinction suppresses rather than erases the original learning.
4. What did Little Albert show, and what are its weaknesses? || Fear can be conditioned and generalises; one child, poor measurement, unethical, never deconditioned.
:::

:::mcq
Q: After a dog bite, a child fears all dogs, including small puppies. This is:
- *Stimulus generalisation
- Spontaneous recovery
- Stimulus discrimination
- Extinction
> Stimulus generalisation is right: the fear spreads to animals that resemble the dog that bit. Spontaneous recovery is the return of a faded fear after a rest. Stimulus discrimination would mean fearing that one dog only. Extinction would mean the fear fades.
:::

## 1.3 Operant conditioning: learning from consequences [core][starting]
In the last section things happened to the learner. Now the learner acts, and the world answers. If the answer is good, the act is repeated. This is how most habits are built, the helpful and the harmful.

### Cats in a box
Around 1898 Edward Thorndike shut hungry cats in wooden boxes. A loop or a lever opened the door, and food stood outside. At first a cat scratched and pushed everywhere. By luck it hit the lever. On later trials the useless moves dropped away and it escaped faster, little by little, with no sudden moment of understanding.

From this came his [[law of effect = acts followed by something satisfying become more likely, and acts followed by discomfort become less likely]]. It is the root of everything below.

### Skinner's box
B. F. Skinner made this exact. In his [[operant chamber = a box in which an animal presses a lever or pecks a key, and each reward can be controlled and counted]], a rat presses a lever, a pellet drops, and a pen draws every press on moving paper. He called such acts **operants**, because they operate on the world.

Learning from what follows our acts is therefore called [[operant conditioning = learning in which an act becomes more or less likely because of what follows it]]. Choose what follows the lever press, and watch the rate change.

:::widget conditioning
{"kind": "operant", "title": "Watch a rat learn from consequences"}
:::

### Inside the chamber
Find the four working parts: the lever, the food tray, the light and the pen that records. Each has a twin in daily life. The light is like an "open" sign on a shop: it says when an act will pay.

:::widget figure
{"id": "skinner-box"}
:::

### Two questions, four answers
To name any consequence, ask two questions in this order.
1. Did the behaviour go **up** or **down**? Up is [[reinforcement = anything following an act that makes the act more likely]]. Down is [[punishment = anything following an act that makes the act less likely]].
2. Was something **added** or **taken away**? Added is "positive". Taken away is "negative". These words do not mean good and bad here.

{compare}
| | Something added | Something taken away |
|---|---|---|
| **Goes up** | **Positive reinforcement**: praise for a right answer | **Negative reinforcement**: the seat belt alarm stops when you buckle up |
| **Goes down** | **Positive punishment**: a fine for jumping a red light | **Negative punishment**: the phone is taken after rudeness |

:::trap Negative reinforcement is not punishment
It makes a behaviour **more** likely, by taking away something unpleasant. If the behaviour goes up, it is reinforcement, whatever the sign.
:::

### Name the consequence
Do not judge whether it seems kind. Look only at whether the behaviour goes up or down.

:::widget sort
{
  "prompt": "Name the consequence. Remember: reinforcement increases behaviour; negative means something is taken away.",
  "buckets": ["Positive reinforcement", "Negative reinforcement", "Positive punishment", "Negative punishment"],
  "items": [
    { "text": "A worker gets a Diwali bonus for meeting targets, and keeps meeting them", "bucket": 0 },
    { "text": "You take a painkiller and the headache goes away, so you take one sooner next time", "bucket": 1, "why": "The headache (unpleasant) is removed, and the behaviour becomes more likely: negative reinforcement." },
    { "text": "A driver is fined for jumping a signal and stops doing it", "bucket": 2 },
    { "text": "A teenager loses her phone for a week after lying, and lies less", "bucket": 3 },
    { "text": "A child cleans his room so that his mother stops nagging", "bucket": 1 },
    { "text": "A footballer is shown a red card and sent off for a foul, and fouls less", "bucket": 3, "why": "Playing time (something wanted) is removed." },
    { "text": "A toddler touches a hot iron, gets burnt, and avoids it", "bucket": 2 }
  ]
}
:::

### Why negative reinforcement matters so much
Relief is one of the strongest teachers there is. A woman afraid of lifts takes the stairs, and her fear drops at once. The relief teaches her to take the stairs again. Nobody praised her. The same relief keeps hand washing going in OCD, and morning drinking in a person whose hands shake without alcohol.

So when a behaviour makes no sense, ask what it **ends**, not only what it brings. [[Why avoiding keeps anxiety alive -> anxiety/2.8]] rests on this one idea.

### Shaping: building a new act in small steps
You cannot reward an act that never happens. Skinner's answer was [[shaping = rewarding small steps that come closer and closer to the act you want]]. Exam answers say "reinforcing successive approximations". He taught pigeons to turn in circles, and even to play a kind of table tennis.

Watch how the demand rises only when the last step is secure.

:::widget flow
{"title": "Shaping a pigeon to turn a full circle", "layout": "chain", "nodes": [{"id": "a", "label": "Any slight turn of the head to the left", "detail": "At first, reward the smallest hint of the target. The pigeon gets grain for even a tiny head movement in the right direction."}, {"id": "b", "label": "A clear quarter turn", "detail": "Now small head turns earn nothing. Only bigger turns are rewarded, so the bird starts turning further."}, {"id": "c", "label": "A half turn", "detail": "The bar is raised again. Each step asks a little more than the last one."}, {"id": "d", "label": "A full circle", "detail": "Only the complete behaviour is rewarded now. A behaviour the bird never showed at the start has been built piece by piece."}], "edgeLabels": {"a>b": "raise the bar", "b>c": "raise the bar", "c>d": "raise the bar"}, "caption": "Shaping means rewarding closer and closer approximations. The same idea helps a child with autism learn to say a word, one sound at a time."}
:::

### Using something liked to reward something disliked
"Finish your homework, then you can play cricket." Parents everywhere use this. David Premack gave it a name, the [[Premack principle = a more liked activity can be used as the reward for a less liked one]]. It is handy in clinics, because you need no sweets and no money. You only need to know what the person already loves doing.

### When a tantrum pays
Two people are learning in this shop. Work out what each of them gets.

:::widget decide
{
  "scene": "In a supermarket in Lucknow, four-year-old Ishaan screams for a chocolate at the checkout. His embarrassed mother gives it to him to quieten him. This has happened every week for a month.",
  "ask": "What is the learning-theory reading, and the best plan?",
  "choices": [
    { "label": "Ishaan's screaming is positively reinforced by the chocolate, and his mother's giving in is negatively reinforced by the screaming stopping; plan ahead, praise calm behaviour, and do not give in to screaming", "verdict": "best", "outcome": "The first trips are hard: the screaming briefly gets worse before it fades. Within weeks, checkout trips are calm.", "why": "Two-way reinforcement keeps the cycle going. Extinction (no reward for screaming) plus reinforcing the alternative works, but expect an 'extinction burst' first." },
    { "label": "Smack him so he learns not to scream", "verdict": "harm", "outcome": "He screams less in front of his mother but becomes more aggressive with his younger cousin.", "why": "Physical punishment suppresses behaviour without teaching an alternative, models aggression, and harms the relationship. It is also legally prohibited in many settings." },
    { "label": "Give in sometimes and refuse sometimes, to be fair", "verdict": "harm", "outcome": "The screaming becomes even more persistent.", "why": "Unpredictable reinforcement (a variable schedule) makes behaviour most resistant to extinction. You will meet this in the section on schedules." }
  ]
}
:::

A burst of louder screaming when the reward first stops is called an [[extinction burst = a short rise in a behaviour just after its reward stops, before it fades]]. Warn parents about it. If they give in during the burst, they teach the child that louder works.

:::safety Before you ignore a behaviour
Ignoring works only for behaviour that is safe to ignore. Never ignore talk of dying, self-injury, or a child who may be ill, in pain or being hurt. Do not advise hitting. It teaches fear, not what to do instead. If a parent tells you that a child is beaten, tell your senior the same day.
:::

:::recall
1. State Thorndike's law of effect. || Responses followed by satisfying consequences are strengthened; those followed by discomfort are weakened.
2. What do positive and negative mean in operant terms? || Positive: something is added. Negative: something is removed.
3. Give an example of negative reinforcement. || Buckling the seat belt to stop the alarm; taking a painkiller to remove a headache.
4. What is shaping? || Reinforcing successive approximations to a target behaviour.
5. State the Premack principle. || A preferred activity can reinforce a less-preferred one.
:::

:::mcq
Q: A woman with a fear of lifts always takes the stairs, and her anxiety drops each time she avoids the lift. Her avoidance is maintained by:
- Positive reinforcement
- Positive punishment
- *Negative reinforcement
- Negative punishment
> Negative reinforcement is right: avoiding the lift takes away the anxiety, so avoiding grows. Positive reinforcement would need something pleasant to be added. Positive punishment and negative punishment would both make the avoiding less likely, and here it is growing.
:::

## 1.4 Memory: getting in, staying in, getting out [core][starting]
Learning changes us, and memory is how the change stays. Without it, each morning would be the first. Memory problems are also among the commonest complaints in a clinic, so it helps to know at which step they arise.

### Three steps: in, stay, out
Think of a shop's storeroom. Goods must come in, be kept, and be found again. Memory has the same three steps.
- [[Encoding = turning what you meet into a form the brain can keep]]: getting it in, as a sound, a picture or a meaning.
- **Storage**: keeping it over time.
- [[Retrieval = bringing stored information back when you need it]]: getting it out again.

"I forgot her name" can be a failure at any of them. Perhaps you were looking at the food at the wedding and never took the name in. Perhaps it faded. Or it is there, on the tip of your tongue, and comes back at midnight.

:::note Why a clinician asks which step failed
A worried or depressed person often fails at the first step, because attention is elsewhere. In early Alzheimer's disease new information is taken in and then lost. [[Memory and the ageing brain -> neurocognitive/1.1]] goes further.
:::

### Three stores in a row
The best known picture of memory comes from Richard Atkinson and Richard Shiffrin. In their model information passes through three stores. Compare how long each one holds things, and how much.

{rows}
| Store | How long | How much | What keeps it there |
|---|---|---|---|
| **Sensory memory** | Under a second for sight, a few seconds for sound | A great deal | Nothing: it fades unless you attend to it |
| **Short-term memory** | About 15 to 30 seconds | About seven items, or fewer groups | [[Rehearsal = repeating something to yourself so that it stays in mind]] |
| **Long-term memory** | Minutes to a lifetime | No known limit | Meaning, use and links to what you know |

### Follow one phone number
Choose what the person does with the number, and see where it gets lost.

:::widget memoryflow
{"title": "Follow one phone number through memory", "caption": "Information you do not attend to is lost in the first box. What you rehearse stays in working memory; what you encode with meaning reaches long-term memory, and comes back out when retrieved."}
:::

The lesson is simple. What you do not attend to is gone in a second. What you only repeat stays for a while. What you link to a meaning can stay for years.

### Three ways to test what is left
Suppose a friend learned a poem in Class 5. How would you find out what remains?
- [[Recall = producing something from memory with little or no help]]: "Say the poem." This is the hardest.
- [[Recognition = picking out what you met before from several choices]]: "Which of these four lines is from it?" This is easier, because the answer itself is a hint.
- **Relearning**: "Learn it again, and I will time you." This is the most sensitive. Even a poem that feels lost is learned faster the second time. The time saved is called **savings**, and it shows that a trace remained.

### The man who tested himself
In the 1880s Hermann Ebbinghaus studied memory on one person, himself. He learned lists of made-up syllables such as DAX, BUP and ZOL. They mean nothing, so old knowledge could not help him. Then he waited, relearned them, and counted the savings.

:::widget guess
{
  "prompt": "Ebbinghaus learned lists of nonsense syllables perfectly, then measured how much he still retained (by savings in relearning). How much was left after one day?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [25, 40],
  "reveal": "About a third. He lost over 40 percent within the first 20 minutes and over half within an hour, then forgetting slowed sharply: about a quarter was still there after six days and about a fifth after a month. Forgetting is fast at first, then levels off. A careful replication in 2015 found almost the same curve."
}
:::

### The forgetting curve
Forgetting is a cliff first and a gentle slope later. Now add reviews, and watch what each one does to the slope.

:::widget curve
{
 "kind": "forgetting",
 "title": "The forgetting curve, and what spaced reviews do",
 "caption": "Spacing reviews further apart, as memory starts to fade, gives the flattest curve."
}
:::

A review just as the memory begins to fade makes the next fall slower. So leave a longer gap each time.

### Study the way memory works
Four habits follow from this research.
- **Test yourself.** Pulling a fact out strengthens it more than reading it again: the [[testing effect = remembering something better because you practised pulling it out of memory]].
- **Space it out.** Three short sessions on three days beat one long one: the [[spacing effect = remembering better when study is spread over days than when it is done at one go]].
- **Give it meaning.** Ask why, and find an example from your own life.
- **Mix related topics.** Practise classical and operant questions together, so that you learn to tell them apart.

:::widget compare
{"title": "Two ways to prepare for the same exam", "a": {"label": "Cramming", "points": ["One long session the night before", "Rereading the notes again and again", "One topic at a time, in blocks", "Feels fluent and easy"], "summary": "Cramming feels good on the night but fades fast. Rereading creates a feeling of knowing, not durable memory."}, "b": {"label": "Spaced and tested", "points": ["Short sessions spread over several days", "Closing the book and recalling from memory", "Topics mixed together", "Feels harder and slower"], "summary": "Spacing, self-testing and mixing feel effortful, but that effort is exactly what makes memories last."}, "caption": "The study method that feels easier is usually the one that works less well."}
:::

### Why rereading feels better than it is
One group read a passage four times. Another read it once and tested themselves three times. Guess who remembered more after a week.

:::widget guess
{
  "prompt": "Students read a short passage. One group then reread it three more times; another reread it once and took three recall tests. A week later, what percentage of ideas did the testing group recall? (The rereading group recalled about 40 percent.)",
  "min": 20,
  "max": 90,
  "step": 5,
  "unit": "%",
  "answer": [55, 65],
  "reveal": "About 61 percent, roughly half as much again as the rereading group. Five minutes after studying, the rereaders did slightly better and felt more confident, which is why rereading feels effective but is not."
}
:::

After rereading, the page feels familiar, and we mistake that for knowing. Close the book and write down what you remember. The effort is a sign that it is working.

:::recall
1. Name the three stages of memory processing. || Encoding, storage, retrieval.
2. Name the three stores in the Atkinson-Shiffrin model. || Sensory memory, short-term memory, long-term memory.
3. Why did Ebbinghaus use nonsense syllables? || To remove the help of meaning and prior knowledge.
4. Describe the shape of the forgetting curve. || Steep loss at first, then levelling off.
5. What is the testing effect? || Retrieving information strengthens memory more than restudying it.
:::

:::mcq
Q: A student cannot recall the name of a theorist, but immediately picks it from four options. This shows that:
- Relearning is the most sensitive measure
- The memory was never encoded
- Short-term memory has failed
- *Recognition is usually easier than recall
> Recognition is usually easier than recall, because the options supply the hint that was missing. Relearning was not measured here at all. If the memory was never encoded, she could not have picked the name out. Short-term memory is not involved, since the name was learned long before.
:::

## 1.5 Level check · Starting [core][starting]
Score 80 percent or more to open the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Which change is NOT considered learning?
- Avoiding a food after it made you ill
- Learning a new route to work
- *Feeling drowsy after a heavy meal
- Getting used to traffic noise
> Feeling drowsy after a heavy meal passes by itself, so it is not learning. Avoiding a food, learning a route and getting used to traffic noise all come from experience and last.

Q: You stop noticing the ticking of a clock in your room. This is:
- *Habituation
- Sensitisation
- Extinction
- Shaping
> Habituation is right: a harmless sound repeats and you stop reacting. Sensitisation would make you react more. Extinction needs a learned signal that stops being followed by anything. Shaping builds a new act in steps.

Q: In Pavlov's experiment, salivation to food is the:
- Conditioned response
- Conditioned stimulus
- Unconditioned stimulus
- *Unconditioned response
> The unconditioned response is the natural reaction, and nobody taught the dog to drool at food. The unconditioned stimulus is the food itself. The conditioned stimulus is the trained bell, and the conditioned response is drooling at the bell.

Q: After conditioning, the bell alone produces salivation. The bell is now the:
- Unconditioned stimulus
- *Conditioned stimulus
- Neutral stimulus
- Unconditioned response
> The bell is now a conditioned stimulus, because pairing gave it its power. It was a neutral stimulus before training. The unconditioned stimulus is the food. An unconditioned response is a reaction, not a sound.

Q: A CR fades when the CS is repeatedly presented alone. This is:
- Generalisation
- *Extinction
- Spontaneous recovery
- Discrimination
> Extinction is the fading that follows when the signal comes alone again and again. Generalisation is spread to similar things. Spontaneous recovery is the return after a rest. Discrimination is reacting to one signal and not to its look-alikes.

Q: An extinguished fear returns briefly after a rest. This is:
- Generalisation
- Higher-order conditioning
- Acquisition
- *Spontaneous recovery
> Spontaneous recovery is the return of a faded response after time has passed. Generalisation is spread to similar things. Higher-order conditioning uses an old signal to train a new one. Acquisition is the first learning.

Q: Little Albert's fear spread from the rat to a rabbit and a fur coat. This is:
- *Generalisation
- Extinction
- Habituation
- Discrimination
> Generalisation is right, since the rabbit and the fur coat resemble the rat. Extinction would be a fading. Habituation is getting used to a harmless thing. Discrimination would keep the fear to the rat alone.

Q: Who formulated the law of effect?
- Ivan Pavlov
- B. F. Skinner
- *Edward Thorndike
- John B. Watson
> Edward Thorndike stated it after his work with cats in puzzle boxes. Ivan Pavlov studied signals and reflexes. B. F. Skinner built on the law later. John B. Watson is known for Little Albert.

Q: Taking away a teenager's phone to reduce rudeness is:
- Positive punishment
- *Negative punishment
- Negative reinforcement
- Positive reinforcement
> Negative punishment is right: something wanted is taken away, and the rudeness goes down. Positive punishment would add something unpleasant. Negative reinforcement and positive reinforcement both make a behaviour go up.

Q: A child does his homework faster to stop his mother's nagging. The nagging stopping is:
- Extinction
- Positive punishment
- Negative punishment
- *Negative reinforcement
> Negative reinforcement is right: something unpleasant ends, and the homework gets done faster. Extinction would weaken the behaviour. Positive punishment and negative punishment would also make it less likely.

Q: Reinforcing closer and closer approximations to a target behaviour is called:
- Chaining
- Generalisation
- *Shaping
- Discrimination
> Shaping is right: each step comes a little closer to the target. Chaining joins acts that are already known into a sequence. Generalisation and discrimination are about which signals bring a response.

Q: The Premack principle states that:
- *A preferred activity can reinforce a less-preferred one
- Punishment always works better than reward
- Every response needs a primary, biological reinforcer
- Most behaviour is learned in one single trial
> A preferred activity can reinforce a less preferred one, as in homework first and cricket after. The principle says nothing about punishment being better than reward. It does not demand a biological reinforcer, and it does not claim learning in one single trial.

Q: Which store holds information for about 15 to 30 seconds without rehearsal?
- Sensory memory
- Long-term memory
- *Short-term memory
- Procedural memory
> Short-term memory holds things for about 15 to 30 seconds unless you repeat them. Sensory memory lasts a second or a few. Long-term memory can last a lifetime. Procedural memory is for skills.

Q: Which method showed that "forgotten" material is relearnt faster?
- Recall
- *Savings
- Recognition
- Free association
> Savings is right: it measures the time saved when you learn something again. Recall and recognition test memory directly. Free association is a method of psychoanalysis.
:::
`;
