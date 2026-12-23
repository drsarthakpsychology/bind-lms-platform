/* Module · Psychodynamics, Parts I and II (Starting and Beginner levels). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: the inner world

## 1.1 What "psychodynamic" means, and why it still matters [core][starting]
Neha, 27, works in a design firm in Pune. Her last three boyfriends all forgot her birthday, cancelled plans and left her messages unread. Each time she was hurt, and each time she chose the same kind of man again. "I know he is like the others," she says, "and still I feel at home with him." Why would a sensible person repeat what hurts her?

### Forces that push against each other
One answer says that part of Neha wants closeness, and another part is afraid of it. A man who never really looks at her is painful. He is also safe, because he will never see too much of her. She does not know that she is choosing this.

That is the psychodynamic way of thinking. **Psychodynamic** means that the mind holds forces that push against each other, mostly outside our awareness. "Dynamic" here means moving and pushing, as in physics. These forces shape what we feel, what we do and whom we love. A symptom, or a pattern that keeps repeating, is seen as the **visible end of an inner struggle**.

### Five ideas every school shares
Many people have added to this way of thinking, and they often disagree. Five ideas run through all of them. Look for each one in Neha.

1. **Much of mental life is [[unconscious = going on in the mind without the person knowing it]].** She feels the pull, and cannot say where it comes from.
2. **Feelings and wishes can conflict.** She wants closeness and she fears it.
3. **The mind protects itself.** Its protections are called [[defences = ways the mind keeps painful feelings out of awareness without deciding to]]. They help, and they cost something.
4. **The past lives on in the present.** Early relationships leave a pattern that we repeat with partners, bosses and helpers.
5. **The therapy relationship is a window.** How she treats her therapist shows the same pattern live, in the room.

The third idea has a topic of its own. If words such as denial or projection are new to you, start with [[the everyday defences -> defences/1.3]].

### One family, many schools
All these schools grew from the work of **Sigmund Freud**, a doctor in Vienna. Those who came after him kept the five ideas and changed the question. Tap each branch and ask: what does this school think a person needs most?

:::widget flow
{
  "title": "One family, many schools",
  "layout": "tree",
  "nodes": [
    { "id": "freud", "label": "Freud: drives and conflict", "detail": "The starting point: unconscious wishes, conflict between id, ego and superego, defences, dreams and the talking cure." },
    { "id": "ego", "label": "Ego psychology", "parent": "freud", "detail": "Anna Freud, Hartmann, Vaillant. Focus: how well the ego adapts, which defences it uses, how strong it is." },
    { "id": "obj", "label": "Object relations", "parent": "freud", "detail": "Klein, Winnicott, Bion, Kernberg. Focus: the inner world of relationships, splitting and integration." },
    { "id": "self", "label": "Self psychology", "parent": "freud", "detail": "Kohut. Focus: a fragile self that needs mirroring, idealising and twinship from others to grow." },
    { "id": "att", "label": "Attachment theory", "parent": "freud", "detail": "Bowlby, Ainsworth, Main, Fonagy. Focus: real early care, internal working models and mentalising." },
    { "id": "rel", "label": "Relational and intersubjective", "parent": "self", "detail": "Two minds in the room, co-creating what happens. The therapist is a participant, not only an observer." },
    { "id": "mbt", "label": "Mentalization-based work", "parent": "att", "detail": "Attachment research turned into a treatment for people whose feelings overwhelm their ability to think about minds." }
  ],
  "caption": "They disagree about what drives people, yet all keep the five shared ideas above."
}
:::

### When each idea arrived
It helps to have the order in your head, because each school answers a gap left by the one before. Notice that India was there early: **Girindrasekhar Bose** founded a psychoanalytic society in Calcutta in 1922.

:::widget timeline
{
  "prompt": "Put these landmarks of psychodynamic thought in the order they happened.",
  "events": [
    { "label": "Freud's book on dreams sets out the topographic model", "when": "1900" },
    { "label": "Girindrasekhar Bose founds the Indian Psychoanalytic Society in Calcutta", "when": "1922" },
    { "label": "Freud's structural model: id, ego and superego", "when": "1923" },
    { "label": "Anna Freud systematises the defence mechanisms", "when": "1936" },
    { "label": "Klein describes the paranoid-schizoid and depressive positions", "when": "1930s to 1946" },
    { "label": "Bowlby's attachment theory and Ainsworth's Strange Situation", "when": "1950s to 1970s" },
    { "label": "Kohut's self psychology", "when": "1971 to 1984" },
    { "label": "Mentalization-based treatment is tested in randomised trials", "when": "1999 onwards" }
  ],
  "why": "Freud's two models came first, with Bose working in parallel in India. Ego psychology and Kleinian object relations grew in the 1930s and 1940s; attachment research and self psychology followed; structured, tested treatments came last."
}
:::

### Psychodynamic is not the same as psychoanalysis
The two words are often mixed up, and you may be asked to tell them apart.

{compare}
| Psychoanalysis | Psychodynamic therapy |
|---|---|
| One intensive form | The whole wider family |
| Several sessions a week | Usually once a week |
| Often lying on a couch | Face to face |
| Goes on for years | Can be brief, with a set end |

So every psychoanalysis is psychodynamic, but most psychodynamic therapy is not psychoanalysis. A counsellor in a college can work psychodynamically without a couch anywhere in the building.

### What you would notice in a session
Suppose you listened to recordings of sessions without being told the method. Researchers have done this. Compared with [[CBT = a therapy that works on present thoughts and behaviour, with practice between sessions]], psychodynamic sessions spend more time on seven things:

- feelings, and putting them into words
- what the person avoids feeling or thinking
- themes and patterns that come back
- past experience
- relationships with other people
- the relationship with the therapist
- wishes, dreams and daydreams

Keep this list. It tells you what a study means when it says it tested "psychodynamic therapy".

### A pattern in the room
Here the fifth idea is at work. Before you choose, ask what Priya may be showing without saying it.

:::widget decide
{
  "scene": "Priya, 26, a bank officer in Indore, has missed two of her last four counselling sessions, each time messaging an apology an hour before. She says she is “too busy”. In the sessions she does attend, she talks about how her mother never had time for her.",
  "ask": "How would a psychodynamic counsellor first think about the missed sessions?",
  "choices": [
    { "label": "Treat it as a scheduling problem and offer a different time slot only", "verdict": "ok", "outcome": "The new slot helps for a while, then the missing starts again.", "why": "Practical fixes are sensible, but on their own they ignore the possible meaning of the behaviour." },
    { "label": "Wonder, gently and with her, whether the missing echoes being left by her mother, perhaps now with her doing the leaving", "verdict": "best", "outcome": "Priya goes quiet, then says, “Maybe I leave before you get tired of me.” The pattern becomes something you can both look at.", "why": "Behaviour towards the therapist often repeats old relationships. Naming it with curiosity, not blame, turns acting out into talking." },
    { "label": "Tell her firmly that her absences show resistance and she must commit or stop", "verdict": "harm", "outcome": "She feels judged, as she did at home, and drops out.", "why": "An interpretation delivered as a rebuke repeats the rejection she fears. Timing and tone matter as much as content." }
  ]
}
:::

Notice how the best answer is spoken. It is a gentle guess, made **with** her. A psychodynamic idea is never a verdict on someone.

:::safety When an inner meaning is not the first question
A new symptom needs a medical check first. Thoughts of suicide, violence at home, confusion or heavy use of alcohol or drugs need action the same day, with your senior. Look for the meaning of a missed session only after you know that the person is safe.
:::

:::recall
1. What does "psychodynamic" mean in one line? || Inner forces, mostly unconscious, push against each other and shape feelings, behaviour and relationships.
2. Name the five ideas common to psychodynamic schools. || Unconscious mental life, conflict, defence, the past repeating in the present, the therapy relationship as a window.
3. How does psychodynamic therapy differ from psychoanalysis? || Psychoanalysis is an intensive form (couch, several sessions weekly, years); psychodynamic therapy is the broader, usually weekly or brief, face-to-face family.
:::

:::mcq
Q: A therapist notices that a client talks about everything except her feelings about her recent divorce, and changes the subject when it comes up. Which feature of psychodynamic work is the therapist using?
- Setting homework to test her beliefs
- *Exploring attempts to avoid distressing feelings
- Giving advice to solve the problem
- Measuring symptoms at each session
> She notices what the client keeps away from, and that is exploring attempts to avoid distressing feelings. Setting homework to test beliefs belongs to CBT. Giving advice is not a psychodynamic aim. Measuring symptoms each session can be done in any therapy, and it is not what she is doing here.

Q: Neha says, "I know he is like the others, and still I feel at home with him." Which shared idea does this sentence show best?
- Symptoms come from a shortage of brain chemicals
- Behaviour changes only when it is rewarded by others
- *Early patterns repeat themselves in present relationships
- Talking about feelings always makes a person worse
> What feels like home is an old pattern, so early patterns repeating themselves in the present fits best. Nothing here is about brain chemicals. Rewards from others do not explain why she returns to men who hurt her. That talking makes a person worse is not a psychodynamic idea at all.
:::

## 1.2 Freud's maps of the mind, taken further [core][starting]
Freud drew two maps of the mind. The first sorts thoughts by how aware we are of them. The second sorts the mind by the jobs its parts do. If they are new to you, read [[Freud's basic map of the mind -> defences/1.2]] first. Here you see what the maps are **for**.

### Three depths of awareness
The first map is called the [[topographic model = Freud's map of the mind by depth: conscious, preconscious and unconscious]]. "Topographic" means that it describes places, like a map of hills and valleys. Tap each depth.

:::widget layers
{
  "title": "The topographic model as an iceberg",
  "shape": "iceberg",
  "layers": [
    { "label": "Conscious", "detail": "What you are aware of right now: this sentence, the chair you sit on, a passing worry. Small, like the tip of an iceberg." },
    { "label": "Preconscious", "detail": "Not in mind now but easy to bring up: your phone number, what you ate yesterday. Secondary process rules here, and a 'censor' at its border decides what may pass." },
    { "label": "Unconscious", "detail": "Wishes, fears and memories kept out of awareness because they cause anxiety. Primary process rules here. You see it only indirectly: in dreams, slips, symptoms and repeated patterns." }
  ],
  "caption": "In the later structural model, the id lies wholly below the water, while the ego and superego stretch across all three levels."
}
:::

The **preconscious** is easy to forget. What did you eat last night? You were not thinking of it, yet it came at once. That is preconscious. An unconscious wish does not come when you call it.

### Two ways of thinking
Each depth has its own way of thinking. Imagine that you want to scold your teacher. In a dream she turns into a crow and flies away. Awake, you think, "I will speak to her after class."

The dream uses **primary process**: thinking ruled by wishes. It has no clock and no "but that is impossible". It works in pictures, and one thing can stand for another. You see it in dreams, slips of the tongue, small children's play and sometimes in [[psychosis = losing touch with what is real, as with voices or fixed false beliefs]].

The plan for after class uses **secondary process**: logical, ordered thinking that can wait. You use it to plan and to solve problems.

### Two rules: pleasure and reality
Each kind of thinking follows a rule. The **pleasure principle** says: relief, now. A hungry baby screams at once. The **reality principle** says: relief, when it is safe and possible. You feel hungry in a lecture and wait for the bell.

Growing up means that the second rule slowly takes over from the first. It never takes over completely. That is why a tired adult can still eat a whole box of sweets at midnight.

### Dreams: the royal road
Freud called dreams "the royal road" to the unconscious. He separated two things. The **manifest content** is the dream as you remember it. The **latent content** is the wish hidden behind it. The **dream work** is the disguise that turns the second into the first. Follow it step by step.

:::widget flow
{
  "title": "How a hidden wish becomes the dream you remember",
  "layout": "chain",
  "nodes": [
    { "id": "lat", "label": "Latent content", "detail": "The hidden wish, often stirred by a 'day residue', something small that happened the day before." },
    { "id": "con", "label": "Condensation", "detail": "Several people, places or ideas are squeezed into one image." },
    { "id": "dis", "label": "Displacement", "detail": "The strong feeling is shifted onto something minor, so the dream feels oddly calm about what matters." },
    { "id": "sym", "label": "Symbolisation", "detail": "One thing stands for another, so the wish is shown in disguise." },
    { "id": "rev", "label": "Secondary revision", "detail": "On waking, the mind smooths the fragments into a story with a beginning and end." },
    { "id": "man", "label": "Manifest content", "detail": "The dream as told. Analysis works backwards, from this to the latent wish, through the dreamer's associations." }
  ],
  "edgeLabels": { "lat>con": "censored by", "rev>man": "remembered as" },
  "caption": "The dream work disguises the wish so that sleep can go on."
}
:::

:::mnemonic Dream work: "CDSS"
**C**ondensation, **D**isplacement, **S**ymbolisation, **S**econdary revision.
:::

### One dream, taken apart
Sameer, 23, dreams that his flatmate, his cousin and his father sit at one desk with one face. They are marking his exam paper. In the dream he worries only about a missing pen.

- Three people have become one figure: **condensation**.
- The fear is about the pen, not about being judged: **displacement**.
- An exam stands for being judged: **symbolisation**.
- When he tells it, it has a beginning, a middle and an end: **secondary revision**.

A therapist does not translate this from a dream dictionary. She asks Sameer what each part brings to his mind. Saying whatever comes, without choosing, is called [[free association = saying whatever comes to mind, without choosing or tidying it]].

### What sleep science says about dreams
Look at the picture for where the long, story-like dreams happen.

:::widget hypnogram
{
 "title": "Where vivid dreams happen",
 "caption": "Long, story-like dreams come mostly from REM sleep, and the REM periods grow longer towards morning, which is why the dream you remember is usually the last one. Modern research ties REM dreaming to memory and emotion processing; it does not settle whether a hidden wish is being disguised, so treat Freud's dream work as a clinical method, not a proven sleep mechanism."
}
:::

So a dream can be a good way to start talking about a feeling. It is not a coded message with one right answer.

### The ego has three masters
The second map is the [[structural model = Freud's map of the mind by job: id, ego and superego]]. The **id** wants. The **superego** judges, and holds up ideals. The **ego** has to run a life between them, and outer **reality** also makes demands. So the ego serves three masters: the id, the superego and reality. Who is speaking in each line?

:::widget sort
{
  "prompt": "Who is speaking? Sort each inner voice to the part of the mind it comes from.",
  "buckets": ["Id", "Ego", "Superego"],
  "items": [
    { "text": "“Eat the whole box of sweets now.”", "bucket": 0 },
    { "text": "“If I leave the sweets till after dinner, I can enjoy them without feeling sick.”", "bucket": 1 },
    { "text": "“Good girls don't eat sweets. You should be ashamed.”", "bucket": 2 },
    { "text": "“I'd love to shout at my boss. I'll say it calmly in tomorrow's review instead.”", "bucket": 1, "why": "Weighing the wish against reality and finding a workable path is the ego's job." },
    { "text": "“I want him to suffer the way I did.”", "bucket": 0 },
    { "text": "“A real son would never feel this way about his father.”", "bucket": 2 }
  ]
}
:::

Conflict between them is **normal**. Everyone has it every day. It becomes a problem only when the ego's way of settling it costs too much.

### A symptom as a compromise
When no clear solution can be found, the mind may settle for a deal. A **compromise formation** is a symptom or habit that does three things at once. It partly satisfies the wish, partly punishes it, and keeps it hidden.

:::example A compromise in a clinic in Kolkata
Ritu, 19, wants to study music. Her father insists on engineering. On the morning of the entrance exam her right hand goes weak, and she cannot write. The wish is met: no exam. The guilt is paid: she suffers. And nobody sees the rebellion, not even Ritu.
:::

:::safety Sudden weakness is a medical emergency first
A hand that suddenly goes weak can be a stroke, at any age. The person goes to hospital at once. Doctors diagnose a [[functional symptom = a real symptom that comes from how the nervous system is working, not from damage]] from positive signs on examination, never only because the story fits.
:::

### What has survived, and what has not
You will hear that Freud was a genius, and that he was a fraud. Neither helps you. Ask about each claim by itself. What do you expect to find on each side?

{lists}
| Held up well, in a broader form | Little or no support |
|---|---|
| Much of mental life is unconscious | Fixed psychosexual stages that shape character |
| Motives run side by side and can conflict | A universal Oedipus complex |
| Personality patterns begin in childhood | Every dream is a hidden wish |
| Inner pictures of people guide relationships | Sex and aggression as the only engines |

Use Freud as a **first map**, not as a set of facts.

:::deeper Is the laboratory's unconscious Freud's unconscious?
Experiments show that we remember, judge and want things without knowing it. A word shown too briefly to be seen can still change the next answer. People also reason towards the conclusion they prefer, and believe that they were being fair.

This is not quite what Freud meant. The unconscious of the laboratory is mostly just out of sight, like the working of an engine. Freud's unconscious is **kept** out of sight, because seeing it would hurt. That is called a dynamic unconscious. The first kind is well proven. The second is harder to test, and still argued about.
:::

:::recall
1. Contrast primary and secondary process. || Primary: wish-driven, timeless, images, no contradiction (dreams). Secondary: logical, ordered, realistic, can delay.
2. Name the four mechanisms of dream work. || Condensation, displacement, symbolisation, secondary revision.
3. What is a compromise formation? || A symptom or behaviour that partly expresses a forbidden wish, partly punishes it, and keeps it hidden.
4. What are the ego's three "masters"? || Id, superego and external reality.
:::

:::mcq
Q: In a dream, a woman's boss, her elder brother and her school principal merge into one stern figure. Which mechanism of dream work is this?
- Displacement
- *Condensation
- Secondary revision
- Sublimation
> Three people squeezed into one figure is condensation. Displacement would move a feeling from something important to something minor. Secondary revision tidies the dream into a story on waking. Sublimation is a defence, not a part of the dream work.

Q: Which statement about Freud's legacy is most accurate today?
- Every psychosexual stage has been proven in long-term studies that followed children into adult life
- *The idea that much mental life is unconscious is broadly supported, while many specific developmental claims are not
- Psychoanalysis has been shown to be the only effective therapy, so other talking treatments are second best
- The unconscious has been located in the brainstem, so his ideas can now be tested with brain scans
> That much of mental life is unconscious is broadly supported, while many of Freud's exact claims about development are not. The psychosexual stages have not been proven in long studies. Many therapies work, so psychoanalysis is not the only effective one. No one has found the unconscious in the brainstem.

Q: Ritu's hand goes weak on the exam morning, and doctors have found a functional cause. Which reading treats the weakness as a compromise formation?
- She is pretending to be weak, so that her father will feel sorry
- She has tired out her hand by practising the violin for too long
- She has learned from her friends that illness brings extra marks
- *She avoids the exam, suffers for it, and does not see her own anger
> Avoiding the exam meets the wish, suffering pays the guilt, and not seeing her anger keeps it hidden: the three parts of a compromise. Pretending would be deliberate, and this is not. Tiring out her hand would be a physical cause. Learning from friends describes a reward, with no hidden wish or guilt in it.
:::

## 1.3 Anxiety, conflict and the symptom [core][starting]
In the last section, Ritu's mind made a deal that she knew nothing about. What tells the mind that a deal is needed? Freud's later answer was: **anxiety**.

### Anxiety as an alarm
Think of a smoke alarm in a kitchen. It is loud and unpleasant, and it is not the fire. It tells you to act before the fire spreads.

**Signal anxiety** works in the same way. A forbidden wish or a painful memory begins to rise. The ego feels a small dose of anxiety and switches on a defence. If the defence works, the person notices almost nothing. If it fails, the alarm grows into open anxiety, or a symptom forms. Follow the steps.

:::widget flow
{
  "title": "Signal anxiety, step by step",
  "layout": "chain",
  "nodes": [
    { "id": "w", "label": "A wish or memory stirs", "detail": "For example, anger at a parent who is also loved, or grief that has never been felt." },
    { "id": "s", "label": "A small dose of anxiety", "detail": "The ego senses danger before the feeling arrives. This is the signal." },
    { "id": "d", "label": "A defence switches on", "detail": "Repression, reaction formation, intellectualisation or another defence pushes the wish back." },
    { "id": "ok", "label": "Calm, at a cost", "detail": "If the defence works, the person feels little. The cost may be rigidity, lost energy or narrowed living." },
    { "id": "sym", "label": "Or a symptom forms", "detail": "If the defence partly fails, a compromise appears: a phobia, a bodily symptom, a ritual. It hides the wish, expresses it a little and punishes it." }
  ],
  "caption": "Anxiety is not the problem in this model. It is the alarm that sets off the defence."
}
:::

:::deeper What Freud believed before
At first Freud thought that anxiety was blocked sexual energy that had "gone bad", almost like milk. In 1926 he turned the idea round. Anxiety does not come **from** the blocking. It comes first, and it **causes** the blocking. This second theory is the one still in use.
:::

### Six fears, from earliest to latest
If anxiety is an alarm, what is it an alarm **about**? Psychodynamic writers list six dangers. They run in rough order, from the fears of a baby to the fears of an older child with a conscience. Say each line aloud to yourself.

| Danger | In plain words | Often heard with |
|---|---|---|
| **Disintegration** | "I will fall apart" | Psychosis, severe trauma |
| **Persecution** | "Something bad will get me" | Paranoid states |
| **Separation** | "The person I need will leave" | Panic, clinging patterns |
| **Loss of love** | "They will stop loving me" | Depression, pleasing everyone |
| **Bodily harm** | "I will be damaged or punished" | Fear of performing and competing |
| **Superego guilt** | "I am bad, I deserve punishment" | Obsessional and depressive patterns |

The older name for the fifth is **castration anxiety**, because Freud linked it to a boy's fear of his father. An older name for the third is loss of the object. "Object" there means a person.

### The one question to carry with you
You do not need the table in the room. You need one question: **"What is this person most afraid would happen?"**

Two students both cannot sleep before a result. One says, "If I fail, my mother will not speak to me." The other says, "If I fail, everyone will see that I am rotten inside." The first fears losing love. The second fears guilt. The first needs to hear that the relationship can bear bad news. The second needs help with a harsh inner judge.

:::trap A list of fears is not a diagnosis
Panic can come from an overactive thyroid, a heart rhythm problem, too much caffeine or alcohol withdrawal. It can also be [[panic disorder -> anxiety/2.2]], which has its own tested treatments. Check these first. Then use the six fears to understand the person.
:::

### From a symptom to its conflict
Now put the pieces together. Work through Kabir one step at a time, and answer each question in your head before you open it.

:::widget worked
{
  "title": "From symptom to conflict: a man who can't stop checking emails",
  "steps": [
    { "q": "The surface: Kabir, 34, a project manager in Bengaluru, checks his work email until 2 am and panics if he misses a message. What does he say he fears?", "a": "That he will miss something and his manager will think he is careless." },
    { "q": "Look for the wish under the fear. What might he also want?", "a": "To rest, to say no, perhaps to be angry at how much is asked of him." },
    { "q": "What would make that wish dangerous for him?", "a": "His father, a strict government officer, praised only perfect results; anger or rest meant contempt. The danger is losing approval (loss of the object's love) and guilt (superego anxiety)." },
    { "q": "So what does the checking do?", "a": "It keeps the wish to rebel out of sight, keeps him safe from criticism, and punishes him with exhaustion. It is a compromise." }
  ],
  "yourTurn": [
    { "q": "Mrs Fernandes, 58, in Goa, has severe nausea every time her son's family visits, though she says she loves the visits. Suggest a possible conflict, using the same steps.", "a": "A possible wish: resentment at being taken for granted, or wanting her own space. The danger: an 'ungrateful' or 'bad mother' feeling (superego) and fear of losing the family's love. The nausea lets her withdraw without admitting the wish. Always rule out medical causes, and hold this as a hypothesis to explore, not a verdict." }
  ]
}
:::

You have just used the whole chain. A **wish** meets a **danger**, the danger raises **anxiety**, and a **defence** or a symptom settles it.

:::deeper A modern use: panic and hidden anger
One tested therapy for panic builds on this model. It looks at what happened in the hours before an attack. Often there was anger towards someone the person depends on, and the anger was never noticed. It feels dangerous, because it might drive that person away. Putting it into words takes away part of the alarm. You meet this therapy again among the brief therapies, later in this topic.
:::

:::recall
1. What does "signal anxiety" mean? || A small dose of anxiety warns the ego that a dangerous wish or memory is rising, and triggers a defence.
2. List the danger situations from earliest to latest. || Disintegration, persecution, separation, loss of love, bodily harm (castration), superego guilt.
3. What one question captures the use of this ladder? || What is this person most afraid would happen?
:::

:::mcq
Q: A young woman has panic attacks whenever her husband travels for work, and becomes clingy before each trip. Which danger best fits?
- Superego anxiety, fear of being a bad wife
- *Separation, fear of losing the person she needs
- Disintegration, fear of the self falling to pieces
- Castration, fear of being harmed or punished
> The attacks come when her husband leaves, so the danger is separation. Superego anxiety would sound like guilt: "I am bad." Disintegration would be a fear of falling to pieces, not of his going away. Castration anxiety is a fear of bodily harm or punishment.

Q: Imran, 20, prays again and again because "a decent person would not have had that thought". He is not afraid that anyone will leave or hurt him. Which danger is this?
- Persecution, because he fears that something outside will attack him
- *Superego guilt, because he fears that he is bad and must pay for it
- Separation, because he fears that someone he needs will go away
- Disintegration, because he fears that his mind will fall into pieces
> "A decent person would not" is the voice of a conscience, so this is superego guilt. Persecution would come from outside, and he fears no attacker. Separation is ruled out, because he does not fear that anyone will leave. Disintegration would be a fear of falling apart, which he does not mention.
:::

## 1.4 Attachment: the starting picture [core][starting]
One of the six fears was that the person I need will leave. Where does such a strong fear come from? A psychoanalyst called **John Bowlby** did not look for the answer in adults on a couch. He looked at real children who had been taken away from their parents, in hospitals and during the war.

### Why a baby needs one special person
At the time many people believed that a baby loves its mother because she feeds it. Bowlby disagreed. A baby cannot run or fight. It survives by keeping a stronger person close. So the need for a protecting person is a **built-in survival system**, like hunger. It is not a side effect of milk.

The lasting bond with that person is called [[attachment = the bond with a particular person whom we seek when we are afraid, tired or ill]].

### Secure base and safe haven
Watch a two-year-old in a park in Nagpur. She runs to the slide, looks back at her grandfather and runs on. A dog barks. She runs back, holds his leg, is patted, and goes off again. He is two things to her:

- a **secure base**: a safe place to explore **from**
- a **safe haven**: the place to run back **to** when she is frightened

:::widget flow
{
  "title": "The circle of security: base and haven",
  "layout": "cycle",
  "nodes": [
    { "id": "base", "label": "Secure base", "detail": "Feeling safe, the child moves away to explore, checking back now and then." },
    { "id": "explore", "label": "Explores", "detail": "Play, curiosity, learning. The attachment system is quiet." },
    { "id": "threat", "label": "Threat or tiredness", "detail": "A loud noise, a stranger, a fall. The attachment system switches on." },
    { "id": "haven", "label": "Safe haven", "detail": "The child returns to the caregiver for comfort." },
    { "id": "soothed", "label": "Comforted", "detail": "A sensitive response calms the child. Calm switches the attachment system off, and exploring can start again." }
  ],
  "caption": "Each turn of the circle teaches the child what to expect of others and of itself."
}
:::

Many people think that comfort makes a child clingy. The circle shows the opposite. A child who is comforted goes back to playing sooner.

### When the person goes away
What if the special person does not come back for weeks? Small children in hospital, in the days when parents could hardly visit, went through three stages:

1. **Protest**: the child cries, searches and is angry.
2. **Despair**: she goes quiet, eats little and grieves.
3. **Detachment**: she seems to have "settled". When her mother comes, she looks away.

The third stage fooled the nurses. It looked like recovery, and it was the opposite. This is one reason why parents may now stay with a small child in hospital.

### The map a child carries inside
After hundreds of small moments a child learns what to expect. Bowlby called this an **internal working model**: an inner picture of others and of oneself. "People come when I need them" is the picture of others. "I am worth coming for" is the picture of oneself.

Nobody decides to have such a model. It works like a habit. Go back to Neha, who chose men who did not answer. Her model may say that people do not come, and so a man who does not come feels like home. A model can also change when new relationships are different, and that includes a good therapy.

### Sensitivity, not perfection
**Mary Ainsworth** worked with Bowlby. She watched mothers and babies at home, first in **Uganda** and then in the American city of Baltimore. She looked for what makes a child secure. The best clue was **sensitivity**: noticing the baby's signals, reading them rightly, and answering soon and fittingly. Money did not decide it, and neither did breast or bottle.

Fittingly matters as much as soon. A tired baby who is given a toy has been answered quickly, and wrongly.

### A test with a door in it
How do you see a bond? You strain it a little. In the **Strange Situation** a child of about one year is in a playroom with the parent. A stranger comes in. The parent leaves and returns, twice. How long would you let each step last?

:::widget guess
{
  "prompt": "The Strange Situation is a series of short episodes of separation and reunion. How long does a standard episode last?",
  "min": 1,
  "max": 15,
  "unit": "minutes",
  "answer": [2, 4],
  "reveal": "About three minutes each, over eight episodes, cut short if the baby becomes too distressed. The key moments to watch are the two reunions.",
  "clinician": "Eight episodes of roughly three minutes; separation episodes are curtailed if the infant is highly distressed. Classification rests mainly on reunion behaviour (proximity seeking, contact maintaining, avoidance, resistance), not on how much the infant cries at separation."
}
:::

### Four patterns at the reunion
Now watch four babies. Look at the moment when the parent **comes back**, not at the moment of leaving.

:::widget strange
{
 "title": "Watch the reunions",
 "caption": "The secure baby protests, then is soothed and returns to play; the avoidant baby looks away; the ambivalent baby clings and resists at once; the disorganised baby freezes or approaches backwards. Notice that the leaving matters far less than the coming back."
}
:::

{rows}
| Pattern | What the baby does when the parent returns |
|---|---|
| **Secure** | Goes to the parent, is soothed, plays again |
| **Avoidant** | Looks or turns away, keeps busy |
| **Ambivalent** (also called resistant) | Clings and pushes away, is hard to soothe |
| **Disorganised** | Freezes, or approaches with the face turned away |

How these patterns fit with temperament and with later growth is told in [[attachment and temperament -> lifespan/2.4]].

### Calm is not the same as secure
:::trap Crying is not the test
A baby who does not cry when the mother leaves is not proved to be secure and confident. What counts is **what happens at the reunion**. An avoidant baby often looks calm while the heart is racing.
:::

:::widget decide
{
  "scene": "In a crèche in Chennai, 14-month-old Aarav barely looks up when his mother leaves. When she returns, he turns away and keeps playing with blocks, though his teacher says he is “very independent”.",
  "ask": "What is the best reading of this?",
  "choices": [
    { "label": "He is securely attached and unusually confident", "verdict": "harm", "outcome": "The team praises his independence and nobody looks at the relationship.", "why": "Ignoring the parent at reunion is the hallmark of avoidant attachment, not security. Calm behaviour can hide physiological stress." },
    { "label": "This looks like an avoidant pattern; it is worth understanding the care he gets, without blaming the mother", "verdict": "best", "outcome": "A gentle conversation shows his mother is depressed and has learned to keep him at a distance to cope. She is offered help.", "why": "Avoidance is a sensible adaptation to care that has felt unavailable. It points towards support, not judgment." },
    { "label": "Diagnose reactive attachment disorder", "verdict": "ok", "outcome": "The label is premature and frightens the family.", "why": "An attachment style is not a disorder. Reactive attachment disorder needs evidence of grossly insufficient care and a consistent pattern of not seeking comfort." }
  ]
}
:::

A pattern is a style, **not a disorder**. It describes one relationship, not the worth of a mother.

### Who is the special person in India?
In many Indian homes a child is held by a grandmother, an aunt, an older sister and a neighbour, all in one day. That is not a problem for attachment. A child can be secure with several people. So do not assume that it is the mother. Ask: "Who does she run to when she is hurt?"

:::deeper Does the picture look the same everywhere?
The Strange Situation has been used in many countries. In most groups, secure is the most common pattern. The insecure patterns differ. Some Japanese and Israeli kibbutz groups had more ambivalent babies, and some north German groups had more avoidant ones.

This may say something about the test itself. A Japanese baby who has almost never been apart from its mother finds the same three minutes far more frightening. Differences **within** one country were larger than differences between countries.
:::

:::recall
1. What is a secure base and a safe haven? || Secure base: a safe place to explore from. Safe haven: the place to return to when frightened.
2. Name Bowlby's three stages of response to prolonged separation. || Protest, despair, detachment.
3. What best predicted secure attachment in Ainsworth's work? || Caregiver sensitivity: noticing, reading and responding promptly and fittingly to the baby's signals.
4. In the Strange Situation, which moments matter most for classification? || The reunions.
:::

:::mcq
Q: Which statement about the Strange Situation is correct?
- An infant who does not cry at separation is classed as secure
- *Classification rests mainly on the infant's behaviour at reunion
- It is used to diagnose autism in the second year of life
- It was designed for adolescents and later used with infants
> What the child does when the parent comes back decides the pattern, so behaviour at reunion is right. A child who does not cry may be avoidant, not secure. The test does not diagnose autism. It was made for babies of about one year, not for adolescents.

Q: Zoya, 2, falls in the courtyard. She runs past her mother to her grandmother, is held, and goes back to play. What does this show best?
- She is avoidant, because she did not go to her mother
- She is disorganised, because she chose between two people
- She has lost her bond with her mother and needs assessment
- *She uses her grandmother as a safe haven, then explores again
> She ran to a trusted person when hurt and went back to play, so her grandmother is a safe haven. She did not avoid comfort, so she is not avoidant. Choosing one of two trusted people is not disorganised behaviour. Nothing here shows a lost bond, because a child can be secure with several people.
:::

## 1.5 Level check · Starting [core][starting]
Score 80% or more to open the Beginner level.

:::mcq
Q: Which idea is shared by almost all psychodynamic schools?
- Behaviour is controlled only by rewards and punishments
- *Much of mental life is outside awareness and can be in conflict
- Symptoms are caused only by a fault in brain chemistry
- The past has no effect on what a person feels in the present
> Unconscious mental life and inner conflict run through all the schools. Reward and punishment alone is the behaviourist view. Brain chemistry alone is a biological view. Every psychodynamic school says that the past does affect the present.

Q: Psychoanalysis differs from psychodynamic psychotherapy mainly in:
- Being based on learning theory, with practice between the sessions
- *Its intensity: several sessions a week, often on the couch, over years
- Never discussing the past, and staying with present problems only
- Being given only by psychiatrists, because it needs a medical degree
> Psychoanalysis is the intensive form: several sessions a week, often on a couch, for years. It is not based on learning theory. It talks about the past a great deal. It is not given only by psychiatrists, since psychologists and others train in it too.

Q: Thinking that is illogical, wish-driven and full of images, as in dreams, is called:
- Secondary process
- *Primary process
- Reality principle
- Sublimation
> Wish-driven thinking in images is primary process. Secondary process is logical and can wait. The reality principle is a rule about delaying relief, not a way of thinking. Sublimation is a defence.

Q: Which principle does the ego follow?
- Pleasure principle
- *Reality principle
- Nirvana principle
- Constancy of drives
> The ego waits until relief is safe and possible, and that is the reality principle. The pleasure principle is the rule of the id. The nirvana principle is about bringing tension down to nothing. Constancy of drives is not a principle that the ego follows.

Q: The dream as the dreamer remembers it is the:
- Latent content
- *Manifest content
- Day residue only
- Primary gain
> The dream as told is the manifest content. The latent content is the hidden wish behind it. The day residue is the small event of the day before that found its way in. Primary gain is the inner relief that a symptom brings.

Q: On waking, a man's dream becomes a tidy story with a beginning and end. This is:
- Condensation
- Symbolisation
- *Secondary revision
- Displacement in dreams
> Tidying the dream into a story on waking is secondary revision. Condensation joins several things into one. Symbolisation lets one thing stand for another. Displacement moves the feeling onto something minor.

Q: A symptom that partly expresses a wish, partly punishes it and keeps it hidden is a:
- Primary process
- *Compromise formation
- Transference
- Reaction formation only
> Part wish, part punishment, and hidden: that is a compromise formation. Primary process is a way of thinking. Transference is an old relationship repeated with the therapist. Reaction formation is showing the opposite of what one feels, which is only one defence.

Q: In Freud's later theory, anxiety is mainly:
- Dammed-up sexual energy
- *A signal that triggers defences
- Caused only by real danger
- A sign of psychosis
> In the later theory anxiety is a signal that switches on defences. Dammed-up sexual energy was the earlier theory. It is not caused only by real danger, because inner wishes also set it off. It is not a sign of psychosis.

Q: A man fears that if he relaxes he will be found to be bad and deserve punishment. The danger is:
- Separation
- Disintegration
- *Superego guilt
- Persecution from outside
> Fear of being bad and deserving punishment is superego guilt. Separation is the fear that someone will leave. Disintegration is the fear of falling apart. In persecution the danger comes from outside, and here it comes from within.

Q: Which person founded attachment theory?
- Melanie Klein
- *John Bowlby
- Heinz Kohut
- Albert Bandura
> John Bowlby founded attachment theory after watching children who had been separated from their parents. Melanie Klein worked on object relations. Heinz Kohut founded self psychology. Albert Bandura is known for learning by watching others.

Q: A two-year-old in hospital for a month first cries for his mother, then becomes listless, then seems to ignore her when she visits. This sequence is:
- Secure, avoidant, ambivalent
- *Protest, despair, detachment
- Oral, anal, phallic
- Denial, anger, bargaining
> First crying, then listless, then ignoring her: protest, despair, detachment. Secure, avoidant and ambivalent are patterns, not stages. Oral, anal and phallic are Freud's stages. Denial, anger and bargaining come from a model of facing death.

Q: In Ainsworth's work, the strongest predictor of a secure infant was:
- The family's income and level of education
- *Caregiver sensitivity to the infant's signals
- How early the infant walked and talked
- Breastfeeding instead of bottle feeding
> Caregiver sensitivity was the best clue to security. Income, early walking and the way of feeding did not decide it.

Q: A toddler ignores his mother when she returns in the Strange Situation but keeps playing. The most likely classification is:
- Secure
- *Avoidant
- Ambivalent (resistant)
- Normal for all toddlers
> Turning away at the reunion and playing on is the avoidant pattern. A secure child would greet the parent and be soothed. An ambivalent child would cling and push away. It is not simply what all toddlers do, since most of them go to the parent.

Q: An inner expectation such as "people come when I need them" is called:
- A defence mechanism
- *An internal working model
- A compromise formation
- A superego introject only
> A picture of what to expect from others is an internal working model. A defence mechanism keeps a feeling out of awareness. A compromise formation is a symptom. A superego introject would be a parent's voice of judgement taken inside.
:::

# Part II · Beginner: the schools and the room

## 2.1 Ego psychology: defences as adaptation [core][beginner]
In Part I the ego was a tired servant with three masters. After Freud, a group of analysts looked at that servant with more respect. They saw that the ego also copes, learns and adapts. Their school is called **ego psychology**. Its main question is not only "What is the conflict?" but **"How well is this person coping, and with which tools?"**

### Two people, one bad letter
Two men in Surat lose the same job on the same day. One is ashamed, tells his wife that night, and next week helps a friend with accounts while he looks for work. The other says that the company will collapse without him, drinks, and shouts at his son.

The loss is the same. The wish behind it, to be valued, is probably the same too. The difference lies in what each man's ego can do. This is why ego psychology is so useful in a clinic. It shows you **strengths**, and not only problems.

### Three people who built it
- **Anna Freud**, Sigmund's daughter, set out the defences in order in 1936. Before her they were scattered through her father's papers.
- **Heinz Hartmann** pointed out that much of the ego works without any conflict. Seeing, remembering, speaking and walking grow by themselves in an ordinary, good enough setting. He called this the **conflict-free sphere**.
- **George Vaillant** used a study that followed young Harvard men into old age. Those who used more mature defences had better health, work and relationships decades later.

Where this school stands in time, you can see again here.

:::widget link
{"home":"psychodynamics/1.1","kind":"timeline","note":"Ego psychology starts with Anna Freud's book of 1936. Object relations, self psychology and attachment research follow."}
:::

### Identification with the aggressor
Anna Freud also described defences that had no name before. The best known is **identification with the aggressor**: becoming like the person one is afraid of.

:::example Rohan in a Delhi school
Rohan, 12, was bullied for a year. In his new school he mocks smaller boys, in exactly the words that were used on him. By **becoming** the frightening one, he turns helpless fear into control. Punishment alone will not touch the fear underneath.
:::

She also described **altruistic surrender**: giving up one's own wish and living it through someone else. A woman who "never cared about clothes" spends her days making her sister beautiful.

### Eight jobs of the ego
"Ego strength" sounds vague. It becomes clear when you split it into jobs, the [[ego functions = the separate jobs the ego does, such as judging, controlling impulses and testing what is real]]. For the first four, ask yourself:

| Job | Your question |
|---|---|
| **Reality testing** | Can she tell fears inside from facts outside? |
| **Judgement** | Does she foresee what will follow? |
| **Control of impulses and feelings** | Can she feel strongly without acting on it? |
| **Object relations** | Are her relationships steady, with people seen as whole? |

The last word has a school of its own, which comes next. The other four jobs are about thinking and holding together:

| Job | Your question |
|---|---|
| **Thought processes** | Does thinking stay ordered under stress? |
| **Defensive functioning** | Which defences, how mature, how flexible? |
| **Mastery and competence** | Can she get things done? |
| **Synthetic function** | Can she hold opposite sides of herself together? |

### What ego strength decides
This is not only theory. It helps to choose the kind of help. A person with steady reality testing and good control can use a therapy that stirs up painful feelings. A person who loses touch with reality, acts at once on impulse, or has only stormy relationships first needs a **supportive** therapy, with more structure and less digging.

Think of a house. Before you open up a wall, you check whether the roof is standing on it.

### The seven-level defence ladder
You may know four levels of defence, from psychotic to mature. They are explained in [[Vaillant's four levels -> defences/2.1]]. Researchers use a finer ladder with seven steps, taken from an appendix of DSM-IV. Tap from the top down. Watch how each step bends reality a little more.

:::widget layers
{
  "title": "The seven-level defence ladder, most adaptive at the top",
  "shape": "stack",
  "layers": [
    { "label": "1 · High adaptive", "detail": "Anticipation, affiliation, altruism, humour, self-assertion, self-observation, sublimation, suppression. Feelings stay in awareness and are handled well." },
    { "label": "2 · Mental inhibitions (compromise)", "detail": "Displacement, dissociation, intellectualisation, isolation of affect, reaction formation, repression, undoing. Ideas or feelings are kept out of awareness." },
    { "label": "3 · Minor image-distorting", "detail": "Devaluation, idealisation, omnipotence. Self-esteem is propped up by bending the picture of self or others a little." },
    { "label": "4 · Disavowal", "detail": "Denial, projection, rationalisation. Unpleasant facts, impulses or responsibility are kept out." },
    { "label": "5 · Major image-distorting", "detail": "Splitting of self or others, projective identification, autistic fantasy. Gross distortion of self and others." },
    { "label": "6 · Action", "detail": "Acting out, apathetic withdrawal, help-rejecting complaining, passive aggression. Stress is dealt with by doing or withdrawing, not by thinking and feeling." },
    { "label": "7 · Defensive dysregulation", "detail": "Delusional projection, psychotic denial, psychotic distortion. The defence breaks with shared reality." }
  ],
  "caption": "Read the overall level, not single defences: everyone uses lower rungs under enough stress."
}
:::

You need not learn every name. See the main point: **defences come in clusters**, and the usual level tells you how a person copes.

### Placing a defence on the ladder
Try it. Ask of each one: does the feeling stay in view, is it kept out, or is the world itself bent?

:::widget sort
{
  "prompt": "Place each defence on the coping ladder: more adaptive, middle, or most distorting.",
  "buckets": ["High adaptive", "Middle (inhibitions, disavowal)", "Most distorting (image-distorting, action, psychotic)"],
  "items": [
    { "text": "Anticipation: rehearsing a hard conversation with a parent", "bucket": 0 },
    { "text": "Intellectualisation: discussing a cancer diagnosis only in statistics", "bucket": 1 },
    { "text": "Splitting: one nurse is an angel, another a monster, and it flips", "bucket": 2 },
    { "text": "Affiliation: turning to friends for support and saying so", "bucket": 0, "why": "Seeking help while owning the feeling is high adaptive." },
    { "text": "Rationalisation: “I didn't get the job because the panel was biased”", "bucket": 1 },
    { "text": "Help-rejecting complaining: asks for advice and dismisses every suggestion", "bucket": 2, "why": "An action-level defence: hostility is expressed through the helper's frustration." },
    { "text": "Psychotic denial: insists a dead son is alive and will return for dinner", "bucket": 2 }
  ]
}
:::

Everyone goes down a few steps under heavy stress. A good student may refuse to believe a failed result for an hour. Look at where a person usually stands.

:::deeper Can you measure a defence?
Trained raters can read the written record of a session and mark each defence. The tool is called the Defense Mechanism Rating Scales. It gives one overall number, which tends to rise when a therapy goes well, together with relief of symptoms.

Two cautions. Vaillant's men were privileged, white and American, so his results may not hold for everyone. And his study only watched. It cannot prove that mature defences **caused** the better lives.
:::

### One excuse, two traditions
Social psychology met the same thing by another road. Look at this manager. What will he tell himself tonight?

:::widget dissonance
{
 "belief": "I am a fair and honest manager.",
 "behaviour": "I gave the promotion to my nephew over a stronger candidate.",
 "title": "Rationalisation seen from two traditions",
 "caption": "Social psychology calls the easy route, 'He will be more loyal, and the other one would have left anyway', dissonance reduction. Ego psychology calls the same move rationalisation, a disavowal-level defence. The difference is mainly about awareness: dissonance research shows it in ordinary people in the lab, while the defence idea adds that the motive is kept out of awareness."
}
:::

The laboratory side of this story is in [[cognitive dissonance -> social/2.1]].

:::recall
1. What shift did ego psychology make? || From the id and conflict to the ego as the organ of adaptation and coping.
2. What is Hartmann's conflict-free sphere? || Ego functions such as perception, memory, language and motor skill that develop without conflict.
3. What did Vaillant's adult development study find about mature defences? || They predicted better health, work and relationships later in life.
4. Name five ego functions. || Reality testing, judgement, impulse and affect regulation, object relations, thought processes (also defensive functioning, mastery, synthetic function).
5. What is identification with the aggressor? || Becoming like the frightening person to turn passive fear into active control (Anna Freud).
:::

:::mcq
Q: A patient's ability to tell her inner fears from what is actually happening outside is assessed as:
- Synthetic function
- *Reality testing
- Sublimation
- Mastery
> Telling inner fears from outer facts is reality testing. The synthetic function holds opposite sides of the self together. Sublimation is a mature defence. Mastery is the ability to get things done.

Q: A man asks his therapist for advice every week and rejects every idea, while complaining nothing helps. On the defensive functioning ladder this is:
- High adaptive
- Mental inhibition
- *Action level
- Psychotic level
> Asking for help and rejecting all of it is help-rejecting complaining, a defence at the action level. A high adaptive defence would keep the feeling in view and use the help. Mental inhibition would keep the anger out of awareness without the weekly battle. At the psychotic level he would lose touch with reality, and he has not.

Q: After failing an interview, Lata cries, calls a friend, says "I am hurt and I need company", and goes for a walk with her. Which level of the ladder is this?
- *High adaptive, because the feeling stays in view and she reaches out
- Disavowal, because she puts the blame for the failure on other people
- Action, because she does something instead of feeling the hurt inside
- Mental inhibition, because she keeps the hurt out of her awareness
> She owns the hurt and asks for company, which is affiliation, a high adaptive defence. In disavowal she would deny it or blame others, and she does neither. At the action level, doing takes the place of feeling, and she feels it fully. In mental inhibition the hurt would be out of awareness, and she names it aloud.
:::

## 2.2 Object relations: Klein, Winnicott and Kernberg [core][beginner]
Ego psychology asked how a person copes. The next school asked a different question: **who is living in this person's mind?** We all carry inner pictures of people. A strict teacher from class five may still speak in your head when you make a mistake.

### What "object" means
In this school an **object** is a person, or the inner picture of a person, towards whom we have feelings. The word is unlucky. It has nothing to do with things.

**Object relations** theory says that the mind is built out of inner **relationships**. Each has three parts: a picture of me, a picture of the other, and a feeling that joins them. For example: a small me, a cold mother, and fear. When something today resembles it, the whole set wakes up at once.

### What changed from Freud
Read the two columns side by side. The engine changes, from wishes that press for release to the need for people.

:::widget compare
{
  "title": "Freud's drive model versus object relations",
  "a": {
    "label": "Classical drive model (Freud)",
    "points": ["The engine of the mind is drives: sex and aggression seeking discharge", "Other people matter as targets of drives ('objects')", "Conflict is between wish, conscience and reality", "Key developmental moment: the Oedipal phase, around 3 to 6", "The analyst is a neutral screen; transference shows displaced wishes"],
    "summary": "Symptoms are compromises between forbidden wishes and the forces against them."
  },
  "b": {
    "label": "Object relations (Klein, Winnicott, Fairbairn, Kernberg)",
    "points": ["The engine of the mind is the need for relationships", "Inner pictures of self and others, linked by feeling, make up the mind", "Conflict is between loving and hating the same person, and between split images", "Key developmental moments: the first years, splitting and integration", "The therapist's own feelings (countertransference) are central data"],
    "summary": "Symptoms come from the inner world of relationships we carry and repeat."
  },
  "caption": "Most clinicians today use both: what a person wishes, and with whom they keep repeating it."
}
:::

### Melanie Klein: an inner theatre
**Melanie Klein** worked with very young children through play. She believed that from the beginning a baby has raw inner stories about good and bad. She called them **unconscious phantasy**, with "ph" to set them apart from daydreams.

For a baby, she said, there is a "good breast" that feeds and a "bad breast" that does not come. The baby does not yet know that both belong to one mother. Out of this Klein built two **positions**, which are ways of experiencing people.

### Two positions
{compare}
| Paranoid-schizoid position | Depressive position |
|---|---|
| People are all good or all bad | One person is both good and bad |
| "Something bad will attack me" | "I have hurt someone I love" |
| Splitting keeps the two apart | Guilt, concern and the wish to repair |

Keeping the good and the bad apart is **splitting**. The wish to make good again is **reparation**. "Depressive" does not mean ill here. It means able to feel sorry. It is the more grown-up of the two.

Klein said **position**, not stage. A stage is passed once. Between positions we move back and forth all our lives.

:::analogy The two positions on a bad day
You wait for a friend who is late. In the first position: "She doesn't care. She has always been selfish." In the second: "I am upset that she is late, and she is also the one who sat with me in hospital." Same friend, same evening. One view splits, the other holds both.
:::

Klein also wrote about **envy**. Jealousy fears losing someone to a third person. Envy attacks a good thing **because** it is good and not mine. Its opposite is gratitude.

### Feelings that land in someone else
In simple **projection** I see my own feeling in you. **Projective identification** goes one step further. I treat you in such a way that you begin to **feel** it. A man who is boiling says, "Why are you so angry with me?" again and again, until you are.

It is used in three ways. Look at what each would do to you as the listener.

| Use | What happens in the room |
|---|---|
| **Communication** | She says that she is "fine", and you feel hopeless. She has no words for it |
| **Evacuation** | He seethes, and gets rid of it by accusing you of anger |
| **Control** | You find yourself being harsh with someone who expects harshness |

Your feeling may be a clue. It may also be your own bad day. How to tell them apart comes in [[working with your own feelings -> psychodynamics/2.5]].

### Bion: holding a feeling until it can be thought
**Wilfred Bion** asked what a good mother does with a screaming baby. She takes the terror in, stays calm enough to think, and gives it back in a form that can be borne: "You are hungry. It is coming." He called this **container and contained**. Follow the circle, and then think of a frightened patient instead of a baby.

:::widget flow
{
  "title": "Containment: how raw distress becomes thinkable",
  "layout": "cycle",
  "nodes": [
    { "id": "raw", "label": "Raw distress", "detail": "The infant (or patient) has a feeling too big to think about: terror, rage, nameless dread." },
    { "id": "in", "label": "Put into the carer", "detail": "Through crying, or through projective identification, the carer is made to feel some of it." },
    { "id": "dig", "label": "Carer digests it", "detail": "The carer stays calm enough to feel it, think about it and give it meaning. Bion called this the alpha function." },
    { "id": "back", "label": "Returned bearable", "detail": "A soothing voice, a named feeling: 'You're frightened because I went out of the room.'" },
    { "id": "own", "label": "Capacity taken in", "detail": "Over many rounds, the child takes in the ability to hold and think about its own feelings." }
  ],
  "caption": "When the carer cannot contain, the feeling comes back worse, as Bion put it, as 'nameless dread'."
}
:::

Much of therapy is this. You do not take the feeling away. You help it become small enough to think about.

### Winnicott: good enough is enough
**Donald Winnicott** was a children's doctor before he was an analyst. His ideas are warm and practical.

- "**There is no such thing as a baby.**" There is only a baby together with someone who cares for it.
- The **good-enough mother** fits the baby closely at first. Later she fails in small ways that can be borne, and the child grows through them. Perfect care would leave nothing to learn.
- The **holding environment** is the arms, the routine and the calm that make a baby feel in one piece. Therapy offers the same with a fixed time, a fixed place and a steady person.

### Winnicott: the blanket and the false self
- A **transitional object** is the blanket or teddy that is neither fully "me" nor fully "not me". It helps the child bear being apart, and it is where play begins.
- The **capacity to be alone** is learned, oddly, by being alone **while someone safe is near**.
- When a child has to please in order to be loved, a **false self** grows. It smiles, obeys and scores well. The **true self**, which is spontaneous, hides behind it.

You will meet the false self often. "I did medicine because Papa wanted it. Everyone is proud. I don't know what I like."

### When you turn from angel to monster
Now use splitting in the room. Which reply helps Sneha to hold both pictures of you at once?

:::widget decide
{
  "scene": "Sneha, 30, a teacher in Hyderabad, tells you at the first session that you are “the first person who has ever really understood me”. Three weeks later, after you reschedule one session, she messages: “You're just like all the others. You never cared.”",
  "ask": "What is the most useful way to understand and respond?",
  "choices": [
    { "label": "Apologise at length and promise never to reschedule again", "verdict": "ok", "outcome": "She calms down, but the next small frustration brings the same storm.", "why": "Reassurance soothes for a moment but does not help her hold both views of you at once." },
    { "label": "See splitting: you were all good, now all bad. Stay steady, acknowledge her hurt, and later help her notice that both feelings are about the same person", "verdict": "best", "outcome": "Over months she starts to say, “I'm furious with you, and I know you're still on my side.”", "why": "Surviving the attack without retaliating or collapsing, and helping her integrate, is the Kleinian move from paranoid-schizoid towards depressive functioning." },
    { "label": "Tell her she is being manipulative and you will not tolerate it", "verdict": "harm", "outcome": "She feels confirmed that people turn on her and leaves therapy.", "why": "Retaliation acts out the countertransference and repeats the rejection she expects." }
  ]
}
:::

Notice that the helpful therapist did two things. She **stayed**, and she did not hit back. When a relationship survives anger, a person learns that anger does not destroy it.

### Kernberg: how is this personality built?
**Otto Kernberg** joined ego psychology with object relations. He asked three questions about any patient, whatever the diagnosis. Does she have a steady sense of who she is? Which defences does she use? Does she know what is real?

| | Neurotic | Borderline | Psychotic |
|---|---|---|---|
| **Identity** | Steady | Diffuse | Diffuse |
| **Defences** | Repression and its relatives | Splitting and its relatives | Splitting and its relatives |
| **Reality testing** | Intact | Intact, may slip under stress | Lost |

[[Identity diffusion = no steady picture of oneself or of others, so that both keep changing]] is the sign of the middle level. The last row separates the middle from the right.

:::trap Borderline organisation is wider than borderline personality disorder
Kernberg's **borderline organisation** is a broad band. It includes many people with narcissistic, antisocial or paranoid personalities. **Borderline personality disorder** is one diagnosis with its own criteria. Read about it in [[borderline personality in plain words -> personality/1.3]].
:::

:::deeper Do babies really think like this?
Nobody can ask a newborn. Klein's account of the first months cannot be tested, and few researchers accept it as a fact about babies. Her positions are best used as a description of how **adults** see people when they are calm and when they are frightened.

Kernberg's three questions have been turned into a structured interview that can be scored. ICD-11 and the alternative model in DSM-5-TR now rate how severe a personality problem is by looking at the self and at relationships. That way of thinking owes much to this school.
:::

:::recall
1. What does "object" mean in object relations? || A person, or the inner representation of a person, who is the target of feeling.
2. Contrast the paranoid-schizoid and depressive positions. || Splitting into all-good and all-bad with fear of attack, versus seeing the whole person with guilt, concern and reparation.
3. Give the three uses of projective identification. || Communication, evacuation, control.
4. What did Bion mean by containment? || Taking in raw distress, digesting it and returning it in bearable form.
5. Define Winnicott's false self. || A compliant self built to please the environment, hiding the spontaneous true self.
6. Name Kernberg's three levels and how reality testing differs. || Neurotic (intact), borderline (intact, may lapse under stress), psychotic (lost).
:::

:::mcq
Q: A child carries a frayed blanket everywhere and cannot sleep without it. In Winnicott's terms this is:
- A false self object
- *A transitional object
- Splitting of objects
- A selfobject failure
> The blanket is neither fully "me" nor fully "not me", so it is a transitional object. A false self is a way of pleasing others, not a thing. Splitting keeps good and bad apart. A selfobject failure is Kohut's term for care that let the self down.

Q: A patient has an unstable sense of who she is, uses splitting, but knows clearly what is real. Kernberg would place her in:
- Neurotic organisation
- *Borderline organisation
- Psychotic organisation
- Normal organisation
> An unsteady identity with splitting, while she knows what is real, is borderline organisation. In neurotic organisation her sense of herself would be steady. In psychotic organisation reality testing would be lost. Normal organisation would show neither splitting nor an unstable self.

Q: After a session, a therapist feels unusually hopeless and heavy, though the patient said she was "fine". The most useful Kleinian idea is:
- Sublimation of the therapist's own low mood
- *Projective identification used as communication
- Reaction formation against her own boredom
- Secondary gain from staying in the sick role
> She may be feeling what the patient cannot say, which is projective identification used as communication. Sublimation turns a wish into something useful. Reaction formation shows the opposite of a feeling. Secondary gain is a benefit of being ill.

Q: Rekha says, "I was so angry with my mother, and then I saw how tired she looked. I made her tea." In Klein's terms, what has just happened?
- She has split her mother into one good and one bad person
- She has put her own anger into her mother to be rid of it
- *She has seen one whole person, felt concern and tried to repair
- She has envied her mother, and tried to spoil what is good in her
> She holds the anger and the love for one person and makes tea, so this is concern and reparation, the depressive position. Splitting would keep the good and the bad mother apart. Putting the anger into her mother would be projective identification. Envy would attack what is good, and she takes care of it.
:::

## 2.3 Self psychology: Kohut [core][beginner]
In the last section problems came from love and hate that could not be joined. **Heinz Kohut**, working in Chicago, met patients who did not fit. They were often successful, proud and hard to like. Behind the pride they were **fragile, easily deflated and hungry to be noticed**. They did not seem to be hiding a forbidden wish. Something in them seemed not to have been built.

### Borrowing strength from another person
Watch a small boy who has just drawn a sun. He does not look at the drawing. He looks at your **face**. If your face lights up, he feels wonderful. He cannot make that feeling alone yet. He borrows it from you.

Kohut gave this borrowed help a name. A **selfobject** is another person whom we experience as a part of ourselves, because that person does a job which our own self cannot yet do. The need becomes quieter as we grow, but it never ends. You also feel better when a friend nods as you speak.

### Three things a self needs
Kohut named three such needs. Read across each row: the need, what grows from it, and what happens when it is not met.

| Need | If it goes right | If it fails |
|---|---|---|
| **Mirroring**: a face that says "you are wonderful" | Healthy ambition, self-respect | Craving praise |
| **Idealising**: someone calm and strong to look up to | Values, able to soothe oneself | Always seeking a guru |
| **Twinship**: someone "like me" | Belonging | Feeling like an alien |

The third is also called the **alter ego** need. Alter ego means "another I".

### How a fragile self sounds
:::sounds Three voices, three needs
- "My manager didn't mention my name in the meeting. I felt that I had disappeared. I couldn't work for the rest of the day."
- "When I am near Guruji I am calm. Then I saw him lose his temper, and I could not get out of bed for a week."
- "Everyone else seems to know how to be a person. I feel I am from another planet."
:::

The first needs mirroring, the second idealising, the third twinship. When a fragile self is slighted it may feel scattered or empty. Kohut called this **fragmentation**. It may also explode. That fury of a wounded self is **narcissistic rage**.

### Growing through small failures
No parent mirrors a child all day. Is that a harm? Not if the failures are small and are put right. The child is upset, is met again, and has learned to manage a little by itself. Kohut called such failures **optimal frustration**.

Bit by bit the child takes the job over: "I can calm myself." "I know that my drawing is good." He called this **transmuting internalisation**. Transmuting means changing: the borrowed thing becomes your own. If failures are large, or nobody repairs them, the self stays dependent on praise from outside.

### Rupture and repair in therapy
The same thing happens in therapy. You will come late one day, or miss what mattered. Follow what can happen next.

:::widget flow
{
  "title": "Rupture and repair in self psychology",
  "layout": "cycle",
  "nodes": [
    { "id": "tie", "label": "Selfobject tie", "detail": "The patient feels mirrored or steadied by the therapist, often without saying so." },
    { "id": "fail", "label": "Empathic failure", "detail": "A late start, a missed cue, a holiday. Small, inevitable failures." },
    { "id": "frag", "label": "Fragmentation or rage", "detail": "The self feels scattered, empty or furious. Symptoms may flare." },
    { "id": "rec", "label": "Failure recognised", "detail": "The therapist names their part and the meaning it had, without defending or blaming." },
    { "id": "rep", "label": "Repair", "detail": "The tie is restored, and the old wound behind the reaction can be understood." },
    { "id": "int", "label": "Function taken in", "detail": "Transmuting internalisation: a little more self-soothing and self-valuing now belongs to the patient." }
  ],
  "caption": "Kohut saw these small, repaired breaks as the engine of change, not as mistakes to avoid at all costs."
}
:::

So a small break is not only an accident. Handled well, it is where the change happens.

:::deeper Is there evidence for repair?
Yes, for this part. Studies across many kinds of therapy find that when a strain in the relationship is noticed and repaired, clients do better. That supports what Kohut told therapists to **do**. It does not prove his story about how a self develops in childhood.

Later schools went further. They say that therapist and patient create together whatever happens in the room. These are called relational or intersubjective schools.
:::

### Kohut and Kernberg disagree
Both men wrote about people who seem to think too much of themselves. They saw the same behaviour and read it in opposite ways.

{compare}
| Question | Kohut | Kernberg |
|---|---|---|
| What is it? | Growth that stopped early | A defence |
| Against what? | Nothing: a need was never met | Envy and rage |
| What do I do? | Understand, let trust grow | Point out the contempt, interpret it |
| After a rupture? | "I let you down" | "You are attacking what I give" |

In practice many therapists begin nearer to Kohut and move towards Kernberg when the alliance can bear it.

### Who would say it?
Test yourself. Listen for need or for defence.

:::widget sort
{
  "prompt": "Which theorist would say it? Kohut or Kernberg.",
  "buckets": ["Kohut (self psychology)", "Kernberg (object relations)"],
  "items": [
    { "text": "His grandiosity is a leftover healthy need that was never mirrored", "bucket": 0 },
    { "text": "His contempt for others protects him from envy of what they have", "bucket": 1 },
    { "text": "When she raged after I was late, I first acknowledged that I had let her down", "bucket": 0, "why": "Empathic failure, then repair: Kohut's sequence." },
    { "text": "I need to point out how she devalues me, and the aggression in it", "bucket": 1 },
    { "text": "Let the idealising transference develop; don't interpret it too early", "bucket": 0 },
    { "text": "The grandiose self is a pathological fusion of real, ideal and fantasied selves", "bucket": 1 }
  ]
}
:::

### Five minutes late
Vikram is a grown man and a surgeon. Look past the anger. What did five minutes say to him?

:::widget decide
{
  "scene": "Vikram, 38, a successful surgeon in Mumbai, comes in furious. You arrived five minutes late. “If this is how you value my time, I'm not sure what we're doing here.” He has told you before that his father only noticed his exam rankings.",
  "ask": "Thinking like a self psychologist, what is the first move?",
  "choices": [
    { "label": "Explain that five minutes is minor and he is overreacting", "verdict": "harm", "outcome": "He feels dismissed exactly as with his father. The session turns cold.", "why": "Correcting the reaction repeats the empathic failure instead of repairing it." },
    { "label": "Acknowledge you were late and that it seemed to say he doesn't matter here; ask what that was like for him", "verdict": "best", "outcome": "His anger softens. He talks about waiting outside his father's study as a boy.", "why": "Recognising the empathic break and its meaning repairs the selfobject tie and opens the old wound to understanding." },
    { "label": "Stay silent and wait to see what comes up", "verdict": "ok", "outcome": "He fills the silence with more complaints and leaves feeling unseen.", "why": "Silence has a place, but a fragile self after a rupture usually needs active recognition first." }
  ]
}
:::

You do not have to agree that it was terrible. You only have to see what it **meant** to him. The diagnosis of narcissistic personality disorder is a separate matter, explained in [[Cluster B -> personality/2.3]].

:::recall
1. What is a selfobject? || Another person experienced as part of the self, performing a function the self cannot yet do alone.
2. Name Kohut's three selfobject needs. || Mirroring, idealising, twinship (alter ego).
3. What is transmuting internalisation? || Gradually taking over a selfobject function after small, repaired failures.
4. How do Kohut and Kernberg differ on narcissism? || Kohut: developmental arrest from unmet needs, treated with empathy. Kernberg: defensive structure against envy and rage, treated with confrontation and interpretation.
:::

:::mcq
Q: A young man feels he does not belong anywhere and is "from another planet". In Kohut's terms, the unmet need is:
- Mirroring
- Idealising
- *Twinship
- Containment
> Feeling like someone from another planet is an unmet need for likeness, which is twinship. Unmet mirroring would sound like a craving for praise. Unmet idealising would be a search for someone strong. Containment is Bion's word, not one of Kohut's needs.

Q: After a session ends early, a patient becomes enraged and says she feels "in pieces". Kohut would call this:
- A depressive position, with guilt and concern for the therapist
- *Fragmentation and narcissistic rage after an empathic failure
- Reaction formation against her loving feelings for the therapist
- An oral fixation that began with early feeding difficulties
> A self that falls "in pieces" and rages after a small break shows fragmentation and narcissistic rage after an empathic failure. The depressive position is Klein's, and it brings concern. Reaction formation would hide the anger under sweetness. An oral fixation is a Freudian idea about early feeding.

Q: Mohit, 25, was let down by a teacher he adored, and now he cannot settle to any work. "Without someone great to follow, I am nothing." Which selfobject need is speaking?
- Mirroring, the need to be admired by a warm and attentive face
- *Idealising, the need to lean on someone who is calm and strong
- Twinship, the need to be close to another person who is like him
- Holding, the need for a fixed time, a safe place and a routine
> He needs a strong figure to look up to, and that is idealising. Mirroring would be a wish that the teacher admired him. Twinship would be a wish for someone similar. Holding is Winnicott's idea, not one of Kohut's three needs.
:::

## 2.4 Attachment in depth: from infants to adults [core][beginner]
In Part I you watched one-year-olds at a door. What happened to them later? Researchers followed some of them for decades, and also turned round and studied their parents. The surprise was this: how a parent **talks** about childhood tells you something about the baby.

### The babies who did not fit
Two researchers, **Mary Main and Judith Solomon**, looked again at films of babies whom nobody could classify. When the parent came back, some froze. Some walked towards the parent with the head turned away. Some fell to the floor.

These babies had no plan at all, so the pattern was called **disorganised**. How can that happen? Think of the smoke alarm again. Danger tells a baby to run **to** the parent. If the parent is what frightens it, the alarm says run away and run back at the same time. The parent may be frightening, or may be frightened, for example by an old loss that has never healed.

### What disorganised does and does not mean
As a group, these children have more difficulty later with strong feelings, with aggression and with [[dissociation = feeling cut off from one's feelings, body, memory or surroundings]]. But this is a tendency in groups. It does not tell you what will happen to one child.

:::safety Two mistakes to avoid
Do not conclude from this pattern that a child is being abused. Many of these children have never been harmed. And do not ignore signs of harm because "it is only attachment". Injuries, fear of going home, or a child's own words need [[child protection -> child/2.7]] steps, with your senior, the same day.
:::

### An interview about childhood
How do you measure attachment in an adult? You cannot send her out of a playroom. The **Adult Attachment Interview** (AAI) asks about childhood instead: "Give me five words for your relationship with your mother." Then, for each word, "Can you remember a time that shows this?"

Here is the clever part. The score does **not** depend on what happened. It depends on **how coherently** the person can tell it. A hard childhood told clearly counts as secure. A "perfect" childhood without one memory does not.

### Four ways of telling the story
Each way of telling is linked to the pattern that the teller's own baby tends to show.

| How the adult tells it | Name | Baby's pattern |
|---|---|---|
| Clear and balanced, love and hurt together | **Secure-autonomous** | Secure |
| "Perfect", but no memories. "It didn't affect me" | **Dismissing** | Avoidant |
| Long, tangled, still angry | **Preoccupied** | Ambivalent |
| Loses the thread when speaking of a loss or trauma | **Unresolved** | Disorganised |

Each pair makes sense. A mother who has put her own needs aside will be uneasy when her baby shows need. Her baby learns not to show it.

### Listen and sort
Pay attention to the shape of each sentence, not to how sad it is.

:::widget sort
{
  "prompt": "These are lines from Adult Attachment Interviews. Sort each by its most likely category.",
  "buckets": ["Secure-autonomous", "Dismissing", "Preoccupied", "Unresolved"],
  "items": [
    { "text": "“My mother was wonderful. Normal. A great mother. Memories? I don't really remember any.”", "bucket": 1, "why": "Idealising words with no supporting memories is the classic dismissing pattern." },
    { "text": "“My father could be harsh, and I was scared of him at times. Looking back, I think he was frightened about money. We're closer now.”", "bucket": 0 },
    { "text": "“And she still does it, just last Sunday at lunch she said in front of everyone... you know what she's like, she always...”", "bucket": 2, "why": "Angry, entangled, drifting into the present: preoccupied." },
    { "text": "“My grandmother died when I was nine. She... she is still waiting for me in the kitchen, I think, when I go home.”", "bucket": 3, "why": "A lapse in monitoring of reason when discussing a loss suggests unresolved status." },
    { "text": "“It didn't affect me at all. I was independent from a young age. Next question.”", "bucket": 1 },
    { "text": "“I was lonely as a child; my parents both worked long shifts. It's made me want to be home more for my own kids.”", "bucket": 0, "why": "A painful past told coherently and reflectively: earned security is possible." }
  ]
}
:::

A painful past, told with understanding, can count as secure. This is called **earned security**. It is good news for your clients, and perhaps for you.

### From a parent's story to a baby's pattern
The passing on of a pattern from parent to child is called **intergenerational transmission**. How does it travel? Not by the story itself, since the baby has never heard it. Follow the chain.

:::widget flow
{
  "title": "From a parent's story to a baby's pattern",
  "layout": "chain",
  "nodes": [
    { "id": "aai", "label": "Parent's state of mind", "detail": "How coherently the parent can think and talk about their own childhood (scored on the Adult Attachment Interview)." },
    { "id": "rf", "label": "Reflective function", "detail": "The parent's capacity to see the baby as a person with feelings and intentions, not just behaviour." },
    { "id": "sens", "label": "Sensitive care", "detail": "Noticing, reading and answering the baby's signals promptly and fittingly." },
    { "id": "inf", "label": "Infant's pattern", "detail": "Secure, avoidant, ambivalent or disorganised in the Strange Situation." },
    { "id": "iwm", "label": "Child's working model", "detail": "Expectations of self and others carried into later relationships, open to change by new experience." }
  ],
  "edgeLabels": { "rf>sens": "partly explains", "sens>inf": "the transmission gap sits here" },
  "caption": "Sensitivity carries only part of the link. Frightened or frightening parenting, and temperament, add to it."
}
:::

One link has its own name. **Mentalising** is seeing behaviour in terms of thoughts and feelings: "He isn't being naughty. He is tired and cannot say so." In this research it is also called **reflective function**. Sensitive care explains only a part of the passing on. The part we cannot explain yet is called the **transmission gap**.

### How strong is the link?
Make a guess before you look.

:::widget guess
{
  "prompt": "In meta-analysis, when a parent is secure versus insecure on the Adult Attachment Interview, in roughly what percentage of cases does the infant's Strange Situation pattern match (secure versus insecure)?",
  "min": 30,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [70, 80],
  "reveal": "About three quarters. That is high for psychology, but it also means about a quarter do not match, so attachment is not destiny.",
  "clinician": "The first large pooling of studies found a match of about 75 in 100. By chance alone about half would match. A later pooling, with more families and more kinds of families, still found the link, but a weaker one, above all where families lived under great strain. So it is a real tendency, not a law."
}
:::

### Love as attachment
Another group of researchers, in social psychology, asked whether adult lovers behave like the babies at the door. They used questionnaires about **partners**. **Kim Bartholomew and Leonard Horowitz** crossed two questions: Am I worth loving? Are others there for me?

| | Others are there for me | Others will let me down |
|---|---|---|
| **I am worth loving** | **Secure**: at ease with closeness | **Dismissing**: relies on self |
| **I am not** | **Preoccupied**: craves closeness | **Fearful**: wants it, keeps away |

Newer questionnaires do not put people into boxes. They measure two lines: **anxiety**, the fear of being left, and **avoidance**, the discomfort with closeness.

:::trap Two traditions, two kinds of measure
The interview scores how a person **talks about parents**. The questionnaire scores what a person **says about partners**. The two agree only weakly. "Dismissing" in one is not the same finding as "dismissing" in the other. Always say which measure was used.
:::

### What you can do with it
Attachment is not only for research. Three uses matter in a clinic.

- **Parents can be helped.** In one tested method, the parent watches short films of herself with her child. The helper points out the moments that went well.
- **Adults can be helped to mentalise.** [[Mentalisation-based treatment -> personality/3.3]] was built on this research, for people with borderline personality disorder.
- **You can fit your style.** A dismissing man may need more time before he speaks of feelings. A preoccupied woman may need a clear plan for the days between sessions.

:::deeper What we do not know about India
Indian studies are few, and most use questionnaires that were first tested in Western groups. In a joint family the main attachment figure may be a grandmother or an aunt. A form that asks only about "your mother" will miss her. Treat a score as a beginning for questions, not as an answer.
:::

:::recall
1. What kind of caregiving is thought to underlie disorganised attachment? || A caregiver who is both frightening (or frightened) and the only source of comfort.
2. What does the Adult Attachment Interview score? || The coherence of the adult's narrative about childhood relationships, not the events themselves.
3. Give the four AAI categories with the infant pattern each predicts. || Secure-autonomous to secure; dismissing to avoidant; preoccupied to ambivalent; unresolved to disorganised.
4. What is the transmission gap? || The part of the link between parent and infant attachment that sensitivity does not explain.
5. Name Bartholomew and Horowitz's four adult styles. || Secure, preoccupied, dismissing, fearful.
:::

:::mcq
Q: An adult describes her childhood as "perfect, normal, very happy" but cannot recall a single memory to support it, and says the past "didn't affect" her. Her AAI classification is most likely:
- Secure-autonomous
- *Dismissing
- Preoccupied
- Unresolved
> Perfect words, no memories and "it didn't affect me" make the dismissing pattern. A secure-autonomous adult could give memories, good and bad. A preoccupied adult would be tangled and still angry. An unresolved adult loses the thread when speaking of a loss or trauma.

Q: A man wants a close relationship but believes he is unlovable and that others will hurt him, so he keeps away. In Bartholomew's model he is:
- Secure
- Preoccupied
- Dismissing
- *Fearful
> He sees himself as unlovable and others as hurtful, so he is fearful: he wants closeness and keeps away. A secure man would trust both himself and others. A preoccupied man would run after closeness. A dismissing man would say that he does not need it.

Q: In the interview, Mr Pillai calmly says that his father beat him, that he hated him for years, and that he now understands how lonely his father was. How is he most likely classified?
- *Secure-autonomous, because he tells a hard story in a clear and balanced way
- Preoccupied, because he remembers his father's violence after so many years
- Dismissing, because he stays calm while he talks about such painful events
- Unresolved, because a childhood with violence in it cannot count as secure
> The hard story is told clearly, with hurt and understanding together, so he is secure-autonomous. Remembering is not enough for preoccupied, which would sound tangled and still angry. Being calm is not dismissing, because he gives real memories and says that they mattered. Unresolved depends on losing the thread, not on what happened.
:::

## 2.5 Transference, countertransference and resistance [core][beginner]
Every school so far says that old relationships live on inside us. Then they must also turn up in the therapy room. This section is about noticing them there. It is the part of psychodynamic thinking that you can use from your first week, even if you never become a psychodynamic therapist.

### Transference: an old picture on a new face
A client in Kochi apologises each time she speaks. You have never criticised her. Someone else did, long ago, and now she sees your face through that old picture.

**Transference** means that the patient experiences the therapist through patterns from earlier relationships. It happens with teachers, doctors and bosses too. In therapy it becomes visible, and so it can be used. You do not cause it, and it is not really about you, whether it is praise or anger.

### The forms it takes
| Type | How it looks |
|---|---|
| **Positive** | Warm, trusting, wants to please. May hide criticism |
| **Negative** | Suspicious, hostile, expects to be let down |
| **Idealising** | "You are the best doctor in India" |
| **Erotic** | Loving or sexual feelings for the therapist |
| **Mirror** (Kohut) | Needs you to admire |

In long therapies the person's main conflict may gather almost completely around the therapist. That is called a **transference neurosis**.

:::safety Loving feelings are explored, never acted on
A patient who falls in love with you has done nothing wrong. Stay warm and clear, and take it to supervision at once. A romantic or sexual relationship with a patient is always a serious violation by the therapist, whoever began it. See [[boundaries and professional conduct -> ethics-law/1.4]].
:::

### Countertransference: what you feel
You are not made of stone. **Countertransference** is what the therapist feels towards the patient. Two views of it matter.

- The **classical view**, Freud's: it comes from the therapist's own unsolved problems. It is an obstacle.
- The **totalist view**, set out by **Paula Heimann** in 1950: it is **everything** you feel. It may tell you something about the patient.

Today most therapists use both, in this order. First ask, "What in this is mine?" Am I tired, does he look like my uncle? Only then ask, "What might this tell me about him?"

### Two directions of feeling
**Heinrich Racker** noticed that the therapist can take up either of two places.

- **Concordant**: you feel what the **patient** feels. She describes waiting for her father's verdict, and your own throat becomes tight.
- **Complementary**: you feel like the **other person** in her story. You notice an urge to correct her, just as her father did.

Try it with these four.

:::widget sort
{
  "prompt": "A patient describes years of being criticised by her father. Sort each therapist reaction.",
  "buckets": ["Concordant (feeling with the patient)", "Complementary (feeling like the other person)"],
  "items": [
    { "text": "You feel small and anxious, as if you too might be told off", "bucket": 0 },
    { "text": "You notice an urge to correct her and tell her she should have known better", "bucket": 1, "why": "You are being pulled into the father's role." },
    { "text": "You feel a lump in your throat as she describes waiting for his verdict on her report card", "bucket": 0 },
    { "text": "You catch yourself feeling impatient and harsh when she apologises again", "bucket": 1 }
  ]
}
:::

Winnicott added a third, the **objective** kind: a reaction that nearly anyone would have. If a man spits on the floor and insults the nurse, your anger is no riddle.

### The loop, and where it breaks
Put the two together. The patient expects something. Without knowing it, she pulls you towards it. What happens if you notice, and what happens if you do not?

:::widget flow
{
  "title": "The transference and countertransference loop",
  "layout": "cycle",
  "nodes": [
    { "id": "tmpl", "label": "Old template", "detail": "From childhood: 'People in charge criticise me, so I must be perfect and apologise first.'" },
    { "id": "tr", "label": "Transference", "detail": "The patient experiences the therapist through the template: expects criticism, apologises, watches the therapist's face." },
    { "id": "pull", "label": "Pull on the therapist", "detail": "The therapist feels a pressure to play the expected role: irritation, an urge to correct." },
    { "id": "ct", "label": "Countertransference noticed", "detail": "Instead of acting it out, the therapist notices the feeling and uses it as information." },
    { "id": "name", "label": "Pattern named", "detail": "'I wonder if you expect me to be disappointed in you, the way your father was.'" },
    { "id": "new", "label": "New experience", "detail": "The expected response does not come. The template loosens a little each time." }
  ],
  "caption": "If the therapist acts out the pull instead, the loop closes on the old template and the pattern is confirmed."
}
:::

You break the loop by **not** doing what you feel pushed to do, and by becoming curious about the push.

### Resistance: the brake that nobody pressed
A patient pays, travels for an hour and then talks about the weather. Something in him wants to change, and something is working against it. **Resistance** is anything that works against the change, mostly without intention. It is not bad behaviour. It is the person's defences at work in the room. Common forms are:

- coming late, missing sessions, forgetting the fee
- silence, small talk, or talking only about others
- "I know it's from my childhood", said without any feeling
- agreeing with everything you say

### Where resistance comes from
Freud named five sources. A plain sentence goes with each.

| Source | In plain words |
|---|---|
| **Repression** | "I don't remember anything" |
| **Transference** | "I can't tell you that, you would think badly of me" |
| **Secondary gain** | "If I am well, I must go back to that job" |
| **Id** | "I always end up doing the same" |
| **Superego** | "I don't deserve to feel better" |

[[Secondary gain = a benefit that comes from being ill, such as care or rest]] is not the same as faking. The person usually does not see it. Meeting resistance by pushing makes it grow, a finding you meet again in [[motivational interviewing -> therapies/2.3]].

### Too well, too soon
A special form is **flight into health**: a sudden "cure" just as something painful comes near.

:::widget decide
{
  "scene": "Dr Thomas, 50, a lecturer in Kochi, has been in weekly therapy for six months. Last week he talked, for the first time, about his brother's suicide. Today he arrives saying, “I feel completely better. I think we can stop. Thank you so much.”",
  "ask": "What is the most useful response?",
  "choices": [
    { "label": "Congratulate him and agree to end today", "verdict": "harm", "outcome": "He leaves. Months later he returns in a severe depressive episode around the anniversary of his brother's death.", "why": "Sudden 'cure' right after touching a painful core is often a flight into health, a form of resistance." },
    { "label": "Welcome the relief, and wonder aloud with him about the timing, just after he spoke about his brother", "verdict": "best", "outcome": "He is quiet, then admits he dreaded coming back after crying last week. They agree to keep going and plan a proper ending later.", "why": "Naming the possible resistance without dismissing his wish respects his autonomy and keeps the work alive." },
    { "label": "Tell him he is in denial and must continue for at least another year", "verdict": "ok", "outcome": "He feels controlled and pushes back.", "why": "The idea may be right, but stating it as a verdict invites a power struggle instead of exploration." }
  ]
}
:::

Dr Thomas has lost his brother to suicide. That raises his own risk too. So the therapist also asks him directly and kindly about his own thoughts of suicide, and does not leave it for "later".

### Four techniques, from surface to depth
| Technique | An example |
|---|---|
| **Clarification**: make it clearer | "When you say upset, what did it feel like?" |
| **Confrontation**: point to something not noticed | "You smile each time you mention the divorce" |
| **Interpretation**: offer a hidden meaning | "Perhaps the smile keeps your anger away, as it did with your father" |
| **Working through**: meet it again and again | The same pattern with husband, boss and therapist, over months |

"Confrontation" sounds like a fight. Here it only means placing something in front of the person, gently.

Two old rules guide the order: **surface before depth**, and **defence before impulse**. "You seem to change the subject when your sister comes up" comes long before "You are furious with your sister."

### Arjun's bad meeting, read two ways
A cognitive therapist would work on Arjun's thought like this.

:::widget thoughtrecord
{
 "situation": "In a team meeting in Pune, a senior engineer points out an error in Arjun's code in front of everyone.",
 "thought": "They all think I'm a fraud. I'll never be good enough here.",
 "emotion": "ashamed",
 "traps": [
  {
   "label": "Mind reading",
   "right": true,
   "why": "He is sure he knows what everyone thinks, without asking anyone."
  },
  {
   "label": "Overgeneralising",
   "right": true,
   "why": "One error becomes 'never good enough here'."
  },
  {
   "label": "Catastrophising",
   "why": "Close, but he is not predicting a disaster such as being fired; he is judging himself."
  },
  {
   "label": "Should statements",
   "why": "There is no 'I should' or 'I must' in this thought."
  }
 ],
 "forEvidence": [
  "The error was real and was pointed out publicly.",
  "Nobody spoke up for him in the meeting."
 ],
 "againstEvidence": [
  "Two colleagues asked for his help the same week.",
  "The senior also corrected other people's code that day.",
  "His last review called his work reliable."
 ],
 "balanced": "I made an error, as everyone here does. One public correction does not mean people think I'm a fraud. I can fix it and ask the senior to look at my next change early."
}
:::

The question there is: **is this thought true?** It often brings quick relief. A psychodynamic therapist asks something else: **why does one correction hurt so much?** Arjun's father praised him only when he came first, and went silent when he did not. The senior engineer now stands where the father stood. The work is to notice this old scene at the office, at home and with the therapist. The two readings are not rivals. One works on the thought of today, the other on why it keeps coming back.

### The guru and the disciple
Psychiatrist **J. S. Neki** noticed that many Indian patients bring a known model to therapy: **guru and chela**, teacher and disciple. They expect a healer to be wise, warm and ready to guide. A silent, neutral therapist may seem cold or not interested.

An idealising transference is then common. You need not refuse the role, and you must never exploit it. Begin more actively, explain what you do, give some guidance. Then use the trust to invite the person's own thinking: "You ask what I would do. I will tell you what I see. First, what does your own mind say?"

:::deeper Does interpreting the transference help?
A Norwegian trial gave a year of dynamic therapy with or without comments on the transference. Most people expected that such comments suit the stronger patients. The opposite was found. Those with **poorer** relationships gained more from them.

On countertransference, studies agree on a simple point. Therapists who notice and manage their feelings have better results. Those who act them out have worse ones.
:::

:::recall
1. Define transference and name four types. || The patient's experience of the therapist coloured by past relationships; positive, negative, idealising, erotic (also mirror, transference neurosis).
2. Contrast the classical and totalist views of countertransference. || Classical: therapist's own conflicts, an obstacle. Totalist (Heimann): all the therapist's feelings, a source of information.
3. Concordant versus complementary countertransference? || Feeling what the patient feels versus feeling like the important other in the patient's life.
4. Name Freud's five sources of resistance. || Repression, transference, secondary gain, id (repetition), superego (not deserving to recover).
5. Order the techniques from surface to depth. || Clarification, confrontation, interpretation, working through.
6. What is a flight into health? || A sudden 'cure' just as painful material approaches, a form of resistance.
:::

:::mcq
Q: A therapist finds herself feeling irritated and critical towards a patient in exactly the way the patient describes her mother. This is best called:
- Concordant countertransference
- *Complementary countertransference
- Positive transference to the mother
- Sublimation of the irritation
> She feels as the mother felt, not as the patient feels, so it is complementary. Concordant would mean feeling small and criticised, like the patient. Positive transference is a warm feeling of the patient's. Sublimation is a defence.

Q: "You have smiled each time you mentioned your husband's affair." This intervention is:
- Clarification
- *Confrontation
- Interpretation
- Working through
> Pointing out the smile, without explaining it, is confrontation. Clarification would ask her what she means. An interpretation would add a hidden reason for the smile. Working through is the long repetition of an insight across many situations.

Q: A patient feels he does not deserve to get better and sabotages progress. Freud would call this:
- Id resistance
- *Superego resistance
- Secondary gain
- Transference neurosis
> "I do not deserve to get better" is the voice of the superego, so it is superego resistance. Id resistance is the pull to repeat the same old pattern. Secondary gain would be a benefit from staying ill. A transference neurosis is a whole conflict gathered around the therapist.

Q: A trainee feels bored and sleepy with one patient, and with no other. She slept well. What should she do first?
- Tell the patient that he is boring her and ask him to change the subject
- Ignore it, because a professional therapist does not have such feelings
- *Take it to supervision and ask what is hers and what may belong to him
- Conclude that he is depressed, because the feeling must have come from him
> A feeling that comes with only one patient may be a clue, so she sorts out in supervision what is hers and what may be his. Telling him that he is boring acts the feeling out. Ignoring it throws information away, and every therapist has feelings. Concluding that he is depressed makes a guess into a fact.
:::

## 2.6 Level check · Beginner [core][beginner]
Score 80% or more to open the Advanced level.

:::mcq
Q: Ego psychology's main focus is:
- The id's drives, and how they press for satisfaction in dreams
- *How the ego adapts and copes, using defences and other functions
- Learned behaviour only, and how rewards keep it going
- Brain chemistry, and how it changes with mood and stress
> Ego psychology looks at how the ego copes and adapts, with defences and its other functions. The drives of the id were Freud's first interest. Learned behaviour alone is behaviourism. Brain chemistry belongs to biological psychiatry.

Q: Who systematised the ego's defence mechanisms in 1936 and described identification with the aggressor?
- Melanie Klein
- *Anna Freud
- Heinz Hartmann
- Karen Horney
> Anna Freud put the defences in order in 1936. Melanie Klein is known for the two positions. Heinz Hartmann described the conflict-free sphere. Karen Horney wrote about basic anxiety and culture.

Q: A bullied boy starts bullying younger children in the same words. Anna Freud's term is:
- Reaction formation against fear
- *Identification with the aggressor
- Sublimation of his anger
- Projection on to the weak
> He becomes like those who frightened him, which is identification with the aggressor. Reaction formation would make him unusually gentle. Sublimation would turn his anger into something useful, such as sport. In projection he would say that the others want to bully him.

Q: In Klein's depressive position, the child:
- Splits the mother into all-good and all-bad, and keeps the two apart
- *Sees the mother as one whole person, with guilt and the wish to repair
- Has no feelings, because the loss of the mother has emptied the self
- Fears only external attack, and sees danger in everyone but the mother
> In the depressive position the mother is one whole person, and there is guilt and the wish to repair. Splitting her into good and bad belongs to the paranoid-schizoid position, and so does the fear of attack from outside. The child is full of feeling, not without it.

Q: A patient insists the therapist is angry while he himself is seething, and acts in ways that provoke the therapist. This is:
- Sublimation of anger
- *Projective identification
- Undoing by provoking
- Isolation of affect
> He puts his anger into the therapist and pushes until the therapist feels it: projective identification. Sublimation would use the anger for something useful. Undoing would cancel it with a ritual. Isolation of affect would keep the idea and lose the feeling.

Q: Bion's idea that a carer takes in raw distress and returns it in bearable form is:
- Holding environment
- *Container and contained
- Mirroring by a selfobject
- Transitional space
> Taking in raw distress and giving it back in a bearable form is Bion's container and contained. The holding environment and transitional space are Winnicott's ideas. Mirroring is Kohut's word for admiring recognition.

Q: A young woman who always pleased her parents says she does not know who she really is or what she wants. Winnicott's concept is:
- Transitional object
- *False self
- Paranoid-schizoid position
- Twinship
> Someone who only pleases and does not know her own wishes shows a false self. A transitional object is a thing such as a blanket. The paranoid-schizoid position is Klein's split view of people. Twinship is Kohut's need for someone alike.

Q: In Kernberg's model, which feature separates borderline from psychotic organisation?
- Splitting, used in borderline and absent in psychotic
- Identity diffusion, present in borderline only
- *Reality testing, intact in borderline and lost in psychotic
- Repression, the main defence in borderline only
> Reality testing is kept in borderline and lost in psychotic organisation. Splitting and identity diffusion are found in both, so they cannot separate the two. Repression belongs to the neurotic level.

Q: Kohut saw pathological narcissism mainly as:
- A defence against envy and deep early rage
- *A developmental arrest from unmet selfobject needs
- A learned habit rewarded by constant praise
- A psychotic process hidden behind a grand manner
> Kohut saw growth that stopped because needs were not met: a developmental arrest. A defence against envy is Kernberg's view. He did not call it a learned habit, and he did not call it a psychotic process.

Q: A patient needs her therapist to admire every achievement she brings. In Kohut's terms this is a:
- Twinship transference
- Idealising transference
- *Mirror transference
- Negative transference
> Needing the therapist's admiration is a mirror transference. In a twinship transference she would want to be alike. In an idealising transference she would admire the therapist. A negative transference would be hostile or suspicious.

Q: The Adult Attachment Interview classifies adults mainly by:
- What happened to them in childhood, as reported by relatives
- *How coherently they describe their childhood relationships
- Their current relationship status and how long it has lasted
- Personality test scores for warmth, trust and dependence
> The interview is scored by how coherently a person tells the story. What happened is not the score. It does not ask about relationship status, and it is not a personality test.

Q: A parent's unresolved status on the AAI is most associated with which infant pattern?
- Secure
- Insecure-avoidant
- Insecure-ambivalent
- *Disorganised
> Unresolved loss or trauma in a parent goes with a disorganised baby. Secure babies go with secure-autonomous parents, avoidant with dismissing, and ambivalent with preoccupied.

Q: Paula Heimann's main contribution was to show that countertransference:
- Must always be eliminated by further personal analysis
- *Can be a valuable source of information about the patient
- Only occurs in the treatment of people with psychosis
- Is the same as transference, seen from the patient's side
> Heimann showed that the therapist's feelings can inform about the patient. That they must be removed is the older, classical view. They occur with every kind of patient, not only in psychosis. Transference is the patient's side, so the two are not the same.

Q: A patient suddenly announces he is cured just after first discussing his abuse. The best term is:
- Working through
- *Flight into health
- Transference neurosis
- Positive transference
> Suddenly "cured" just after touching something painful is flight into health. Working through is slow and repeated. A transference neurosis gathers around the therapist. Positive transference is warmth, not a sudden end.

Q: Which order runs from surface to depth?
- Interpretation, clarification, confrontation
- *Clarification, confrontation, interpretation
- Confrontation, interpretation, clarification
- Working through, clarification, interpretation
> First make it clear, then point it out, then offer a meaning: clarification, confrontation, interpretation. The other orders begin with interpretation or confrontation before the facts are clear, or put working through first, although it comes last.
:::
`;
