/* Module · Social psychology, Part III (Advanced) and the exam zone. Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: us and them, help and harm

## 3.1 Prejudice, stereotypes and discrimination [core][advanced]
You know the three parts of an attitude: believing, feeling, doing. Point them at a **group of people**, and you get three words that are often mixed up.

### Three words, three parts
- A [[stereotype = a fixed belief about what the members of a group are like]] is a **belief**. "They are all misers."
- [[Prejudice = a negative feeling or attitude towards people because of their group]] is a **feeling**. "I don't like them."
- [[Discrimination = treating people unfairly because of their group]] is an **act**. "We don't rent to them."

They often come together, but not always. A landlord may feel nothing against a religion and still refuse, "because the neighbours will object". Nobody in this story feels hate, and still a family has no home.

:::widget flow
{"title":"From a categorisation to discrimination","layout":"chain","nodes":[{"id":"a","label":"Categorise","detail":"We automatically sort people into groups (caste, religion, region, gender)."},{"id":"b","label":"Stereotype (cognitive)","detail":"Beliefs about the group's traits, kept alive by illusory correlation, subtyping and confirmation bias."},{"id":"c","label":"Prejudice (affective)","detail":"Feelings: pity, envy, contempt or fear, as the stereotype content model predicts."},{"id":"d","label":"Discrimination (behavioural)","detail":"Unequal treatment: refusing a tenant, a job, a marriage proposal."}],"caption":"Each step can be made weaker. Getting to know a person breaks the belief, contact lowers fear, and laws limit the act."}
:::

### Why stereotypes do not die
Sorting people into groups is quick and automatic. After that, four things keep the belief alive.
- **Outgroup homogeneity**: "They are all alike, and we are all different." The [[outgroup = a group that a person does not belong to]] looks like one block.
- **Illusory correlation**: **David Hamilton and Robert Gifford** showed that when two rare things meet, a small group and an odd act, we remember it and count it too often.
- **Subtyping**: a person who does not fit is called an exception. "He is not like the others."
- **Confirmation bias** and the [[self-fulfilling prophecy -> social/1.2]] do the rest.

### Warm or cold, able or not
**Susan Fiske** and her team found that stereotypes in many cultures answer two questions. Are they friendly (**warmth**)? Are they able (**competence**)? Together the answers bring a typical feeling. This is the **stereotype content model**.

{compare}
| | Low competence | High competence |
|---|---|---|
| **High warmth** | Pity | Admiration |
| **Low warmth** | Contempt | Envy |

Pity sounds kind, but it takes away a person's voice. Envy can turn into violence against a successful minority when times are hard.

:::widget sort
{"prompt":"Using the stereotype content model, which emotion is the typical stereotype most likely to bring?","buckets":["Pity","Admiration","Envy","Contempt"],"items":[{"text":"“They're sweet but can't really manage on their own.” (about older relatives)","bucket":0},{"text":"“They're clever with money but only look after their own.”","bucket":2,"why":"Low warmth with high competence: the stereotype behind envious prejudice, which can turn into violence against prosperous minorities in times of crisis."},{"text":"“People like us: hard-working and decent.”","bucket":1},{"text":"“Beggars at the signal are lazy and dirty.”","bucket":3},{"text":"“People with intellectual disability are innocent like children.”","bucket":0,"why":"High warmth, low competence: kindly but disempowering."},{"text":"“Drug users have only themselves to blame.”","bucket":3}]}
:::

### Prejudice as a way of being
Are some people more prone to it? After the Second World War, **Theodor Adorno's** group described the **authoritarian personality**: bows to those above, is hard on outsiders and thinks in black and white. They traced it to harsh parents and measured it with the **F scale**. The scale had a flaw. Every item pointed the same way, so people who say yes to anything got a high score.

Two later measures work better:
- **Right-wing authoritarianism (RWA)**, from **Bob Altemeyer**: obey, punish those who are different, keep the old ways. Such a person sees the world as **dangerous**.
- [[Social dominance orientation = a wish for some groups to stand above others]] (**SDO**), from **Felicia Pratto and Jim Sidanius**. Such a person sees the world as a **competition**.

### Prejudice that hides
Open prejudice is less accepted than before. Quieter forms remain.
- **Modern or symbolic prejudice**: "There is no discrimination now. They only want special treatment."
- [[Aversive racism = unfair treatment by people who sincerely believe in equality, when they have an excuse that hides it]] (**Gaertner and Dovidio**): two equal candidates, and somehow "the other one fits better".
- **Benevolent sexism** (**Glick and Fiske**): "Women must be protected." It sounds kind and closes doors.

The best way to find such prejudice in ourselves is to ask: would I have decided the same for someone from my own group?

### When a stereotype sits in the exam hall
[[Stereotype threat = the fear of confirming a bad belief about one's group, which can itself lower performance]] works from inside. **Steele and Aronson** gave Black American students a hard test. When it was called a test of ability, they did worse. When it was called a puzzle, they did not.

:::widget flow
{"title":"How stereotype threat lowers a score","layout":"chain","nodes":[{"id":"c","label":"A cue makes the stereotype relevant","detail":"The test is called a measure of ability, or the student must tick their group on the form first."},{"id":"w","label":"Worry about confirming it","detail":"'If I do badly, I prove them right.'"},{"id":"m","label":"Working memory is used up","detail":"Monitoring, worry and arousal take capacity that the hard items need."},{"id":"p","label":"Performance drops","detail":"The same students do as well as others when the test is described as non-diagnostic."}],"edgeLabels":{"c>w":"triggers","w>m":"consumes","m>p":"lowers"},"caption":"It is clearest in hard tests and in people who care about the subject. Later studies suggest a smaller effect than the first ones."}
:::

:::trap Smaller than first reported
Studies put together show signs that failures were not published. A large Dutch study with a plan fixed beforehand found no effect on girls' marks in mathematics. In an answer, describe the idea and the classic study, and say that its size is debated.
:::

### A maze in Uttar Pradesh
:::widget decide
{"scene":"The economists Karla Hoff and Priyanka Pandey gave maze puzzles, with small cash rewards, to boys of 11 and 12 from high and low castes in villages of Uttar Pradesh. In one condition caste was not mentioned. In another, each boy's name, village and caste were read out to the mixed group first.","ask":"Predict what happened.","choices":[{"label":"Caste made no difference in either condition","verdict":"ok","outcome":"That was true only in the first condition.","why":"When caste was not mentioned, low-caste and high-caste boys performed equally well."},{"label":"Low-caste boys' performance dropped by about a quarter when caste was announced","verdict":"best","outcome":"Correct. With no mention of caste, the groups were equal. Once caste was made public, low-caste boys' scores fell sharply; high-caste boys' scores barely changed.","why":"Making a stigmatised identity salient changed performance, and also, the authors argued, the boys' expectations of being treated fairly. It is a vivid Indian demonstration of how social identity can create inequality in the moment."},{"label":"High-caste boys did much better once caste was announced","verdict":"ok","outcome":"High-caste boys' performance changed little.","why":"The effect was a loss for the stigmatised group, not a boost for the dominant one."}]}
:::

The boys could solve the mazes. What changed was the room. So be careful in a clinic or a class. Ask for caste or religion only when you need it, in private, and say why.

### Prejudice in India, and its price in health
In India the main lines run along **caste**, **religion**, **region and language**, **gender**, **skin colour** and **disability**. People from the North-East have been insulted and attacked in big cities, and the **Bezbaruah Committee** reported on this in 2014. Marriage between castes is still the most resisted kind of contact.

Prejudice makes people ill. The [[minority stress model = the idea that prejudice, hiding and expecting rejection add extra stress and harm health]] of **Ilan Meyer** explains higher rates of depression in gay, lesbian and bisexual people. It is not their identity that harms them. It is hiding, insults and the fear of rejection.

### Prejudice in our own clinic
It enters in three ways:
- **In the diagnosis**: a group is thought to be "violent", and psychosis is seen too quickly. Or its way of showing pain is not understood, and depression is missed.
- **In the tone**: speaking to the family and not to the patient.
- **In pity**: deciding *for* a person with severe mental illness. The **Mental Healthcare Act 2017** answers this with the right to decide, advance directives and a nominated representative.

[[The Act in detail -> ethics-law/2.1]] is worth reading with this in mind. An implicit test cannot tell you whether you are prejudiced. Looking at your own decisions can.

:::recall
1. Distinguish stereotype, prejudice and discrimination. || Belief about a group; negative attitude or feeling; unjustified negative behaviour.
2. What is illusory correlation? || Overestimating the link between two distinctive things, such as a minority group and an unusual behaviour.
3. What are the two dimensions of the stereotype content model? || Warmth and competence.
4. Which emotion goes with low warmth and high competence? || Envy.
5. What is aversive racism? || Discrimination by people with egalitarian values, shown when the situation is ambiguous and offers a non-prejudiced excuse.
6. What did Hoff and Pandey find? || Announcing caste lowered low-caste boys' puzzle performance by about a quarter.
:::

:::mcq
Q: Members of a majority community say "those people all think the same way" but describe their own community as very varied. This is:
- Illusory correlation between groups
- Subtyping
- *The outgroup homogeneity effect
- The ultimate attribution error
> Illusory correlation links a group with a rare act. Subtyping calls one person an exception. Outgroup homogeneity fits: "they" are all alike and "we" are varied. The ultimate attribution error is about explaining good and bad acts of groups.

Q: A senior doctor insists that women residents should not take night duty "for their own safety", though they want to. In Glick and Fiske's terms this is:
- Hostile sexism
- Aversive racism
- Social dominance orientation
- *Benevolent sexism
> Hostile sexism would be openly insulting. Aversive racism is about race, and hides behind an excuse. Social dominance orientation is a wish for some groups to stand above others. Benevolent sexism fits, because the "protection" keeps the women from what they want.
:::

## 3.2 Intergroup conflict, and what reduces it [core][advanced]
Prejudice lives in people. Conflict happens between **groups**. Why do two groups begin to fight, and what makes them stop? Four ideas lead the field: competition, feeling left behind, identity and contact.

### Robbers Cave: fighting over prizes
In 1954 **Muzafer Sherif** took 22 boys of 11 or 12, all from similar homes, to a summer camp at **Robbers Cave** in Oklahoma. They were put into two groups, the Rattlers and the Eagles. First each group became a team. Then came a contest with prizes for the winners only. Soon there were insults, raids and burned flags.

**Realistic conflict theory** says: groups become enemies when they compete for something that only one can have. The boys were not bad. The situation was.

### What would make peace?
Guess first. Sherif began with the simplest idea, meals and films together.

:::widget decide
{"scene":"In the third stage, Sherif first tried putting the Rattlers and Eagles together for pleasant activities such as meals and films, with no competition.","ask":"Predict what happened during these pleasant contact sessions.","choices":[{"label":"Hostility faded quickly once the boys spent time together","verdict":"ok","outcome":"That is not what happened.","why":"Mere contact without a shared goal did not help."},{"label":"The sessions turned into fights, such as food battles in the dining hall","verdict":"best","outcome":"Correct. Contact alone gave the boys more chances to fight. Hostility fell only after a series of superordinate goals that required both groups to cooperate.","why":"Competition for scarce resources (the prizes) created the conflict; shared goals that need both groups reduced it. This is the core of realistic conflict theory and of Allport's conditions for contact."},{"label":"The boys ignored each other politely","verdict":"ok","outcome":"Hostility actually continued openly.","why":"Without a reason to cooperate, the group boundary stayed sharp."}]}
:::

### What made peace
Meals together did not help. Then the water supply "broke", and a truck "would not start". Neither group could solve this alone. These were [[superordinate goals = aims that both groups want and neither can reach alone]]. After several such tasks, the boys chose to go home in the same bus.

:::widget flow
{"title":"The three stages of Robbers Cave","layout":"chain","nodes":[{"id":"a","label":"Group formation","detail":"Two groups bond separately and name themselves: the Rattlers and the Eagles."},{"id":"b","label":"Competition","detail":"A tournament with prizes for winners only. Name-calling, raids and flag burning follow."},{"id":"c","label":"Mere contact","detail":"Pleasant shared meals and films. Hostility continues: food fights."},{"id":"d","label":"Superordinate goals","detail":"A broken water supply, a stuck truck, money for a film: problems needing both groups. Hostility falls and cross-group friendships grow."}],"caption":"Competition for scarce resources creates conflict; shared goals that need both groups reduce it."}
:::

:::trap The study was not neutral
A year earlier, a first attempt had **failed**: the boys would not turn against each other. Records show that the staff pushed events along at Robbers Cave as well. Use the study as a strong picture of an idea, not as clean proof.
:::

### What we have, and what we compare
A person with a scooter is content until all neighbours have cars. [[Relative deprivation = feeling worse off compared with others or with what one expected]] is about the comparison, not the amount. **Walter Runciman** separated two kinds.

:::widget compare
{"title":"Two kinds of relative deprivation","a":{"label":"Egoistic","points":["'I am worse off than others like me'","Compare yourself with other individuals","Leads to personal stress and envy","Rarely leads to collective action"],"summary":"A personal grievance."},"b":{"label":"Fraternalistic","points":["'My group is worse off than other groups'","Compare your group with other groups","Leads to group anger","Predicts protest and intergroup hostility"],"summary":"A group grievance. This is the kind that fuels social movements and conflict."}}
:::

The second kind, **fraternalistic** deprivation, drives protest and hostility between groups. In India, **Tripathi and Srivastava** found that Muslims who felt it more strongly favoured their own group more and were more hostile to the other. So a sense of injustice has to be heard, and not only "calmed".

### Groups made of nothing
**Henri Tajfel** asked what is the **least** that makes us favour our own group. He told schoolboys in Bristol that they liked the paintings of Klee or of Kandinsky. In fact the groups were made by chance. The boys did not know who was in their group. They had nothing to win for themselves. Then each gave out money to two other boys, one from each group.

These are the [[minimal group experiments = studies in which groups with no meaning still made people favour their own side]].

### Who gets the money?
Remember that no boy could gain anything for himself.

:::widget decide
{"scene":"In Tajfel's matrices, boys could choose a pair of rewards that gave the most money to both boys together (maximum joint profit), the most to the ingroup boy, or the **largest difference** between the ingroup boy and the outgroup boy, even if that meant the ingroup boy got less money.","ask":"Predict which strategy the boys tended to choose.","choices":[{"label":"Maximum joint profit, since nobody was in real competition","verdict":"ok","outcome":"That is the 'rational' choice, but it was not the main one.","why":"If groups mean nothing, there is no reason to favour one, yet they did."},{"label":"Fairness: equal amounts to both","verdict":"ok","outcome":"Fairness did pull choices, but not the whole way.","why":"Choices were a compromise between fairness and favouring the ingroup."},{"label":"Maximising the difference in favour of the ingroup, even at a cost to the ingroup","verdict":"best","outcome":"Correct. Boys often chose options that made their group come out ahead relative to the other group, even when another option would have given their own group member more money.","why":"Merely being categorised was enough to produce ingroup favouritism. Tajfel and Turner explained this through social identity: we gain self-esteem from our groups, so we want them to be positively distinct."}]}
:::

### Why "we" matters so much
Tajfel and **John Turner** explained it with **social identity theory**. A part of my self-respect comes from my groups. If my group is good, I am good. That is why a cricket win feels like your own.

:::widget flow
{"title":"Social identity theory in three steps","layout":"chain","nodes":[{"id":"a","label":"Social categorisation","detail":"Sorting people, including yourself, into groups."},{"id":"b","label":"Social identification","detail":"Taking the group into your sense of who you are; its successes feel like yours."},{"id":"c","label":"Social comparison","detail":"Comparing your group with others to keep it positively distinct, which produces ingroup favouritism."}],"caption":"Our group's standing becomes part of our own, so we want it to look better than others."}
:::

Turner added **self-categorisation theory**. Which "we" is awake depends on the moment. Two doctors argue as a surgeon and a physician. Then a journalist attacks doctors, and at once they are one group.

### When my group is looked down on
People have three ways out. Each fits a certain view of the situation.

| Way | When | Example |
|---|---|---|
| **Individual mobility** | One can leave the group | Changing a surname |
| **Social creativity** | One cannot leave, and the order seems fixed | "Dark is beautiful" |
| **Social competition** | The order seems unjust and can change | Protest, a movement |

[[Social creativity = finding a new way to compare so that one's group looks good]] changes the ruler, not the ranking. Social competition wants to change the ranking.

### When does contact help?
"If they only met, they would like each other." Not always, as the camp showed. **Gordon Allport's contact hypothesis** gives four conditions.

:::widget layers
{"title":"Allport's four conditions for contact to work","shape":"stack","layers":[{"label":"Equal status","detail":"Within the situation, both groups have equal standing. A cricket team where everyone plays, not one where one group only carries kit."},{"label":"Common goals","detail":"Both groups want the same outcome, such as winning the league."},{"label":"Cooperation","detail":"They must work together to reach it, not compete with each other."},{"label":"Support of authorities","detail":"Teachers, managers, law or custom clearly back the contact."}],"caption":"Contact helps somewhat even without all four. Hostile contact can make things worse."}
:::

**Thomas Pettigrew and Linda Tropp** put 515 studies together. Contact **does** reduce prejudice, more when the four conditions are met, but also when they are not. It works mainly by lowering **anxiety** and raising **empathy**, less by giving knowledge. Even knowing that my friend has a friend in the other group helps a little (**extended contact**).

### Cricket across caste
:::widget decide
{"scene":"The economist Matt Lowe organised cricket leagues for about 800 young men in rural Uttar Pradesh. By chance, some played in teams of one caste and others in mixed teams. So by chance they also met opponents of the same or of other castes.","ask":"Predict the effect on friendships across caste lines.","choices":[{"label":"Any contact with other castes, as teammates or opponents, increased cross-caste friendships","verdict":"ok","outcome":"Not quite. The type of contact mattered.","why":"Contact is not one thing."},{"label":"Playing with other-caste teammates increased cross-caste friendships, while playing against other-caste opponents reduced them","verdict":"best","outcome":"Correct. Collaborative contact increased other-caste friendships and cooperation; adversarial contact had the opposite effect.","why":"This is Allport's cooperation condition, tested in a real Indian field experiment. Interestingly, the benefit held for both upper and lower castes even though the players were not equal in cricket skill."},{"label":"Contact had no measurable effect on caste attitudes","verdict":"ok","outcome":"Effects were clear and in opposite directions for teammates and opponents.","why":"A short sporting league produced real changes in social ties."}]}
:::

One word decides here: **with**. Playing *with* others helps, and playing *against* them harms.

### More tools for peace
- **Jigsaw classroom** (**Elliot Aronson**): each pupil holds one piece of the lesson, so everyone needs everyone.
- **Recategorisation**: "us" and "them" become a bigger "we". It works better when people may keep their own identity too, as in "Indian Muslim".
- **Everyday ties**: **Ashutosh Varshney** compared pairs of similar Indian cities, such as Aligarh and Calicut. Where Hindus and Muslims shared **business groups, unions and clubs**, there were far fewer riots. People who knew each other could stop a rumour in time.
- **GRIT** (**Charles Osgood**): one side makes a small, public step towards peace, waits for an answer, and then makes the next.

### The limits of contact
Newer studies that put people together by chance find **smaller** effects than older ones. In Iraq, Christian football players who got Muslim team-mates trained with Muslims more often afterwards. Their view of Muslims in general changed little. Behaviour towards known people moves first.

There are two warnings. A bad meeting weighs more than a good one. And friendly contact can make a disadvantaged group less ready to demand its rights, though the injustice remains.

The same tool lowers the stigma of mental illness. A talk by a person who has recovered does more than a talk about recovery. [[Programmes and policy -> ethics-law/3.6]] shows where it can be used.

:::recall
1. Name the three stages of the Robbers Cave study. || Group formation, friction (competition), reducing conflict with superordinate goals.
2. What is fraternalistic deprivation? || Feeling that one's group is worse off than other groups.
3. What did the minimal group studies show? || Trivial, random categorisation is enough to produce ingroup favouritism, even maximising difference at a cost.
4. Name the three strategies for a low-status group in social identity theory. || Individual mobility, social creativity, social competition.
5. State Allport's four conditions for contact. || Equal status, common goals, cooperation, support of authorities.
6. What did Varshney find about Indian cities? || Cities with everyday Hindu-Muslim associational ties had far fewer riots.
:::

:::mcq
Q: Two rival student unions stop fighting after their college is threatened with closure and both must work together to save it. This illustrates:
- *A superordinate goal
- The minimal group effect
- Fraternalistic deprivation
- Social creativity
> Saving the college is a superordinate goal, because both want it and neither can do it alone. The minimal group effect is favouring a group made by chance. Fraternalistic deprivation is feeling that my group is worse off. Social creativity is changing the way of comparing.

Q: A low-status group that cannot leave its group, and sees the hierarchy as stable, starts comparing itself on its rich musical traditions instead of income. This is:
- Individual mobility
- Social competition
- *Social creativity
- Recategorisation
> Individual mobility would mean leaving the group. Social competition would mean fighting the order, for example by protest. Social creativity fits, because they choose a new thing to compare. Recategorisation would make one bigger group.
:::

## 3.3 Helping: prosocial behaviour and the bystander [core][advanced]
Groups can harm. People also run into burning houses for strangers. When do we help, and why do good people sometimes only stand and look?

:::define Prosocial behaviour
Prosocial behaviour is any action that is meant to benefit another person.
:::

### Is there pure kindness?
[[Altruism = helping another person without expecting a reward, even at a cost to oneself]] is the narrower word. Giving blood because your office gives a day off is prosocial. Giving it in secret, for a stranger, comes nearer to altruism.

Is anybody ever *really* unselfish? People have argued about this for centuries. For the person who needs help, the act counts more than the motive. For science, the motive is the interesting part.

### Six answers to "why help?"
- **Kin selection** (**William Hamilton**): we help relatives, who share our genes.
- **Reciprocal altruism** (**Robert Trivers**): I help you now, and you help me later.
- **Social norms**: help those who helped you (**reciprocity**), and help those who depend on you (**social responsibility**).
- **Arousal and cost-reward** (**Jane Piliavin**): seeing pain upsets me, and I end that feeling in the cheapest way.
- **Negative-state relief** (**Robert Cialdini**): helping lifts my own sadness.
- **Empathy-altruism** (**Daniel Batson**): I feel with you, and I want **you** to be better.

:::widget sort
{"prompt":"Which explanation of helping fits each case best?","buckets":["Kin selection","Reciprocal altruism","Cost-reward","Negative-state relief","Empathy-altruism"],"items":[{"text":"A woman runs into a burning house to save her nephew but not a neighbour's child","bucket":0,"why":"Helping relatives passes on shared genes."},{"text":"You lend notes to a classmate who lent you hers last term","bucket":1,"why":"Help repaid and expected to be repaid."},{"text":"A man sees an accident, feels sick with tension, and calls an ambulance because stopping to help himself would make him late","bucket":2,"why":"He reduces his arousal in the cheapest way."},{"text":"Feeling low after a bad day, a student donates to a charity box and feels better","bucket":3,"why":"Helping to lift her own mood."},{"text":"Moved by an old man's distress, you help him even though you could easily walk away unseen","bucket":4,"why":"Empathic concern, with an easy escape available, still leads to help."}]}
:::

### Batson and Elaine
Batson looked for a way to tell the last answer from the others. If I help only to stop my own bad feeling, I can also just walk away.

:::widget decide
{"scene":"In a study by Batson, students watched \"Elaine\" get what seemed to be electric shocks. Some were led to feel close to her, others not. Some could leave after two rounds, and others had to watch all ten. Then they were asked whether they would take her place.","ask":"Predict: among students with high empathy, did easy escape reduce helping?","choices":[{"label":"Yes; when they could just leave, they left","verdict":"ok","outcome":"That happened in the low-empathy group, not the high-empathy group.","why":"If helping were only about reducing our own distress, leaving would be the cheapest way out."},{"label":"No; high-empathy students mostly offered to take her place, even when they could easily leave","verdict":"best","outcome":"Correct. Empathic concern led to helping whether escape was easy or hard. Low-empathy students helped mainly when escape was hard.","why":"Batson argued this shows a truly altruistic motive. Critics, including Robert Cialdini, argued that empathy also creates a sense of 'oneness' with the victim, so helping may still serve the self. The debate continues."},{"label":"No one offered to help in any condition","verdict":"ok","outcome":"Many students offered to take the shocks.","why":"Helping varied in a clear pattern by empathy and escape."}]}
:::

### A story that was not quite true
In March 1964 a young woman, **Kitty Genovese**, was killed outside her home in New York. A newspaper wrote that 38 neighbours had watched and done nothing. The story shocked the world.

:::trap The 38 silent witnesses are mostly a myth
When the case was looked at again, few people had seen the attack clearly. Most had heard only a part, and at least one or two had called the police. The story was wrong, but the research it began is real.
:::

### The seizure on the intercom
**Bibb Latané and John Darley** thought: perhaps it was not coldness, but **the number of people**. In their study, students talked over an intercom, each alone in a room. One of them, in fact a recording, seemed to have a seizure and called for help.

:::widget guess
{"prompt":"When students believed they were the **only** other person who could hear the seizure, 85% went for help before it ended. What percentage did so when they believed **four other people** could also hear it?","min":0,"max":100,"unit":"%","answer":[25,38],"reveal":"**31%**. The more people a student thought were listening, the less likely and the slower they were to help. Nobody was cold: those who didn't act were often trembling and anxious. They were stuck, each assuming someone else would act.","clinician":"Darley and Latané's figures: helping before the end of the seizure was 85% in two-person groups, 62% in three-person groups and 31% in six-person groups. In the 'smoke-filled room' study, 75% of people alone reported smoke pouring into the room; with two passive confederates, only 10% did."}
:::

This is the [[bystander effect = the more people are present, the less likely each one is to help]]. ### Alone, with one, with four
Now see all three groups together. Predict each bar first.

:::widget experiment
{"title":"Darley and Latané's seizure study","question":"A student over the intercom seems to have a seizure. What share of participants went for help before it ended?","unit":"%","conditions":[{"label":"Believed they were alone with him","value":85},{"label":"Believed one other person could hear","value":62},{"label":"Believed four others could hear","value":31}],"why":"Responsibility is spread across everyone who might act, so each person feels less of it. Those who did not help were not cold: many were trembling and anxious, unsure whether someone else had already gone."}
:::

In another study, smoke came into a room. Of people who were alone, 75% reported it. With two others who sat still, only 10% did.

### Five steps, and where we get stuck
To help, a person must pass five steps. Look at what blocks each one.

:::widget flow
{"title":"Latané and Darley's decision model of helping","layout":"chain","nodes":[{"id":"a","label":"Notice the event","detail":"Blocked by distraction, hurry and urban overload."},{"id":"b","label":"Interpret it as an emergency","detail":"Blocked by pluralistic ignorance: everyone looks calm."},{"id":"c","label":"Assume responsibility","detail":"Blocked by diffusion of responsibility: someone else will act."},{"id":"d","label":"Know how to help","detail":"Blocked by lack of skills; first-aid training helps."},{"id":"e","label":"Decide and act","detail":"Blocked by audience inhibition and costs, such as fear of police and court hassles before India's Good Samaritan protections."}]}
:::

Two words are worth keeping. [[Pluralistic ignorance = everyone looks calm, so everyone believes that nothing is wrong]] blocks step two. [[Diffusion of responsibility = each person feels less responsible because others are there too]] blocks step three. **Audience inhibition**, the fear of looking foolish, blocks the last.

:::mnemonic Notice, Interpret, Responsibility, Know, Act
"**N**ever **I**gnore **R**eal **K**nown **A**larms."
:::

### If you need help, or see someone who does
:::safety Break the effect
- Point at **one** person: "You in the blue shirt, call 112. Tell me when they answer."
- Say what it is: "**He is not breathing. This is an emergency.**"
- If you are the bystander, assume that nobody else has called. Two calls do no harm.
- If the place is dangerous, call and stay at a safe distance.
:::

The same holds for a friend who hints that he wants to die. Do not suppose that somebody else has asked. [[Ask directly -> suicide/0.4]].

### Late for a talk on helping
:::widget guess
{"prompt":"Trainee priests were sent to another building to give a talk, some of them on the Good Samaritan. On the way they passed a man slumped in a doorway, groaning. Of those with plenty of time, 63% stopped. What percentage stopped among those who were told that they were already late?","min":0,"max":100,"unit":"%","answer":[5,15],"reveal":"Only about **10%**. Some even stepped over the man. The topic of their talk made little difference; time pressure did. Situations shape helping more than we expect, even in people preparing to speak about helping.","clinician":"Helping rates were 63% (low hurry), 45% (intermediate) and 10% (high hurry). The sample was small (40 seminarians), so the estimates are imprecise, but the direction fits wider evidence that situational factors such as time pressure, noise and mood strongly affect helping."}
:::

What else counts? We help more in a good **mood**, and also from guilt. We help people who are **like us**, and people whose trouble seems not to be their fault. In very big, dense cities strangers get less help. People with **training** help more. In one British study, football fans helped a fallen runner more often if he wore their team's shirt.

### India: a law that makes helping cheaper
Well over a lakh and a half people die on Indian roads every year. For a long time, many who stopped were afraid of police questions, court dates and hospital bills. In Piliavin's words, the **cost** was too high.

In 2016 the Supreme Court, in **SaveLIFE Foundation v. Union of India**, gave force to rules that protect helpers. In 2019 **Section 134A** was added to the Motor Vehicles Act. A person who helps in good faith is protected from civil and criminal liability, and cannot be forced to give a name.

Tell people this. Many still do not know it.

### In real danger, somebody usually helps
When over a hundred results were put together, the bystander effect was real. But it was **weaker in dangerous situations**, and weaker among friends. Danger is easier to see for what it is, and others can give support.

Researchers also looked at street cameras in Britain, the Netherlands and South Africa. In about **nine of ten** public conflicts, at least one bystander stepped in. The more people were there, the more likely it was that **somebody** did.

How do the two fit? Each **single** person is less likely to act in a crowd. But there are more people who might. In a New York subway study, a man with a cane who fell was helped almost every time, and a man who seemed drunk about half the time.

:::recall
1. What is the difference between prosocial behaviour and altruism? || Prosocial is any helping; altruism is helping without expecting reward, even at cost.
2. What does the empathy-altruism hypothesis say? || Empathic concern produces a genuinely altruistic motive to help.
3. Give the helping rates in the seizure study. || 85% alone, 31% when they believed four others could hear.
4. Name the five steps of Latané and Darley's model. || Notice, interpret as emergency, assume responsibility, know how, decide and act.
5. What is pluralistic ignorance? || Everyone looks calm, so each person concludes the situation is not serious.
6. What does Section 134A of the Motor Vehicles Act protect? || Good Samaritans helping road accident victims from civil and criminal liability.
:::

:::mcq
Q: In a crowded college corridor, a student faints. Each onlooker glances at others, sees no one reacting, and decides she is probably fine. Which step of the bystander model failed first?
- Noticing that something has happened
- Knowing how to help
- Deciding to act
- *Interpreting it as an emergency
> They did notice, because each one saw her faint and looked around. Knowing how to help comes later and was never reached. Deciding to act comes last. Interpreting it as an emergency failed first, because every calm face told the others that she was fine.

Q: Which finding most challenges the idea that bystanders rarely help in real conflicts?
- The seizure study
- *CCTV analyses of real public conflicts
- The smoke-filled room study
- The Good Samaritan study with trainee priests
> The seizure study shows that people help less when others are there. Street cameras show that in about nine of ten real conflicts somebody stepped in. The smoke-filled room shows people sitting still. The Good Samaritan study shows what hurry does.
:::

## 3.4 Aggression: theories and reduction [core][advanced]
Helping and harming belong to the same animal. You will meet aggression at home, on the road and on the ward. To lower it, you must know which kind it is and what feeds it.

:::define Aggression
Aggression is behaviour that is meant to harm another person who does not want to be harmed.
:::

### Four cases, and two that do not count
A dentist who hurts you is not aggressive, for she means no harm. Saying a firm no is not aggressive either. It is assertive. The rest falls into kinds:
- **Hostile aggression**, or reactive: from anger, and harm is the goal.
- [[Instrumental aggression = harming someone as a means to get something else]], or proactive: a robber hits to get the money.
- [[Relational aggression = harming someone through their relationships, by rumours or by leaving them out]]: it leaves no bruise. Girls and boys both use it.

### Which kind is it?
Ask what the person wanted: the harm, the gain, or to shut someone out.

:::widget sort
{"prompt":"Which kind of aggression is each?","buckets":["Hostile","Instrumental","Relational","Not aggression"],"items":[{"text":"A man punches someone who insulted his sister","bucket":0,"why":"Driven by anger; the harm is the goal."},{"text":"A robber hits a shopkeeper to grab the cash","bucket":1,"why":"Harm is a means to money."},{"text":"A group of girls stop inviting one classmate and spread a rumour about her","bucket":2,"why":"Harm through social exclusion and reputation."},{"text":"A dentist causes pain while filling a tooth","bucket":3,"why":"No intent to harm; the patient agreed."},{"text":"A boy deletes a rival from the class group chat to make him feel left out","bucket":2,"why":"Relational aggression online."},{"text":"A bowler deliberately aims a bouncer at a batsman's head to scare him out","bucket":1,"why":"Harm or threat used to win."}]}
:::

### Born, frustrated or taught?
**Freud** and **Konrad Lorenz** thought of an [[instinct = an inborn pattern of behaviour shared by a whole species]] that builds up like steam and must be let out. The evidence is against it, as you will see.

**Biology** plays a part, but a modest one. The link with testosterone is weak, and it runs both ways, for winning also raises it. Low serotonin goes with impulsive aggression. The front of the brain is the brake on the amygdala.

**Dollard, Doob, Miller, Mowrer and Sears** said in 1939 that [[frustration = the feeling when something blocks us from a goal]] always leads to aggression, and that aggression always comes from frustration. This **frustration-aggression hypothesis** was too strong. Miller soon softened it: aggression is **one** of several answers. If the real target is too strong, we hit a safer one. That is [[displacement -> defences/1.3]].

### Pain, heat and a leftover rush
**Leonard Berkowitz** changed the theory. **Anything unpleasant**, such as pain, heat or a bad smell, brings a bad feeling. That feeling prepares both fight and flight. A sign of violence in the room can tip it towards fight. His long name for this is **cognitive neo-association**.

**Dolf Zillmann** added [[excitation transfer = leftover arousal from one event makes the next emotion stronger]]. You have run up the stairs, and someone pushes you. Your body is still racing, and your anger gets the extra push.

**Albert Bandura** said that aggression is **learned**, by watching and by its results.

### The theories in one picture
**Craig Anderson and Brad Bushman** put the pieces together in the **general aggression model**.

:::widget flow
{"title":"The general aggression model","layout":"chain","nodes":[{"id":"a","label":"Inputs","detail":"Person (hostile attribution style, beliefs about aggression, alcohol) and situation (provocation, heat, pain, weapons, violent media)."},{"id":"b","label":"Present internal state","detail":"Hostile thoughts, angry feelings and physiological arousal, each feeding the others."},{"id":"c","label":"Appraisal","detail":"A quick, automatic reading of the situation, then, if there is time and capacity, a reappraisal."},{"id":"d","label":"Action","detail":"Impulsive aggression, or a thoughtful response (which may or may not be aggressive)."},{"id":"e","label":"Social encounter","detail":"The outcome feeds back into future inputs: aggression learnt, rewarded or punished."}],"caption":"Anger management works at the third step. It slows things down, so that a second look is possible."}
:::

### Which theory fits best?
Look for the special clue in each case: a block, a model, a leftover rush or something unpleasant.

:::widget sort
{"prompt":"Which theory best explains each example?","buckets":["Frustration-aggression","Social learning","Excitation transfer","Cognitive neo-association"],"items":[{"text":"A child who watches his father slap his mother starts hitting his younger sister.","bucket":1},{"text":"After a punishing gym session, Rohit explodes at a driver who cuts in front of him.","bucket":2,"why":"Arousal from exercise is carried over and labelled as anger."},{"text":"A man who has waited four hours in a government office queue shouts at the clerk.","bucket":0},{"text":"On a sweltering day, a man with a toothache snaps at a stranger, especially after seeing a gun in a film poster.","bucket":3,"why":"Aversive events (heat, pain) create negative feeling; an aggressive cue tips it towards aggression."},{"text":"A teenager copies the fighting moves of a film hero he admires.","bucket":1},{"text":"A worker blocked from a promotion kicks the office printer.","bucket":0}]}
:::

### The doll that hit back
In 1961 Bandura and his colleagues let small children watch an adult. The adult punched a big inflatable doll named **Bobo**, hit it with a hammer and shouted. Left alone with the doll, the children did the same, often with the same words.

:::widget link
{"figure":"bobo-doll","title":"The Bobo doll study","note":"Here look at it as a study of **aggression**: which acts did the children copy exactly?"}
:::

### What if the adult is punished?
In a later study, the children saw what the adult's behaviour led to.

:::widget decide
{"scene":"In a 1965 follow-up, Bandura showed children a film of an adult attacking Bobo. In one version the adult was rewarded afterwards; in another, scolded and punished; in a third, nothing happened. Children were then left with Bobo. Later, the experimenter offered all children a reward for showing what the model had done.","ask":"Predict the pattern.","choices":[{"label":"Children who saw the model punished never learnt the aggressive acts","verdict":"ok","outcome":"They learnt them; they just didn't show them at first.","why":"Learning and performance are not the same thing."},{"label":"Children who saw the model punished imitated less at first, but when offered a reward they reproduced the aggression as well as the others","verdict":"best","outcome":"Correct. Punishing the model suppressed performance, not learning.","why":"This is the learning-performance distinction at the heart of social learning theory: we learn by watching, and consequences decide whether we act. It matters for media debates: a 'bad guy punished at the end' still models the behaviour."},{"label":"All three groups imitated equally from the start","verdict":"ok","outcome":"The punished-model group imitated less until rewarded.","why":"Vicarious punishment reduced performance."}]}
:::

So a film in which the villain is punished at the end still **teaches** what he did. [[Learning by watching -> learning-memory/2.4]] gives the general theory.

### What makes it more likely today
- **Heat**: hotter days and summers see more violence. A warming climate makes this a health question.
- **Alcohol**: it narrows attention to the insult and hides the consequences. This is [[alcohol myopia = drinking narrows attention to what is right in front of us]].
- **Insults, pain, noise, crowding**.
- **Weapons in sight**: in a study by Berkowitz and LePage, angry men gave more shocks when a gun lay near than when a racket did. This **weapons effect** is clear for thoughts and less sure for acts.
- **Honour**: where a man's name must be defended, an insult weighs more. American men from the South reacted to an insult with more stress hormones than men from the North.

### Games, films and rumours
After violent media, small rises in aggressive thoughts and mild aggressive acts are often found. The **American Psychological Association** says that violent video games are linked with more aggression, but that there is **not enough evidence** to link them with criminal violence. Some researchers think that even the first effect is tiny.

A rumour can be more dangerous than a game. In 2017 and 2018, forwarded messages about child kidnappers led to **mob killings** in several parts of India. You can now explain how: a forgotten source, a crowd without names, and a group that talks itself into more extreme views.

### What lowers aggression
:::trap "Let it all out" does not work
Hitting a pillow or shouting in an empty room is called [[catharsis = the idea that acting out anger gets rid of it]]. Studies show that it **raises** later aggression. The body stays aroused, and the person practises hitting.
:::

These help more:
- **Calm the body first**: slow breathing, a walk without brooding, time.
- **Look again**: "What else could he have meant?"
- **Show another way**: children copy calm adults too.
- **An honest apology**, and seeing the other's side.
- **Fewer triggers**: less alcohol, less heat, shorter queues, no weapons at home.
- **Punishment** works only if it is quick, certain and fair, and it also teaches that the strong may hurt.

### Aggression in front of you
:::safety On a ward or at home
- Keep a clear way out for you **and** for the person. Do not stand over him. Keep your voice low, and call for help early.
- New aggression with confusion or fever is a medical emergency until shown otherwise.
- If someone is being hurt at home, plan for **safety** first. Do not send the couple to talk it out. For a child, the law asks you to report sexual abuse.
:::

Reactive anger comes with a strong sense of threat, as in PTSD or after some brain injuries. Cold, planned aggression comes with little response to the pain of others. They need different help. No gene and no hormone test can tell who will be violent. [[Risk to others -> suicide/3.3]] shows how clinicians judge it, and [[the law for children -> ethics-law/3.1]] what must be reported.

:::recall
1. Distinguish hostile from instrumental aggression. || Hostile: anger-driven, harm is the goal. Instrumental: harm is a means to another goal.
2. Who proposed the frustration-aggression hypothesis, and when? || Dollard, Doob, Miller, Mowrer and Sears, 1939.
3. What is Berkowitz's revision? || Aversive events create negative affect that primes fight or flight; aggressive cues push towards aggression.
4. What did Bandura's 1965 study show? || Seeing a model punished reduced performance, not learning; rewards brought out the learnt aggression.
5. What does research say about catharsis? || Venting increases rather than reduces later aggression.
6. What did the APA conclude about violent video games? || Linked to increased aggression, but not enough evidence for criminal violence.
:::

:::mcq
Q: A student says, "Let him hit the punching bag in the counselling room; it'll get the anger out of his system." Research suggests:
- *This is likely to increase later aggression
- This reduces aggression by releasing pent-up energy
- This has no effect at all
- This works only for children
> Hitting the bag is likely to increase later aggression, because the anger stays awake and hitting is practised. "Releasing energy" is the old idea of catharsis, and studies speak against it. "No effect at all" does not fit either. There is no evidence that it works for children only.
:::

## 3.5 Applied social psychology: space, crowds, law and peace [core][advanced]
Here the ideas leave the laboratory. They help to build a hostel, judge a witness and keep a peace.

### Many people, or too many people?
Two words sound alike and are not:
- [[Density = the number of people in a given space]] can be counted.
- [[Crowding = the feeling that there are too many people or too little control]] is felt.

A wedding and a hospital queue can have the same density. At the wedding you dance. In the queue you want to scream.

In **John Calhoun's** crowded cages, rats with plenty of food became violent and left their young. People are not rats. For us it depends on **control**, on whether we can **predict** what comes, on our **relationships** and on **culture**.

### Three reasons why crowds tire us
:::widget flow
{"title":"Three explanations of crowding stress","layout":"tree","nodes":[{"id":"r","label":"High density"},{"id":"o","label":"Too much input","parent":"r","detail":"Stimulus overload: we filter, including filtering out others' needs."},{"id":"c","label":"Loss of control","parent":"r","detail":"Others restrict what we can do; perceived control is the key protective factor."},{"id":"i","label":"Intensified feelings","parent":"r","detail":"Density-intensity: a crowded wedding feels more joyful, a crowded queue more irritating."}],"caption":"Which branch fits depends on the place, and on how much control people feel."}
:::

**Andrew Baum and Stuart Valins** compared two student hostels with the same density. In one, many students shared a long corridor and bathroom. In the other, small groups shared a suite. The corridor students felt more crowded and avoided others. So **design** can help.

Indian research, for example by **Uday Jain**, found the same: high density hurts mainly when people feel no control. Good ties at home soften it. Mumbai's chawls show both, the strain and the neighbours who come at once when you are ill.

### How near is too near?
**Edward Hall** measured the space around us. He called the study [[proxemics = the study of how people use the space between them]].

:::widget layers
{"title":"Hall's distance zones","shape":"rings","layers":[{"label":"Intimate (touching to about half a metre)","detail":"Lovers, comforting, close family. Strangers here cause discomfort."},{"label":"Personal (about half a metre to just over a metre)","detail":"Friends and ordinary conversation."},{"label":"Social (about 1 to 3.5 metres)","detail":"Formal meetings, a doctor across a desk, most counselling rooms."},{"label":"Public (more than about 3.5 metres)","detail":"Lectures, speeches, stage performances."}],"caption":"The centre is you. Comfortable distances vary with culture, gender, status and relationship."}
:::

If someone comes too near, we look away, turn or leave. In some cultures people stand closer than in others, and it also differs by gender and rank.

### How far does formal distance reach?
Think of a doctor behind a desk.

:::widget guess
{"prompt":"In Hall's scheme, up to about how many metres does the **social** distance zone (for formal business) extend?","min":0,"max":8,"step":0.5,"unit":"metres","answer":[3,4],"reveal":"About **3.5 metres** (roughly 12 feet). Beyond that is public distance. Hall's figures were based on middle-class Americans; actual comfortable distances differ across cultures and settings, which matters for where you place chairs in a counselling room.","clinician":"Many counsellors place the two chairs at an angle, a little more than a metre apart, with a clear way to the door for both. Ask the person whether the distance is right."}
:::

### This is my place
Defending a space is **territoriality**. **Irwin Altman** named three kinds:
- **Primary**: mine alone and important, such as my home.
- **Secondary**: I use it often but do not own it, such as my usual seat in class.
- **Public**: open to all for a while, such as a train seat.

We mark places with a bag or a dupatta on the chair. For someone on a ward, a bed and a locker are the last primary territory. Knock, and ask. **Oscar Newman's** [[defensible space = building so that people can see an area and feel that it is theirs]] says that homes built in this way have less crime.

### Mine, ours or everyone's?
:::widget sort
{"prompt":"Primary, secondary or public territory?","buckets":["Primary","Secondary","Public"],"items":[{"text":"Your family's flat","bucket":0},{"text":"The bench in the hostel common room your group always sits on","bucket":1},{"text":"A seat on a Chennai suburban train","bucket":2},{"text":"Your desk in the hospital doctors' room, used by you every day","bucket":1,"why":"Used regularly and personalised, but not owned."},{"text":"Your bedroom","bucket":0},{"text":"A table in a public library","bucket":2}]}
:::

### Noise, and a button nobody pressed
**David Glass and Jerome Singer** let people work in loud noise. They managed. But if the noise was **unpredictable** and could not be stopped, they gave up sooner on puzzles **afterwards**.

Then some people got a button that would stop the noise. They hardly ever pressed it, and still the after-effect was mostly gone. What counted was [[perceived control = the feeling that one could change the situation if one wanted]].

Use this every day. Before a painful procedure, say: "Raise your hand and I will stop." In New York, children in classrooms next to a train line read worse than children on the quiet side, until the noise was lowered.

### Can we trust a witness?
Memory is rebuilt each time. It is not a video. One word in a question can change it.

:::widget guess
{"prompt":"Students saw a film of a car crash. Then they were asked, 'About how fast were the cars going when they **contacted** each other?' The average answer was about 32 miles per hour. What was the average when the verb was **smashed**?","min":20,"max":70,"unit":"mph","answer":[38,44],"reveal":"About **41 mph**. A week later, people who heard 'smashed' were also more likely to report seeing **broken glass** (about a third, versus about one in seven for 'hit'). There was no broken glass in the film. One word changed both the estimate and the memory.","clinician":"Mean estimates: smashed 40.8, collided 39.3, bumped 38.1, hit 34.0, contacted 31.8 mph. Broken glass reported: smashed 32%, hit 14%, control 12%. Note that the sample was student participants watching films; real eyewitnesses are often more confident and more emotionally aroused, which can either strengthen or distort memory."}
:::

Four findings matter in court:
- **Weapon focus**: eyes go to the knife and not to the face.
- **Own-group bias**: we recognise faces of our own group better.
- [[Misinformation effect = later information slips into the memory of an event]].
- **Confidence** at the **first** fair identification means something. Confidence that grew later does not.

A fair **line-up** is double-blind: the officer does not know who the suspect is. The witness hears that the person may not be there, and says at once how sure she is. [[Memory as reconstruction -> learning-memory/4.3]] tells you why.

### Confessions, and the Supreme Court
Would you sign that you did something you did not do? **Saul Kassin** accused students of pressing a forbidden key and crashing a computer. It was false. Most signed, and some even "remembered" doing it. So a confession is not proof by itself.

In **Selvi v. State of Karnataka**, 2010, the Supreme Court held that **narco-analysis, polygraph and brain-mapping** without consent violate the right not to give evidence against oneself, **Article 20(3)**. India no longer uses juries, so studies of juries tell us about other countries. But judges are human too. [[Psychology in the courtroom -> ethics-law/3.3]] goes on.

### Peace is more than silence
**Johan Galtung** separated two kinds. **Negative peace** means that nobody is shooting. **Positive peace** means that there is justice as well. Its enemy is [[structural violence = harm that comes from how a society is built, such as deaths from poverty or exclusion]].

- **Peacemaking** stops the violence. **Peacebuilding** changes what caused it.
- **Gandhi's satyagraha** is influence at its best. A consistent minority refuses to hate the opponent and pays the price itself. In a study of campaigns from 1900 to 2006, large **nonviolent** ones succeeded about **twice as often** as violent ones.
- In the **Seville Statement**, scientists declared in 1986 that war is not written into our biology.

### Small signs that change behaviour
Hotels ask guests to use a towel again. "Save the environment" helps a little. "**Most guests in this room use their towel again**" helps more. This is a descriptive norm, what others really do.

It can go wrong. "So many people throw rubbish here" tells the reader that it is normal. In the same way, "suicide is an epidemic among students" can do harm. Say what helps, and what most people do. In the **Chipko** movement, village women put their arms around trees, and a whole region found a new norm.

:::recall
1. Distinguish density from crowding. || Density is physical people-per-space; crowding is the subjective feeling of too many people or too little control.
2. Name Hall's four distance zones in order. || Intimate, personal, social, public.
3. Name Altman's three types of territory with one example each. || Primary (home), secondary (usual classroom seat), public (train seat).
4. What removed the after-effects of noise in Glass and Singer's study? || Perceived control: a button to stop the noise.
5. What did Loftus and Palmer find? || The verb in the question changed speed estimates and created false memories of broken glass.
6. What did Selvi v. State of Karnataka decide? || Narco-analysis, polygraph and brain-mapping without consent violate Article 20(3).
:::

:::mcq
Q: Two hostels have the same number of students per square metre. Students in the one with long shared corridors report feeling more crowded than those in the one with small suites. This shows that:
- Density and crowding are the same thing
- *Crowding depends on design, not only density
- Suites always have higher density
- Long corridors reduce personal space violations
> The two are not the same thing, because equal density felt different here. Crowding depends on design as well, since small suites give more control over whom one meets. The suites had the same density, not a higher one. Long corridors bring more unwanted meetings, not fewer.

Q: Which line-up procedure is most recommended by eyewitness research?
- The investigating officer who knows the suspect runs the line-up
- Showing the witness a single photo of the suspect
- *Double-blind administration with confidence recorded at once
- Telling the witness the culprit is definitely present
> An officer who knows the suspect can give signs without meaning to. A single photo pushes the witness towards yes. Double-blind, with confidence written down at once, avoids both problems. "He is definitely there" makes people choose someone in any case.
:::

## 3.6 The replication crisis: what held up and what did not [core][advanced]
All through this topic you have read "smaller than first thought". Here is the reason. Around 2011 the field looked into the mirror, and it did not like what it saw.

### Three shocks
1. A respected journal published a study by **Daryl Bem** that seemed to prove **seeing the future**. He had used the usual methods. So perhaps the usual methods were the problem.
2. **Diederik Stapel**, a well-known Dutch researcher, had **invented** data for dozens of articles.
3. **Simmons, Nelson and Simonsohn** showed that small, common tricks can make almost anything look real. They called it **false-positive psychology**.

A [[false positive = a result that seems to show an effect although there is none]] is like a pregnancy test that says yes to a man.

### How a false finding is born
:::widget flow
{"title":"How a false finding gets published","layout":"chain","nodes":[{"id":"a","label":"Small sample","detail":"Low statistical power: real effects are often missed, and chance effects look big."},{"id":"b","label":"Flexible analysis","detail":"Try several outcomes, drop a condition, add participants until p dips below 0.05."},{"id":"c","label":"A 'significant' result","detail":"Often a false positive or an inflated effect."},{"id":"d","label":"Publication bias","detail":"Journals accept it; null results stay in the file drawer."},{"id":"e","label":"Failed replication","detail":"A large, preregistered study finds a much smaller effect, or none."}],"caption":"A plan fixed beforehand blocks the second step. Acceptance before the results blocks the fourth. Large studies by many laboratories repair the first."}
:::

Four causes work together:
- **Small samples**: with 20 people, chance looks like an effect.
- [[P-hacking = trying many analyses and reporting only the one that works]].
- **HARKing**: "hypothesising after the results are known". The arrow is shot first, and the target is painted around it.
- **Publication bias**: only successes are printed. The failures stay in the drawer.

[[How significance testing works -> statistics/2.3]] will help you to see why each one is a problem.

### How bad was it?
In 2015 a large team repeated 100 studies from good journals. About **36%** gave a clear result again. Social psychology did worse than the study of thinking and memory. On average the effects were **half as large** as before.

This does not mean that two thirds were false. Some repeated studies were too small or slightly different. But it does mean that **one** study is a first hint and not a fact.

Interestingly, when researchers were asked to bet on which studies would fail, they were often right.

### What stood, what shrank, what fell
Guess first. You have met most of these.

:::widget sort
{"prompt":"Sort each famous finding by how it has fared in large, careful replications.","buckets":["Held up well","Real but smaller or contested","Largely failed"],"items":[{"text":"Anchoring: arbitrary numbers bias estimates","bucket":0},{"text":"Ego depletion: self-control is a resource that one task 'uses up'","bucket":2,"why":"Multi-lab replications (23 labs in 2016; 36 labs in 2021) found effects close to zero."},{"text":"Power posing raises testosterone and risk-taking","bucket":2,"why":"Hormone and behaviour effects failed to replicate (in a 2015 study of 200 people); the first author of the original study later said she no longer believed the effects were real. Small effects on self-reported feelings of power are still debated."},{"text":"The bystander effect","bucket":1,"why":"Confirmed by meta-analysis, but weaker in dangerous emergencies; and in real conflicts someone usually intervenes."},{"text":"Behavioural priming: reading words about old age makes you walk slowly","bucket":2},{"text":"Gain versus loss framing changes choices","bucket":0},{"text":"Stereotype threat","bucket":1},{"text":"Mortality reminders make people defend their worldview more strongly","bucket":2,"why":"Many Labs 4 (21 labs, more than 2,200 participants) did not replicate the mortality salience effect."},{"text":"Facial feedback: holding a pen in your teeth makes cartoons funnier","bucket":1,"why":"A 17-lab replication of the pen study found nothing (2016); a later large study with other methods (Many Smiles, 2022) found small effects for some. Contested."},{"text":"Intergroup contact reduces prejudice","bucket":1,"why":"Robust in correlational and many experimental studies; randomised studies show smaller effects than once thought."}]}
:::

:::example Willpower as a battery
In 1998 people who had to resist biscuits gave up sooner on a puzzle. Hundreds of studies followed. Then 23 laboratories tested [[ego depletion = the idea that self-control is used up and gets weaker with use]] together, and later 36. Both times the effect was close to zero. Do not tell a patient that sugar will give him his willpower back.
:::

### The prison in the basement
In 1971 **Philip Zimbardo** made a mock prison at Stanford University. Student volunteers became guards or prisoners by chance. It was planned for two weeks and stopped after **six days**, because some guards were cruel and some prisoners broke down. For decades it was taught as proof that a **role** alone can make people cruel.

### Why it is not proof
:::trap What the records show
- The guards were **coached** to be tough, and the researchers ran the prison themselves.
- People may have played what was expected (**demand characteristics**).
- It was one small study with **no control group**.
- An advertisement for "a study of prison life" attracts more aggressive people than one without these words (**self-selection**).
- In the **BBC Prison Study**, Haslam and Reicher did **not** see guards turn cruel by themselves. Tyranny came only when a group shared an identity and a leader made it seem right.
:::

In an answer, describe it, criticise it with these points, and give the newer view: people do harm when they come to believe that it serves a good cause of "us".

### How the field repaired itself
- [[Preregistration = writing down the question and the analysis before collecting the data]].
- **Registered reports**: a journal accepts a study for its question and method, **before** anyone knows the result.
- **Many laboratories** test the same thing together.
- **Open data and materials**, so that others can check.
- **Larger samples**, and reporting **how big** an effect is.

This makes psychology stronger. A field that checks itself deserves more trust, not less. [[Claims and evidence -> research-methods/3.5]] has more on open science.

### Two minutes of standing tall
:::widget decide
{"scene":"A viral post says: “Famous university study: 2 minutes of a power pose before your viva will raise your confidence hormones and get you better marks!” Your classmate wants to teach it to the whole batch.","ask":"What is the most scientifically sound response?","choices":[{"label":"Teach it; a famous university did the study","verdict":"harm","outcome":"The batch spends time on a ritual whose hormone claims failed to replicate, and some feel worse when it doesn't work.","why":"A prestigious source is a peripheral cue, not evidence."},{"label":"Ask: was it replicated in large, preregistered studies? What was the sample size and effect size? Then explain that the hormone claims failed replication, and suggest practice under viva-like conditions instead","verdict":"best","outcome":"Your classmate checks and changes the plan to mock vivas.","why":"This applies the replication checklist. Practice until skills are automatic is supported by social facilitation research."},{"label":"Dismiss all social psychology as unreliable","verdict":"ok","outcome":"You throw out robust findings such as anchoring, conformity and contact along with the weak ones.","why":"The replication crisis sorted findings; it did not erase the field."}]}
:::

Keep four questions for every claim, also about a new therapy or medicine. **How many people? How big is the effect? Has someone else repeated it? Was the plan fixed beforehand?** [[Reading the evidence -> frontiers/1.2]] lets you practise.

:::recall
1. Name three events that triggered the replication crisis. || Bem's precognition paper, Stapel's fraud, and Simmons, Nelson and Simonsohn's false-positive psychology paper (all around 2011).
2. What is HARKing? || Hypothesising after the results are known: presenting an unexpected finding as if predicted.
3. What did multi-lab replications find for ego depletion? || Effects close to zero.
4. Give three critiques of the Stanford prison experiment. || Guards were coached; demand characteristics; no control group and small sample; self-selection; not replicated in the BBC Prison Study.
5. What is a registered report? || A journal accepts the study on its question and method before the results are known.
:::

:::mcq
Q: Which reform most directly prevents publication bias?
- Larger samples
- Open data
- Effect sizes in abstracts
- *Registered reports
> Larger samples make a single result safer, but journals could still print only successes. Open data help others to check what was published. Effect sizes tell how big a result is. Registered reports are accepted before the results are known, so a study with no effect is printed too.
:::
`;

export const exam = String.raw`
## 4.4 Long answers, short notes and viva [core]
Write a one-minute plan before each long answer. Then compare it with the skeleton and mark what you left out.

### Q1. Explain attribution theories, with biases and culture (15 marks)
1. **Define** attribution, internal and external. Heider: all of us are small scientists.
2. **Jones and Davis**: free choice, non-common effects, low social desirability, and the two extras, hedonic relevance and personalism.
3. **Kelley**: consensus, distinctiveness, consistency, with one example worked out. Discounting and augmenting.
4. **Weiner**: locus, stability, controllability, with a student who fails an entrance test.
5. **Biases**: fundamental attribution error (the Castro essays), actor-observer (small in studies put together), self-serving, just world, ultimate attribution error.
6. **Culture**: Joan Miller on Indians and Americans, and the newspaper study. **Conclude** that the fundamental error is partly learned.

### Q2. Critically evaluate Milgram's research on obedience (15 marks)
1. **Procedure**, the 65% result and the guess of the psychiatrists.
2. **Variations** as a small table: near or far, legitimate or not, and others who refuse.
3. **His explanation**: agentic state and small steps.
4. **Critique**: ethics (Baumrind), belief in the shocks (Perry), engaged followership (Haslam and Reicher).
5. **Repeated**: Burger, the Polish study, and the nurses in Hofling's study.
6. **Use**: speaking up in hospitals. **Conclude** that the situation is strong, and that people also follow a cause.

### Q3. Causes of intergroup conflict, and how to reduce it (15 marks)
1. **Competition**: Robbers Cave, with its critique.
2. **Comparison**: egoistic and fraternalistic deprivation, with Tripathi and Srivastava.
3. **Identity**: minimal groups, the three steps, the three ways out of low status.
4. **Person**: authoritarianism and social dominance orientation.
5. **Reduce it**: Allport's four conditions, the 515 studies, cricket across caste, superordinate goals, jigsaw, recategorisation, Varshney's city ties, GRIT.
6. **Conclude** with the limits of contact.

### Q4. The bystander effect, and what influences helping (10 marks)
1. **Kitty Genovese**: the story and the myth.
2. **Studies**: the seizure (85, 62 and 31%) and the smoke-filled room.
3. **Five steps**, with pluralistic ignorance, diffusion of responsibility and audience inhibition.
4. **Newer evidence**: weaker in danger, and in nine of ten street conflicts somebody helped.
5. **Other influences**: hurry, mood, likeness, training.
6. **India**: Section 134A.

### Q5. Discuss the measurement of attitudes (10 marks)
1. **Define** attitude, with the ABC.
2. **Table**: Thurstone, Likert, Guttman, semantic differential, Bogardus. Say how each is built, and one strength and one weakness.
3. **Implicit measures** and their limits for one person.
4. **Attitude and behaviour**: LaPiere, compatibility, the theory of planned behaviour.

### Short notes (5 marks each)
Use the frame: definition, three points, one example, one criticism. Practise these.

| Influence and groups | Groups in conflict, and applied |
|---|---|
| Cognitive dissonance | Stereotype content model |
| Elaboration likelihood model | Social identity theory |
| Groupthink | Contact hypothesis |
| Social loafing and facilitation | Frustration-aggression hypothesis |
| Minority influence | Personal space, territory and crowding |
| Nurturant-task leader | Eyewitness testimony |
| Ego depletion and replication | Stanford prison experiment, a critique |

:::viva
What is the difference between conformity, compliance and obedience? :: Conformity follows group pressure; compliance answers a direct request; obedience follows a command from an authority.
Why did conformity fall with one ally in Asch's study? :: Unanimity was broken, giving social support and showing dissent was possible.
What explains door-in-the-face? :: Reciprocal concessions.
What did Milgram's psychiatrists predict? :: About one in a thousand would go to 450 volts.
Name the three explanations for social facilitation. :: Mere presence (drive), evaluation apprehension, distraction-conflict.
What is the collective effort model? :: People work hard in groups when they believe their effort matters and the outcome is valued.
Which theory explains the $1 versus $20 result without arousal? :: Bem's self-perception theory.
What is the principle of compatibility? :: Attitudes predict behaviour best when both are measured at the same level of specificity.
What does SDO measure? :: A preference for group hierarchy and inequality.
What did Tajfel's minimal group studies show? :: Random categorisation alone produces ingroup favouritism.
Name Allport's four contact conditions. :: Equal status, common goals, cooperation, authority support.
What is the empathy-altruism hypothesis? :: Empathic concern produces a genuinely altruistic motive to help (Batson).
What is the weapons effect? :: Weapons in view prime aggressive thoughts and, in the original study, more aggression.
What is defensible space? :: Newman's idea that design creating clear territory and visibility reduces crime.
What is structural violence? :: Harm built into social systems, such as preventable deaths from poverty or exclusion (Galtung).
Name two Indian social psychologists and their contributions. :: J. B. P. Sinha (nurturant-task leader); Durganand Sinha (indigenisation); also R. C. Tripathi (intergroup relations) and Ajit Dalal (health attributions).
:::

## 4.5 Module test [core]
:::mcq
Q: The definition of social psychology as the study of how the real, imagined or implied presence of others affects us was given by:
- *Gordon Allport
- Kurt Lewin
- Muzafer Sherif
- Floyd Allport
> Gordon Allport gave the definition with real, imagined and implied. Kurt Lewin gave the formula of person and environment. Muzafer Sherif studied norms and conflict. Floyd Allport, Gordon's brother, pushed the field towards experiments.

Q: Which of these is a field experiment?
- Surveying 2,000 students about loneliness and their daily phone use
- Analysing riot records against rainfall
- *Varying a parcel-dropper's clothes in a metro station and counting helpers
- Randomly assigning students in a laboratory to read one of two kinds of story
> Surveying 2,000 students is correlational. Analysing riot records uses old records and changes nothing. Changing the clothes of the person with the parcel, in a real station, is a field experiment. Random assignment in a laboratory is a laboratory experiment.

Q: A person who laughs at all comedians (low distinctiveness), whom others don't join (low consensus), and who laughs every time (high consistency) is seen as laughing because of:
- The comedian's material
- *His own disposition
- The occasion
- The audience
> The comedian's material would need others to laugh too. His own disposition fits: only he, at everyone, every time. The occasion would need low consistency. The audience does not laugh, so it is not the cause.

Q: Statement I: The actor-observer bias is very large in meta-analyses. Statement II: The self-serving bias is found across cultures, though smaller in East Asian samples.
- Both statements are true
- Statement I is true, II is false
- *Statement I is false, II is true
- Both statements are false
> Statement I is false, because the actor-observer bias is close to zero when studies are put together. Statement II is true: the self-serving bias is found widely, and is smaller in East Asia. So only the third option fits.

Q: Match the attitude scale with its method: (a) Thurstone (b) Likert (c) Guttman (d) Osgood. (1) cumulative scalogram (2) bipolar adjectives (3) equal-appearing intervals (4) summated ratings.
- a-4, b-3, c-1, d-2
- a-3, b-4, c-2, d-1
- a-1, b-4, c-3, d-2
- *a-3, b-4, c-1, d-2
> The first option mixes up Thurstone and Likert. The second mixes up Guttman and Osgood. The third gives Thurstone the scalogram, which is Guttman's. The last is right: equal intervals, summated ratings, scalogram, bipolar adjectives.

Q: In the theory of planned behaviour, the component that can also predict behaviour directly is:
- Attitude towards the behaviour
- Subjective norms
- Behavioural beliefs about others
- *Perceived behavioural control
> Attitude works through intention. Subjective norms work through intention too. "Behavioural beliefs about others" is not one of the three parts. Perceived control can also act directly, because we must really be able to do it.

Q: A tired viewer is persuaded by a celebrity's endorsement of a health drink without thinking about the claims. This is:
- The central route
- *The peripheral route
- Systematic processing
- The sleeper effect
> The central route needs careful thought. The peripheral route fits, as he is tired and goes by a famous face. Systematic processing is Chaiken's word for careful thought. The sleeper effect needs time and a forgotten source.

Q: Assertion (A): In Festinger and Carlsmith's study, the $1 group rated the boring task more favourably. Reason (R): A small reward provided insufficient external justification for lying.
- *Both A and R are true, and R explains A
- Both A and R are true, but R does not explain A
- A is true, R is false
- A is false, R is true
> Both are true, and R explains A: a small reward could not excuse the lie, so the attitude changed. The second option denies this link. The third calls a true reason false. The fourth calls the true result false.

Q: Inoculation theory was developed by:
- *William McGuire
- Leon Festinger
- Carl Hovland's Yale group
- Daryl Bem
> William McGuire had the idea of a weak dose that protects. Leon Festinger is known for dissonance. Carl Hovland's group studied speaker, message and listener. Daryl Bem is known for self-perception.

Q: The percentage of Asch's participants who conformed at least once was about:
- 5%
- 37%
- *75%
- 100%
> About 5% is the rate of conforming answers with one ally. About 37% is the share of wrong answers, not of people. About 75% of the people gave in at least once. 100% is wrong, because about one in four never did.

Q: A consistent minority changing majority views over time was demonstrated by:
- Solomon Asch
- Stanley Milgram
- *Serge Moscovici
- Morton Deutsch
> Solomon Asch studied the pressure of a majority. Stanley Milgram studied authority. Serge Moscovici showed what a consistent minority can do, with blue slides. Morton Deutsch is known for the two reasons to conform.

Q: Arrange these Milgram conditions from highest to lowest obedience: (1) touch-proximity (2) remote victim (3) victim in same room (4) peers rebel.
- 3, 2, 1, 4
- *2, 3, 1, 4
- 2, 1, 3, 4
- 1, 2, 3, 4
> The order is remote 65%, same room 40%, touch 30%, peers rebel 10%. The first option puts the same room above the remote learner. The third puts touch above the same room. The fourth begins with touch, which is third.

Q: Haslam and Reicher's "engaged followership" account says Milgram's participants continued mainly because they:
- Were sadistic or cruel by nature
- Were in an agentic state with no thought
- Believed the shocks were fake
- *Identified with the scientific goals
> "Sadistic or cruel" does not fit, because most were in great distress. The agentic state was Milgram's own explanation. Belief that the shocks were fake is Perry's point. Identification with the scientific goals is the account of Haslam and Reicher.

Q: Hofling's study is important because it showed obedience:
- *In a real hospital, with nurses
- Only in laboratories
- Only among university students
- Disappears when rules are clear
> It took place in a real hospital, and 21 of 22 nurses were about to give the drug. "Only in laboratories" is what it disproves. "Only students" is wrong, for they were nurses. "Disappears when rules are clear" is wrong, as the rules forbade such orders.

Q: Expert pool players play better and novices worse when watched. The best explanation is:
- Social loafing by the novice players
- Deindividuation
- *Arousal strengthening the dominant response
- Experts' evaluation of the novices' technique
> Social loafing needs shared work. Deindividuation needs anonymous people in a group. Arousal strengthens the dominant response, which is a good shot for experts and a bad one for novices. The experts do not judge the novices here.

Q: Which condition makes social loafing most likely?
- Individual outputs are identifiable
- *Work is pooled into one group score
- The team is made of close friends
- The task is personally important
> When each output can be seen, people try harder. Work pooled into one score hides each person, so loafing is most likely. Close friends loaf less. A task that matters to people keeps effort up.

Q: According to Janis, which is an antecedent (not a symptom) of groupthink?
- Self-censorship
- Illusion of unanimity
- Mindguards
- *A directive leader
> Self-censorship is a symptom. The illusion of unanimity is a symptom. Mindguards are a symptom. A directive leader is there before and helps groupthink to begin, so it is an antecedent.

Q: In Fiedler's model, relationship-oriented (high-LPC) leaders do best when situational control is:
- *Moderate
- Very low
- Very high
- Irrelevant
> At moderate control, building relationships solves the real problem. At very low control, a task-oriented leader does better. At very high control, a task-oriented leader does better too. "Irrelevant" denies the whole model.

Q: Stereotypes about a group seen as warm but incompetent typically bring:
- Envy
- *Pity
- Contempt
- Admiration
> Envy goes with cold and competent. Pity goes with warm and incompetent. Contempt goes with cold and incompetent. Admiration goes with warm and competent.

Q: Which statement about stereotype threat is most accurate?
- It has never been demonstrated
- It explains all group differences in test scores
- *Its effects are smaller than first reported
- It affects only high-status groups
> It has been shown in several studies, so "never" is wrong. It cannot explain all differences in test scores. Its effects are smaller than first reported. It touches groups that a bad belief is about, not only those of high status.

Q: In social identity theory, collective protest is most likely when a low-status group sees the status difference as:
- Stable and legitimate
- Permeable to individuals
- Irrelevant to its identity
- *Illegitimate and unstable
> Stable and legitimate leads people to accept it. Permeable leads single people to leave the group. Irrelevant would bring no action at all. Illegitimate and unstable means unjust and open to change, so people protest.

Q: Pettigrew and Tropp's meta-analysis of 515 studies found that intergroup contact:
- *Reduces prejudice, most when conditions are met
- Increases prejudice unless all four conditions are met
- Has no effect on prejudice
- Works only through increasing knowledge
> Contact reduces prejudice, and most when the four conditions are met. It does not raise prejudice when one is missing. "No effect" does not fit 515 studies. It works more through less anxiety and more empathy than through knowledge.

Q: In Darley and Batson's Good Samaritan study, the main factor that predicted helping was:
- The topic of the talk
- *Being in a hurry
- Religious belief
- The victim's appearance
> The topic of the talk made little difference. Being in a hurry was decisive: 63% helped with time, about 10% without. Religious belief did not decide it. The man looked the same to everyone.

Q: Which step of Latané and Darley's model is blocked by diffusion of responsibility?
- Noticing the event
- Interpreting it as an emergency
- Knowing how to help
- *Taking responsibility
> Noticing is blocked by hurry and distraction. Interpreting is blocked by calm faces, pluralistic ignorance. Knowing how is blocked by a lack of training. Taking responsibility is blocked when each one thinks that another will act.

Q: Bandura's 1965 study showed that children who saw a model punished:
- Never learnt the aggressive acts
- Became more aggressive than the children in the other groups
- *Learnt the acts but showed them only when rewarded
- Imitated only verbal aggression
> They had learned the acts, as the reward later showed. They were not more aggressive than the others at first, but less. They learned them and showed them only when rewarded. They copied acts and not only words.

Q: A man exercises hard, then reacts with unusual fury to a minor insult. The best explanation is:
- *Excitation transfer
- Catharsis
- Instinct theory
- Relative deprivation
> Excitation transfer fits: arousal left over from exercise makes the anger stronger. Catharsis would predict less anger after exercise. Instinct theory says nothing about exercise. Relative deprivation is about comparing with others.

Q: The subjective feeling that there are too many people around is called:
- Density
- *Crowding
- Territoriality
- Personal space
> Density is the number of people in a space. Crowding is the feeling of too many people. Territoriality is defending a place. Personal space is the distance around one body.

Q: Your usual seat in the college canteen, which others recognise as "yours", is Altman's:
- Primary territory
- Public territory
- Intimate distance zone
- *Secondary territory
> Primary territory is owned, such as a home. Public territory is open to all for a short time. The intimate zone is a distance between bodies, not a place. A seat that you use often but do not own is secondary territory.

Q: In Loftus and Palmer's study, the verb that produced the highest speed estimates was:
- Contacted
- Hit
- *Smashed
- Bumped
> "Contacted" gave the lowest estimates. "Hit" lay in between. "Smashed" gave the highest, about 41 miles per hour. "Bumped" lay in between too.

Q: Which Indian judgment held that narco-analysis without consent violates the right against self-incrimination?
- K. M. Nanavati v. State of Maharashtra
- *Selvi v. State of Karnataka
- SaveLIFE Foundation v. Union of India
- Common Cause v. Union of India
> The Nanavati case is known from the time of jury trials. Selvi v. State of Karnataka held that such tests need consent, under Article 20(3). SaveLIFE Foundation is about helpers on the road. Common Cause is about advance directives and passive euthanasia.

Q: Which finding has largely FAILED in large multi-lab replications?
- *Ego depletion
- Anchoring
- Gain-loss framing
- Conformity to a unanimous majority
> Ego depletion was close to zero when many laboratories tested it. Anchoring held up well. Gain and loss framing held up too. Conformity to a unanimous majority has been found many times.

Q: The BBC Prison Study challenged the Stanford prison experiment by finding that:
- Guards became tyrannical even faster than at Stanford
- Prisoners always rebelled at once
- Roles had no effect on any behaviour
- *Tyranny depended on shared identity and leadership
> The guards did not become tyrants by themselves. Rebellion did not always come at once. Roles did have some effect, so "no effect" is too strong. Tyranny came only with a shared identity and a leader who made it seem right.
:::
`;
