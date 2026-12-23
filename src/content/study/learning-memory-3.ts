/* Module · Learning and memory, Part III (Beginner level: memory). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part III · Beginner: how memory works

## 3.1 The multi-store model and its evidence [core][beginner]
You met three stores in a row: sensory, short-term and long-term. Now ask what a careful student asks of any theory. How do we know? Almost every sentence of this model rests on one clever experiment.

### The model once more
The [[multi-store model = the idea that memory is a flow through three stores: sensory, short-term and long-term]] comes from Atkinson and Shiffrin. Two **control processes** do the moving. Attention carries things from the first store to the second. Rehearsal carries them from the second to the third.

:::widget flow
{
 "title": "The multi-store model",
 "layout": "chain",
 "nodes": [
  {
   "id": "in",
   "label": "Environmental input",
   "detail": "Sights, sounds, touches arriving at the senses."
  },
  {
   "id": "sm",
   "label": "Sensory memory",
   "detail": "Large capacity; iconic memory lasts under a second, echoic memory a few seconds. Unattended information fades."
  },
  {
   "id": "stm",
   "label": "Short-term memory",
   "detail": "About seven items, or about four chunks; 15 to 30 seconds without rehearsal; mostly acoustic coding."
  },
  {
   "id": "ltm",
   "label": "Long-term memory",
   "detail": "Effectively unlimited; minutes to a lifetime; mostly semantic coding. Information is retrieved back into short-term memory when used."
  }
 ],
 "edgeLabels": {
  "sm>stm": "attention",
  "stm>ltm": "rehearsal"
 },
 "caption": "The evidence and the critiques follow."
}
:::

Each store is described by three words. Learn to ask for all three.
- **Duration**: how long does it hold something?
- **Capacity**: how much does it hold?
- [[Coding = the form in which a memory is held, such as sound, picture or meaning]]: in what form is it held?

### Sensory memory: a picture that fades
Wave a sparkler at Diwali and you see a line of light. The eye holds each point for a moment. How much does this first store hold?

George Sperling flashed 12 letters, in three rows of four, for a twentieth of a second. Asked for all of them, people named 4 or 5. They insisted that they had seen more, but that it faded while they spoke. That was the **whole report**.

Then came the trick, the **partial report**. A tone **after** the flash told people which row to name. Now they named about 3 of the 4 letters in **any** row. They did not know the row in advance, so about 9 of the 12 letters must have been there for a moment.

### How fast does it fade?
Guess how late the tone could come before this advantage was gone.

:::widget guess
{
  "prompt": "In Sperling's partial-report task, how long could the tone be delayed before the advantage of partial report disappeared and performance fell to whole-report levels?",
  "min": 0,
  "max": 3000,
  "step": 100,
  "unit": "ms",
  "answer": [500, 1100],
  "reveal": "About one second. The visual sensory store, the **icon**, holds a large amount but fades within roughly a quarter to half a second, and is effectively gone by about one second. Auditory sensory memory, the **echo**, lasts longer, about 2 to 4 seconds, which is why you can 'replay' what someone just said when you were not listening."
}
:::

The visual store is called [[iconic memory = the very short visual store, which fades in under a second]]. The sound store is [[echoic memory = the short store for sound, which lasts a few seconds]]. It lets you answer "What did you say? Oh, yes."

### Short-term memory: how much?
George Miller wrote about the "magical number **seven, plus or minus two**". Read digits aloud, and most adults repeat about seven. Later work by Nelson Cowan stopped people from rehearsing or grouping. Then the limit was about **four**.

Four or seven of what? Of **chunks**. [[Chunking = grouping single items into larger units that mean something, so that more fits in short-term memory]] is why 9825014376 is hard and 98250 14376 is easier. One student trained until he could repeat about 80 digits. He heard them as running times.

In clinic, the [[digit span = the longest row of numbers a person can repeat straight away]] tests this store. Forwards tests mostly holding. Backwards tests holding and working on it.

### Short-term memory: how long?
Lloyd and Margaret Peterson gave people three consonants, such as KBF. Then people counted backwards in threes, so that they could not repeat the letters to themselves. Guess what was left after 18 seconds.

:::widget guess
{
  "prompt": "In the Petersons' study, after 18 seconds of counting backwards, what percentage of the trigrams could people still recall?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [5, 15],
  "reveal": "About 10 percent, compared with about 80 percent after 3 seconds. The Petersons took this as decay. Later work showed that on the very first trial almost nothing was forgotten (Keppel and Underwood showed this): earlier trigrams were interfering with later ones. Much short-term 'forgetting' is proactive interference, not just decay."
}
:::

So the letters did not simply fade. Older letters got in the way of newer ones, which is [[proactive interference = old learning getting in the way of new learning]]. You will need this idea for forgetting.

### Sound first, meaning later
Which mistakes do people make? With letters seen for a moment, they write V for B, which **sounds** alike, not F for E, which looks alike. R. Conrad showed this. Alan Baddeley then used words. In short-term memory, words that sound alike (cat, mat, cap) got mixed up. In long-term memory, words that **mean** alike (big, large, huge) did.

So short-term memory leans on sound, and long-term memory on meaning.

### Start and end are remembered best
Read out 20 words and ask for them in any order. People remember the first few and the last few, and lose the middle. This is the [[serial position effect = the first and last items of a list are remembered better than the middle ones]]. In the picture, find the two high ends.

:::widget figure
{"id": "serial-position"}
:::

- The good start is the **primacy effect**. The first words were rehearsed most, so they reached long-term memory.
- The good end is the **recency effect**. The last words are still in short-term memory.

### The test that separates them
If the two ends come from two stores, one thing should harm one end only. Murray Glanzer and Anita Cunitz let people count for 30 seconds before recall. Recency vanished and primacy stayed. Predict the other changes.

:::widget sort
{
  "prompt": "Which part of the serial position curve does each change affect?",
  "buckets": ["Mainly primacy", "Mainly recency"],
  "items": [
    { "text": "A 30-second distractor task before recall", "bucket": 1 },
    { "text": "Slower presentation, allowing more rehearsal", "bucket": 0 },
    { "text": "Testing a patient with dense amnesia (like H. M.)", "bucket": 0, "why": "Amnesic patients show near-normal recency (intact short-term memory) but poor primacy (impaired long-term transfer)." },
    { "text": "Asking people to recall the last items first", "bucket": 1 }
  ]
}
:::

### Two patients, opposite damage
The strongest evidence came from people with brain injuries. Compare which store works in each.

:::widget compare
{"title": "A double dissociation: two patients, opposite patterns", "a": {"label": "H. M.", "points": ["Both medial temporal lobes removed", "Normal digit span: short-term memory works", "Cannot lay down new long-term memories", "Meets the same tester as a stranger each time"], "summary": "Short-term memory intact, long-term learning lost."}, "b": {"label": "K. F.", "points": ["Left parietal brain injury", "Digit span of only one or two spoken items", "Learns new long-term information normally", "Weakness mostly for spoken, not visual, material"], "summary": "Short-term memory damaged, long-term learning intact."}, "caption": "When damage to one place spares A but harms B, and damage elsewhere does the opposite, A and B are likely separate systems."}
:::

This pattern is a [[double dissociation = two patients with opposite losses, which shows that two abilities are separate]]. H. M. has only half of the proof. Perhaps new learning is simply harder than repeating digits. K. F. gives the other half: he fails the "easy" task and passes the "hard" one. So difficulty cannot be the explanation.

### Where the model fails
- **Too simple.** K. F. had trouble with spoken material, not with what he saw. So short-term memory is not one box. Long-term memory has several kinds too.
- **Rehearsal is not the key.** You remember your last birthday and never rehearsed it. You have seen thousands of coins and cannot draw one.
- **The order is not fixed.** K. F. learned new lasting facts through a badly damaged short-term store.

Two answers to these problems come next. Before that, name the stores from the picture.

:::widget figure
{"id": "multi-store-model"}
:::

:::recall
1. What did Sperling's partial report show? || Sensory memory holds far more than can be reported, but fades within about a second.
2. Give Miller's and Cowan's estimates of short-term capacity. || Seven, plus or minus two items; about four chunks.
3. What did the Petersons find, and what is the alternative explanation? || Rapid forgetting over 18 seconds; proactive interference rather than decay.
4. Explain primacy and recency. || Primacy: early items rehearsed into long-term memory. Recency: last items still in short-term memory.
5. What double dissociation supports separate stores? || H. M. (normal short-term, impaired new long-term) and K. F. (impaired short-term, normal long-term).
:::

:::mcq
Q: Participants recall a word list after 30 seconds of counting backwards. Compared with immediate recall, the most likely change is:
- Loss of the primacy effect, with recency intact
- Loss of both the primacy and recency effects
- *Loss of the recency effect, with primacy intact
- Better recall of the items in the middle of the list
> Loss of the recency effect, with primacy intact, is right, because counting pushes the last words out of short-term memory. Loss of the primacy effect would need less rehearsal of the first words. Loss of both effects would need damage to both stores. Counting does nothing for the items in the middle.

Q: Errors in short-term recall of letters such as "B" for "V" suggest that short-term memory codes mainly:
- Semantically
- Visually
- Procedurally
- *Acoustically
> Acoustically is right: B and V sound alike. If the code were visual, people would confuse letters that look alike, such as E and F. If it were semantic, they would confuse meanings. Procedural memory is for skills.
:::

## 3.2 Levels of processing and working memory [core][beginner]
The three boxes left two questions open. Why do some things stay without any repeating? And what is short-term memory **for**? Two famous ideas answer them.

### It is what you do with it that counts
Fergus Craik and Robert Lockhart said: forget the boxes. Memory is a trace left by thinking. The deeper you think about something, the better it stays. This is [[levels of processing = the idea that the more deeply we think about something, the better we remember it]].

Take the word PAIN. You can look at its shape, its sound or its meaning.

:::widget layers
{
 "title": "Levels of processing",
 "shape": "stack",
 "layers": [
  {
   "label": "Semantic (deep)",
   "detail": "What does it mean? Does it fit the sentence? Best remembered, especially when elaborated or linked to yourself."
  },
  {
   "label": "Phonemic (intermediate)",
   "detail": "What does it sound like? Does it rhyme with 'weight'? Remembered moderately."
  },
  {
   "label": "Structural (shallow)",
   "detail": "What does it look like? Is it in capital letters? Remembered least."
  }
 ],
 "caption": "Deeper processing at encoding gives a more durable trace, unless the test itself asks about sound or appearance."
}
:::

### Predict what stays
People answered one such question about each word. They did not know that a memory test was coming.

:::widget reveal
{
  "prompt": "Predict the order of recognition for words processed structurally, phonemically and semantically. Then predict: was recognition better for 'yes' or 'no' answers to the semantic questions?",
  "answer": "Semantic best, phonemic next, structural worst: words judged for meaning were recognised several times more often than words judged for typeface. And 'yes' words did better than 'no' words, especially in the sentence task: a word that fits a sentence builds a richer, more elaborate trace. This pointed to elaboration and distinctiveness, not just depth."
}
:::

So a surprise test after thinking about meaning beats effort without thinking. This is how you can remember a film you never tried to learn.

### Two kinds of repeating
[[Maintenance rehearsal = repeating something as it is, which keeps it in mind but adds little to lasting memory]] is saying a phone number over and over until you have dialled. [[Elaborative rehearsal = linking something to meaning, pictures and what you already know]] is asking what the number reminds you of. The first keeps a thing alive. The second gives it a home.

### Two problems with the idea
**It goes round in a circle.** How do we know that processing was deep? Because the word was remembered. And why was it remembered? Because processing was deep.

**It depends on the test.** John Bransford and his colleagues had some people think about rhyme and others about meaning. When the test was about **rhymes**, the rhyme group won. This is [[transfer-appropriate processing = memory is best when we think at learning in the way the test will ask us to think]]. For an oral exam, practise aloud. For cases, practise with cases.

### Working memory: a desk, not a waiting room
Multiply 23 by 4 in your head. You hold numbers **and** work on them. A waiting room does not do that. Alan Baddeley and Graham Hitch replaced the single short-term store with [[working memory = the small mental desk where we hold information and work on it at the same time]]. It has four parts.

:::widget flow
{
 "title": "Baddeley's working memory",
 "layout": "tree",
 "nodes": [
  {
   "id": "ce",
   "label": "Central executive",
   "detail": "Directs attention, switches tasks and coordinates the other parts. It stores nothing itself."
  },
  {
   "id": "pl",
   "label": "Phonological loop",
   "parent": "ce",
   "detail": "A sound store (inner ear) plus an articulatory rehearsal process (inner voice), holding about two seconds of speech."
  },
  {
   "id": "vs",
   "label": "Visuospatial sketchpad",
   "parent": "ce",
   "detail": "A visual cache for what things look like and an inner scribe for where they are and how they move."
  },
  {
   "id": "eb",
   "label": "Episodic buffer",
   "parent": "ce",
   "detail": "Added in 2000. Binds information from the other parts and from long-term memory into single episodes."
  }
 ]
}
:::

### What each part does
Connect each part with something you did today.

{rows}
| Part | Its job | Everyday example |
|---|---|---|
| **Central executive** | Directs attention and shares out the work. It stores nothing | Switching between a patient's story and the clock |
| **Phonological loop** | Holds sounds, with an inner ear and an inner voice | Repeating a phone number |
| **Visuospatial sketchpad** | Holds pictures and places | Finding the light switch in your dark room |
| **Episodic buffer** | Joins the pieces, and long-term memory, into one scene | Following a story with faces, voices and places |

The episodic buffer was added in 2000, because the other three could not explain how we hold a whole sentence or scene.

### How do we know there is a loop?
Two findings show that the inner voice is real. The [[word length effect = short words are remembered better than long ones in a short-term list]] is one. In the other, people say "the, the, the" while they read a list. This is [[articulatory suppression = repeating a meaningless sound so that the inner voice is busy]]. The inner voice is now busy, and the advantage of short words is gone.

Guess how many seconds of speech the loop can hold.

:::widget guess
{
  "prompt": "Baddeley and colleagues found that people can hold about as many words as they can say aloud in a certain amount of time. Roughly how many seconds of speech does the phonological loop hold?",
  "min": 0.5,
  "max": 10,
  "step": 0.5,
  "unit": "seconds",
  "answer": [1.5, 2.5],
  "reveal": "About 2 seconds. That is why span is larger for short words (Wit, sum, harm) than long ones (university, opportunity), and why digit span is larger in languages with short digit names. Children with speech-sound difficulties often have a smaller loop span."
}
:::

### How do we know the parts are separate?
Do two tasks at once. Two tasks with words disturb each other badly. A task with words and a task with places disturb each other much less. So they use different parts. It is easy to walk through your house in your mind while you listen to music. It is hard to read while someone reads another text to you.

This is a [[dual task = doing two tasks at once to see whether they use the same part of the mind]]. Its weak side is the central executive: it does so many jobs that nobody has defined it well.

### A girl called careless
Ananya reads well and loses the thread of long instructions. Decide what is going on.

:::widget decide
{
  "scene": "Ananya, a Class 7 student in Bhopal, reads well aloud but cannot follow multi-step oral instructions (“Take out your blue notebook, open to exercise 4, and copy the second table”) and loses her place in mental arithmetic. Her teacher thinks she is careless.",
  "ask": "What is the most useful working-memory reading of this?",
  "choices": [
    { "label": "She may have low verbal working memory capacity: instructions overflow her phonological loop and central executive before she can act on them", "verdict": "best", "outcome": "An assessment confirms a weak verbal span. Teachers give one step at a time, write instructions on the board, and use visual checklists. Her 'carelessness' drops.", "why": "Difficulty holding and using information over seconds, with normal reading, is a typical working-memory profile. Reducing the load is the evidence-based support; 'brain training' games do not reliably transfer to school tasks." },
    { "label": "She is lazy and needs to be punished for not listening", "verdict": "harm", "outcome": "She becomes anxious in class, which further reduces her working memory.", "why": "Anxiety uses up working-memory resources. Punishing a capacity problem makes it worse." },
    { "label": "Enrol her in a commercial computerised 'working memory training' programme", "verdict": "ok", "outcome": "Her scores on the training games improve, but classroom performance does not change.", "why": "Meta-analyses show near-transfer to similar tasks but little far-transfer to reading, arithmetic or attention in class (a 2013 meta-analysis)." }
  ]
}
:::

Worry fills the desk too. An anxious person has less room for your words. So give one instruction at a time, write it down, and ask the person to tell it back in their own words. Problems with working memory are also common in [[ADHD -> child/2.3]] and schizophrenia.

### Name the four parts
Say what each part does before you tap it.

:::widget figure
{"id": "working-memory-model"}
:::

:::recall
1. State the main idea of levels of processing. || Deeper (semantic) processing produces more durable memory than shallow (structural or phonemic) processing.
2. Distinguish maintenance and elaborative rehearsal. || Maintenance repeats information; elaborative links it to meaning and knowledge.
3. What is transfer-appropriate processing? || Memory is best when the processing at encoding matches the processing required at test.
4. Name the four components of Baddeley's working memory. || Central executive, phonological loop, visuospatial sketchpad, episodic buffer.
5. What is the word length effect? || Short words are recalled better than long words because the loop holds about two seconds of speech.
:::

:::mcq
Q: Saying "the, the, the" aloud while reading a list removes the word length effect. This is because articulatory suppression:
- *Blocks rehearsal in the phonological loop
- Damages the visuospatial sketchpad
- Overloads the capacity of the episodic buffer
- Stops all semantic processing of the words
> It blocks rehearsal in the phonological loop, because the inner voice is busy saying "the". It does not damage the visuospatial sketchpad, which works with pictures and places. The task does not depend on overloading the episodic buffer. Semantic processing goes on, since people still understand the words.

Q: Which finding most directly challenges a strict levels-of-processing account?
- Semantic processing beats structural processing on a recognition test
- *Rhyme processing beats semantic processing when the test is a rhyme test
- Elaborative rehearsal helps later recall more than maintenance rehearsal
- Deep processing of a word takes longer than shallow processing
> Rhyme processing beats semantic processing when the test is a rhyme test, and a strict theory cannot allow that. Semantic processing beating structural processing is what the theory predicts. Elaborative rehearsal helping more fits it as well. Deep processing taking longer does not contradict it.
:::

## 3.3 Long-term memory: kinds, encoding and retrieval [core][beginner]
Long-term memory is not one thing either. A man may forget his wedding and still ride his scooter perfectly. Once you know the kinds, you can say exactly what a patient has lost, and what is still there to build on.

### Memories you can tell, and memories you show
Ask someone about their first day at college, and they tell you. Ask how they keep their balance on a scooter, and they cannot say. They can only show you.
- [[Explicit memory = memory we can bring to mind and put into words]], also called declarative.
- [[Implicit memory = memory that shows in what we do, without any feeling of remembering]], also called non-declarative.

Larry Squire drew the map that everyone uses. Open the branches.

:::widget flow
{
 "title": "Kinds of long-term memory",
 "layout": "tree",
 "nodes": [
  {
   "id": "ltm",
   "label": "Long-term memory"
  },
  {
   "id": "ex",
   "label": "Explicit (declarative)",
   "parent": "ltm",
   "detail": "Consciously recalled. Depends on the medial temporal lobe."
  },
  {
   "id": "im",
   "label": "Implicit (non-declarative)",
   "parent": "ltm",
   "detail": "Shown in performance, without awareness of remembering."
  },
  {
   "id": "ep",
   "label": "Episodic",
   "parent": "ex",
   "detail": "Events in time and place."
  },
  {
   "id": "se",
   "label": "Semantic",
   "parent": "ex",
   "detail": "Facts and general knowledge."
  },
  {
   "id": "pr",
   "label": "Procedural",
   "parent": "im",
   "detail": "Skills and habits: basal ganglia and cerebellum."
  },
  {
   "id": "pm",
   "label": "Priming",
   "parent": "im",
   "detail": "Easier processing of something met before: neocortex."
  },
  {
   "id": "cc",
   "label": "Conditioning",
   "parent": "im",
   "detail": "Emotional responses (amygdala) and reflexes (cerebellum)."
  }
 ],
 "caption": "Squire's map of memory systems. H. M. lost the left branch for new learning but kept the right."
}
:::

### Episodes and facts
Endel Tulving divided the memories that we can tell.
- [[Episodic memory = memory of events in one's own life, with their time and place]]: "I felt sick with fear on my first day in the ward."
- [[Semantic memory = memory of facts and meanings, without remembering when we learned them]]: "Delhi is the capital of India."

The test is simple. Can the person travel back to the moment? If so, it is an episode. If they only know it, it is a fact. In early Alzheimer's disease episodes usually go first.

### Skills, hints and reflexes
Four kinds work without telling.
- [[Procedural memory = memory for skills and habits, shown by doing]]: riding a scooter, typing, tying a dhoti.
- [[Priming = being faster or easier with something because we met it before, without remembering it]]: "ele___" becomes "elephant" because you saw the word earlier.
- **Conditioning**: fear at the sound of the dentist's drill.
- **Habituation and sensitisation**: no longer hearing the ceiling fan.

:::widget sort
{
  "prompt": "Which kind of memory?",
  "buckets": ["Episodic", "Semantic", "Procedural", "Priming"],
  "items": [
    { "text": "Knowing that lithium is a mood stabiliser", "bucket": 1 },
    { "text": "Remembering where you sat for your Class 12 board exam", "bucket": 0 },
    { "text": "Playing a familiar raga on the harmonium without thinking", "bucket": 2 },
    { "text": "Recognising a blurred word faster because you read it this morning", "bucket": 3 },
    { "text": "Recalling what you ate at your cousin's wedding", "bucket": 0 },
    { "text": "Knowing that a sitar has sympathetic strings", "bucket": 1 },
    { "text": "Touch-typing a message on your phone", "bucket": 2 }
  ]
}
:::

### Where in the brain?
Different kinds live in different places, and so an illness can take one and leave another. Touch each area.

:::widget brainmap
{
 "title": "Memory systems in the brain",
 "focus": [
  "hippocampus",
  "prefrontal",
  "basal-ganglia",
  "cerebellum",
  "amygdala",
  "temporal"
 ],
 "notes": {
  "hippocampus": "Forms new episodic and semantic memories and binds their parts together.",
  "prefrontal": "Working memory, strategic encoding and searching memory at retrieval.",
  "basal-ganglia": "Habits and procedural skills.",
  "cerebellum": "Timing of skilled movements and conditioned reflexes such as the eyeblink.",
  "amygdala": "Emotional learning and the boost that emotion gives to memory.",
  "temporal": "Long-term storage of facts and meanings in the lateral and front parts of the lobe."
 }
}
:::

In short: the hippocampus is for new events and facts, and the outer temporal lobe for stored meanings. Skills use the [[basal ganglia = groups of nerve cells deep in the brain that run habits and smooth movement]] and the cerebellum. Learned fear uses the amygdala. [[The memory systems of the brain -> brain/3.7]] adds the pathways.

### How to put things in well
The better you put a thing in, the easier it comes out. These methods have good evidence.
- **Elaboration**: ask "why?" and link the new thing to what you know.
- **Self-reference effect**: words about yourself stay better. Ask, "Have I ever felt this?"
- **Generation effect**: what you produce yourself stays better than what you only read.
- [[Dual coding = storing something both as words and as a picture]]: Allan Paivio showed that words you can picture are easier to remember.

### The memory walk
Old speakers learned long speeches with the [[method of loci = placing pictures of what you want to remember along a route you know well]]. Try it with Baddeley's four parts.

:::widget worked
{"title": "Use the method of loci for Baddeley's four components", "steps": [{"q": "Pick a route you know without thinking.", "a": "Your walk from home to the bus stand: front door, the gate, the tea stall, the bus stand."}, {"q": "Turn each item into a vivid, odd image.", "a": "Central executive: a boss in a suit giving orders. Phonological loop: a parrot repeating words. Visuospatial sketchpad: an artist drawing a map. Episodic buffer: a film reel stitching scenes together."}, {"q": "Place one image at each spot on the route.", "a": "The boss stands at your front door. The parrot sits on the gate. The artist sketches at the tea stall. The film reel spins at the bus stand."}, {"q": "To recall, walk the route in your mind.", "a": "Each place cues its image, and each image cues the term. You get them back in order, because the route has an order."}], "yourTurn": [{"q": "Why does this work better than repeating the four names?", "a": "It uses imagery and dual coding, links new items to a well-learned structure (elaboration), and provides built-in retrieval cues. Rote repetition gives none of these."}]}
:::

The **peg-word** method is a cousin. You learn fixed pictures for the numbers one to ten once, and hang new items on them.

### Stored, but out of reach
Tulving and Zena Pearlstone gave people a long list of words. Without help they recalled few. With the names of the groups ("animals", "fruits") they recalled many more. The words had been there all along. They were **available**, but not **accessible**.

So "I can't remember" may mean "I have no hint". In a clinic, always see whether a hint helps. Problems with getting out and problems with keeping in point to different illnesses.

### What makes a good hint?
A cue works if it was there when you learned. This is [[encoding specificity = a hint helps recall if it was present when the memory was formed]]. It shows itself in four ways.
- **Place**: we recall better in the place where we learned, called **context-dependent memory**.
- **State of the body**: things learned after alcohol come back more easily after alcohol, called **state-dependent memory**.
- **Mood when learning**: what we learned while happy comes back more easily when happy, called [[mood-dependent memory = recalling something better when we are in the same mood as when we learned it]].
- **Mood now**: in a sad mood, sad memories come more easily, called [[mood-congruent memory = recalling more easily the memories that match the present mood]].

The last one matters most in care. [[Low mood keeps itself going -> depression/2.2]] partly because it brings up its own evidence.

### Words learned under water
Divers learned words on land or six metres under water, and were tested in the same or the other place.

:::widget guess
{
  "prompt": "In Godden and Baddeley's diving study, recall was better when the learning and test settings matched (land-land, water-water). Roughly how much better, compared with mismatched settings?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "% better",
  "answer": [30, 50],
  "reveal": "About 40 percent better. Interestingly, in a later study context made no difference to recognition: the context acts as a retrieval cue, which matters for recall but much less when the item itself is shown. Practical upshot: revise in conditions like the exam hall, or vary where you revise so no single context becomes necessary."
}
:::

### On the tip of the tongue
"What is the instrument with which sailors measure angles?" Many people feel the word coming. They know the first letter, or the number of syllables, and still cannot say it. In this [[tip-of-the-tongue state = being sure that you know a word while being unable to say it]] retrieval has failed and storage has not. It happens to everyone and increases with age. By itself it is not a sign of dementia. (The word is sextant.)

:::recall
1. Distinguish episodic and semantic memory. || Episodic: personal events tied to time and place. Semantic: general facts and knowledge.
2. Give three kinds of implicit memory. || Procedural skills, priming, classical conditioning (also habituation and sensitisation).
3. State the encoding specificity principle. || Retrieval cues work best when they match information present at encoding.
4. What did Tulving and Pearlstone's cued-recall study show? || Many memories are available but not accessible without cues.
5. What is mood-congruent memory? || Recalling memories that match the current mood more readily.
:::

:::mcq
Q: A patient with amnesia cannot remember practising a mirror-drawing task, yet gets better at it every day. This shows intact:
- Episodic memory
- Semantic memory
- *Procedural memory
- Short-term memory only
> Procedural memory is right: the skill grows with practice although the practice is forgotten. Episodic memory would let the person remember the practice. Semantic memory is for facts. Short-term memory cannot carry a skill from day to day.

Q: Students who learn in a classroom recall more when tested in the same classroom. This is best explained by:
- Craik and Lockhart's levels of processing
- *Context-dependent memory
- The serial position effect in free recall
- Proactive interference from earlier lessons
> Context-dependent memory is right: the room itself is a hint. Levels of processing is about how deeply you think while learning. The serial position effect is about the order in a list. Proactive interference is old learning disturbing new.
:::

## 3.4 Why we forget [core][beginner]
You now know how memory gets in, stays and gets out. Forgetting can happen at each step, so there is no single cause of it. And not all of it is bad: a mind that kept every detail of every bus ride would be of little use.

### Five explanations at a glance
Open each branch. For each, ask whether the memory is gone or only out of reach.

:::widget flow
{
 "title": "Five explanations of forgetting",
 "layout": "tree",
 "nodes": [
  {
   "id": "f",
   "label": "Why do we forget?"
  },
  {
   "id": "d",
   "label": "Trace decay",
   "parent": "f",
   "detail": "Traces fade with disuse. Hard to test because time is never empty."
  },
  {
   "id": "i",
   "label": "Interference",
   "parent": "f",
   "detail": "Proactive (old disrupts new) and retroactive (new disrupts old); worst for similar material."
  },
  {
   "id": "r",
   "label": "Retrieval failure",
   "parent": "f",
   "detail": "The memory is stored but the right cue is missing."
  },
  {
   "id": "m",
   "label": "Motivated forgetting",
   "parent": "f",
   "detail": "Repression, suppression, directed forgetting."
  },
  {
   "id": "c",
   "label": "Consolidation failure",
   "parent": "f",
   "detail": "New traces disrupted before they stabilise: head injury, seizures, ECT, alcohol."
  }
 ]
}
:::

### 1. Fading with time
The oldest idea is [[trace decay = the idea that memories fade with time if they are not used]]. It sounds right and is hard to test, because time is never empty. Something always happens in it.

John Jenkins and Karl Dallenbach found a way round this. Two students learned nonsense syllables, then either slept or stayed awake for the same number of hours. After sleep they remembered more. So it is not only time that counts, but what fills it. We also know now that sleep helps to settle new memories.

Look back at the forgetting curve with this in mind.

:::widget link
{"home":"learning-memory/1.4","kind":"curve","title":"The forgetting curve","note":"The curve shows how much is lost, not why. Each of the five explanations tries to say why it falls."}
:::

### 2. Other learning gets in the way
This is interference, and it has two directions. Name what is **disturbed**: the new or the old.
- **Proactive**: the **old** disturbs the new. You have a new phone number and keep giving the old one.
- [[Retroactive interference = new learning getting in the way of old learning]]: the **new** disturbs the old. After a year of Spanish at college, your school French is gone.

Benton Underwood noticed that people who had learned many lists before forgot a new list faster. Much of what looked like fading was the old getting in the way.

It is worst when the two things are **alike**. Two similar medicine names are easily confused, and in a clinic that is dangerous. So read the label every time.

### Old or new?
:::widget sort
{
  "prompt": "Proactive or retroactive interference?",
  "buckets": ["Proactive (old disrupts new)", "Retroactive (new disrupts old)"],
  "items": [
    { "text": "You keep writing last year's date in January", "bucket": 0 },
    { "text": "After memorising ICD-11 codes, you cannot remember the ICD-10 ones you knew", "bucket": 1 },
    { "text": "A teacher who taught last year's batch calls new students by old students' names", "bucket": 0 },
    { "text": "After moving to a new flat in Noida, you forget your old flat's address", "bucket": 1 },
    { "text": "Typing the old password into a new account", "bucket": 0 }
  ]
}
:::

### 3. The hint is missing
The memory is there, and nothing calls it up. This is [[cue-dependent forgetting = failing to remember because the right hint is missing, although the memory is stored]]. You go into the kitchen and forget why. You go back to your desk, and it returns. Much everyday forgetting is probably of this kind.

### 4. Not wanting to remember
**Repression** is Freud's idea that the mind pushes a threatening memory out of awareness without our knowing. It is hard to test. The claim that people often repress a trauma completely and later recover it accurately is disputed. [[False memories -> learning-memory/4.3]] shows why this matters in therapy.

Doing it on purpose can be studied better.
- **Directed forgetting**: told to forget a list, people do recall less of it.
- **Think or no-think**: people who again and again stop a word from coming to mind recall it less later. The front of the brain quietens the hippocampus.
- [[Retrieval-induced forgetting = practising some items makes related items that were not practised harder to recall]]: if you revise half a chapter again and again, the other half gets harder.

### 5. The memory never settled
A new memory is soft at first, like cement. It needs time to set, and this is called [[consolidation = the settling of a new memory into a lasting form]]. A blow to the head, a seizure, ECT or a lot of alcohol can disturb it. Then the time just before is missing, which is [[retrograde amnesia = loss of memories from before an injury or illness]].

Old memories survive better than recent ones. This is **Ribot's law**, named after Théodule Ribot. So after an accident a man may have lost the last hour, and still know his address.

:::safety Memory gaps that need a doctor now
Send the person for urgent medical care if memory loss is sudden. Do the same if it comes with a head injury, fever, confusion, a seizure, weakness, trouble speaking or an unsteady walk. The same holds after heavy drinking with confusion or odd eye movements. Do not wait for a memory test.
:::

### Help Rahul study
Use all five explanations to choose the best change.

:::widget decide
{
  "scene": "Rahul, preparing for a clinical psychology entrance, studies cognitive psychology from 8 to 10 pm, then statistics until 1 am, then sleeps four hours. He keeps confusing similar terms and forgetting the evening's psychology.",
  "ask": "Which change would help most, based on forgetting research?",
  "choices": [
    { "label": "Study even longer at night so the material is fresh for the morning", "verdict": "harm", "outcome": "He is more tired and remembers less.", "why": "Sleep loss impairs consolidation and attention. Longer, later sessions add interference and fatigue." },
    { "label": "Sleep a full night after study, space sessions across days, test himself with retrieval practice, and put clearly different subjects next to each other rather than look-alike topics back to back", "verdict": "best", "outcome": "Over a few weeks, his recall and his ability to tell similar terms apart improve.", "why": "Sleep supports consolidation; spacing and retrieval practice slow forgetting; separating similar material in time reduces interference, while mixing look-alikes in practice tests trains discrimination." },
    { "label": "Reread the notes several times each morning", "verdict": "ok", "outcome": "The notes feel familiar, but recall in mock tests barely improves.", "why": "Rereading builds familiarity, not retrievable memory. Testing yourself works better." }
  ]
}
:::

:::recall
1. What did Jenkins and Dallenbach find, and what does it suggest? || Sleeping after learning gave better recall than staying awake, so interference during the interval, not mere time, drives much forgetting.
2. Define proactive and retroactive interference. || Proactive: old learning disrupts new. Retroactive: new learning disrupts old.
3. What is cue-dependent forgetting? || Failure to retrieve because the right cue is absent, though the memory is stored.
4. Name two forms of motivated forgetting that can be studied in the lab. || Directed forgetting; think/no-think suppression (also retrieval-induced forgetting).
5. State Ribot's law. || Recent memories are more vulnerable to disruption than older ones.
:::

:::mcq
Q: After learning the new metro map, a commuter cannot recall the old bus routes she used for years. This is:
- Proactive interference
- Decay of the memory trace
- Repression of old memories
- *Retroactive interference
> Retroactive interference is right: the new map disturbs the old routes. Proactive interference would be the old routes disturbing the new map. Trace decay would blame time alone. Repression would need something threatening, and a bus route is not.

Q: A nurse learned the names of last year's ward medicines well. Now she keeps mixing them into the new list. What is the best explanation?
- *Proactive interference from the older list
- Retroactive interference from the newer list
- Trace decay after a full year without use
- Failure to consolidate last year's names
> Proactive interference is right: the old list disturbs the new one. Retroactive interference would mean that the new list spoils the old. Trace decay would make the old names fade, and they are all too present. Consolidation of last year's names clearly worked.
:::

## 3.5 Level check · Beginner [core][beginner]
Score 80 percent or more to open the Advanced level.

:::mcq
Q: Conditioning is usually strongest when the CS:
- Follows the UCS
- Starts at exactly the same moment as the UCS
- *Starts just before and overlaps the UCS
- Ends long before the UCS
> A signal that starts just before the UCS and overlaps it warns best. One that follows the UCS warns of nothing. One that starts at exactly the same moment gives no warning time. One that ends long before leaves too wide a gap.

Q: An extinguished fear returns when the person is in a new context. This is called:
- *Renewal
- Spontaneous recovery
- Higher-order conditioning
- Reinstatement
> Renewal is the return of a faded fear in a new setting. Spontaneous recovery comes with time alone. Higher-order conditioning trains a new signal with an old one. Reinstatement needs a fresh scare.

Q: Mowrer's two-factor theory explains:
- How insight learning happens in apes
- How children learn by watching models
- How latent learning happens in rats
- *Why avoidance behaviour persists
> It explains why avoidance behaviour persists: relief rewards it. Insight learning was studied by Köhler, learning from models by Bandura, and latent learning by Tolman.

Q: In the learned helplessness experiments, the "yoked" dogs:
- Could end the shock by pressing a panel
- Received no shock at any point in the study
- *Got the same shocks but could not control them
- Learned to escape by watching other dogs
> The yoked dogs got the same shocks but could not control them. The dogs with a panel could end the shock. The comparison group received no shock. No dog in this study learned by watching others.

Q: Which schedule produces a pause after each reinforcement?
- Variable ratio
- *Fixed ratio
- Variable interval
- Continuous
> Fixed ratio brings a pause after each reward. Variable ratio and variable interval cannot be predicted, so there is no reason to pause. Continuous reward gives steady responding until the animal has had enough.

Q: Partial reinforcement makes behaviour:
- *Slower to learn but more resistant to extinction
- Faster to learn and also faster to extinguish
- Quick to learn and impossible to extinguish
- Less frequent overall than continuous reward does
> Partial reward makes behaviour slower to learn but more resistant to extinction. Faster learning and faster extinction belong to continuous reward. It is not impossible to extinguish. It is also not less frequent overall, since it can be very frequent.

Q: Köhler's chimpanzee Sultan joined two sticks after a pause. This illustrates:
- Trial and error
- Latent learning
- A learning set
- *Insight
> Insight is right: a sudden, complete answer after a pause. Trial and error is slow and gradual. Latent learning is hidden learning without reward. A learning set grows over hundreds of similar problems.

Q: Which is NOT one of Bandura's four processes of observational learning?
- Attention
- *Extinction
- Retention
- Motivation
> Extinction is not one of the four. Attention, retention and motivation are, and the fourth is reproduction.

Q: Token economies apply mainly:
- Classical conditioning
- Insight learning
- *Operant conditioning
- Sensory preconditioning
> Operant conditioning is right: tokens are rewards that follow behaviour. Classical conditioning links signals. Insight learning is sudden problem solving. Sensory preconditioning links two neutral signals.

Q: Sperling's partial report technique showed that sensory memory:
- *Holds a lot, but fades within about a second
- Lasts about 18 seconds without any rehearsal
- Holds about four items and lasts for minutes
- Codes information mainly by meaning, not form
> It holds a lot but fades within about a second. About 18 seconds fits short-term memory in the Petersons' study. About four items fits short-term capacity. Coding mainly by meaning fits long-term memory.

Q: The recency effect disappears after 30 seconds of counting because:
- Long-term memory is disrupted
- Of retroactive interference in long-term memory
- The first items were rehearsed more
- *Short-term memory is displaced by the distractor
> The counting displaces the last words from short-term memory. Long-term memory is not disrupted, since primacy stays. Interference in long-term memory would harm more than the last words. That the first items were rehearsed more explains primacy, not recency.

Q: In Baddeley's model, which component binds information into integrated episodes?
- Phonological loop
- Visuospatial sketchpad
- *Episodic buffer
- Central executive
> The episodic buffer joins the pieces into one scene. The phonological loop holds sounds. The visuospatial sketchpad holds pictures and places. The central executive directs and stores nothing.

Q: Riding a bicycle after years without practice relies on:
- Episodic memory
- *Procedural memory
- Semantic memory
- Sensory memory
> Procedural memory is right, because cycling is a skill. Episodic memory holds events. Semantic memory holds facts. Sensory memory lasts a second or so.

Q: Divers recalled more when tested in the same environment where they learned. This supports:
- *Encoding specificity
- Trace decay
- Levels of processing
- Retroactive interference
> Encoding specificity is right: the place was present at learning and serves as a hint. Trace decay is about time. Levels of processing is about depth of thinking. Retroactive interference is new learning disturbing old.

Q: Keeping to your old email password when typing into a new account is an example of:
- Retroactive interference
- Cue-dependent forgetting
- Repression
- *Proactive interference
> Proactive interference is right: the old password disturbs the new. Retroactive interference would be the new one disturbing the old. In cue-dependent forgetting a hint is missing. Repression is about threatening memories.
:::
`;
