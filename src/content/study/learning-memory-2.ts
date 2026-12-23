/* Module · Learning and memory, Part II (Beginner level: conditioning and learning). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part II · Beginner: conditioning and learning in depth

## 2.1 Classical conditioning: timing, extinction and its limits [core][beginner]
You know that a bell can come to mean food. Two practical questions remain. What makes the link strong? And when a learned fear fades in treatment, where does it go? The second answer decides whether a patient relapses.

Check the names first. In the picture below, cover the labels and say each one.

:::widget link
{"figure":"pavlov-apparatus","title":"Pavlov's dog, without the labels","note":"Name each part before you open it: which one is the UCS, and which will become the CS?","with":{"quiz":true}}
:::

### Why timing matters
A signal is useful only if it comes **before** the event. Someone who shouts "Bus!" after the bus has gone tells you nothing. The four possible timings follow this rule. CS is the learned signal and UCS is the event that works by itself.

{rows}
| Timing | What happens | How well it works |
|---|---|---|
| **Delay**, also called forward | The CS starts first and is still on when the UCS comes | Best |
| **Trace** | The CS starts and stops, then a gap, then the UCS | Good if the gap is short |
| **Simultaneous** | Both start together | Weak |
| **Backward** | The UCS comes first, then the CS | Weakest |

In trace conditioning the brain must hold the signal in mind across the gap. That needs the [[hippocampus = a curved structure deep in the temporal lobe that is needed to form new memories of events]]. In backward conditioning the signal may even come to mean "it is over, you are safe".

### Put the timings in order
Order them by usefulness: which signal gives the best warning?

:::widget timeline
{"prompt": "Rank the four timing arrangements from the strongest conditioning to the weakest.", "events": [{"label": "Delay: the CS starts first and is still on when the UCS arrives", "when": "Strongest"}, {"label": "Trace: the CS starts and stops, a short gap, then the UCS", "when": "2nd"}, {"label": "Simultaneous: CS and UCS start together", "when": "3rd"}, {"label": "Backward: the UCS comes first, then the CS", "when": "Weakest"}], "why": "Conditioning is about prediction. A signal that comes before the event and overlaps it predicts best. A signal that arrives after the event predicts nothing, and may even come to mean 'it is over'."}
:::

### How long should the gap be?
A tone sounds, then a puff of air hits the eye. Soon the person blinks at the tone. Guess the best gap between the two.

:::widget guess
{
  "prompt": "In eyeblink conditioning (a tone followed by a puff of air to the eye), what gap between the start of the tone and the air puff gives the fastest learning?",
  "min": 0,
  "max": 5,
  "step": 0.1,
  "unit": "seconds",
  "answer": [0.2, 0.8],
  "reveal": "About half a second. For quick reflexes, the best interval is short. For taste aversion, as you will see, learning happens even when illness comes hours after the taste. The 'best' interval depends on what is being learned.",
  "clinician": "Optimal interstimulus intervals differ by preparation: roughly 250 to 500 ms for human and rabbit eyelid conditioning, seconds for conditioned fear (freezing, suppression), and up to hours for conditioned taste aversion. Trace conditioning, unlike delay conditioning, depends on the hippocampus and, in humans, on awareness of the contingency."
}
:::

### Signals that borrow their power
A signal can train another signal, with no food at all. There are two ways, and only the order differs.
- [[Higher-order conditioning = using an already learned signal to give power to a new one]]: the bell already means food. Now a light comes with the bell. Soon the light alone makes the dog drool. Money and marks get part of their pull this way.
- [[Sensory preconditioning = two neutral signals are linked first, and later both work although only one was paired with the event]]: the light and the tone come together first, when neither means anything. Then only the tone is paired with food. Now the light works too.

The second one is remarkable. The link between light and tone was learned silently, with no reward, and showed itself only later.

### Extinction is new learning, not erasing
When a feared dog does no harm again and again, the fear fades. It is tempting to say that the fear is gone. It is not. The brain now holds two memories: "dogs hurt" and "dogs are safe". They compete, and the newer one is more easily lost. Four findings show this.

:::widget flow
{"title": "Four ways an extinguished fear comes back", "layout": "tree", "nodes": [{"id": "root", "label": "Fear extinguished in the clinic", "detail": "The fear response has faded during treatment. The old learning is still stored, held back by a new 'it is safe now' memory."}, {"id": "sr", "label": "Spontaneous recovery", "parent": "root", "detail": "Time passes. The newer safety learning weakens faster than the old fear, so some fear returns on its own."}, {"id": "rn", "label": "Renewal", "parent": "root", "detail": "A change of setting. The safety learning was tied to the clinic, so the fear returns at home or in a new place."}, {"id": "ri", "label": "Reinstatement", "parent": "root", "detail": "One fresh, unsignalled scare brings the old fear back, even without the original cue being paired again."}, {"id": "ra", "label": "Rapid reacquisition", "parent": "root", "detail": "Pairing the cue with the bad event once more brings the fear back much faster than the first time it was learned."}], "caption": "All four show the same thing: extinction is new learning laid on top of the old, not erasing it."}
:::

Learn the four names with one question each.
- **Spontaneous recovery**: has time passed?
- [[Renewal = the return of a faded response when the setting changes]]: has the place changed?
- [[Reinstatement = the return of a faded response after one fresh, unexpected bad event]]: has there been a new scare?
- **Rapid reacquisition**: were signal and event paired again, so that the fear came back faster than it was first learned?

### The fear that came back at home
Sneha did well in the clinic garden. Decide what her setback means before you choose a plan.

:::widget decide
{
  "scene": "Sneha, 29, a software tester in Pune, had a fear of dogs. Over eight sessions of gradual exposure in the clinic's garden with a calm therapy dog, her fear dropped almost to zero. Two weeks later, a stray barks at her near her home, and the fear is back.",
  "ask": "What does learning theory say, and what should the plan be?",
  "choices": [
    { "label": "The therapy failed; the fear was never really reduced", "verdict": "harm", "outcome": "Sneha loses hope and stops treatment.", "why": "The fear did fall. What she shows is renewal: extinction learned in one context does not fully transfer to another. That calls for more exposure, not giving up." },
    { "label": "This is renewal of an extinguished fear; continue exposure in several real contexts (her street, a park, a friend's house), with different dogs, and prepare her for occasional returns of fear", "verdict": "best", "outcome": "Fear falls again and stays lower across settings.", "why": "Varying contexts and stimuli during exposure makes the new 'safe' learning more general, and expecting relapses reduces their impact. This is the inhibitory-learning approach to exposure." },
    { "label": "Switch to medicine only, since behaviour therapy does not last", "verdict": "ok", "outcome": "Medicine may help anxiety in general, but specific phobias respond best to exposure.", "why": "For specific phobias, exposure is the treatment of choice. A setback is a reason to strengthen it, not abandon it." }
  ]
}
:::

:::safety Say this before treatment ends
Tell every person treated for fear: "Some of it may come back, in a new place or after a scare. That is normal, and it does not mean that the treatment failed. Go back to the steps." Someone who has not been told may feel hopeless and stop.
:::

### Peter and the rabbit
In 1924 Mary Cover Jones worked with Peter, aged about three, who was afraid of rabbits. While he ate food that he liked, a caged rabbit was brought a little nearer each day. The pleasure of eating slowly took the place of fear. This is [[counterconditioning = teaching a new, opposite reaction to a feared thing by pairing it with something pleasant]].

It is Little Albert in reverse. Jones is often called the mother of behaviour therapy, because Joseph Wolpe's method for phobias grew out of the same idea. [[Behaviour therapy today -> therapies/2.1]] still uses it.

### When fear spreads too far
You met generalisation with Little Albert. Draw it as a curve, with likeness to the signal along the bottom and strength of response up the side. The result is the [[generalisation gradient = a curve showing how the response weakens as things become less like the learned signal]]. A steep curve means that the person tells safe from dangerous quickly.

In anxiety disorders the curve is often too flat. After one accident on one road, all roads feel deadly. Good treatment makes the curve steep again, through many safe meetings with things that only resemble the danger.

:::recall
1. Which temporal arrangement gives the strongest conditioning? || Delay (forward) conditioning, with the CS overlapping the start of the UCS.
2. What is sensory preconditioning? || Two neutral stimuli are paired; one is then conditioned; the other also produces the CR.
3. Name four findings that show extinction does not erase learning. || Spontaneous recovery, renewal, reinstatement, rapid reacquisition.
4. What did Mary Cover Jones do? || Counterconditioned a child's fear of rabbits by pairing the rabbit with eating.
:::

:::mcq
Q: A patient's fear of injections is extinguished in the clinic, but it returns when she visits a different hospital. This is called:
- Reinstatement
- Sensory preconditioning
- Spontaneous recovery
- *Renewal
> Renewal is right: the place changed and the fear came back. Reinstatement needs a fresh scare. Spontaneous recovery needs only the passing of time in the same place. Sensory preconditioning is about linking two neutral signals.

Q: In which arrangement is conditioning usually weakest?
- *Backward conditioning
- Trace conditioning
- Simultaneous conditioning
- Delay conditioning
> Backward conditioning is weakest, because a signal that comes after the event predicts nothing. Delay conditioning is strongest. Trace conditioning works if the gap is short. Simultaneous conditioning is weak, yet usually better than backward.

Q: Farida's fear of lifts faded in treatment months ago. Today a lift jolted hard with her inside, and now she fears every lift again. What happened?
- Renewal, because she was in a new building
- *Reinstatement, because she had a fresh scare
- Spontaneous recovery, because time had passed
- Habituation, because she met the lift again
> Reinstatement is right: one new bad event brought the old fear back. Renewal would come from a change of place alone. Spontaneous recovery would come from time alone, with no scare. Habituation would make her react less, not more.
:::

## 2.2 Operant conditioning in depth [core][beginner]
You know the four kinds of consequence. This part shows how rewards get their value, how long chains of behaviour are taught, and why avoiding and punishing go wrong so often.

### Thorndike's three laws
Thorndike wrote three laws. He believed that learning stamps in links between a situation and an act, and called this [[connectionism = Thorndike's view that learning is the strengthening of links between a situation and a response]].
1. **Effect**: satisfying results strengthen the link. Discomfort weakens it.
2. **Exercise**: use strengthens the link, and disuse weakens it.
3. **Readiness**: when you are ready to act, acting is satisfying and being stopped is annoying.

He later changed his mind twice. Practice alone, without a result, did little. And discomfort did not weaken a link as reliably as reward strengthened it. The law of effect lasted, through its reward half.

### Where rewards get their value
A biscuit works on a baby. A gold star does not, until it has been linked to something good.
- [[Primary reinforcers = rewards that work without learning because they meet a need of the body]]: food, water, warmth, relief from pain.
- [[Secondary reinforcers = rewards that work only because they were paired with something already valued]]: praise, marks, a gold star.
- [[Generalised reinforcers = learned rewards that can be exchanged for many other rewards]]: money, tokens, approval.

The third kind is the most useful in a clinic. A person who has had enough food stops working for food, but tokens can become anything.

### Teaching a long skill
Brushing teeth is not one act but ten. [[Chaining = teaching a skill as a series of small steps, each of which leads to the next]] links them. Often it is taught from the end, which is **backward chaining**. A child with intellectual disability first learns only the last step, rinsing, and is praised. Then she learns the last two steps. She finishes the whole job every time, and success comes at once.

Behaviour also depends on signals. You enter a shop when the sign says "open". A signal which tells you that an act will now pay is a [[discriminative stimulus = a signal that a behaviour will be rewarded now]], written S^D. When the act appears with the signal and not without it, the behaviour is under **stimulus control**.

Do not mix this up with a CS. A CS **brings on** a reflex. A discriminative stimulus tells you **when to act**.

### Escape and avoidance
Both are kept alive by relief. The difference is time.
- **Escape**: the bad thing is here, and your act ends it. You leave a hot room.
- **Avoidance**: the bad thing has not come, and your act keeps it away. You never enter the room.

:::widget sort
{
  "prompt": "Escape or avoidance?",
  "buckets": ["Escape", "Avoidance"],
  "items": [
    { "text": "Leaving a crowded Delhi metro coach once panic starts", "bucket": 0 },
    { "text": "Never taking the metro at all, in case panic starts", "bucket": 1 },
    { "text": "Turning off a loud alarm", "bucket": 0 },
    { "text": "Washing hands for 20 minutes to prevent a feared illness", "bucket": 1, "why": "The ritual is meant to prevent a feared future harm, so it works like avoidance, and anxiety relief reinforces it." },
    { "text": "Taking an umbrella so as not to get soaked", "bucket": 1 },
    { "text": "Taking off a shoe that is pinching", "bucket": 0 }
  ]
}
:::

### Why avoidance is so hard to give up
O. Hobart Mowrer explained this in two steps, his [[two-factor theory = fear is learned by pairing, and avoiding is then kept going by relief]].
1. **Classical**: a cue becomes frightening because it was paired with something bad.
2. **Operant**: avoiding the cue brings relief, and relief strengthens avoiding.

The trap is what does **not** happen. The person never stays long enough to learn that the bad thing would not have come. Follow the loop and find the best place to break it.

:::widget flow
{
 "title": "Why avoidance keeps fear alive",
 "layout": "cycle",
 "nodes": [
  {
   "id": "cue",
   "label": "Feared cue",
   "detail": "A lift, a dog, a crowded bus: a stimulus that was once paired with fear (classical conditioning)."
  },
  {
   "id": "fear",
   "label": "Anxiety rises",
   "detail": "The conditioned fear response appears."
  },
  {
   "id": "av",
   "label": "Avoid or escape",
   "detail": "Taking the stairs, crossing the road, getting off the bus."
  },
  {
   "id": "rel",
   "label": "Relief",
   "detail": "Anxiety falls at once. This relief negatively reinforces the avoidance (operant conditioning)."
  },
  {
   "id": "no",
   "label": "No new learning",
   "detail": "Because the person never stays, they never learn that the feared outcome would not have happened. The cue stays frightening."
  }
 ],
 "caption": "Mowrer's two-factor theory as a loop. Exposure therapy breaks it at the 'avoid' step."
}
:::

This is the backbone of the learning model of phobias and of OCD. In OCD the ritual is the avoidance. [[How treatment breaks the ritual loop -> ocd/1.5]] shows it with one patient.

### Punishment, and why it works poorly
Punishment can stop an act for a while. To do even that it must come at once, every time, and be strong from the start, and another way to get the reward must exist. Real life almost never meets these conditions. And there are costs.
- It shows what not to do, never what to do.
- It works mainly while the punisher is watching.
- It brings fear, lies, anger and avoidance of the punisher.
- It teaches by example. Children who are hit hit others more.

So praise the behaviour you want, and teach a replacement. Hitting a child or a patient is never a treatment.

### Learned helplessness: the experiment
What does a creature learn when nothing it does makes any difference? Martin Seligman and Steven Maier studied this with three groups of dogs, so their plan is called the [[triadic design = an experiment with three groups: control over the shock, the same shock without control, and no shock]]. The experiment was cruel, and it would be very hard to get it approved today.

The middle group is the clever part. Each of its dogs was **yoked**, which means tied to a partner, so that it got exactly the same shocks. Only control was different.

:::widget flow
{"title": "The triadic design of learned helplessness", "layout": "tree", "nodes": [{"id": "p", "label": "Phase 1: three groups of dogs", "detail": "The groups differ only in whether they have control over the shocks, not in how many shocks they get."}, {"id": "e", "label": "Escapable shock", "parent": "p", "detail": "These dogs can end each shock by pressing a panel. Later, in the shuttle box, they quickly learn to jump the barrier to escape."}, {"id": "y", "label": "Yoked, inescapable shock", "parent": "p", "detail": "Each dog gets exactly the same shocks as a partner in the escapable group, but nothing it does ends them. Later, most lie down and whine, and do not try to escape even when escape is easy."}, {"id": "n", "label": "No shock", "parent": "p", "detail": "The comparison group. Later, they learn to escape normally."}], "caption": "Because the yoked group received the same shocks, the helplessness came from lack of control, not from the shocks themselves."}
:::

### Helplessness and depression
Guess how many of the dogs without control later failed to escape, then read what this says about people.

:::widget guess
{
  "prompt": "In Seligman and Maier's studies, what percentage of dogs that had received inescapable shock later failed to learn to escape in the shuttle box?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [60, 80],
  "reveal": "About two-thirds. A third did learn to escape, a clue that individual differences matter. In humans, the reformulated theory (Abramson, Seligman and Teasdale) said that helplessness leads to depression mainly when people explain bad events as internal ('it's me'), stable ('it'll always be this way') and global ('it ruins everything').",
  "clinician": "In 2016, Maier and Seligman themselves reappraised the work and reversed the original logic at the neural level: passivity is the default mammalian response to prolonged aversive stimulation (driven by dorsal raphe serotonergic activity), and what is learned in the escapable condition is control, detected by the ventromedial prefrontal cortex, which then inhibits the raphe. Helplessness is the failure to learn control, not the learning of helplessness."
}
:::

### Giving up, and what we tell ourselves
The name for this state is [[learned helplessness = giving up trying after learning that nothing one does changes what happens]]. It became an important model of depression. In people, the explanation they give matters as much as the event: "It is my fault, it will always be so, it ruins everything" is the dangerous pattern. [[Explanatory style -> personality-theories/3.5]] describes how it is measured.

:::deeper Was helplessness really learned?
Many years later Maier and Seligman turned their own theory round. Long, unpleasant stress makes mammals passive by itself. No learning is needed for that. What the dogs with a panel learned was **control**. A region at the front of the brain detects control and quietens the passive reaction.

The advice for therapy hardly changes: give people real experiences of having an effect.
:::

### Lucky pads and washing raccoons
Two findings show the limits of reward.

**Superstition.** Skinner gave pigeons food every 15 seconds, whatever they did. Many began odd rituals, such as turning round, because that was what they happened to be doing when food came. A batsman's lucky pad strap may begin in the same way.

**Instinctive drift.** Keller and Marian Breland trained animals for shows. Raccoons learned to drop coins in a box, then began to rub and "wash" them instead. Pigs pushed theirs along the ground with their noses. Trained acts slide back towards what the species does by nature. This is [[instinctive drift = the sliding back of a trained behaviour towards what the animal does by nature]]. Reward cannot teach everything equally easily.

:::recall
1. State Thorndike's three laws. || Effect, exercise, readiness.
2. Contrast primary, secondary and generalised reinforcers. || Primary: biological (food). Secondary: learned through pairing (praise). Generalised: linked to many reinforcers (money, tokens).
3. Explain Mowrer's two-factor theory. || Fear is classically conditioned; avoidance is negatively reinforced by fear reduction, which prevents extinction.
4. Describe the triadic design of the learned helplessness study. || Escapable shock, yoked inescapable shock, no shock; then all tested on a new escape task.
5. What is instinctive drift? || Trained behaviour drifting back towards species-typical behaviour.
:::

:::mcq
Q: A rat learns to press a lever only when a light is on, because presses with the light off are never reinforced. The light is a:
- *Discriminative stimulus
- Conditioned stimulus
- Generalised reinforcer
- Primary reinforcer
> A discriminative stimulus is right: the light tells the rat when pressing pays. A conditioned stimulus would bring on a reflex by itself. A generalised reinforcer and a primary reinforcer are rewards that come after the act, and the light comes before.

Q: Why does avoidance behaviour resist extinction, according to two-factor theory?
- It is positively reinforced by praise and attention from others
- *It stops the person learning the feared outcome won't occur
- Fear is never classically conditioned in the first place
- It is always punished, and punishment strengthens behaviour
> Avoidance stops the person learning that the feared outcome won't occur, and relief rewards it as well. It is not kept going mainly by praise and attention from others. The theory says that fear is classically conditioned, not that it never is. Punishment does not strengthen behaviour.
:::

## 2.3 Schedules of reinforcement [core][beginner]
A reward does not have to come every time. In real life it rarely does. The rule that decides which act is rewarded is called a [[schedule of reinforcement = the rule that decides which responses get a reward]], and that rule shapes how fast, how steadily and how long we go on. It explains exam cramming, betting apps and tantrums.

### Every time, or only sometimes
Charles Ferster and B. F. Skinner recorded animals for years and found one rule above all. Reward every time to **teach** something. Reward only sometimes to make it **last**.

:::widget compare
{"title": "Continuous or partial reinforcement?", "a": {"label": "Continuous", "points": ["Every correct response is rewarded", "The behaviour is learned quickly", "When rewards stop, the change is obvious", "Responding stops fast in extinction"], "summary": "Use continuous reinforcement to teach a new behaviour quickly."}, "b": {"label": "Partial", "points": ["Only some responses are rewarded", "Learning is slower at first", "A run of no rewards looks like normal", "Responding goes on for a long time in extinction"], "summary": "Switch to partial reinforcement to make the behaviour last. This is the partial reinforcement extinction effect."}, "caption": "The same logic explains why a child whose tantrums are 'sometimes' rewarded keeps trying so hard."}
:::

The second half has a name: the [[partial reinforcement extinction effect = behaviour rewarded only sometimes lasts much longer after rewards stop]]. Compare a tea machine with a lottery. If the machine gives nothing twice, you walk away, because it always worked before. If the lottery gives nothing twenty times, nothing seems to have changed.

### Two questions name the schedule
1. What is counted? **Ratio** counts responses. **Interval** watches the clock.
2. Can you predict it? **Fixed** means always the same. **Variable** means it changes around an average.

:::widget flow
{
 "title": "The family tree of reinforcement schedules",
 "layout": "tree",
 "nodes": [
  {
   "id": "r",
   "label": "Reinforcement"
  },
  {
   "id": "c",
   "label": "Continuous",
   "parent": "r",
   "detail": "Every response is reinforced. Fastest learning, fastest extinction."
  },
  {
   "id": "p",
   "label": "Partial (intermittent)",
   "parent": "r",
   "detail": "Only some responses are reinforced. Slower learning, much more resistant to extinction."
  },
  {
   "id": "ra",
   "label": "Ratio (count responses)",
   "parent": "p"
  },
  {
   "id": "in",
   "label": "Interval (watch the clock)",
   "parent": "p"
  },
  {
   "id": "fr",
   "label": "Fixed ratio",
   "parent": "ra",
   "detail": "High rate with a pause after each reward."
  },
  {
   "id": "vr",
   "label": "Variable ratio",
   "parent": "ra",
   "detail": "Highest, steadiest rate; most resistant to extinction."
  },
  {
   "id": "fi",
   "label": "Fixed interval",
   "parent": "in",
   "detail": "Scalloped: slow after a reward, faster as the time nears."
  },
  {
   "id": "vi",
   "label": "Variable interval",
   "parent": "in",
   "detail": "Moderate, steady rate."
  }
 ]
}
:::

:::mnemonic Ratio counts responses, interval watches time
On a **ratio** schedule working faster brings more, so people work fast. On an **interval** schedule hurrying does not help. **Variable** means no pause, because the next one could be the one.
:::

### The four schedules in real life
Look at the last line of each block and add one example of your own.

{rows}
| Schedule | Rule | What people do | Example |
|---|---|---|---|
| **Fixed ratio (FR)** | After a set number of responses | Work fast, then **pause** after each reward | A garment worker in Tiruppur paid for every 50 shirts |
| **Variable ratio (VR)** | After a number that keeps changing | **Fastest and steadiest**, with no pause | Lottery tickets, slot machines, pulling down to refresh a feed |
| **Fixed interval (FI)** | The first response after a set time | Little at first, more as the time comes near | Studying only in the days before a fixed exam |
| **Variable interval (VI)** | The first response after a time that keeps changing | Slow and **steady** | Looking for a reply on WhatsApp; surprise tests |

On a graph of total responses the fixed interval line looks like a row of shells. This is why it is called a [[scallop = the curved line of slow then fast responding on a fixed interval schedule]].

### Read the four lines
A steep line means fast responding. A flat piece means a pause. Find the pause, the scallop, and the line that never rests.

:::widget figure
{"id": "reinforcement-schedules"}
:::

### Name the schedule
Ask the two questions for each card.

:::widget sort
{
  "prompt": "Name the schedule.",
  "buckets": ["Fixed ratio", "Variable ratio", "Fixed interval", "Variable interval"],
  "items": [
    { "text": "A tea seller gets a free packet from the supplier for every 20 packets sold", "bucket": 0 },
    { "text": "Buying lottery tickets every week at the corner stall", "bucket": 1 },
    { "text": "A salaried clerk paid on the last day of every month", "bucket": 2, "why": "Strictly a salary is not contingent on a single response, but the time-based pattern (a scallop of effort before appraisals and deadlines) makes FI the usual exam answer." },
    { "text": "A teacher gives surprise tests at unpredictable times", "bucket": 3 },
    { "text": "A salesperson earns commission on some calls but never knows which", "bucket": 1 },
    { "text": "Checking the letterbox when the postman's arrival time varies from day to day", "bucket": 3 }
  ]
}
:::

### Why he cannot just stop
Arif says that he is "due for a big win". Name the schedule and the thinking error before you choose.

:::widget decide
{
  "scene": "Arif, 31, a delivery rider in Kolkata, spends most of his evenings on an online betting app. He says, “I'm due for a big win; I've lost twenty times in a row.” His wife wants to know why he cannot just stop.",
  "ask": "What is the best explanation from learning theory?",
  "choices": [
    { "label": "Gambling pays out on a variable-ratio schedule, which produces the highest, most persistent responding and the strongest resistance to extinction; his 'due for a win' belief is the gambler's fallacy", "verdict": "best", "outcome": "His wife understands that his persistence is not simply a lack of willpower, and they seek help at a de-addiction clinic.", "why": "Unpredictable wins after an unknown number of bets build exactly the pattern seen in gambling disorder. Near-misses and app design (lights, sounds, 'almost' wins) strengthen it further. Cognitive and contingency-based treatments target both parts." },
    { "label": "He is on a fixed-ratio schedule and will stop after he wins", "verdict": "harm", "outcome": "The family waits for the win; when it comes, he bets more.", "why": "Wins are unpredictable, so it is variable ratio, and a win reinforces betting. Waiting for a win is the worst plan." },
    { "label": "It is purely about money; give him enough and he will stop", "verdict": "ok", "outcome": "Debts matter, but clearing them alone often leads to more betting.", "why": "Money problems are real, but the behaviour is maintained by its reinforcement pattern. Practical steps (blocking apps, handing over cards) work best alongside treatment." }
  ]
}
:::

The belief that a win is due after many losses is the [[gambler's fallacy = the false belief that a win becomes more likely after a run of losses]]. The app does not remember his losses. [[Gambling as an addiction -> substance/2.6]] covers care.

:::safety Gambling and risk
Ask everyone with a gambling problem about debts, about threats from lenders, and directly about thoughts of suicide. The risk is high, above all after a large loss. Practical steps help the same day: block the apps, and hand over cards and passwords to someone trusted.
:::

### How long can it go on?
Pigeons that had been rewarded only now and then stopped getting food at all. Guess how often they still pecked.

:::widget guess
{
  "prompt": "Pigeons trained on lean intermittent schedules were switched to extinction (no more food). Roughly how many more pecks did some birds make before giving up, in Skinner's reports?",
  "min": 100,
  "max": 20000,
  "step": 100,
  "unit": "pecks",
  "answer": [5000, 15000],
  "reveal": "Thousands. Skinner described pigeons on lean intermittent schedules pecking in the region of 10,000 times in extinction. On continuous reinforcement, responding stops after relatively few unrewarded pecks. This is the partial reinforcement extinction effect at its most dramatic."
}
:::

Now think of a child whose screaming is rewarded "only sometimes, when I am too tired". The parents are using a schedule that makes the screaming last.

### Two choices at once
Life offers many rewards at the same time. Richard Herrnstein found that animals and people share out their effort in proportion to what each choice pays. This is the [[matching law = we give each choice a share of our effort that matches its share of the rewards]].

It has a hopeful side. Drug use tends to grow when work, friends and pleasure are scarce or far away, and to shrink when they are within reach. So part of the treatment is to build other rewards.

### Rewarding something else instead
You can weaken a behaviour without punishing it, by rewarding something different. This is **differential reinforcement**, and it is the main tool for problem behaviour in children with autism or intellectual disability.
- **DRA** rewards an **alternative** act: asking for a break instead of screaming.
- **DRI** rewards an act that is **incompatible** with it: hands busy with clay cannot hit.
- **DRO** rewards a stretch of time **without** the behaviour, whatever **other** thing the child does.
- **DRL** rewards a **lower rate**: three questions in a lesson, not thirty.

First find out what the behaviour achieves for the child. Teaching a request that brings the same result is called functional communication training.

:::deeper Small now or big later
Most of us value a reward less if we must wait for it. This is called delay discounting. In people with substance use, gambling or ADHD the value falls faster than usual, on average. That helps to explain why a promise about next year loses against relief tonight.

It is one reason why vouchers given **at once** for a clean urine test work better than praise at the end of the month.
:::

:::recall
1. What is the partial reinforcement extinction effect? || Behaviour learned under partial reinforcement extinguishes more slowly than under continuous reinforcement.
2. Which schedule gives the highest, steadiest rate? || Variable ratio.
3. Which schedule produces a scalloped cumulative record? || Fixed interval.
4. Which schedule produces a pause after each reward? || Fixed ratio.
5. State Herrnstein's matching law. || The proportion of responses to an option matches the proportion of reinforcement it provides.
:::

:::mcq
Q: Students study little at the start of term and furiously just before fixed exam dates. Their study pattern resembles which schedule?
- Variable ratio
- Fixed ratio
- *Fixed interval
- Variable interval
> Fixed interval is right: the exam date is known, and effort rises as it comes near. Fixed ratio would reward an amount of work, not a date. Variable ratio and variable interval cannot be predicted, so effort would be steady.

Q: Which arrangement would make a behaviour most resistant to extinction?
- Continuous reinforcement
- Fixed interval reinforcement
- Fixed ratio with a small ratio
- *Variable ratio reinforcement
> Variable ratio reinforcement lasts longest, because long runs without a reward are normal. Continuous reinforcement dies out fastest. Fixed interval reinforcement and a small fixed ratio can be predicted, so the missing reward is noticed sooner.

Q: Parents want to stop their son's shouting for the phone. They refuse four times, and on the fifth they are tired and give it. What will probably happen?
- He will soon stop, because most shouts bring nothing
- He will shout less, because the phone comes too late
- He will stop at once, because the rule is now clear
- *He will shout longer, because it sometimes pays off
> He will shout longer, since reward that comes only sometimes makes a behaviour last. That most shouts bring nothing does not help, because the fifth one pays. The phone does not come too late, it comes right after his longest effort. No clear rule was given, so he will not stop at once.
:::

## 2.4 Cognitive and observational learning [core][beginner]
So far learning needed a pairing or a reward. Now three groups of studies show that animals and people also learn **knowledge**: a map, a solution, or something seen in another person. The proof is that they learn with no reward at all.

### Tolman's rats and the hidden map
Edward Tolman believed that a rat in a maze learns what leads to what, not a string of left and right turns. He called the picture in its head a [[cognitive map = a picture in the mind of how a place is laid out]].

He and Charles Honzik ran three groups through a maze every day. One group always found food at the end. One never did. The third found nothing for ten days, and food from day 11. Predict the third group.

:::widget reveal
{
  "prompt": "Predict: in Tolman and Honzik's study, what happened to the errors of group 3 (no food for ten days) on the day after food was first introduced?",
  "answer": "Their errors dropped at once, to the level of (and soon slightly below) the group that had always been fed. They must have learned the maze during the unrewarded days, without showing it. Reinforcement affects performance; learning can happen without it. This is latent learning."
}
:::

This is [[latent learning = learning that happens without reward and stays hidden until there is a reason to use it]]. Tolman also blocked the usual path, and many rats took a new short way towards the food. A chain of turns cannot explain that. A map can.

The clinical lesson is the one from the first section: not shown does not mean not learned.

### Köhler's apes and the sudden answer
During the First World War Wolfgang Köhler was stranded on the island of Tenerife with a group of chimpanzees. He hung bananas out of reach. Sultan, the cleverest, failed, sat for a while, and then suddenly joined two sticks and reached the fruit. Others piled up boxes.

[[Insight learning = solving a problem suddenly by seeing how its parts fit together]] has four marks:
1. The answer comes **suddenly**, after a pause.
2. It is done **smoothly**, without false moves.
3. It is **remembered** next time.
4. It **transfers** to similar problems.

Thorndike's cats showed the opposite: slow trial and error.

### Learning how to learn
Is insight magic? Harry Harlow gave monkeys hundreds of small puzzles, each with two objects and one reward. At first they needed many tries. Later they solved a new puzzle after a single try. They had formed a [[learning set = getting faster at a type of problem because one has learned how such problems work]].

So a flash of insight may rest on a lot of earlier practice. You will feel the same with case vignettes. [[How we solve problems -> thinking-language/2.3]] follows this into human thinking.

### Bandura and the Bobo doll
Most of what you do, you once saw someone do. Albert Bandura called this [[observational learning = learning by watching what others do and what happens to them]], or **modelling**.

In 1961 he and his colleagues let 72 nursery children watch an adult. For some, the adult attacked a big inflatable doll in unusual ways, with a mallet and shouts of "Pow!". For others the adult played quietly. Later the children were slightly frustrated and left with the doll. Those who had seen the attack copied many of the exact acts. The others rarely did.

Look for the detail which proves that this was copying, not simply a naughty child.

:::widget figure
{"id": "bobo-doll"}
:::

Boys hit more than girls, and children copied a model of their own sex more. Film and cartoon models worked too.

### Learned, but not shown
Later Bandura changed only the ending of the film. Predict two things: what children do alone, and what they do when offered a prize for copying.

:::widget reveal
{
  "prompt": "In a later study, Bandura showed children a film in which the aggressive model was either rewarded, punished or faced no consequence. First, children were left alone with Bobo; then they were offered stickers and juice for every act they could copy. Predict both results.",
  "answer": "Alone, children who had seen the model punished copied less aggression than the other two groups. But when offered rewards for imitating, all three groups copied almost equally. Every group had learned the behaviour; seeing punishment affected only whether they performed it. This is the learning-performance distinction, and it shows vicarious reinforcement and punishment at work."
}
:::

Seeing someone else rewarded is [[vicarious reinforcement = becoming more likely to do something after seeing another person rewarded for it]]. So a child who has not copied violence at home may still have learned it.

### Four steps from seeing to doing
Between watching and doing lie four steps. A break at any of them, and nothing appears.
1. **Attention**: you must notice. We watch people who are like us, admired or successful.
2. **Retention**: you must keep it in memory, as pictures or words.
3. **Reproduction**: your body and skills must be able to do it.
4. **Motivation**: you need a reason, such as a reward you got, saw or give yourself.

:::widget flow
{
 "title": "Bandura's four steps of observational learning",
 "layout": "chain",
 "nodes": [
  {
   "id": "at",
   "label": "Attention",
   "detail": "The learner must notice the model. Similar, admired or rewarded models are watched more."
  },
  {
   "id": "re",
   "label": "Retention",
   "detail": "What was seen is stored as images or words, and rehearsed."
  },
  {
   "id": "rp",
   "label": "Reproduction",
   "detail": "The learner must be physically and mentally able to do it."
  },
  {
   "id": "mo",
   "label": "Motivation",
   "detail": "Direct, vicarious or self-reinforcement decides whether the learned act is performed."
  }
 ],
 "edgeLabels": {
  "rp>mo": "learning becomes performance only here"
 },
 "caption": "A break at any step stops the behaviour from appearing."
}
:::

### Which step is missing?
Use the four steps as a checklist when teaching fails. A trainee who cannot do an interview may have watched well and simply never practised.

:::widget sort
{
  "prompt": "Which of Bandura's four processes is missing in each case?",
  "buckets": ["Attention", "Retention", "Reproduction", "Motivation"],
  "items": [
    { "text": "A child watches a cooking show but cannot lift the heavy kadai", "bucket": 2 },
    { "text": "A trainee was scrolling on her phone while her supervisor demonstrated the MSE", "bucket": 0 },
    { "text": "A boy knows how his cousin bowls a googly but sees no point in trying it", "bucket": 3 },
    { "text": "A student watched a yoga demonstration a month ago and can no longer recall the sequence", "bucket": 1 }
  ]
}
:::

### Believing that you can
Bandura later put the person back into learning. Person, behaviour and surroundings all push on each other, which he called [[reciprocal determinism = the person, their behaviour and their surroundings all shape one another]]. In the middle stands [[self-efficacy = a person's belief that they can do a particular task]]. It decides whether we even try. It grows from four sources, the strongest first:
1. **Mastery**: doing it and succeeding.
2. **Seeing** someone like you succeed.
3. **Being told** by someone you trust that you can.
4. **Your body**: calm feels like "I can", a racing heart like "I can't".

So begin therapy tasks small enough to succeed. In studies, self-efficacy goes along with success in stopping smoking and staying off alcohol. [[Bandura as a theorist of personality -> personality-theories/2.5]] has the rest.

:::deeper Does violence on screens make people violent?
Studies find a small, fairly regular short-term link between violent media and aggressive thoughts or acts. How much this matters for real violence is disputed, because many other causes are far stronger.

Models can also be used for good. Since the 1980s, Indian television serials have shown characters who stay in school or plan their families, so that viewers would copy them.
:::

:::recall
1. What is latent learning? || Learning that occurs without reinforcement and is not shown until there is a reason to perform it.
2. List the four marks of Köhler's insight learning. || Sudden solution after a pause, smooth performance, retention, transfer.
3. What is a learning set? || Learning to learn: faster solving of new problems of the same type (Harlow).
4. Name Bandura's four processes of observational learning. || Attention, retention, reproduction, motivation.
5. Name the four sources of self-efficacy. || Mastery experiences, vicarious experience, verbal persuasion, physiological and emotional states.
:::

:::mcq
Q: Rats explore a maze without food for ten days, then rapidly find the food once it is introduced. This shows:
- Insight learning
- Spontaneous recovery
- Shaping
- *Latent learning
> Latent learning is right: the rats learned the maze without food and showed it once there was a reason. Insight learning is a sudden solution to a problem. Spontaneous recovery is the return of a faded response. Shaping needs rewards for small steps.

Q: In Bandura's 1965 study, offering incentives made children in all three groups imitate equally. This shows:
- *Learning and performance are not the same thing
- Seeing a model punished prevents any learning
- Filmed and cartoon models have no effect on children
- Aggression in children is mostly an innate drive
> Learning and performance are not the same thing, because every group could copy once a prize was offered. Seeing a model punished did not prevent learning, it only hid it. Filmed models clearly had an effect. The study says nothing about an innate drive.
:::

## 2.5 Behaviour modification: from principles to practice [core][beginner]
Now use all of it on a real problem. Applying learning principles to help someone change is called [[behaviour modification = using the principles of learning to change behaviour]]. It starts with watching carefully, not with a technique.

### First find out what the behaviour does
A behaviour that keeps happening is achieving something. A [[functional analysis = finding out what sets off a behaviour and what keeps it going]] finds out what. Write three columns, A, B and C.
- **Antecedent**: what came just before? Where, when, who was there?
- **Behaviour**: what exactly was done? Write it so that two people would count the same number.
- **Consequence**: what came after?

"He was aggressive" is useless. "He threw his plate at 1.10 pm when asked to wash his hands, and was sent to his room" tells you a great deal. Perhaps the plate gets him out of the noisy hall.

Four things usually keep behaviour going: attention, escape from a task, getting something, or the feeling itself.

### Kavin hits his head
Decide what comes before any technique.

:::widget decide
{
  "scene": "In a residential special school in Chennai, Kavin, 11, with moderate intellectual disability, hits his head on the table several times a day. Staff have been rushing to comfort him each time.",
  "ask": "What should the team do first?",
  "choices": [
    { "label": "Start a token economy to reward non-hitting periods", "verdict": "ok", "outcome": "There is some improvement, but the hitting continues in certain lessons.", "why": "Reinforcing the absence of the behaviour (DRO) can help, but without knowing what the hitting achieves for Kavin, the plan may miss its function." },
    { "label": "Do a functional analysis: record antecedents and consequences to find what the head-hitting achieves (attention, escape from hard tasks, sensory input, or pain), and check for medical causes", "verdict": "best", "outcome": "Records show it happens mostly when writing tasks begin and stops when he is removed from the task: escape. A dental abscess is also found and treated. The plan teaches him to ask for a break with a card, and tasks are made easier at first.", "why": "Self-injury serves a function, and a medical cause (pain) must be excluded first. Treatment matched to function, with a replacement behaviour, works best." },
    { "label": "Use mild punishment each time he hits his head", "verdict": "harm", "outcome": "The hitting reduces when a certain staff member is present but continues at other times, and he becomes fearful.", "why": "Punishment without understanding the function, in a child who may be in pain or overwhelmed, is ineffective and ethically unacceptable as a first step." }
  ]
}
:::

:::safety Look for pain and illness first
A person who cannot say "it hurts" may hit, bite or scream. New self-injury or aggression needs a doctor first. Pain in the teeth, ears or stomach, constipation, seizures, infection and side effects of medicines can all cause it. Protect the person from injury while you look.
:::

### Unlearning fear in small steps
Joseph Wolpe reasoned that a body cannot be relaxed and terrified at once. He called this [[reciprocal inhibition = the idea that relaxation and anxiety cannot be present at the same time]]. His method, [[systematic desensitisation = meeting a feared thing in small steps while staying relaxed]], pairs each step with calm.

Follow the steps, and notice who decides when to move up.

:::widget flow
{
 "title": "Systematic desensitisation, step by step",
 "layout": "chain",
 "nodes": [
  {
   "id": "as",
   "label": "Assessment",
   "detail": "Define the fear and what maintains it; agree goals."
  },
  {
   "id": "rx",
   "label": "Relaxation training",
   "detail": "Progressive muscle relaxation is practised until the client can relax quickly."
  },
  {
   "id": "hi",
   "label": "Build a hierarchy",
   "detail": "Ten to fifteen situations rated in SUDS from 0 to 100, from mild to most feared."
  },
  {
   "id": "pa",
   "label": "Pair, step by step",
   "detail": "While relaxed, the client imagines or meets the lowest step until it causes little anxiety, then moves up."
  },
  {
   "id": "ge",
   "label": "Generalise",
   "detail": "Practise in real life and in varied settings, so the new calm response transfers."
  }
 ],
 "caption": "Reciprocal inhibition: relaxation and anxiety cannot occur together."
}
:::

The steps are rated in [[SUDS = a rating of distress from 0 for calm to 100 for the worst imaginable]], short for subjective units of distress. A ladder for fear of injections may begin with a photo of a syringe at 20 and end with a blood test at 90.

### Staying until something is learned
[[Exposure = staying in contact with a feared thing, without escaping, until something new is learned]] needs no relaxation. The person meets the fear and does not run. **Flooding** starts near the top of the ladder. It can work, but many refuse it, so it is seldom the first choice. In OCD the person meets the feared thing and does not do the ritual. This is **exposure and response prevention**.

You can now read Little Albert backwards, as a plan for undoing his fear.

:::widget link
{"figure":"little-albert","title":"Little Albert, without the labels","note":"Name the UCS, the CS and the CR first. Then say how Peter's treatment would undo this fear, and which step was never done for Albert.","with":{"quiz":true}}
:::

### Aversion therapy: a warning from history
[[Aversion therapy = pairing an unwanted behaviour with something unpleasant to reduce it]] linked drinking with a medicine that causes vomiting. The effect does not last well, and it is hard to defend ethically. A softer form, **covert sensitisation**, uses only imagined unpleasant results.

:::safety Never to "treat" being gay
Aversion methods were once used to try to change people's sexual orientation. This does not work and causes serious harm, including depression and suicidal thoughts. Homosexuality is not an illness. So-called conversion therapy is unethical, and for doctors in India it is professional misconduct. If a family asks for it, refuse kindly and look after the young person's safety.
:::

### Tools built on consequences
These come from operant conditioning.
- **Token economy**: a person earns tokens for agreed acts and exchanges them. Teodoro Ayllon and Nathan Azrin first ran one on a psychiatric ward in 1968. It is used in many special schools.
- **Contingency management**: vouchers or prizes for urine tests that show no drug. It has some of the strongest evidence of any treatment for stimulant use.
- **Time out** and **response cost**: a short break from rewards, or losing some tokens.
- **Biofeedback**: a screen shows muscle tension or heart rate, so that the person can learn to change it.
- **Habit reversal** for tics and hair pulling: first notice the urge (awareness training), then do a **competing response**, such as pressing the hands together.

Never make food, sleep, family contact or dignity something to be earned. These are rights. [[The rights of people in care -> ethics-law/2.1]] are protected by law.

### Tools built on watching
Some skills are best shown. In [[participant modelling = the therapist shows a feared act first and then does it together with the person]] the therapist touches the dog first, then both do it together. For fear of snakes this worked better than watching a film or imagining. **Social skills training** uses the same steps: see it, try it in role play, hear what went well, try again.

Sort the techniques by the principle behind them.

:::widget sort
{
  "prompt": "Which learning principle does each technique mainly use?",
  "buckets": ["Classical conditioning", "Operant conditioning", "Observational learning"],
  "items": [
    { "text": "Systematic desensitisation for fear of heights", "bucket": 0 },
    { "text": "A token chart for a child with ADHD to complete homework", "bucket": 1 },
    { "text": "A therapist demonstrates saying 'no' to a pushy relative, then the client practises", "bucket": 2 },
    { "text": "Vouchers for drug-free urine samples", "bucket": 1 },
    { "text": "Pairing the taste of alcohol with a nausea-inducing drug", "bucket": 0 },
    { "text": "Group social skills training for adolescents with autism using video models", "bucket": 2 }
  ]
}
:::

:::recall
1. What is a functional analysis? || Identifying the antecedents and consequences that trigger and maintain a behaviour (A-B-C).
2. On what principle is systematic desensitisation based? || Reciprocal inhibition: relaxation and anxiety are incompatible.
3. Who introduced the token economy on a psychiatric ward? || Teodoro Ayllon and Nathan Azrin, in 1968.
4. What is contingency management? || Giving vouchers or prizes for verified abstinence (or other target behaviour).
5. What are the two parts of habit reversal? || Awareness training and a competing response.
:::

:::mcq
Q: A therapist teaches a client to relax deeply, builds a ten-step fear hierarchy, and moves up one step at a time. This is:
- Flooding with prolonged exposure
- *Systematic desensitisation
- Aversion therapy with an emetic
- Covert sensitisation in imagination
> Systematic desensitisation is right: relaxation plus a fear ladder climbed step by step. Flooding would begin near the top of the ladder. Aversion therapy adds something unpleasant. Covert sensitisation uses imagined unpleasant results, and nothing here is unpleasant.
:::
`;
