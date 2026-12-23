/* Module · Theories of personality, Parts I and II (Starting and Beginner levels). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: types and traits

## 1.1 What a personality theory is for [core][starting]
Think of two people you know well. One arrives early and has already checked the platform number. The other runs for the train, laughing. Next year, on another journey, you expect the same again. That sameness is what we call personality.

**Personality** is the fairly stable pattern of thinking, feeling and behaving that makes a person recognisably themselves, over time and in different places. A **personality theory** tries to explain three things: what the pattern is, where it comes from, and how it changes.

### Allport's definition, word by word
Gordon Allport, an American psychologist, wrote the definition most often asked for. Learn it as it stands.

:::define Personality (Allport)
Personality is the dynamic organisation within the individual of those psychophysical systems that determine his characteristic behaviour and thought.
:::

Each word does a job:
- **Dynamic**: it moves and develops, though it stays recognisable.
- **Organisation**: the parts fit together. A person is not a bag of separate habits.
- **Psychophysical**: it is mind and body at once.
- **Determine**: it helps to cause behaviour. It is not only a label for it.
- **Characteristic**: it is yours, and marks you out from others.

### What shapes a personality
Four things work together.
- **Heredity**: about 40% of the difference between people in most traits goes with differences in their genes. We know this from [[twin studies = studies that compare identical twins with non-identical twins to see how much genes matter]].
- **Environment**: experience matters just as much, but not in the way most families expect.
- **Culture**: it decides what is praised, and even what counts as a “self”.
- **Situation**: a funeral and a wedding ask for different behaviour from the same person.

The surprise is in the second line. The home that two sisters share makes them only a little alike as adults. What counts more is what each one met alone: her own friends, teachers, illnesses and luck. This is the [[non-shared environment = experiences that one child in a family has and the brother or sister does not]].

:::trap “40% genetic” does not mean 40% of you
The number describes differences between people in a group. It does not say that 40% of Meena's shyness came from her genes. [[Genes and personality -> personality-theories/3.1]] explains why.
:::

### How to judge a theory
Anyone can invent a theory. Six questions tell a good one from a clever story.

{compare}
| Criterion | Ask |
|---|---|
| **Comprehensiveness** | Does it explain a wide range of behaviour? |
| **Parsimony** | Does it do so with few ideas? |
| **Testability** | Could any evidence prove it wrong? |
| **Heuristic value** | Does it lead to new research and ideas? |
| **Applied value** | Does it help in therapy, school or work? |
| **Internal consistency** | Do its parts agree with each other? |

Testability is also called [[falsifiability = the quality of a claim that some result could, in principle, show to be wrong]]. Suppose a man is generous, and the theory says “he is hiding his greed”. Suppose he is mean, and it says “his greed is showing”. A theory that fits both results has told us nothing.

### Many people, or one person?
Research on personality takes one of two roads.

- The [[nomothetic = looking for general laws that hold for everyone]] road measures many people and looks for laws that hold for all. Trait psychologists such as Cattell and Eysenck took it.
- The [[idiographic = studying the unique pattern of one single person]] road studies one person in depth. Allport did so when he analysed the letters of a woman known as Jenny. George Kelly's [[repertory grid = an interview that finds the personal labels someone uses to compare the people in their life]] does it too.

In OPD you use both. A test score compares Ravi with a thousand others. His life story tells you what the score means for Ravi.

### The map of approaches
There are eight families of theory. Look at the question each one asks, because that is where they differ. The first four look inside the person, and at how people differ.

| Approach | Its big question | Names |
|---|---|---|
| **Psychoanalytic, neo-Freudian** | Which hidden conflicts drive us? | Freud, Jung, Adler, Horney, Erikson, Fromm, Sullivan |
| **Type and trait** | On which basic lines do people differ? | Allport, Cattell, Eysenck, Costa and McCrae, Lee and Ashton |
| **Biological, evolutionary** | Which brain systems and genes lie beneath, and why? | Eysenck, Gray, Cloninger, Buss |
| **Indian** | How do the gunas and the layered self shape us? | Samkhya, the Gita, the Upanishads, modern Indian psychologists |

### Approaches about growth, meaning and learning
The other four ask how a person lives, learns and becomes.

| Approach | Its big question | Names |
|---|---|---|
| **Humanistic** | How do people grow towards what they can be? | Rogers, Maslow |
| **Existential** | How do we face freedom, death and meaning? | May, Frankl, Yalom |
| **Social-cognitive** | How do learning, beliefs and situations shape us? | Bandura, Rotter, Mischel |
| **Personal construct (cognitive)** | How does each person read the world? | Kelly |

Two neighbours have their own topics. Freud and those after him are in [[Freud's maps of the mind -> psychodynamics/1.2]]. Patterns that harm the person or others are in [[when personality becomes a disorder -> personality/1.1]].

### Who belongs where?
Place each name first. If one is new to you, guess: you will meet them all.

:::widget sort
{
  "prompt": "Place each theorist in the right approach.",
  "buckets": ["Trait", "Humanistic or existential", "Social-cognitive or cognitive", "Psychoanalytic family"],
  "items": [
    { "text": "Raymond Cattell", "bucket": 0 },
    { "text": "Carl Rogers", "bucket": 1 },
    { "text": "Albert Bandura", "bucket": 2 },
    { "text": "Karen Horney", "bucket": 3 },
    { "text": "Viktor Frankl", "bucket": 1 },
    { "text": "George Kelly", "bucket": 2, "why": "Personal construct theory is usually classed as cognitive: people as scientists testing their own predictions." },
    { "text": "Hans Eysenck", "bucket": 0, "why": "A trait theorist who also proposed biological causes." },
    { "text": "Alfred Adler", "bucket": 3 },
    { "text": "Julian Rotter", "bucket": 2 },
    { "text": "Rollo May", "bucket": 1 }
  ]
}
:::

### How the ideas followed each other
Each new idea was partly a reply to the one before. As you order them, ask what each one was answering.

:::widget timeline
{"prompt": "Put these big ideas about personality in the order they appeared, oldest first.", "events": [{"label": "Galen's four temperaments, from the humours", "when": "Ancient"}, {"label": "Freud's psychoanalytic theory of the unconscious", "when": "1900s"}, {"label": "Allport founds trait psychology", "when": "1937"}, {"label": "Eysenck's superfactors E and N", "when": "1947"}, {"label": "Cattell's 16 factor questionnaire", "when": "1949"}, {"label": "Rogers' self theory and conditions of worth", "when": "1950s"}, {"label": "Mischel's critique starts the person-situation debate", "when": "1968"}, {"label": "The Big Five becomes the consensus trait model", "when": "1980s to 90s"}, {"label": "HEXACO adds honesty-humility as a sixth factor", "when": "2000s"}], "why": "Types came first, then the unconscious, then traits measured by factor analysis. Humanism and social-cognitive theory challenged both, and trait research came back stronger with the Big Five."}
:::

### Different lenses, not rival answers
Take Kabir, 24, who freezes in every viva.
- A **trait** theory says what he is like: high in anxiety.
- A **social-cognitive** theory says when and why: when seniors judge him, because he expects to fail.
- A **humanistic** theory says what he is reaching for: to feel accepted without being perfect.

All three can be true of him together. A good [[case formulation = a short account of why this person has this problem now, and what keeps it going]] uses more than one lens.

:::deeper Three levels of knowing a person
Dan McAdams put the lenses into one frame with three levels.
- **Dispositional traits**: broad tendencies that let us compare people, such as the Big Five.
- **Characteristic adaptations**: goals, values, ways of coping and attachment styles, tied to a time and a role.
- **Life narrative**: the story a person tells to give their life unity and purpose.

The levels are only loosely linked. You can know all of someone's traits and still not know their story. Evolution and culture were added later, as a frame around all three. Trait theories work at level one, social-cognitive and humanistic theories mostly at level two, narrative and existential ones at level three.
:::

:::recall
1. Give Allport's definition of personality. || The dynamic organisation within the individual of those psychophysical systems that determine his characteristic behaviour and thought.
2. Name six criteria for judging a personality theory. || Comprehensiveness, parsimony, testability, heuristic value, applied value, internal consistency.
3. Distinguish nomothetic from idiographic. || Nomothetic: general laws and dimensions across people. Idiographic: the unique pattern of one person.
4. Which kind of environment shapes personality most, according to twin research? || Non-shared environment (experiences unique to each sibling).
:::

:::mcq
Q: A theory that explains almost any behaviour after the fact, but makes no prediction that could turn out wrong, is weakest on which criterion?
- *Testability
- Comprehensiveness
- Heuristic value
- Applied value
> No possible result could show it wrong, so it fails on testability. Its comprehensiveness is not the trouble: it seems to explain everything. Heuristic value is about starting new research, and applied value is about being useful, and the question describes neither.
:::

## 1.2 Types and early traits: from humours to Allport [core][starting]
People have always sorted other people. “He is a hot-headed type.” “She is an introvert.” The first theories did the same. This section shows why psychologists moved from boxes to scales, and what Allport, the first great trait psychologist, saw.

### A box or a scale?
A [[type = a category: you belong to it or you do not]] is a box. You are in it or out of it. A [[trait = a lasting tendency that everyone has in some amount]] is a scale. Everyone stands somewhere on it.

Height shows the difference. You could call people “tall” or “short”. But most people are in between, and the line you draw is your own choice. Personality scores behave like height.

:::widget compare
{"title": "Types or traits?", "a": {"label": "Types", "points": ["Categories: you are in or out", "Introvert or extravert", "Few groups, easy to remember", "Most people near the middle get forced into a box"], "summary": "Types are simple, but most real scores do not split into separate groups."}, "b": {"label": "Traits", "points": ["Dimensions: everyone has some amount", "A score anywhere from very introverted to very extraverted", "Most people near the middle, a few at the ends", "Small differences are kept, not lost"], "summary": "Traits match the data: personality scores fall on a continuous curve. This is why the MBTI's types are a poor basis for decisions."}}
:::

### Why the line in the middle fails
Look at the middle of the curve. Two people who are almost the same can land on opposite sides of a line.

:::widget curve
{
 "kind": "normal",
 "title": "Why traits beat types: scores fall on a curve",
 "caption": "Most people sit near the middle; very few are at the extremes. A type system cuts this curve in two, so two people a hair apart near the middle get opposite labels, which is why type tests are unstable on retest."
}
:::

If you test them again next month, a small change moves one of them across. The type changes. The person did not. For more on this curve, see [[scores and the normal curve -> assessment/1.4]].

### The old type theories
Know what each one claimed and what is left of it today.

{rows}
| Theory | Its types | What is left today |
|---|---|---|
| **Hippocrates and Galen**: four body fluids, the [[humours = four body fluids that ancient doctors believed decided health and temper]] | Sanguine (blood, cheerful), choleric (yellow bile, irritable), melancholic (black bile, sad), phlegmatic (phlegm, calm) | History. Eysenck later placed the four on his two scales |
| **Kretschmer**: body build and mental illness | Pyknic (stocky), asthenic (thin), athletic, dysplastic (mixed) | Not supported |
| **Sheldon**: three body types with three tempers | See the next part | Not supported. The same person had rated both body and temper |
| **Jung**: two attitudes and four functions | Introversion and extraversion; thinking, feeling, sensing, intuition | Introversion to extraversion lives on as a scale. The types do not |
| **Friedman and Rosenman**: Type A and Type B | A: competitive, hurried, hostile. B: relaxed | Only the **hostility** in Type A is linked to heart disease |

### Sheldon's three body types
Sheldon said that build and temper come in pairs. The idea is wrong, but the pairs are still asked.

{compare}
| Body build | Temper he linked to it |
|---|---|
| **Endomorph**: round | **Viscerotonia**: relaxed, sociable, loves comfort |
| **Mesomorph**: muscular | **Somatotonia**: assertive, adventurous |
| **Ectomorph**: thin | **Cerebrotonia**: restrained, private, sensitive |

:::mnemonic Follow the body part
**Viscera** are the gut: round, loves food and company. **Soma** is the body: muscular, active. **Cerebrum** is the brain: thin, thoughtful.
:::

### Type tests at work
The Myers-Briggs Type Indicator, or MBTI, is a popular test built on Jung's types. You will meet it in offices and colleges.

:::widget decide
{
  "scene": "The HR head of a Bengaluru tech company wants to use the Myers-Briggs Type Indicator (MBTI), based on Jung's types, to decide which applicants get leadership roles. She says, “It sorts people into 16 clear types, so we can match types to jobs.”",
  "ask": "What is the best evidence-based advice?",
  "choices": [
    { "label": "Go ahead; it is the world's most popular personality test", "verdict": "harm", "outcome": "Good applicants are rejected on a type that may change if they retake the test next month.", "why": "Popularity is not validity. A large share of people get a different type when retested within weeks, because the cut-offs split continuous scores near the middle." },
    { "label": "Explain that personality is better measured as continuous traits; the MBTI's types are unstable on retest and predict job performance poorly; use validated trait measures (such as conscientiousness) alongside structured interviews and work samples", "verdict": "best", "outcome": "The company drops type-based selection and uses validated tools.", "why": "Trait measures such as conscientiousness have modest but real links to job performance; structured interviews and work samples predict better still. Using any personality test for selection also raises fairness and legal questions." },
    { "label": "Use the MBTI for team-building workshops only, and say nothing about selection", "verdict": "ok", "outcome": "Workshops are fine for conversation, but the selection problem remains.", "why": "Team discussions are a lower-stakes use, but the question was about hiring." }
  ]
}
:::

:::deeper How often does an MBTI type change, and what about Type A?
When people repeat the MBTI after a few weeks, a large minority, in some studies about half, get at least one different letter. The cause is the line in the middle, not a real change.

The story of Type A is similar. An early long-term study of men linked it with heart disease. Later large studies could not confirm this for the whole pattern. Hostility and anger were the parts that kept a link. A newer idea, “Type D”, joins gloomy feelings with social holding back. Its value for heart patients is also not settled.
:::

### Allport: traits are real
Allport took a different view. For him a trait is not just a word we use. It is something real inside the person, which makes many situations feel alike.

Take Farida, who is trusting. A new neighbour, a shopkeeper and a stranger on a train are three different people. To her they are all chances to be friendly. The trait makes the situations alike, so her behaviour is alike.

### The dictionary search
Allport and his colleague Odbert had a simple idea. If a difference between people matters, a language will have a word for it. This is the [[lexical hypothesis = the idea that the important differences between people become words in the language]].

They went through a large English dictionary and found **17,953** words that describe people. About **4,500** of them named stable traits. Later researchers cut this list down step by step. [[The Big Five -> personality-theories/1.4]] grew out of it.

### Cardinal, central and secondary traits
Allport said that a person's traits do not all weigh the same. He called them [[personal dispositions = Allport's name for traits as they exist in one particular person]].

- **Cardinal**: one trait that colours nearly everything the person does. Few people have one. Gandhi's non-violence is a common Indian example.
- **Central**: the five to ten traits you would put in a reference letter. Honest, warm, ambitious.
- **Secondary**: small likes and habits that show only at times. “She hates waiting in queues.”

:::widget layers
{
 "title": "Allport's three kinds of personal dispositions",
 "shape": "pyramid",
 "layers": [
  {
   "label": "Cardinal",
   "detail": "One master trait that organises almost everything a person does. Rare."
  },
  {
   "label": "Central",
   "detail": "The five to ten traits you would put in a reference letter."
  },
  {
   "label": "Secondary",
   "detail": "Narrow preferences and attitudes that appear only in some situations."
  }
 ],
 "caption": "Read it from the bottom up: everyone has many secondary traits, a handful of central ones, and only a few people have a cardinal one."
}
:::

### Which kind of trait is it?
Ask how much of the person's life the trait touches.

:::widget sort
{
  "prompt": "Cardinal, central or secondary trait?",
  "buckets": ["Cardinal", "Central", "Secondary"],
  "items": [
    { "text": "A social reformer whose every act, from diet to politics, is organised around non-violence", "bucket": 0 },
    { "text": "“Ananya is kind, curious, punctual and quick to laugh.”", "bucket": 1 },
    { "text": "“He gets irritable only when he is hungry.”", "bucket": 2 },
    { "text": "“She prefers window seats on trains.”", "bucket": 2 },
    { "text": "“Generous, outspoken and hard-working” in a reference letter", "bucket": 1 },
    { "text": "A trait so dominant it becomes the person's identity, as rare as Allport said it was", "bucket": 0 }
  ]
}
:::

Some traits can be used to compare people. Allport called these **common traits**. A personal disposition is this person's own version. He cared most about the second kind. For eleven years an older woman, “Jenny”, wrote 301 letters, and he studied them to understand her alone.

### When a motive cuts loose from its start
Mr D'Souza of Goa became a fisherman to feed his family. He is 70 now, and his son sends money. Still, he is out in the boat at dawn, because he loves it. The first reason is gone, and the motive lives on by itself. Allport called this [[functional autonomy = a motive that now works by itself, free of the reason it began with]].

It has two forms:
- **Perseverative**: a simple habit that keeps running. You take the old way home though the new road is shorter.
- **Propriate**: an interest or value that has become part of who you are. The fishing is this kind.

:::trap Functional autonomy is not “habit”
Only the perseverative kind is a habit. And the motive is free of its **original** reason. That does not mean it has no reason at all.
:::

### The self, and the mature person
“Propriate” comes from the [[proprium = Allport's word for the self, all the parts of personality that feel like mine]]. It grows in steps. First the child knows its body as its own, then that it is the same person each day. Next come self-esteem, “my” things and people, and a picture of the self. After that the child solves problems by thinking. Last comes **propriate striving**: living for long-term goals.

Allport also asked what a healthy adult looks like. He or she:
- cares about more than the self, and relates warmly to others
- feels secure and accepts himself or herself
- sees facts as they are, and has skills and work that matter
- knows himself or herself, and can laugh about it
- has a view of life that holds it all together

:::recall
1. What is the difference between a type and a trait? || A type is a category; a trait is a continuous dimension on which everyone has some amount.
2. Name Sheldon's three somatotypes and their temperaments. || Endomorph and viscerotonia; mesomorph and somatotonia; ectomorph and cerebrotonia.
3. What did Allport and Odbert find? || About 18,000 person-descriptive words in the dictionary, about 4,500 of them stable traits.
4. Name Allport's three kinds of personal dispositions. || Cardinal, central, secondary.
5. What is functional autonomy, and its two types? || Adult motives becoming independent of their origins: perseverative and propriate.
6. Which part of Type A predicts heart disease? || Hostility.
:::

:::mcq
Q: A doctor became a psychiatrist to please his father, but now, decades later, he loves the work for its own sake. Allport would call this:
- A cardinal disposition
- *Propriate functional autonomy
- The lexical hypothesis
- Perseverative functional autonomy
> Loving the work for its own sake belongs to his self, and is free of the first reason, so it is propriate functional autonomy. Perseverative functional autonomy would be a mere habit or routine. A cardinal disposition would rule nearly all of his life. The lexical hypothesis is about words in a dictionary.
:::

## 1.3 The factor analysts: Cattell and Eysenck [core][starting]
Allport left a dictionary full of traits. Nobody can work with 4,500 of them. How many are really needed? Two men answered with the same tool, numbers, and came to different answers: sixteen and three.

### Factor analysis in plain words
Ask a thousand people many questions. You notice that those who say “I talk a lot” also tend to say “I love weddings” and “I like meeting strangers”. The answers move together. Perhaps one thing lies beneath all three.

[[Factor analysis = a method that finds which answers or measures go together, and so may share one cause]] does this for hundreds of questions at once. Each group it finds is a [[factor = a group of measures that rise and fall together, and the thing they may share]]. Here the factor would be extraversion.

The method finds the groups. It does not name them, and it does not say how many to keep. People decide that, so two honest researchers can end with different lists.

### Cattell's three kinds of data
Raymond Cattell wanted a “periodic table” of personality: the basic elements, found from data and not from a theory. So he collected data in three ways.

{rows}
| Kind | What it is | Example |
|---|---|---|
| **L-data** (life record) | Real life, and what others say | School reports, accidents, ratings by friends |
| **Q-data** (questionnaire) | What people say about themselves | “I enjoy parties: yes or no” |
| **T-data** (objective test) | Behaviour in a test whose purpose the person cannot easily guess | How much someone sways when told to imagine falling |

You use the same three in OPD: what the family reports, what the patient says, and what you see for yourself.

### Surface traits, source traits and the 16PF
Zoya is punctual, keeps lists and finishes what she starts. These visible habits go together: a [[surface trait = a group of behaviours that are seen to go together]]. The deeper tendency that produces them is a [[source trait = a deeper tendency that causes a group of visible behaviours]].

Cattell cut Allport's list to about 171 words, then to 35 groups. In the end he had **16 source traits**. His test is the **Sixteen Personality Factor Questionnaire**, or 16PF. Warmth, dominance, liveliness, social boldness, tension and openness to change are some of its scales. [[How the 16PF is used -> assessment/2.3]] is in the testing topic.

Now something interesting. Put the 16 through factor analysis again, and five broad factors appear. They look much like the Big Five.

### Abilities, style and motives
Cattell counted more than style as part of personality.
- **Ability traits**: how well you do things. Here he split intelligence into [[fluid = quick thinking with new problems, not based on what you learnt before]] and [[crystallised = knowledge and skill built up from learning and experience]].
- **Temperament traits**: how you do things, for example fast or calmly.
- **Dynamic traits**: why you do things.

Dynamic traits come in two kinds. [[Ergs = Cattell's word for inborn motives, such as hunger and curiosity]] are inborn. **Sentiments** are learnt, and gather around something that matters, such as family or career. One serves another: you study for the degree, for the job, for the family. He called this net the **dynamic lattice**.

:::deeper Cattell's equation for behaviour
Cattell wrote behaviour as a sum. Take each trait that matters, multiply it by how much it counts in this situation, and add them up. He called it the **specification equation**.

In a viva, anxiety may count for much and warmth for little. At a cousin's wedding it is the other way round. So the same person behaves differently in two places without having changed. Later theories that join person and situation build on this idea.
:::

### Eysenck's three superfactors
Hans Eysenck worked in London. He also used factor analysis, but he started from a guess about the nervous system and then tested it. He found that three very broad factors were enough. Remember them as **PEN**.

- **Psychoticism (P)**: cold, aggressive, impulsive, tough-minded. The other end is good self-control.
- **Extraversion (E)**: sociable, lively, active, seeks excitement. The other end is introversion.
- **Neuroticism (N)**: anxious, moody, tense, easily guilty. The other end is emotional stability.

:::trap Psychoticism is not psychosis
A high P score describes a hard, impulsive style. It does not mean that the person hears voices or has lost touch with reality.
:::

### From one act to a superfactor
How does one evening become a personality? Read the picture from the bottom to the top.

:::widget layers
{
 "title": "Eysenck's hierarchy of personality",
 "shape": "pyramid",
 "layers": [
  {
   "label": "Type (superfactor)",
   "detail": "Extraversion, the broad dimension at the top."
  },
  {
   "label": "Traits",
   "detail": "Sociability, liveliness, activity, assertiveness, sensation seeking."
  },
  {
   "label": "Habitual responses",
   "detail": "Usually chatting to strangers at parties; usually volunteering to speak first."
  },
  {
   "label": "Specific responses",
   "detail": "Chatting to the stranger next to you at last Saturday's wedding."
  }
 ],
 "caption": "Each level is a correlation of the level below: habits are repeated acts, traits are clusters of habits, types are clusters of traits."
}
:::

Each level is made of things that repeat on the level below. An act that repeats is a habit. Habits that go together are a trait. Traits that go together are a superfactor, which Eysenck also called a **type**. He meant a scale by it, not a box.

### Cattell and Eysenck side by side
Why sixteen and three? Partly because they stopped at different levels of the same ladder.

:::widget compare
{"title": "Cattell and Eysenck", "a": {"label": "Cattell", "points": ["About 16 source traits (the 16PF)", "Correlated (oblique) factors", "Three kinds of data: life records, questionnaires, objective tests", "Close to the data, fine-grained"], "summary": "Cattell built many narrow factors, like a periodic table of personality."}, "b": {"label": "Eysenck", "points": ["Three superfactors: P, E and N", "Independent (orthogonal) factors", "Factor analysis plus testable biological hypotheses", "Broad and theory-driven"], "summary": "Eysenck kept few broad factors and linked them to arousal and the nervous system. Cattell's 16 factors, analysed further, collapse into something close to the Big Five."}}
:::

:::deeper Two ways to turn the axes
In factor analysis the researcher must choose how to turn the axes, which is called rotation. Cattell used **oblique** rotation: factors may be related to each other. This gives many narrow factors. Eysenck preferred **orthogonal** ones: broad factors that are independent of each other.

Both pictures can be true at different heights. Modern models put narrow traits inside broad ones, as the Big Five does.
:::

### The four old temperaments come back
Cross the N scale with the E scale and you get four corners. They match the four temperaments of the ancient doctors.

:::widget figure
{"id": "eysenck-circle"}
:::

- High N, high E: **choleric**, touchy and restless.
- High N, low E: **melancholic**, quiet and worried.
- Low N, high E: **sanguine**, lively and easy.
- Low N, low E: **phlegmatic**, calm and steady.

### Find the corner
For each person ask first: easily upset, or calm? Then: outgoing, or quiet?

:::widget sort
{
  "prompt": "Which Eysenck temperament does each person fit?",
  "buckets": ["Choleric (high N, high E)", "Melancholic (high N, low E)", "Sanguine (low N, high E)", "Phlegmatic (low N, low E)"],
  "items": [
    { "text": "A lively, sociable event planner who rarely worries", "bucket": 2 },
    { "text": "A quiet researcher who broods and feels anxious before every deadline", "bucket": 1 },
    { "text": "A restless, touchy salesman who flares up and calms down quickly", "bucket": 0 },
    { "text": "A calm, reserved accountant who seldom gets upset", "bucket": 3 },
    { "text": "An outgoing student leader who becomes tearful and angry under criticism", "bucket": 0 },
    { "text": "A steady, quiet night-shift nurse unbothered by emergencies", "bucket": 3 }
  ]
}
:::

### Eysenck's guess about the nervous system
Eysenck wanted causes, not only groups. He linked each superfactor to the body.

| Superfactor | What he proposed |
|---|---|
| **Extraversion** | Introverts have a more awake cortex at rest, so they avoid extra noise. Extraverts are under-awake, so they look for it |
| **Neuroticism** | A quicker, stronger emotional system, the [[limbic system = a group of deep brain areas that handle emotion and memory]] |
| **Psychoticism** | Perhaps male hormones and dopamine. This stayed a guess |

How awake the cortex is depends on the [[ARAS = ascending reticular activating system, a network in the brainstem that keeps the cortex awake]]. The words for it are **cortical arousal**.

### Why the noisy party is too much
Everyone feels and works best at a middle level of arousal. Move along the curve and see where each person starts.

:::widget curve
{
 "kind": "inverted-u",
 "title": "Eysenck's arousal idea as a curve",
 "caption": "Everyone performs and feels best at a moderate level of arousal. Introverts, in Eysenck's theory, start further along the curve, so a noisy party pushes them past their peak; extraverts start lower and need extra stimulation to reach theirs."
}
:::

The introvert begins further along. The loud music pushes her past her best point. The extravert begins low and needs the music to reach his.

### The lemon juice test
If introverts start higher, the same small push should give a bigger response. Someone tested this with lemon juice.

:::widget decide
{
  "scene": "A classic test of Eysenck's arousal theory: four drops of concentrated lemon juice are placed on the tongue for 20 seconds, and the saliva produced is weighed using cotton swabs. Participants were also scored on extraversion.",
  "ask": "Predict who produced more saliva.",
  "choices": [
    { "label": "Extraverts, because they respond more strongly to everything", "verdict": "ok", "outcome": "That is the opposite of the result.", "why": "Extraverts seek stimulation because they are under-aroused, not because they react more." },
    { "label": "Introverts", "verdict": "best", "outcome": "Correct. Introverts produced more saliva in response to the lemon juice.", "why": "If introverts start at higher cortical arousal, the same stimulus produces a bigger response, which fits Eysenck's prediction. Later arousal findings were more mixed: introverts and extraverts differ more in arousability (reactivity) than in resting arousal." },
    { "label": "No difference; saliva has nothing to do with personality", "verdict": "ok", "outcome": "Studies found a reliable difference in this paradigm.", "why": "This was one of Eysenck's best-replicated biological predictions." }
  ]
}
:::

Clinically, neuroticism matters most of the three. People high in N are more likely to develop depression or an anxiety disorder later. It points to no single illness: it raises the risk of nearly all the common ones.

:::deeper Does resting arousal really differ?
Recordings of the brain at rest give mixed results. Introverts and extraverts do not differ reliably while nothing happens. They differ more in how strongly they **react**, and in how much rewards pull them.

So research moved from arousal to reward. That story goes on in [[brain systems and reward -> personality-theories/3.1]].
:::

### Eysenck's tests, and two criticisms
His first questionnaires measured N and E and had a **Lie scale**, which catches people who paint too good a picture of themselves. The later **Eysenck Personality Questionnaire**, or EPQ, added P.

:::trap Two criticisms for every answer on Eysenck
1. **The P scale is the weak part.** It is less reliable, and it mixes two things: low kindness and low self-discipline. The Big Five keeps these apart.
2. **Some of his later papers cannot be trusted.** With Ronald Grossarth-Maticek he claimed that personality causes cancer and heart disease, and that therapy prevents them. In 2019 an enquiry by King's College London judged these papers **unsafe**, and many were withdrawn. His trait model and the EPQ stand. Never tell a patient that their personality caused their cancer.
:::

:::recall
1. Name Cattell's three types of data. || L-data (life record), Q-data (questionnaire), T-data (objective tests).
2. What is the difference between surface and source traits? || Surface traits are observed clusters; source traits are the underlying causes.
3. What are ergs and sentiments? || Ergs are inborn motives (such as hunger); sentiments are learnt motive patterns organised around objects (such as career).
4. Name Eysenck's three superfactors. || Psychoticism, extraversion, neuroticism.
5. What biological basis did Eysenck propose for extraversion? || Introverts have higher cortical arousal (ARAS) and avoid stimulation; extraverts are under-aroused and seek it.
6. What do high N and low E give in Eysenck's mapping of the temperaments? || Melancholic.
:::

:::mcq
Q: A researcher measures personality by recording how much a person sways when told to imagine falling, without explaining what is being measured. In Cattell's system this is:
- L-data
- Q-data
- Surface data
- *T-data
> The person does not know what is measured and only behaviour is recorded, so this is T-data. L-data would be real-life records or ratings by others. Q-data would be the person's own answers. Surface data is not one of the three kinds.

Q: In Eysenck's arousal theory, introverts avoid noisy parties mainly because:
- *Their arousal is already high
- They are high in psychoticism and coldness
- They have low limbic reactivity
- They are low in neuroticism
> Introverts start at a higher arousal, so a loud party pushes them past their best point: their arousal is already high. Low limbic reactivity and low neuroticism would mean calm, not a dislike of noise. Being high in psychoticism and coldness is a different superfactor.
:::

## 1.4 The Big Five and HEXACO [core][starting]
Sixteen factors, or three? By the 1980s most researchers had settled on a number between: five. This section gives the five, how they were found, what they foretell, and why some want a sixth.

### Two roads to the same five
The number was not chosen. It turned up twice, by two different roads.

:::widget flow
{
 "title": "Two roads to the Big Five",
 "layout": "tree",
 "nodes": [
  {
   "id": "b",
   "label": "The Big Five"
  },
  {
   "id": "l",
   "label": "Lexical road",
   "parent": "b",
   "detail": "Trait words in the dictionary (Allport and Odbert) were factor analysed by Tupes and Christal, Norman and Goldberg: five factors kept appearing."
  },
  {
   "id": "q",
   "label": "Questionnaire road",
   "parent": "b",
   "detail": "Costa and McCrae built the NEO inventories from existing theory and items, then added conscientiousness and agreeableness to neuroticism, extraversion and openness."
  }
 ],
 "caption": "Two independent methods arriving at the same five factors is part of why the model is trusted."
}
:::

- The **lexical road** began with the dictionary words. Tupes and Christal, working for the US Air Force, then Norman, then Goldberg, kept finding five groups. Goldberg called them the “Big Five”.
- The **questionnaire road** began with test questions. Paul Costa and Robert McCrae built the **NEO Personality Inventory**. The name comes from its first three factors: neuroticism, extraversion, openness.

When two roads end at the same place, the place is probably real.

### The five factors
Each factor is a scale with two ends. Read the high end and the low end together.

{rows}
| Factor | High scorers | Low scorers |
|---|---|---|
| **Openness to experience** | Curious, imaginative, many interests | Practical, prefer what they know |
| **Conscientiousness** | Organised, dependable, disciplined | Spontaneous, careless, untidy |
| **Extraversion** | Sociable, full of energy, assertive | Quiet, reserved, independent |
| **Agreeableness** | Trusting, kind, cooperative, modest | Doubting, competitive, blunt |
| **Neuroticism** | Anxious, moody, easily upset | Calm, even, hard to shake |

:::mnemonic OCEAN or CANOE
Both spell the five: **O**penness, **C**onscientiousness, **E**xtraversion, **A**greeableness, **N**euroticism.
:::

No end is “good”. A surgeon who is very agreeable may find it hard to say no. A low scorer on openness may keep a hospital store in perfect order.

### Facets: the parts of a factor
Two people can have the same score on extraversion for different reasons. One loves crowds. The other takes charge. So the NEO splits each factor into six [[facets = the smaller traits that together make up one broad factor]].

| Factor | Its six facets in the NEO |
|---|---|
| **Openness** | Fantasy, aesthetics, feelings, actions, ideas, values |
| **Conscientiousness** | Competence, order, dutifulness, achievement striving, self-discipline, deliberation |
| **Extraversion** | Warmth, gregariousness, assertiveness, activity, excitement-seeking, positive emotions |
| **Agreeableness** | Trust, straightforwardness, altruism, compliance, modesty, tender-mindedness |
| **Neuroticism** | Anxiety, angry hostility, depression, self-consciousness, impulsiveness, vulnerability |

Learn two for each factor first. The others come with use.

:::trap Impulsiveness sits under neuroticism
In the NEO, impulsiveness means giving in to an urge when upset, such as eating a whole box of sweets after a quarrel. That is why it belongs to neuroticism, not to low conscientiousness.
:::

### Which factor does the facet belong to?
Two of these surprise nearly everyone.

:::widget sort
{
  "prompt": "Which Big Five factor does each NEO facet belong to?",
  "buckets": ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"],
  "items": [
    { "text": "Deliberation (thinking before acting)", "bucket": 1 },
    { "text": "Excitement-seeking", "bucket": 2 },
    { "text": "Tender-mindedness", "bucket": 3 },
    { "text": "Impulsiveness (giving in to cravings)", "bucket": 4, "why": "In the NEO-PI-R, impulsiveness is a neuroticism facet (difficulty resisting urges when upset). Exam favourite: it is NOT under conscientiousness or extraversion." },
    { "text": "Aesthetics", "bucket": 0 },
    { "text": "Dutifulness", "bucket": 1 },
    { "text": "Modesty", "bucket": 3 },
    { "text": "Self-consciousness", "bucket": 4 },
    { "text": "Warmth", "bucket": 2, "why": "In the NEO, warmth is an extraversion facet, though it overlaps with agreeableness." },
    { "text": "Values (openness to re-examining values)", "bucket": 0 }
  ]
}
:::

### What the five can foretell
Following people for years shows that traits matter in real life. For early death, divorce and success at work, they foretell about as well as income or IQ does.

:::widget sort
{"prompt": "Which Big Five trait best predicts each outcome?", "buckets": ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"], "items": [{"text": "Doing well in a job, across almost every kind of job", "bucket": 1, "why": "Conscientiousness is the most consistent predictor of job performance."}, {"text": "Living longer", "bucket": 1, "why": "Partly through health behaviours: fewer risks, more check-ups, keeping to treatment."}, {"text": "Developing depression or an anxiety disorder", "bucket": 4, "why": "Neuroticism is a broad risk factor for common mental disorders."}, {"text": "Emerging as a leader in a new group", "bucket": 2, "why": "Extraverts speak up and are noticed."}, {"text": "Warm, stable close relationships", "bucket": 3, "why": "Agreeableness goes with trust, cooperation and fewer conflicts."}, {"text": "Creative achievement in the arts", "bucket": 0, "why": "Openness to experience goes with imagination and curiosity."}]}
:::

Two links are worth remembering in OPD:
- **Low conscientiousness**: missed tablets and missed visits. Give this patient a simple plan and a reminder, not a lecture.
- **High neuroticism**: more depression, anxiety and body complaints.

High conscientiousness also goes with better marks and a lower risk of dementia.

:::deeper How strong are these links?
For one person they are weak. A correlation is usually between 0.1 and 0.3, where 0 means no link and 1 a perfect one. So a score never tells you what Ravi will do.

For a whole country, small links add up to many lives. [[Effect sizes and what they mean -> frontiers/1.2]] helps here. The five also leave things out: religious life, values, honesty and abilities lie partly outside them.
:::

### How much is in the genes?
Make a guess before you look.

:::widget guess
{
  "prompt": "Twin studies estimate how much of the variation between people in the Big Five traits is due to genetic differences. What is the typical heritability?",
  "min": 0,
  "max": 100,
  "unit": "%",
  "answer": [35, 50],
  "reveal": "About **40%** on average (from a 2015 meta-analysis). Most of the rest is **non-shared environment** and measurement error. The **shared** family environment adds surprisingly little to adult personality.",
  "clinician": "This number is about differences between people in a group, not about how much of one person's trait is genetic. Studies that read the genes directly find less than twin studies do, often 10 to 20%, because each gene has only a tiny effect."
}
:::

### Five-factor theory
The Big Five is a description: these are the scales. **Five-factor theory**, from McCrae and Costa, is an explanation. It separates two things.

- **Basic tendencies** are the five traits. In their view these are mostly biological.
- **Characteristic adaptations** are habits, roles, attitudes and relationships. Culture and experience shape these.

Take a very open girl in a village in Bihar and an equally open girl in Mumbai. The tendency is the same. One learns every folk song her grandmother knows, the other joins a film club.

They say that traits shape adaptations and never the other way round. Many disagree, because life does change traits somewhat. [[Do traits change with age? -> personality-theories/2.1]] looks at this.

### Do the five hold everywhere?
In one large project, people in 50 cultures, India among them, described someone they knew well. The same five factors came back in most places.

There are limits. In some rural groups who do not read, the pattern was less clear. In China a further factor appeared, about keeping harmony and doing one's duty in relationships. The NEO and similar tests exist in Hindi, Marathi, Tamil, Bengali and other Indian languages. Use Indian norms when you have them, because openness and agreeableness are measured less well in some Indian groups.

### HEXACO: honesty as a sixth factor
Kibeom Lee and Michael Ashton looked again at the word studies, in many languages. They found **six** factors. The capital letters give the name: **H**onesty-Humility, **E**motionality, e**X**traversion, **A**greeableness, **C**onscientiousness, **O**penness.

The new one is **Honesty-Humility**: sincere, fair, modest, not greedy. Someone low on it uses people and feels entitled. It foretells cheating at work better than the Big Five does. It also covers the [[dark triad = three selfish styles that often go together: narcissism, cold scheming and psychopathy]].

:::example Two officers, one envelope
Two officers in the same office are both hard-working and pleasant. A contractor leaves an envelope on each desk. One gives it back at once. The other thinks he has earned it. The Big Five may score them alike. Honesty-Humility does not.
:::

Two old names change a little. **Emotionality** is like neuroticism without the anger, plus tenderness. **Agreeableness** now includes patience, so a low score means a short temper.

### From trait to disorder
Turn each factor up until it harms, and you are close to how personality disorder is now described. Manuals speak of negative affectivity (high neuroticism), detachment (low extraversion), dissociality (low agreeableness) and disinhibition (low conscientiousness).

So normal and disordered personality lie on the same scales. What makes a disorder is lasting harm to the person's life and relationships, not a high score. [[The trait domains of the ICD-11 -> personality/3.1]] shows how to use this.

:::recall
1. Name the two routes that led to the Big Five. || The lexical route (trait words) and the questionnaire route (Costa and McCrae's NEO).
2. List the five factors with one facet each. || Openness (ideas), conscientiousness (order), extraversion (gregariousness), agreeableness (trust), neuroticism (anxiety).
3. What does five-factor theory separate? || Basic tendencies (traits) from characteristic adaptations (habits, roles, attitudes).
4. What does HEXACO add? || Honesty-Humility as a sixth factor.
5. What is the typical heritability of Big Five traits? || About 40%.
6. Which trait most consistently predicts job performance? || Conscientiousness.
:::

:::mcq
Q: Under the NEO-PI-R, "impulsiveness" (giving in to cravings when upset) is a facet of:
- Conscientiousness
- *Neuroticism
- Extraversion
- Openness
> In the NEO, giving in to a craving when upset belongs to neuroticism. Conscientiousness has deliberation and self-discipline, which sound close. Extraversion has excitement-seeking. Openness has ideas and fantasy.

Q: An employee is sincere, refuses bribes and does not feel entitled to special treatment. HEXACO would score him high on:
- Emotionality
- Openness
- Agreeableness only
- *Honesty-Humility
> Sincere, fair and not entitled is Honesty-Humility, the factor that HEXACO adds. Emotionality is about fear and tenderness. Openness is about curiosity. Agreeableness only would show as patience and a slow temper.
:::

## 1.5 Level check · Starting [core][starting]
Score 80% or more to open the Beginner level.

:::mcq
Q: Studying one person's unique pattern in depth, such as Allport's analysis of Jenny's letters, is called:
- *Idiographic research
- Nomothetic research
- Factor analysis
- Lexical analysis of trait words
> One person studied in depth is idiographic. Nomothetic research looks for laws that hold for all. Factor analysis finds which measures go together across many people. Lexical analysis of trait words starts from the dictionary.

Q: Which kind of environment contributes most to differences in adult personality, according to twin studies?
- The shared family environment
- Birth order alone
- *The non-shared environment
- Parental income alone
> What each child meets alone, the non-shared environment, counts most. The shared family environment adds little by adulthood. Birth order alone and parental income alone explain very little of adult traits.

Q: Sheldon linked the muscular body type with:
- Viscerotonia
- *Somatotonia
- Cerebrotonia
- Melancholia
> The muscular mesomorph went with somatotonia: assertive, adventurous. Viscerotonia went with the round build and cerebrotonia with the thin one. Melancholia belongs to the old four humours.

Q: The component of Type A behaviour most linked to heart disease is:
- Time urgency
- Competitiveness
- Achievement striving
- *Hostility
> Hostility is the part that keeps its link with heart disease. Time urgency, competitiveness and achievement striving belong to Type A, but do not carry the risk reliably.

Q: Allport and Odbert's dictionary search found about how many person-descriptive words?
- 450
- 1,800
- *18,000
- 180,000
> They found 17,953 words, so about 18,000. About 4,500 of these were stable traits. 450, 1,800 and 180,000 are ten or more times wrong.

Q: The handful of traits you would list in a reference letter are Allport's:
- *Central traits
- Cardinal traits
- Secondary traits
- Source traits
> The five to ten traits of a reference letter are central traits. Cardinal traits rule a whole life and are rare. Secondary traits are small likes and habits. Source traits are Cattell's idea, not Allport's.

Q: A man still walks the same route to work every day after his office has moved, though there is a quicker way. This is:
- Propriate functional autonomy of values
- *Perseverative functional autonomy
- A cardinal trait
- Propriate striving
> A routine that keeps running by itself is perseverative functional autonomy. Propriate functional autonomy of values would be about something he cares for. A cardinal trait would colour his whole life. Propriate striving means living for long-term goals.

Q: Ratings of a student by her teachers and her school records are Cattell's:
- Q-data
- T-data
- *L-data
- Source data
> Records and ratings by others are L-data. Q-data would be her own answers. T-data would be behaviour in a test with a hidden purpose. Source data is not one of his kinds.

Q: Cattell's split of intelligence into fluid and crystallised is an example of:
- Dynamic traits
- Temperament traits
- Surface traits
- *Ability traits
> Fluid and crystallised intelligence say how well you do things, so they are ability traits. Dynamic traits are about motives. Temperament traits are about style. Surface traits are any behaviours seen to go together.

Q: Eysenck's three superfactors are:
- *Psychoticism, extraversion, neuroticism
- Openness, conscientiousness, agreeableness
- Introversion, sensing, thinking
- Warmth, dominance, vigilance
> PEN: psychoticism, extraversion, neuroticism. Openness, conscientiousness and agreeableness belong to the Big Five. Introversion, sensing and thinking are Jung's words. Warmth, dominance and vigilance are scales of the 16PF.

Q: High neuroticism with high extraversion maps onto which classical temperament?
- Sanguine
- *Choleric
- Phlegmatic
- Melancholic
> High on both is choleric: touchy, restless, changeable. Sanguine is low N with high E. Phlegmatic is low on both. Melancholic is high N with low E.

Q: Which statement about Eysenck's work is most accurate?
- His papers on personality and cancer remain strong, trusted evidence
- His trait model has been fully replaced
- His P scale is the most reliable part of the EPQ
- *His trait model stands; his disease papers were judged unsafe
> The model stands, and the disease papers were judged unsafe in 2019. So his papers on personality and cancer are not trusted evidence. His trait model has been built upon, not replaced. His P scale is the least reliable part.

Q: The "Big Five" name was popularised by researchers following which route?
- The physiological route
- The psychoanalytic route
- *The lexical route
- The projective route
> Goldberg worked with trait words, the lexical route. The physiological route is closer to Eysenck. The psychoanalytic route and the projective route did not lead to the five.

Q: The NEO facet "dutifulness" belongs to:
- *Conscientiousness
- Agreeableness and modesty
- Openness
- Extraversion
> Doing what you promised is a facet of conscientiousness. Agreeableness and modesty concern other people. Openness is about ideas and feelings. Extraversion is about company and energy.

Q: Low scorers on HEXACO Honesty-Humility are most likely to be:
- Shy and anxious
- Disorganised and careless
- *Manipulative and entitled
- Conventional and practical
> Low Honesty-Humility means using people and feeling entitled. Shy and anxious fits low extraversion with high emotionality. Disorganised and careless is low conscientiousness. Conventional and practical is low openness.
:::

# Part II · Beginner: the person in situations, and the person growing

## 2.1 Traits under test: situations, stability and prediction [core][beginner]
Part I took traits for granted. Now we test them. If Asha is honest, is she honest everywhere? Will she still be honest at 60? These two questions split psychology for years, and the answers help you talk to patients about change.

### The attack on traits
In 1968 Walter Mischel wrote a book that shook the field. He looked at how well a trait score foretells what a person does in one situation. The link hardly ever rose above a correlation of 0.30, where 0 is no link and 1 is a perfect one. He called this ceiling the [[personality coefficient = the limit of about 0.30 on the link between a trait score and one act in one situation]].

An old study of schoolchildren fitted his point. A child who did not cheat in a test might still take coins. Mischel concluded that the situation decides much of what we do.

:::widget compare
{"title": "The person-situation debate", "a": {"label": "Trait view", "points": ["People have stable traits", "Traits explain behaviour across settings", "A punctual student is punctual everywhere", "Personality tests predict behaviour"], "summary": "Before 1968, consistency was taken for granted."}, "b": {"label": "Mischel's challenge", "points": ["Trait scores predict a single behaviour poorly, rarely above 0.30", "Behaviour depends heavily on the situation", "Honest in one setting, dishonest in another", "Situations, not traits, explain more"], "summary": "The debate ended in a draw: aggregate many behaviours and traits predict well; strong situations override traits; and each person has a stable if-then pattern."}}
:::

### Is 0.30 small?
Guess the number again, then read what comes under it.

:::widget guess
{
  "prompt": "Mischel said a trait score rarely correlates with behaviour in one situation above a certain value. What is that 'personality coefficient' (as a correlation from 0 to 1)?",
  "min": 0,
  "max": 1,
  "step": 0.05,
  "unit": "r",
  "answer": [0.25, 0.35],
  "reveal": "About **0.30**. That means a trait explains under a tenth of the variation in one behaviour. But two researchers, Funder and Ozer, showed that the classic **situational** effects in social psychology (Milgram, bystanders) are about the same size when converted to correlations: around 0.3 to 0.4.",
  "clinician": "They turned famous experiments on the power of the situation into correlations and got about 0.36 to 0.42. A later review of a hundred years of social psychology found an average effect of about 0.21. Neither persons nor situations dominate; both matter."
}
:::

So the famous experiments on obedience and on [[bystanders -> social/3.3]] do not beat traits by much. Both the person and the situation matter.

### How the quarrel ended
Three ideas brought peace.

1. **Look many times.** This is [[aggregation = adding up or averaging many observations, so that chance matters less]]. Seymour Epstein showed that one act is a poor sample. Average a person's behaviour over many days and the link with the trait climbs, often to 0.6 or more. One exam question tells you little about a student. The whole paper tells you a lot.
2. **Person and situation work together.** This view is **interactionism**. A quarrel upsets Dev more than it upsets Tara, and exams upset Tara more than Dev.
3. **Some situations are stronger than others.** At a funeral or a red light nearly everyone behaves alike. That is a **strong situation**. At a relaxed party there are few rules, so traits show. That is a **weak situation**.

In OPD this is a warning. A consulting room is a fairly strong situation. A quiet, polite man there may be very different at home, so ask the family too.

### A trait as an average of moments
You are not equally outgoing all day. You are lively at lunch and silent on the bus. William Fleeson had people report how they were several times a day. Each person varied a lot. But their average, and how widely they swung, stayed almost the same from week to week.

This is **whole trait theory**: a trait is the stable centre and spread of a person's changing states. A shy person has talkative hours. She just has fewer of them. Mischel found another kind of sameness, a fixed pattern of “if this, then that”. It comes in [[if-then patterns -> personality-theories/2.6]].

### Do traits last through life?
There are two different questions here, and students mix them up. Do you keep your **place** among others? And does the **whole group** move?

:::widget compare
{"title": "Two kinds of stability", "a": {"label": "Rank-order stability", "points": ["Do you keep your place compared with others?", "About 0.3 in childhood", "About 0.6 at 30", "Peaks around 0.7 between 50 and 70"], "summary": "The most anxious student in the class is still likely to be among the more anxious in middle age."}, "b": {"label": "Mean-level change", "points": ["Does the average change with age?", "More conscientious", "More agreeable", "Less neurotic"], "summary": "Everyone tends to mature, so the whole group shifts together. This is the maturity principle, linked to work, partnership and parenting roles."}}
:::

- Keeping your place is [[rank-order stability = keeping your position on a trait compared with other people of your age]]. It grows with age, from about 0.3 in childhood to about 0.6 at 30. It is highest, at 0.7 to 0.75, between 50 and 70.
- The move of the whole group is [[mean-level change = a shift in the average score of a whole group as it gets older]]. On average people become more conscientious, more agreeable and less neurotic. This is the **maturity principle**.

Think of a class photo and the reunion thirty years later. Everybody has calmed down. The one who worried most still worries more than the rest.

### Why people mature
Work, marriage and children ask us to be reliable and patient. We practise it daily, and the practice becomes us. This idea is called **social investment**.

Treatment changes traits too. Putting together about 200 studies, researchers found that therapy lowers neuroticism within a few months, and that the gain lasts.

:::deeper Four ways to be stable
Researchers separate four things.
- **Rank-order**: your place compared with others.
- **Mean-level**: the average of the group.
- **Individual-level**: whether one given person has really changed.
- **Ipsative**: whether the shape of your own profile stays, for example always highest on openness.

In the therapy studies the largest change was in emotional stability. It showed after about four weeks and did not depend much on the type of therapy. A high neuroticism score at the start does foretell a harder course. Some treatments now aim at neuroticism itself, and not only at one diagnosis.
:::

### “It's my personality, so nothing can change it”
You will hear this sentence often. Choose what you would say.

:::widget decide
{
  "scene": "Meera, 24, a nursing student, scores very high on neuroticism. She asks you, her counsellor: “Does this mean I'll always be an anxious person? It's my personality, so therapy can't change it, right?”",
  "ask": "What is the most accurate response?",
  "choices": [
    { "label": "“Yes, traits are fixed after adolescence; we can only help you cope.”", "verdict": "harm", "outcome": "Meera feels hopeless and drops out of therapy.", "why": "This is false. Traits are fairly stable but change across life, and therapy reduces neuroticism measurably." },
    { "label": "“Traits are fairly stable, but they do change. People usually become calmer with age, and therapy reduces neuroticism, often within months. Your score describes where you are now, not where you must stay.”", "verdict": "best", "outcome": "Meera engages in CBT; at six months her anxiety and N score have both dropped.", "why": "Accurate, hopeful and evidence-based: the maturity principle and intervention studies both support change." },
    { "label": "“Personality tests aren't real; ignore your score.”", "verdict": "ok", "outcome": "She feels reassured briefly but loses a useful way to track progress.", "why": "Validated trait measures are informative. Dismissing them is not honest either." }
  ]
}
:::

:::recall
1. What is Mischel's personality coefficient? || The ceiling of about 0.30 on the correlation between a trait and behaviour in one situation.
2. What did Epstein show about aggregation? || Averaging behaviour across many occasions raises trait-behaviour correlations sharply.
3. What is a strong situation? || One whose demands are so clear that most people behave alike, hiding trait differences.
4. When does rank-order stability peak? || Between about 50 and 70 years of age.
5. What is the maturity principle? || With age, people become on average more conscientious and agreeable and less neurotic.
:::

:::mcq
Q: Fleeson's whole trait theory says traits are best thought of as:
- Fixed behaviours shown the same way in every situation
- *Stable distributions of changing states
- Purely situational habits
- Unconscious drives
> A person's states change from hour to hour, but their centre and spread are stable: that is his idea of a trait. Fixed behaviours shown the same way in every situation is what his data disproved. Purely situational habits would leave no stable average. Unconscious drives belong to psychoanalysis.
:::

## 2.2 Carl Rogers: the self and its conditions [core][beginner]
Trait theories describe a person from outside. Carl Rogers wanted to know how life feels from inside. He listened to clients for thousands of hours and came to a hopeful view: people grow well by themselves, if the conditions are right.

This is **humanistic psychology**. It was called the “third force”, after psychoanalysis and behaviourism. It sees people as basically good, able to grow and able to choose.

### Like a potato in a cellar
Rogers remembered potatoes stored in a dark cellar. They sent pale shoots towards a tiny window. The shoots were weak and crooked, and still they grew towards the light.

He saw the same push in people. The [[actualising tendency = the one inborn drive of every living thing to keep itself going and to grow]] is, for him, our only basic motive. When it works on the picture we have of ourselves, he called it the self-actualising tendency. A patient's odd behaviour may be that crooked shoot: the best growth possible in a dark place.

### The baby's own compass
A baby knows what is good for it. It reaches for milk and comfort, and turns away from what hurts. Rogers called this inner compass the [[organismic valuing process = the inborn sense that tells us which experiences help us grow]].

Each of us also lives in a private world, the **phenomenal field**. That is the world as I experience it. If you want to understand why someone acts, ask how it looks from where they stand.

### The self, the ideal and the need for love
Slowly the child builds a picture: “this is me”. That is the [[self-concept = the organised picture a person has of who they are]]. Beside it stands the **ideal self**, the person I think I should be.

And there is a need. Every child needs warmth and acceptance, which Rogers called **positive regard**. Later we need it from ourselves too: **positive self-regard**. The trouble starts when love has a price.

### When love has a price
“We are proud of you **when** you come first.” “Good boys don't cry.” The child hears: some parts of me are loved, others are not. These hidden rules are [[conditions of worth = the rules a child learns about how to be in order to be loved]].

To keep the love, the child gives up its own compass and uses the one of others. Feelings that break the rules are pushed away.

:::example Conditions of worth in an Indian family
Karthik, 21, is a third-year engineering student in Chennai. His parents' approval has always depended on his ranks. He loves painting but has learnt to see it as "time-pass". He feels flat and anxious, and says, “I don't know what I actually want.”

His self-concept ("I am a future engineer who should love this") is incongruent with his experience (boredom with engineering, joy in painting). 

A Rogerian counsellor would not tell him to change courses; she would offer the conditions in which he can hear his own valuing again.
:::

### The gap: incongruence
Now there are two Karthiks. One is the picture he has of himself. The other is what he really feels. This gap is [[incongruence = a gap between the picture of oneself and what one really experiences]].

:::widget flow
{
 "title": "How conditions of worth lead to distress",
 "layout": "chain",
 "nodes": [
  {
   "id": "a",
   "label": "Need for positive regard",
   "detail": "Every child needs warmth and acceptance."
  },
  {
   "id": "b",
   "label": "Conditional love",
   "detail": "“We love you when you top the class.”"
  },
  {
   "id": "c",
   "label": "Conditions of worth",
   "detail": "The child values experience by others' standards, not her own organismic valuing."
  },
  {
   "id": "d",
   "label": "Incongruence",
   "detail": "Self-concept (“I love engineering”) clashes with experience (boredom, joy in painting)."
  },
  {
   "id": "e",
   "label": "Threat and defence",
   "detail": "Distortion and denial keep the clash out of awareness, at a cost: anxiety, flatness, confusion."
  }
 ],
 "caption": "Therapy reverses the chain: unconditional positive regard loosens conditions of worth so the person can hear their own valuing again."
}
:::

When a true feeling comes near, it threatens the picture. He becomes anxious, and defends himself in one of two ways:
- **Distortion**: he lets the experience in, but bends it. “I did well only because the paper was easy.”
- **Denial**: he does not let it in at all. “I feel nothing about painting.”

If the gap is very wide and the defences fail, the picture of the self can break down. For defences seen the Freudian way, see [[what a defence is -> defences/1.1]].

### What health looks like
Slide between the two states and watch what happens to anger.

:::widget compare
{"title": "Congruence and incongruence", "a": {"label": "Congruence", "points": ["Self-concept matches experience", "'I am a person who sometimes feels angry, and that is all right'", "Feelings are allowed into awareness", "Open, flexible, growing"], "summary": "When self and experience fit, the person can trust their own experience. This is Rogers' picture of health."}, "b": {"label": "Incongruence", "points": ["Self-concept clashes with experience", "'A good daughter never feels angry with her parents'", "Anger is denied or distorted", "Anxious, defensive, rigid"], "summary": "Conditions of worth teach people to deny parts of themselves. The gap produces anxiety, and therapy works by closing it."}}
:::

At the healthy end is the **fully functioning person**. This is a direction, not a finished state. It has five signs:
1. **Openness to experience**: no feeling needs hiding.
2. **Existential living**: being fully in each moment.
3. **Organismic trusting**: trusting one's own sense of what is right.
4. **Experiential freedom**: feeling free to choose.
5. **Creativity**: finding new answers when life changes.

### Six conditions for change
If priced love did the harm, love without a price should help. Rogers named six conditions, and said they were both needed and enough for therapy to work:
1. Two people are in real contact.
2. The client is incongruent: anxious or easily hurt.
3. The therapist is **genuine** (congruent).
4. The therapist feels **unconditional positive regard**: warmth that does not depend on what the client says or does.
5. The therapist has **empathy**: understands the client's world from inside.
6. The client **notices** this, at least a little.

Numbers 3, 4 and 5 are the three **core conditions**. Do not forget the sixth. Warmth the client cannot feel does no work.

### The core conditions in one answer
Which reply understands, and which one argues or gives orders?

:::widget decide
{
  "scene": "Riya, 19, says to her counsellor: “My parents think I'm wasting their money. Maybe they're right. I failed again. I'm just useless.”",
  "ask": "Which response best reflects Rogers's core conditions?",
  "choices": [
    { "label": "“You're not useless; you got into a good college, didn't you?”", "verdict": "ok", "outcome": "Riya says “I suppose” and changes the subject.", "why": "Reassurance argues with her experience instead of understanding it. It is well meant but subtly conditional: you are OK because of your achievements." },
    { "label": "“It sounds like failing again has left you feeling you've let them down, and that maybe you're not good enough at all.”", "verdict": "best", "outcome": "Riya starts to cry and says, “I've never felt good enough for them.” The session deepens.", "why": "Accurate empathy reflects the feeling and its meaning from her frame of reference, without judgment or advice." },
    { "label": "“You should study harder and make a timetable so you don't fail again.”", "verdict": "harm", "outcome": "Riya hears one more adult telling her what to do and feels more worthless.", "why": "Directive advice at this moment repeats the conditions of worth that underlie her distress." }
  ]
}
:::

:::trap Accepting a person is not agreeing with everything
You can accept a man fully and still say that hitting his wife must stop. And empathy never replaces a safety question. If Riya's “useless” means that she thinks of ending her life, ask her directly. [[How to ask about suicide -> suicide/2.1]] shows the words.
:::

### Can you measure a self?
A method called the [[Q-sort = a task of sorting about 100 cards from “most like me” to “least like me”]] tries. A client sorts cards such as “I am a hard worker” to describe herself. Then she sorts the same cards for the person she would like to be. The closer the two sortings, the smaller the gap.

:::widget guess
{
  "prompt": "Two researchers, Butler and Haigh, had clients do self and ideal-self Q-sorts before and after client-centred therapy. Before therapy, the average correlation between self and ideal self was close to zero. What was it after therapy?",
  "min": -1,
  "max": 1,
  "step": 0.05,
  "unit": "r",
  "answer": [0.25, 0.45],
  "reveal": "About **0.34**, staying around 0.31 at follow-up. A control group who did not have therapy started at about 0.58 and barely changed. Clients' self and ideal became more alike: congruence increased.",
  "clinician": "Clients who first had to wait did not change while waiting. Critics add two cautions: the two sortings can also move closer because the ideal came down, and a perfect match can be a defence."
}
:::

### Was Rogers right?
Partly, and the part that holds is important. Clients who feel understood and accepted by their therapist do better, whatever the type of therapy. These are among the best supported [[common factors = things that help in every kind of therapy, such as a warm and trusting relationship]].

What does not hold is “enough”. For OCD, PTSD and panic, special methods add clear benefit. So warmth is the ground, not the whole house. [[What makes therapy work -> therapies/1.1]] goes further, and [[the counselling skills -> therapies/1.2]] that you practise come straight from Rogers.

Some also ask if his free, separate self fits a family in which big decisions are shared. That is a fair question. Yet conditions of worth about marks, marriage and jobs are easy to find in Indian homes.

:::deeper How large is the effect of empathy?
Across many studies, the correlation with outcome is about 0.28 for empathy, about 0.28 for positive regard and about 0.23 for genuineness. That is a good size in this field.

It is still a correlation. A client who is getting better may also find the therapist warmer. Person-centred counselling has been tested in trials for mild to moderate depression, with good results.
:::

:::recall
1. What is the actualising tendency? || The single inborn motive to maintain and enhance oneself and grow towards fulfilment.
2. What are conditions of worth? || Conditions under which a child receives love and approval, which lead them to disown parts of their experience.
3. What is incongruence, and the two defences against it? || A gap between self-concept and experience; distortion and denial.
4. Name the three core conditions. || Genuineness (congruence), unconditional positive regard, empathy.
5. List the five qualities of the fully functioning person. || Openness to experience, existential living, organismic trusting, experiential freedom, creativity.
6. What did Butler and Haigh find? || Self-ideal correlation rose from about zero to about 0.34 after client-centred therapy.
:::

:::mcq
Q: A woman who thinks of herself as always calm explains away her shouting at her son as "just being firm". In Rogers's theory, she is using:
- Denial
- Projection
- Conditions of worth
- *Distortion
> She does see the shouting, but gives it a softer name so that it fits her picture of herself: distortion. Denial would mean that she does not notice it at all. Projection would mean blaming her son for being angry, and it is Freud's idea. Conditions of worth are the rules behind the problem, not the defence.

Q: Which of Rogers's six conditions concerns the client rather than the therapist?
- *Perceiving the therapist's empathy
- Congruence
- Empathy
- Unconditional positive regard for the client
> The sixth condition lies in the client: noticing, or perceiving, the therapist's empathy. Congruence, empathy, and unconditional positive regard for the client are all things the therapist brings.
:::

## 2.3 Abraham Maslow: needs and self-actualisation [core][beginner]
Rogers learnt from people in trouble. Abraham Maslow asked the opposite question: what can we learn from people who are doing unusually well? With Rogers he stands at the centre of humanistic psychology. His ladder of needs is taught in every course, and often taught wrongly.

### Why a hungry man does not write poems
If you have not eaten for two days, food fills your mind. Friendship and fame can wait. Eat, and food disappears from your thoughts, and something else becomes important.

Maslow built his **hierarchy of needs** on this. Lower needs are usually [[prepotent = stronger and more urgent, so felt first]].

:::widget figure
{"id": "maslow-pyramid"}
:::

### The five needs, and a sixth
From the most basic to the highest:
1. **Physiological**: food, water, air, sleep, warmth.
2. **Safety**: security, order, protection from danger.
3. **Belongingness and love**: friends, family, closeness.
4. **Esteem**: being good at something, self-respect, respect from others.
5. **Self-actualisation**: becoming all that one is able to be.

Late in life he added [[self-transcendence = living for something beyond oneself, such as others, faith or a cause]] above the fifth. In many Indian traditions the highest aim, moksha or liberation, is closer to this sixth step than to the fifth.

### Which need is most at stake?
Look at what is missing now, not at what the person says would be nice.

:::widget sort
{
  "prompt": "Which level of Maslow's hierarchy is most at stake?",
  "buckets": ["Physiological", "Safety", "Belongingness", "Esteem", "Self-actualisation"],
  "items": [
    { "text": "A migrant worker in Surat skips meals to send money home", "bucket": 0 },
    { "text": "A woman stays in a violent home because she has nowhere safe to go", "bucket": 1 },
    { "text": "A new hostel student feels lonely and desperate to make friends", "bucket": 2 },
    { "text": "A junior doctor longs for her consultant's recognition of her skill", "bucket": 3 },
    { "text": "A retired banker begins learning the sitar at 65 because he always wanted to make music", "bucket": 4 },
    { "text": "A family whose house was destroyed in floods is anxious about where they will live next month", "bucket": 1 }
  ]
}
:::

:::safety Violence at home is a safety need
For the woman in the violent home, talk about self-esteem comes later. Ask first if she is safe today, if children are at risk, and where she could go. Tell your senior the same day. The women's helpline in India is 181, and the emergency number is 112.
:::

### Needs from lack, needs from growth
There is a line between the fourth step and the fifth.

- [[Deficiency needs = needs that come from a lack and go quiet once they are met]], or **D-needs**, are the lower four. Drink, and thirst stops.
- **Being needs**, or **B-needs**, are about growth: truth, beauty, justice, meaning. They do not go quiet. The more music you know, the more you want to hear.

When D-needs are not met, a person falls ill. When B-needs are not met, Maslow saw another kind of trouble, [[metapathologies = states such as cynicism and emptiness that come when growth needs are not met]]: cynicism, not caring, feeling cut off. Think of the rich man who has everything and is bored by it all.

### What self-actualising people are like
Maslow studied people he admired, such as Lincoln, Einstein and Eleanor Roosevelt. He thought that fewer than 1 in 100 people get there. Again and again he saw:
- **Clear sight**: they see facts as they are, and can bear not knowing.
- **Acceptance** of themselves, others and nature, and natural, simple behaviour.
- **A task outside themselves**. He called them problem-centred.
- **Independence**: they need time alone and do not simply follow the crowd.
- **Fresh eyes**: the hundredth sunset still moves them.
- **A few deep friendships**, a feeling of kinship with all people, and humour that does not hurt.

They also have [[peak experiences = moments of intense joy, wonder and oneness]]. Many ordinary people have had one: at a birth, in music, on a mountain.

### The fear of being great
Shalini gets a place at a top college and does not go. “It's not for people like us.” Maslow called this the **Jonah complex**: the fear of one's own greatness. In the Bible, Jonah was called to a great task and ran away.

### The pyramid that Maslow never drew
Tap through the layers, but read the caption too.

:::widget layers
{
 "title": "Maslow's hierarchy (top = highest)",
 "shape": "pyramid",
 "layers": [
  {
   "label": "Self-transcendence (added later)",
   "detail": "Serving something beyond the self: altruism, spirituality, a cause."
  },
  {
   "label": "Self-actualisation",
   "detail": "Becoming everything one is capable of. A being need."
  },
  {
   "label": "Esteem",
   "detail": "Competence, achievement, respect from others."
  },
  {
   "label": "Belongingness and love",
   "detail": "Friendship, family, intimacy, acceptance."
  },
  {
   "label": "Safety",
   "detail": "Security, stability, protection from danger."
  },
  {
   "label": "Physiological",
   "detail": "Food, water, air, sleep, warmth."
  }
 ],
 "caption": "Maslow himself never drew this pyramid and said the order was flexible. The lower four are deficiency needs; the upper levels are growth needs."
}
:::

:::trap Maslow never drew the pyramid
A management consultant, Charles McDermid, drew it in 1960, and business books spread it. Maslow himself said that the order is **not rigid**, and that several needs are partly met at the same time. An artist may go hungry for her work. A soldier may give up safety for a cause. In an answer, draw the pyramid and add this line.
:::

### Is the order real?
Researchers asked people in 123 countries. What would you expect them to find?

:::widget decide
{
  "scene": "Two researchers, Tay and Diener, used a world survey in 123 countries to test whether people's needs are met in Maslow's order, and how each need relates to well-being.",
  "ask": "Predict the main finding.",
  "choices": [
    { "label": "Needs were universal, and people only felt good from higher needs once lower needs were fully met", "verdict": "ok", "outcome": "The first half is right; the second half is not.", "why": "People in poor countries still reported positive feelings from social and respect needs even when basic needs were not fully met." },
    { "label": "Needs were broadly universal, but their fulfilment did not follow a strict order; different needs related to different kinds of well-being", "verdict": "best", "outcome": "Correct. Basic and safety needs related most to life evaluation; social and respect needs to positive feelings; and higher needs were linked to well-being even when lower needs went unmet.", "why": "This supports Maslow's needs but not a rigid stepwise hierarchy." },
    { "label": "Maslow's needs did not exist in most countries", "verdict": "ok", "outcome": "The needs were found across cultures.", "why": "The list of needs held up better than their strict ordering." }
  ]
}
:::

Other criticisms are fair too. Maslow picked his great people himself, by his own values, and they were few. His ladder also reflects a culture where the single person comes first. One Chinese version puts belonging at the bottom, and serving society at the top.

### The ladder in OPD
The rigid ladder is wrong, but the reminder is right. After a flood, begin with safety, food, shelter and finding relatives. That is [[psychological first aid -> trauma/3.1]]. And if Mr Pawar cannot sleep because of a debt, talking therapy alone will not reach the cause. Ask about money, food and housing, and involve the social worker.

:::deeper What replaced the ladder in research
One group of evolutionary psychologists redrew the ladder in 2010. They put finding a partner, keeping a partner and raising children at the top, in place of self-actualisation. Many disagreed.

Research on needs today mostly uses three needs instead of five: to choose for oneself, to be good at something, and to be close to others. The evidence for these is stronger. [[Self-determination theory -> motivation-emotion/2.1]] explains them. Maslow's lasting gift is the question itself: what does a healthy life look like? [[Positive psychology -> applied/1.3]] grew from it.
:::

:::recall
1. List Maslow's five levels in order. || Physiological, safety, belongingness and love, esteem, self-actualisation (with self-transcendence added later).
2. Distinguish D-needs from B-needs. || D-needs come from lack and stop motivating once met; B-needs are growth needs that keep motivating.
3. What are metapathologies? || Problems such as cynicism, apathy and alienation from unmet B-needs.
4. What is the Jonah complex? || Fear of one's own greatness, leading people to avoid their potential.
5. Who actually drew the pyramid? || Charles McDermid, a consultant, in 1960.
6. What did Tay and Diener find? || Needs were universal but not fulfilled in a strict order; different needs related to different kinds of well-being.
:::

:::mcq
Q: Which of these is a B-need (being need) rather than a D-need?
- Safety
- *Justice and truth
- Esteem from others
- Belonging
> Justice and truth are growth needs, so they are B-needs. Safety, belonging and esteem from others all come from a lack and go quiet once they are met.
:::

## 2.4 Existential personality: May, Frankl and Yalom [core][beginner]
Rogers and Maslow were hopeful: given the right soil, people grow. Existential psychologists agree that we can choose. But they begin with the hard facts of life, not with hope.

### Four facts nobody can change
We will die. We are free, and so we are responsible for what we choose. Nobody can fully share what goes on inside us. And life hands us no ready meaning.

[[Existential psychology = the view that personality is how a person faces death, freedom, aloneness and meaning]] asks how a person **faces** these facts. Some look at them and live more fully. Others run, and the running makes them ill. The roots lie in philosophers such as Kierkegaard, Nietzsche, Heidegger and Sartre.

### Yalom's four givens
Irvin Yalom, a psychiatrist, called these facts the **givens**, or ultimate concerns. Each one pulls against a wish.

{compare}
| Given | The pull |
|---|---|
| **Death** | We know that we will die, and we want to live on |
| **Freedom** | We must choose, and we wish someone would choose for us |
| **Isolation** | We are alone inside, and we long to be part of something |
| **Meaninglessness** | Life gives no meaning, and we cannot live without one |

### How the givens show up in OPD
Few people say “I have a problem with death”. Tap each layer to see how it sounds in a clinic.

:::widget layers
{"title": "Yalom's four givens of existence", "shape": "stack", "layers": [{"label": "Death", "detail": "We know we will die, and wish to go on living. Clinically: death anxiety behind health worries and restless overwork."}, {"label": "Freedom", "detail": "We author our own lives, with no given structure. Clinically: avoiding decisions, waiting for someone else to choose."}, {"label": "Isolation", "detail": "However close we get, no one can fully share our experience. Clinically: clinging relationships or fear of being alone."}, {"label": "Meaninglessness", "detail": "The universe does not hand us meaning, yet we need it. Clinically: emptiness and apathy; Frankl's 'existential vacuum'."}], "caption": "Existential therapy helps people face these givens directly instead of defending against them."}
:::

### May: we are always in a world
Rollo May brought these ideas from Europe to America. His first word is [[Dasein = German for being there: a person and their world cannot be separated]]. You never meet a person alone. You meet a person in a world. That world has three sides:
- **Umwelt**: the world of body and nature.
- **Mitwelt**: the world shared with others.
- **Eigenwelt**: the world of oneself with oneself.

:::mnemonic Three German words
**Um** means around: the nature around me. **Mit** means with: with others. **Eigen** means own: my own self.
:::

A healthy person lives in all three. When someone comes to you, ask which side has gone silent.

:::widget sort
{
  "prompt": "Which of May's three modes of world is the person struggling with most?",
  "buckets": ["Umwelt (body and nature)", "Mitwelt (others)", "Eigenwelt (self)"],
  "items": [
    { "text": "After a diabetes diagnosis, Suresh feels betrayed by his body", "bucket": 0 },
    { "text": "A woman feels unseen by everyone in her joint family", "bucket": 1 },
    { "text": "A successful lawyer says, “I don't know who I really am under all this.”", "bucket": 2 },
    { "text": "A city-dweller feels cut off from nature and the seasons", "bucket": 0 },
    { "text": "A man cannot let anyone close after a divorce", "bucket": 1 },
    { "text": "A student can't decide what she values once her parents stop telling her", "bucket": 2 }
  ]
}
:::

### Healthy fear, unhealthy fear
Before her first surgery a young doctor is afraid. The fear fits, and it makes her check everything twice. May called this **normal anxiety**: in proportion to the threat, and useful for growth.

**Neurotic anxiety** is out of proportion. The person pushes it away and makes life smaller to avoid it.

Guilt also comes in two kinds. The normal kind tells us that we have not lived up to what we could be, or have hurt a bond. May called it **ontological guilt**, the guilt that belongs to being alive.

### The daimonic, love and will
Sex, anger and the wish for power are natural forces. May called such a force [[daimonic = a natural force in us, such as anger, that can create or destroy]]. Faced and used, anger can fight injustice. Pushed down, it breaks out as violence.

He also described four forms of love:
- **Sex**: bodily desire.
- **Eros**: the longing to unite and create.
- **Philia**: friendship.
- **Agape**: love that asks for nothing back.

**Will** is the power to move oneself towards a goal. May thought that modern people have split the two: love without will is only a wish, and will without love uses people. And we are free only inside our **destiny**, the things we did not choose: our body, our past, our death.

### Frankl: the will to meaning
Viktor Frankl, a psychiatrist in Vienna, was sent to Auschwitz and other camps. His wife and his parents died in the camps. He saw that prisoners with something to live for, a child or a book to finish, held on better. This is what he witnessed, not a study, but later work with survivors also supports the value of a purpose.

For Freud the main motive was pleasure, and for Adler power. For Frankl it is the [[will to meaning = Frankl's idea that our deepest wish is for a life that makes sense]].

:::widget flow
{
 "title": "Frankl's three roads to meaning",
 "layout": "tree",
 "nodes": [
  {
   "id": "m",
   "label": "The will to meaning"
  },
  {
   "id": "c",
   "label": "Creative",
   "parent": "m",
   "detail": "What we give to the world: work, deeds, creations. A nurse finding meaning in caring for patients."
  },
  {
   "id": "e",
   "label": "Experiential",
   "parent": "m",
   "detail": "What we receive: love, beauty, nature, truth. Meaning in a relationship or a sunrise."
  },
  {
   "id": "a",
   "label": "Attitudinal",
   "parent": "m",
   "detail": "The stance we take towards suffering that cannot be changed. The last human freedom."
  }
 ],
 "caption": "When all three are blocked, Frankl described an existential vacuum, and in illness a noogenic neurosis."
}
:::

The third road stays open even when nothing can be changed. A woman with advanced cancer cannot choose her illness. She can still choose how she meets it. Pain, guilt and death, which nobody escapes, he called the **tragic triad**.

### When meaning is missing
Emptiness and boredom, with nothing worth getting up for, are the **existential vacuum**. If a person becomes ill from it, Frankl spoke of [[noogenic neurosis = Frankl's word for illness that comes from a lack of meaning]].

:::safety Emptiness may be depression, or danger
“Nothing has any meaning” can be a question about life. It can also be depression, and it can come before a suicide attempt. Ask about sleep, appetite, joy and hope. Ask directly about thoughts of dying. Do this before you talk philosophy. If the answer is yes, stay with the person and call your senior at once.
:::

### Logotherapy: three tools
**Logotherapy** is Frankl's therapy through meaning. It has three tools:
- **Paradoxical intention**: the person wishes for the very thing they fear. The man who cannot sleep tries to stay awake.
- **Dereflection**: attention is turned away from oneself, to a task or a person.
- **Socratic dialogue**: questions that let the person find the answer alone.

Try to tell the first two apart.

:::widget decide
{
  "scene": "Arjun, 32, is so anxious about blushing during presentations that he blushes more. He has tried everything to stop it. His logotherapist suggests something unusual before his next team meeting.",
  "ask": "Which suggestion is paradoxical intention?",
  "choices": [
    { "label": "“Before you speak, tell yourself: today I'll show them the reddest face they've ever seen.”", "verdict": "best", "outcome": "Arjun laughs at the idea, feels less tense, and blushes less.", "why": "Paradoxical intention reverses the struggle: wishing for the symptom, often with humour, breaks the cycle of anticipatory anxiety. Similar ideas appear in modern exposure and acceptance-based therapies." },
    { "label": "“Focus your attention on helping your team understand the project, not on your face.”", "verdict": "ok", "outcome": "This helps too.", "why": "That is dereflection, Frankl's other technique: turning attention away from oneself towards something meaningful." },
    { "label": "“Avoid presentations until the blushing stops.”", "verdict": "harm", "outcome": "His avoidance grows and the fear spreads to meetings.", "why": "Avoidance maintains anxiety; neither logotherapy nor exposure-based approaches would advise it." }
  ]
}
:::

Why does the first one work? Fear of blushing causes blushing. When he wishes for it, the fear has nothing to hold on to. [[Exposure for anxiety -> therapies/2.1]] works in a similar way.

### An old Indian example
:::example An existential crisis in the Bhagavad Gita
The Gita opens with Arjuna on the battlefield of Kurukshetra, unable to fight, his limbs trembling, overwhelmed by the meaning of killing his own kin and teachers. Indian psychologists have often read this as an **existential crisis** about duty, freedom and death. 

Krishna's response is not reassurance but a philosophy of action without attachment to results (nishkama karma), close to Frankl's third road, the stance we take. Two Indian psychologists, Pande and Naidu, studied **anasakti** (non-attachment) and found that people higher in non-attachment reported less stress from the same life events.
:::

[[More on the Gita -> foundations/2.3]] is in the first topic. The link with Frankl is a comparison made today. The two do not say the same thing.

:::deeper How good is the evidence?
**Meaning** can be measured by questionnaire. People who feel that their life has meaning report less depression, in India too. A therapy centred on meaning, for people with advanced cancer, has been tested in trials. It eased hopelessness and the wish for a quicker death.

**Paradoxical intention** has modest support for sleeplessness and some fears.

**Death anxiety** was studied in the laboratory by reminding people of death and watching them defend their beliefs. A large attempt to repeat the classic result failed, so be careful with it.
:::

:::recall
1. Name May's three modes of world. || Umwelt (biological and physical), Mitwelt (others), Eigenwelt (self).
2. Distinguish normal from neurotic anxiety. || Normal: proportionate and faced constructively. Neurotic: disproportionate, leading to repression and withdrawal.
3. What is the daimonic? || A natural force (sex, anger, power) that can create or destroy depending on whether it is integrated.
4. Name May's four forms of love. || Sex, eros, philia, agape.
5. Give Frankl's three sources of meaning. || Creative, experiential, attitudinal.
6. Name Yalom's four givens. || Death, freedom, isolation, meaninglessness.
:::

:::mcq
Q: A man with insomnia is told by his therapist to try as hard as he can to stay awake all night. This is:
- Dereflection
- Socratic dialogue
- *Paradoxical intention
- Systematic desensitisation
> He is asked to want the thing he fears, which is paradoxical intention. Dereflection would turn his mind to something outside himself. Socratic dialogue uses questions. Systematic desensitisation is a step by step behaviour therapy with relaxation.

Q: Frankl's term for illness arising from a lack of meaning is:
- Neurotic anxiety
- Existential guilt
- Metapathology
- *Noogenic neurosis
> Illness from a lack of meaning is noogenic neurosis. Neurotic anxiety is May's term for fear out of proportion. Existential guilt is about not living up to what one could be. Metapathology is Maslow's word for unmet growth needs.
:::

## 2.5 Bandura and Rotter: learning, expectancy and control [core][beginner]
The humanists spoke of growth, the existentialists of meaning. Bandura and Rotter ask something more practical: what has this person learnt to expect? If you expect to fail, you do not try. If you do not try, you fail.

Their theories are called [[social-cognitive = explaining behaviour by what people learn from others and by what they expect and believe]]. They keep the careful experiments of the [[behaviourists -> learning-memory/1.3]], and add what goes on in the head.

### A loop with three corners
Albert Bandura said that three things push each other all the time: the **person** (thoughts, feelings, body), the **behaviour** and the **environment**. This is [[reciprocal determinism = the idea that person, behaviour and surroundings all influence each other]].

:::widget flow
{
 "title": "Reciprocal determinism: a shy student",
 "layout": "cycle",
 "nodes": [
  {
   "id": "p",
   "label": "Person",
   "detail": "Belief: “I have nothing useful to say.” Anxiety in class."
  },
  {
   "id": "b",
   "label": "Behaviour",
   "detail": "She stays silent in discussions."
  },
  {
   "id": "e",
   "label": "Environment",
   "detail": "The teacher stops calling on her; classmates don't ask her views."
  }
 ],
 "edgeLabels": {
  "p>b": "guides",
  "b>e": "shapes",
  "e>p": "confirms"
 },
 "caption": "Each part influences the others. A teacher can break the loop at any point: a small, safe speaking task changes behaviour, which changes the environment and then the belief."
}
:::

A loop is good news. You can break it at any corner. The teacher does not have to wait until the girl feels confident.

### Learning by watching
Nobody taught you how to behave in a lift. You watched. Bandura called this [[observational learning = learning by watching what others do and what happens to them]], or modelling. It needs four steps.

:::widget flow
{
 "title": "Bandura's four steps of observational learning",
 "layout": "chain",
 "nodes": [
  {
   "id": "a",
   "label": "Attention",
   "detail": "Noticing the model. More likely if the model is similar, high status, attractive or rewarded."
  },
  {
   "id": "r",
   "label": "Retention",
   "detail": "Storing what was seen as images or words."
  },
  {
   "id": "p",
   "label": "Reproduction",
   "detail": "Having the skills to perform it."
  },
  {
   "id": "m",
   "label": "Motivation",
   "detail": "A reason to act: direct, vicarious or self-reinforcement."
  }
 ],
 "caption": "A failure at any step blocks imitation. The Bobo doll follow-up showed motivation decides performance even when learning has happened."
}
:::

:::mnemonic Modelling: "ARRM"
**A**ttention, **R**etention, **R**eproduction, **M**otivation. Or remember: you can't copy what you didn't **see**, can't **remember**, can't **do**, or don't **want** to do.
:::

### The Bobo doll
In his best known study, children watched an adult hit a large inflatable doll. Later many of them hit it in the same way, and even used the same words.

:::widget figure
{"id": "bobo-doll"}
:::

In a second study some children saw the adult punished for it. They copied less. But when they were offered a reward for showing what they had seen, they could do it just as well. So they had **learnt** it without showing it. Learning and doing are two things. [[More on this study -> learning-memory/2.4]] is in the learning topic.

### “Can I do it?”
Reena knows that insulin will control her sugar. She also thinks: I could never put a needle into myself. The first belief is an [[outcome expectancy = the belief that an action will lead to a certain result]]. The second is about [[self-efficacy = the belief that I am able to do what is needed to reach a goal]].

You need both. Many patients agree with every word of your advice and still do nothing, because they do not believe they can. More facts will not help them. More self-efficacy will.

Self-efficacy is about one task: “I can give an injection.” It is not the same as liking yourself, which is [[self-esteem -> personality-theories/3.4]].

### Four ways to build self-efficacy
From strongest to weakest, more or less:

| Source | What it looks like |
|---|---|
| **Mastery experience** | You did it yourself. This is the strongest |
| **Vicarious experience** | You saw someone like you do it |
| **Verbal persuasion** | Someone you trust says that you can |
| **Body and mood** | You read a pounding heart as energy, not as panic |

So give small steps that are sure to succeed. Reena first injects an orange, then herself with the nurse beside her, then alone.

:::widget sort
{
  "prompt": "Which source of self-efficacy is being built?",
  "buckets": ["Mastery", "Vicarious", "Verbal persuasion", "Physiological state"],
  "items": [
    { "text": "An intern takes blood successfully from three patients in a row", "bucket": 0 },
    { "text": "A shy student watches a classmate like her give a confident seminar", "bucket": 1 },
    { "text": "A coach tells a nervous athlete, “You've trained for this; you're ready.”", "bucket": 2 },
    { "text": "Before a viva, a student learns to label her pounding heart as energy, not panic", "bucket": 3 },
    { "text": "A man recovering from a heart attack walks a little further each day", "bucket": 0, "why": "Graded tasks that guarantee success are the most powerful builder of self-efficacy, used in cardiac and stroke rehabilitation." },
    { "text": "A diabetic patient sees a video of someone her age learning to inject insulin", "bucket": 1 }
  ]
}
:::

### Guiding oneself, and excusing oneself
People also steer themselves. We set a standard, watch what we do, and praise or blame ourselves. Bandura called this **self-regulation**.

How, then, do decent people do harm? They switch this inner judge off. He called it [[moral disengagement = ways of thinking that let a person do harm and still feel good about themselves]]. It has eight forms:
- calling it right (“it teaches them discipline”), using soft words (“just ragging”), or comparing it with something worse
- passing the blame up (“I was told to”) or spreading it (“we all did it”)
- making the damage look small
- seeing the other as less than human, or saying they brought it on themselves

Groups have beliefs too. **Collective efficacy** is the shared belief of a village or a ward team: together we can do this.

### Rotter's formula
Julian Rotter put the same way of thinking into one line:

**Behaviour potential = f (Expectancy and Reinforcement value)**

In words: how likely you are to do something depends on two things. How sure are you that it will work? And how much do you want what it brings? The letter f only means “depends on”.
- Imran wants a government job very much (high value). He thinks that posts go only to people with contacts (low expectancy). He stops filling in forms.
- His sister thinks that she would easily get a post, and does not want one. She does not apply either.

If either is close to zero, nothing happens. Rotter added that what counts is the situation **as the person sees it**.

### Who holds the steering wheel?
From a thousand small experiences we form a general belief: does what I do change what happens to me? That is [[locus of control = the general belief that what happens to me depends on me, or on luck, fate and other people]]. Locus means place.

:::widget compare
{"title": "Internal or external locus of control", "a": {"label": "Internal", "points": ["'What happens to me depends on what I do'", "More effort after failure", "More health-protective behaviour", "Seeks information and solutions"], "summary": "Generally linked with better coping and achievement, when real control exists."}, "b": {"label": "External", "points": ["'It depends on luck, fate or powerful others'", "Less effort after failure", "Less likely to follow health advice", "More helplessness and depression"], "summary": "Can be realistic when control really is limited, such as for many people facing poverty or discrimination. Rotter's scale measures a general expectancy, not a fixed trait."}}
:::

- **Internal**: “It depends on what I do.”
- **External**: “It depends on luck, fate or powerful people.”

Rotter's **I-E scale** has 29 pairs of statements. Six of them are fillers and do not count. A higher score means **more external**. Hanna Levenson split external into two, **powerful others** and **chance**. Her IPC scale is used a lot in India, where a powerful person really may decide.

### Is internal always better?
Two farmers face the same dry field.

:::widget decide
{
  "scene": "Two farmers in Vidarbha face the same failed monsoon. Ramesh says, “If I switch crops and use drip irrigation, I can get through this.” Govind says, “It's all in God's hands and the moneylender's; what I do changes nothing.”",
  "ask": "Which statement is most accurate about locus of control here?",
  "choices": [
    { "label": "Ramesh has an internal locus and is likely to take active steps; but if the situation is genuinely uncontrollable, his self-blame may grow when things fail", "verdict": "best", "outcome": "This is the nuanced answer.", "why": "Internal locus predicts active coping, but beliefs must fit reality. Interventions should give real control (credit, crop insurance, irrigation) as well as change beliefs." },
    { "label": "Govind's external locus is a symptom of depression", "verdict": "ok", "outcome": "It may be, but not necessarily.", "why": "External locus is a belief pattern, often shaped by real powerlessness, debt and caste; it is not a diagnosis." },
    { "label": "Locus of control doesn't apply to rural communities", "verdict": "harm", "outcome": "Useful insights about agency and support are missed.", "why": "Locus of control has been studied widely in rural India and predicts coping and help-seeking." }
  ]
}
:::

An internal belief usually goes with better health and coping. But when a thing truly cannot be controlled, it turns into self-blame. And when people are held back by poverty or discrimination, an external belief may simply be correct. Do not treat a true belief as a symptom. Help the person find the part they can control.

:::safety Debt, loss and hopelessness
A farmer who says “whatever I do changes nothing” after a failed crop and with a loan may be at risk. Ask about low mood and about thoughts of suicide, in plain words. Ask about pesticide and other dangers at home, and involve the family in keeping them locked away.
:::

:::deeper The snake study, and three look-alikes
People with a strong fear of snakes were helped in three ways. Those who handled a snake step by step with the therapist gained most, more than those who only watched. Their self-efficacy foretold what they would do next better than what they had done before.

Keep three ideas apart:
- **Self-efficacy**: can I do it?
- **Self-esteem**: am I worth something?
- **Locus of control**: does what I do matter at all?

Rotter's formula belongs to a large family of ideas in which wanting is multiplied by expecting. You meet it again in [[motivation at work -> applied/1.4]].
:::

:::recall
1. What is reciprocal determinism? || Person, behaviour and environment all influence each other.
2. Name the four sub-processes of observational learning. || Attention, retention, reproduction, motivation.
3. Distinguish self-efficacy from outcome expectancy. || Self-efficacy: I can do it. Outcome expectancy: doing it will lead to the result.
4. What is the strongest source of self-efficacy? || Mastery experiences.
5. State Rotter's formula. || Behaviour potential = f (expectancy and reinforcement value).
6. What does Levenson's IPC scale add? || It splits external locus into powerful others and chance.
:::

:::mcq
Q: A student is sure that regular revision leads to good marks, but doubts she can stick to a revision schedule. Bandura would say she has:
- *High outcome expectancy but low self-efficacy
- Low outcome expectancy and high self-efficacy
- An external locus of control
- Low reinforcement value
> She believes that revision works, so outcome expectancy is high. She doubts that she can keep to it, so self-efficacy is low. Low outcome expectancy with high self-efficacy is the reverse. An external locus of control would mean marks depend on luck or teachers. Low reinforcement value would mean she does not care about marks.
:::

## 2.6 Mischel and Kelly: the person as a system and as a scientist [core][beginner]
You met Mischel as the man who attacked traits. He did not stop there. He built a theory that shows how people can change from place to place and still be themselves. George Kelly had asked a related question earlier: what does the world look like through this person's glasses?

### Waiting for the second marshmallow
Mischel left a small child alone with a sweet. Eat it now, or wait until I come back and get two. This is [[delay of gratification = giving up something small now to get something better later]].

Who managed to wait? Not the children who stared at the sweet with clenched fists. Those who sang, covered their eyes, or imagined that the marshmallow was a cloud waited longest. Self-control was a **skill of attention and thinking**. A skill can be taught, and you can teach it to a person with cravings.

### Did the marshmallow foretell success?
Early reports said that children who waited did better at school years later. Then others tried again with many more children.

:::widget decide
{
  "scene": "In 2018 other researchers repeated the marshmallow test with about 900 children from a large, diverse US study, and followed them to age 15. This time they also measured family background and early cognitive ability.",
  "ask": "Predict what they found.",
  "choices": [
    { "label": "The link between waiting and later achievement was as strong as in the original study", "verdict": "ok", "outcome": "The link was much weaker.", "why": "The original follow-ups had small, privileged samples from a university nursery." },
    { "label": "The link was about half the size, and shrank by about two-thirds after accounting for family background and early ability", "verdict": "best", "outcome": "Correct. Waiting predicted achievement modestly, but much of that was explained by social and cognitive factors; and waiting did not predict behaviour problems at 15.", "why": "Delay is partly a marker of the child's circumstances: a child from a home where promises are often broken may sensibly take the treat now (a 2013 study showed children waited less after an unreliable experimenter)." },
    { "label": "There was no link at all with any later outcome", "verdict": "ok", "outcome": "A modest link remained for achievement.", "why": "It was a conceptual replication with a smaller, more qualified effect, not a total failure." }
  ]
}
:::

Look at it from the child's side. In a home where promises are often broken, taking the sweet now is wise. Do not call such a child weak.

### If this, then that
Two boys at a summer camp fight equally often. A trait score would call them the same. Researchers watched them hour by hour and saw something else.
- **If** other boys tease Vikram, **then** he hits. **If** an adult warns him, **then** he obeys.
- With Sameer it is the other way round.

Each pattern stayed the same all summer. Mischel called it an [[if-then signature = a person's own stable pattern of what they do in which situation]]. The person changes from situation to situation, and the pattern of changes does not. So do not ask only “Is he aggressive?” Ask “When, with whom, and after what?”

### What lies between if and then
Between the situation and the act, a network inside the person lights up. Mischel and Yuichi Shoda called it the **cognitive-affective personality system**, or [[CAPS = cognitive-affective personality system, Mischel's network of thoughts and feelings that a situation sets off]]. It has five kinds of units.

:::widget layers
{
 "title": "Mischel's cognitive-affective units",
 "shape": "stack",
 "layers": [
  {
   "label": "Encodings",
   "detail": "How I categorise situations, people and myself: “This is a test of my competence.”"
  },
  {
   "label": "Expectancies and beliefs",
   "detail": "About outcomes and my own efficacy: “If I speak up, I'll be laughed at.”"
  },
  {
   "label": "Affects",
   "detail": "Feelings and emotional reactions triggered by the situation."
  },
  {
   "label": "Goals and values",
   "detail": "What I want and care about."
  },
  {
   "label": "Competencies and self-regulatory plans",
   "detail": "What I can do and how I manage myself to reach goals."
  }
 ],
 "caption": "A situation activates some units, which activate others, producing a stable if-then signature."
}
:::

Follow it in Vikram. He **encodes** the joke as an insult. He **expects** that he will look weak. He **feels** hot anger. His **goal** is respect. And hitting is the only **skill** he has. A counsellor can work on any of the five.

### Kelly: everyone is a scientist
George Kelly was a counsellor in poor farming country in Kansas. He noticed something odd. Even an explanation that he had made up could help a client, if it let them see things in a new way.

So he pictured each **person as a scientist**. We guess what will happen, we test the guess, and we change it, or we don't. There is always another way to see the same event. He called this [[constructive alternativism = Kelly's idea that any event can be seen in more than one way]]. Your past happened, but you can read it anew.

### Constructs: the glasses we look through
A [[personal construct = a pair of opposites that a person uses to make sense of people and events]] always has two ends, such as friendly or cold, safe or dangerous. We all have our own set. When Neha meets someone, she first asks “clever or stupid?” Her brother asks “loyal or false?” They meet the same uncle and see two different men.

Kelly's main sentence, the **fundamental postulate**, should be learnt as it is:

:::define Kelly's fundamental postulate
A person's processes are psychologically channelised by the ways in which he anticipates events.
:::

In plain words: what we think, feel and do runs along the tracks of what we expect.

### The eleven corollaries
A corollary is a statement that follows from the main one. Kelly gave eleven. The first six say what constructs are like:
- **Construction**: we expect what we have seen repeat.
- **Individuality**: people differ in how they see events.
- **Organisation**: some constructs stand above others.
- **Dichotomy**: every construct has two ends.
- **Choice**: we choose the end that promises to help us grow.
- **Range**: each construct fits only some events.

The other five say how constructs change and are shared:
- **Experience**: they change as we live.
- **Modulation**: some systems let new things in, some do not.
- **Fragmentation**: we can hold parts that do not agree.
- **Commonality**: people with similar constructs are alike in mind.
- **Sociality**: to get on with someone, I must understand how they see things.

:::mnemonic Kelly's eleven corollaries
"**C**an **I** **O**rganise **D**ichotomous **C**hoices **R**ange **E**xperience **M**odulate **F**ragments **C**ommonly **S**ocially": construction, individuality, organisation, dichotomy, choice, range, experience, modulation, fragmentation, commonality, sociality.
:::

The last one is a rule for every helper.

### Feelings, seen Kelly's way
Kelly explained even feelings by constructs.

{compare}
| Feeling | What is happening |
|---|---|
| **Anxiety** | Something comes that none of my constructs fits |
| **Threat** | My most central constructs are about to change |
| **Guilt** | I have stepped out of the role that makes me who I am |
| **Hostility** | My prediction has failed, and I try to force the facts to fit it |

A husband is sure that his wife is unfaithful. Nothing proves it, so he checks and provokes her until she shouts. “You see?” That is hostility in Kelly's sense.

### Finding a person's constructs
Kelly's tool is the **Role Construct Repertory Test**, or [[Rep test = Kelly's method of comparing three known people at a time to find someone's constructs]]. The client names people who matter. Then you take three at a time and ask: how are two of them alike, and different from the third?

:::widget worked
{
  "title": "Eliciting constructs with the Rep test: Sunita, 28",
  "steps": [
    { "q": "Sunita is given three cards: 'My father', 'My best friend', 'A boss I disliked'. How are two alike and different from the third?", "a": "“My father and my old boss both made me feel small. My best friend makes me feel heard.” The construct: makes me feel small versus makes me feel heard." },
    { "q": "Next triad: 'My mother', 'Myself', 'A teacher I admired'. Two alike, one different?", "a": "“My mother and I always put others first. My teacher said no when she needed to.” Construct: self-sacrificing versus able to say no." },
    { "q": "What does the therapist do with these constructs?", "a": "Notice which constructs are core and how Sunita places herself on them. She construes herself at the 'self-sacrificing' pole and links 'able to say no' with people she admires but feels distant from." },
    { "q": "How might fixed-role therapy use this?", "a": "Write a sketch of a character who is warm but can say no, and invite Sunita to experiment by living as that person for a short period, then review what she learnt." }
  ],
  "yourTurn": [
    { "q": "A client puts every person in his grid at the 'trustworthy' or 'betrayer' pole, with no one in between, and he has few other constructs. What does this suggest about his construct system?", "a": "A tight, constricted system dominated by one core construct, so new people can only be seen in these terms. Therapy would aim to loosen and elaborate it with new constructs." }
  ]
}
:::

Put the answers into a table of people and constructs and you have a **repertory grid**, which can be worked out in numbers. In **fixed-role therapy** the two write a sketch of a new character. The client then lives as this person for a short, agreed time. It is an experiment, not a new self.

:::deeper What came after Mischel and Kelly
Mischel's network came before today's work in which people report on their phones, many times a day, how they feel and where they are. A separate network can then be drawn for each person.

Kelly's constructs are close relatives of the **schemas** in cognitive therapy, and Aaron Beck said so himself. Grids are still used in clinics, companies and market research.

Self-control also depends on having enough. Sugarcane farmers in Tamil Nadu did worse on thinking tasks before the harvest, when money was short, than after it. They were the same people.
:::

:::recall
1. What did children who waited longest in the marshmallow test do? || Distracted themselves or changed how they thought about the treat.
2. What did the 2018 marshmallow replication find? || The link with later achievement was about half the original, and largely explained by background and early ability.
3. Name Mischel's five cognitive-affective units. || Encodings, expectancies and beliefs, affects, goals and values, competencies and self-regulatory plans.
4. What is an if-then signature? || A stable pattern of behaving in particular ways in particular situations.
5. State Kelly's fundamental postulate. || A person's processes are psychologically channelised by the ways in which he anticipates events.
6. How did Kelly define anxiety? || Recognising that events lie outside the range of convenience of one's constructs.
:::

:::mcq
Q: In Kelly's theory, an emotion defined as "trying to force evidence for a prediction that has already failed" is:
- Anxiety and fear
- *Hostility
- Guilt
- Threat
> Forcing the facts to fit a prediction that has failed is hostility. Anxiety and fear come when no construct fits. Guilt comes from stepping out of one's core role. Threat is the sense that core constructs are about to change.

Q: A child is aggressive when teased by peers but very obedient when corrected by teachers, and this pattern is stable for months. Mischel would describe this as:
- Low trait consistency, so personality doesn't exist
- A cardinal trait
- *A stable if-then behavioural signature
- Reciprocal determinism
> If teased, then aggressive; if corrected, then obedient: this is a stable if-then signature. Low trait consistency does not mean that personality doesn't exist, because the pattern itself is stable. A cardinal trait would show nearly everywhere. Reciprocal determinism is Bandura's loop of person, behaviour and environment.
:::

## 2.7 Level check · Beginner [core][beginner]
Score 80% or more to open the Advanced level.

:::mcq
Q: Averaging behaviour across many occasions to raise trait-behaviour correlations was shown by:
- Walter Mischel
- Gordon Allport
- William Fleeson
- *Seymour Epstein
> Seymour Epstein showed that averaging many occasions raises the link. Walter Mischel had raised the problem. Gordon Allport founded trait psychology. William Fleeson described traits as the centre of changing states.

Q: People becoming, on average, more conscientious and less neurotic with age is called:
- *The maturity principle
- Cumulative continuity
- Rank-order stability of traits
- Functional autonomy
> The group as a whole matures: the maturity principle. Cumulative continuity means that people keep their place more firmly with age, and rank-order stability of traits is that same keeping of place. Functional autonomy is about motives.

Q: Rogers called the gap between self-concept and actual experience:
- Conditions of worth
- The phenomenal field
- *Incongruence
- Positive regard
> The gap itself is incongruence. Conditions of worth are what cause it. The phenomenal field is the person's private world. Positive regard is the warmth that everyone needs.

Q: Which is NOT one of Rogers's core conditions?
- Empathy
- *Interpreting the transference
- Genuineness
- Unconditional positive regard from the therapist
> Interpreting the transference belongs to psychodynamic therapy. Empathy, genuineness and unconditional positive regard from the therapist are the three core conditions.

Q: In Maslow's theory, being needs differ from deficiency needs because they:
- Are more urgent than physiological needs
- Appear only in childhood
- Are shared only by animals
- *Continue to motivate after they are met
> Growth needs continue after they are met. They are not more urgent than physiological needs. They do not appear only in childhood, and they are not shared only by animals: Maslow saw them as the most human needs.

Q: The fear of one's own greatness, in Maslow's terms, is the:
- *Jonah complex
- Metapathology
- Peak experience
- Existential vacuum
> Fear of one's own greatness is the Jonah complex. Metapathology is trouble from unmet growth needs. A peak experience is a moment of great joy. Existential vacuum is Frankl's word for emptiness.

Q: May's Eigenwelt refers to the:
- Physical and biological world
- *Relationship with oneself
- World of relationships with others
- Collective unconscious
> Eigen means own: the relationship with oneself. The physical and biological world is Umwelt. The world of relationships with others is Mitwelt. The collective unconscious is Jung's idea.

Q: Frankl's attitudinal source of meaning refers to:
- What we create
- What we experience in love, nature and beauty
- Our relationships with others
- *Our stance towards unavoidable suffering
> It is the stance we take when suffering cannot be avoided. What we create is the creative source. What we experience in love, nature and beauty is the experiential one, and our relationships with others belong there too.

Q: Yalom's four ultimate concerns are death, freedom, isolation and:
- Guilt and shame
- Anxiety
- *Meaninglessness
- Love and belonging
> The fourth is meaninglessness. Guilt and shame, anxiety, and love and belonging are all part of life, but they are not on his list of givens.

Q: The strongest source of self-efficacy in Bandura's theory is:
- *Mastery experiences
- Verbal persuasion
- Vicarious experience
- Physiological states
> Doing it yourself is strongest: mastery experiences. Vicarious experience, seeing someone like you succeed, comes next. Verbal persuasion is weaker alone. Physiological states help or harm by how you read them.

Q: Bandura's model where person, behaviour and environment influence each other is:
- Self-regulation
- Observational learning
- *Reciprocal determinism
- Moral disengagement
> Three corners that push each other are reciprocal determinism. Self-regulation is steering oneself. Observational learning is learning by watching. Moral disengagement is switching off the inner judge.

Q: On Rotter's I-E scale, a higher score indicates:
- A more internal locus
- Higher self-efficacy
- Higher reinforcement value
- *A more external locus
> The scale is scored so that high means a more external locus. A more internal locus gives a low score. Higher self-efficacy and higher reinforcement value are other ideas and are not measured by it.

Q: Which is one of Mischel's five cognitive-affective units?
- Source traits
- *Encodings
- Ergs
- Conditions of worth
> Encodings are how we read situations and people. Source traits and ergs belong to Cattell. Conditions of worth belong to Rogers.

Q: Kelly's view that events can always be interpreted in alternative ways is called:
- *Constructive alternativism
- The fundamental postulate of anticipation
- The range corollary
- The commonality corollary
> There is always another way to see an event: constructive alternativism. The fundamental postulate of anticipation says that we run along the tracks of what we expect. The range corollary says each construct fits only some events. The commonality corollary is about people who see alike.

Q: In fixed-role therapy, the client:
- Lies on a couch and free-associates
- *Acts as a newly written character for a while
- Is given tokens and rewards for each new behaviour
- Sorts cards into piles
> The client acts as a newly written character for a while. Lying on a couch and saying whatever comes to mind is psychoanalysis. Tokens and rewards belong to behaviour therapy. Sorting cards into piles is the Q-sort.
:::
`;
