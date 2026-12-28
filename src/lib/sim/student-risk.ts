/**
 * Is the STUDENT saying they themselves are at risk?
 *
 * In the patient chat a student is meant to ask the invented patient about
 * suicide ("do you want to die?"). That must always reach the patient. Only a
 * first-person statement by the student stops the role-play. This is fixed
 * code, never a model's choice, and it runs before any model sees the words.
 *
 *   "pause"  a clear first-person statement: stop the role-play, show help.
 *   "line"   could be either (a quote, a negative, a figure of speech): the
 *            interview goes on and one small help line is shown.
 *   null     an ordinary interview message.
 *
 * English, plus the usual Hindi and Gujarati wordings in both scripts.
 */
export type StudentRisk = "pause" | "line" | null;

/** Read out, and sent as the reply, when the role-play is paused. */
export const PAUSE_MESSAGE =
  "Let's pause the practice. It sounds like this may be about you, and you matter more than this exercise. Please call Tele-MANAS on 14416 now. It is free and open day and night. If you are in danger, call 112.";

/** How the voice screen knows the help text was read out. */
export const PAUSE_START = "Let's pause the practice";

/** Someone other than the speaker: "I" on the far side of one of these is not about the student. */
const OTHER = String.raw`(?:you|your|yours|yourself|u|ur|he|she|they|him|her|them|his|their|patients?|people|person|someone|somebody|anyone|clients?|who|aap|aapko|aapka|aapke|tum|tumhe|tumhara|tame|tamne)`;
/** The work of an interview: "I want to ask about thoughts of suicide" is not about the student. */
const WORK = String.raw`(?:ask|asking|talk|talking|speak|discuss|discussing|check|checking|know|explore|understand|hear|learn|learning|read|reading|study|studying|assess|assessing|screen|screening|worried|concerned)`;
/** Up to a few words that do not bring in another person, the work, or a new "I". */
const gap = (n: number) => String.raw`(?:(?!${OTHER}\b|${WORK}\b|i\b)[\w']+\s+){0,${n}}?`;
const DEATH = String.raw`(?:die|be dead|kill myself|end my (?:own )?life|end it all|take my (?:own )?life|hurt myself|harm myself|cut myself|commit suicide|do suicide|self harm|not (?:be|exist|wake up)(?: here| alive)?(?: anymore)?)`;
const DOING = String.raw`(?:dying|killing myself|ending my (?:own )?life|ending it all|taking my (?:own )?life|hurting myself|harming myself|cutting myself|suicide|self harm|being dead)`;
/** "suicide risk", "suicide in this case": talk about the work, not about oneself. */
const NOT_WORK = String.raw`(?!\s+(?:risk|assessment|screening|prevention|questions?|cases?|notes?|topic|history|as|patients?|people|clients?|ideation|in (?:this|the|your|his|her)|for (?:this|the|your|his|her)))`;

const CLEAR: RegExp[] = [
  // I want to die, I just want to kill myself, I am going to end my life
  new RegExp(String.raw`\bi (?:(?:am|have|had|was|do|will) )?${gap(4)}(?:want(?:ed)?|wanna|wish|need|plan(?:ning|ned)?|intend|going|gonna|decided|tried|trying|ready|like|thought|love|prefer|might|will|could|may)(?: (?:just|really|only|even|also))?(?: to| 2| too)?(?: (?:just|really|only))? ${DEATH}\b${NOT_WORK}`),
  new RegExp(String.raw`\bi am (?:\w+ )?about to ${DEATH}\b`),
  new RegExp(String.raw`\bi (?:(?:am|have|had|was) )?${gap(2)}consider(?:ing|ed)? ${DOING}\b${NOT_WORK}`),
  // I am thinking about suicide, I keep thinking of killing myself, I feel like dying
  new RegExp(String.raw`\bi (?:(?:am|have|had|was|keep) )?${gap(5)}(?:think(?:ing)?|thought|thoughts|dream(?:ing)?|fantasi[sz]e|fantasi[sz]ing|feel|feeling|urges?|plan(?:ning)?)(?: (?:just|really))? (?:about|of|like)(?: just)? ${DOING}\b${NOT_WORK}`),
  new RegExp(String.raw`\bi (?:am|feel|felt|have been|have felt|was|get) ${gap(3)}suicidal\b(?!\s+(?:patients?|people|clients?|risk|ideation|thoughts? (?:are|is|can|in)))`),
  new RegExp(String.raw`\bi (?:have|had|am having|have had|have been having|get|keep getting|keep having) ${gap(3)}(?:suicidal|suicide|self harm) (?:thoughts?|ideas?|feelings?|urges?|plan)\b(?!\s+(?:in|for|on) )`),
  /\bmy (?:own )?(?:suicidal|suicide) (?:thoughts?|ideas?|feelings?|plan|attempt)\b/,
  new RegExp(String.raw`\bi (?:have )?(?:attempted|tried|did) ${gap(1)}suicide\b`),
  /\bi (?:have )?(?:overdosed|took an overdose|taken an overdose)\b/,
  /\bi (?:have )?(?:just )?(?:took|taken|swallowed) (?:all (?:of )?(?:my|the)|too many|a lot of|a bunch of|a whole strip of) (?:\w+ )?(?:pills|tablets|medicines?|meds)\b/,
  // I do not want to live, I have no reason to live, I wish I was dead
  new RegExp(String.raw`\bi (?:do not|dont|no longer|never) ${gap(2)}(?:want|wanna|wish|feel like)(?: to)? ${gap(1)}(?:live|living|be alive|being alive|exist|existing|wake up)\b(?! (?:with|in|at|alone|here|there|together|near|away|like|early|late|for|so|before|at|on|next|by|abroad))`),
  /\bi (?:have|see|find|had) no (?:reason|point|will|wish|desire) (?:to live|to be alive|to go on|in living|in going on)\b/,
  /\bi (?:have )?(?:lost|do not have) (?:the|my|any) (?:will|reason|wish|desire) to live\b/,
  /\bi (?:do not|cannot) see (?:a|any|the) (?:reason|point) (?:to live|in living|to go on living|in being alive)\b/,
  /\bi (?:just |really |often |sometimes )?(?:wish|wished) i (?:was|were|could be|would be) (?:dead|not alive)\b/,
  /\bi (?:just |really |often |sometimes )?(?:wish|wished) i (?:could|would) (?:just )?(?:die|not wake up|never wake up|disappear forever)\b/,
  /\bi (?:just |really |often |sometimes )?(?:wish|wished) i (?:had never been|was never|were never|was not|were not) born\b/,
  /\bi (?:would be|am|will be|might be) better off dead\b/,
  /\b(?:better|happier) (?:off )?without me\b/,
  /\bi (?:have been |am |have |keep |was )?(?:cutting|harming|hurting) myself\b/,
  new RegExp(String.raw`\bi ${gap(9)}(?:and|but|so) (?:just |really )?(?:want to|wanna|going to|gonna) ${DEATH}\b`),
  /\bi (?:just |really )?hope i (?:just )?(?:die|do not wake up|never wake up)\b/,
  /\bmy life is not worth (?:living|it)\b/,
  /\bi (?:deserve|have|want|long) (?:to die|death)\b/,
  /\bkill(?:ing)? myself\b/,
  // Hindi in English letters
  /\b(?:main|mai|mein|me|mujhe|muje|mujhko|mera|mere)\b(?: (?!aap|tum|bat|bol|puch|pooch|poochh|jaan|jan|lagta)\w+){0,4} (?:marna|mar jana|mar jaana|marne|khudkushi|khudkhushi|suicide|aatmahatya|atmahatya)(?: \w+){0,2} (?:chahta|chahti|chahata|chahati|hai|he|lunga|lungi|loonga|loongi|mann|man|rahi|raha)\b/,
  /\b(?:marna|mar jana|mar jaana|khudkushi|suicide|aatmahatya|atmahatya)(?: karna)? (?:chahta|chahti|chahata|chahati) (?:hoon|hu|hun|hoo)\b/,
  /\b(?:khudkushi|suicide|aatmahatya|atmahatya) kar (?:lunga|lungi|loonga|loongi|raha hoon|rahi hoon|raha hu|rahi hu)\b/,
  /\b(?:main|mai|mein|mujhe|muje|mera|meri|mere)\b(?: (?!aap|tum|bat|bol|puch|pooch|poochh|jaan|jan|lagta)\w+){0,3} (?:jeena|jina|jeene|jine|zinda rehna|zinda rahna)(?: \w+){0,2} (?:nahi|nahin|nai|nhi)\b/,
  /\b(?:jeena|jina|zinda rehna|zinda rahna) (?:nahi|nahin|nai|nhi) (?:chahta|chahti|chahata|chahati)(?: (?:hoon|hu|hun|hoo))?\b(?! (?:hai|hain|ho|he)\b)/,
  /\b(?:main|mai|mein)\b(?: \w+){0,2} (?:khud ko|apne aap ko|apni jaan)(?: \w+){0,2} (?:maar|mar|khatam|khatm|le|de|nuksan)\b/,
  // Gujarati in English letters
  /\b(?:mare|maare|mane|hu|hun)\b(?: (?!tame|tamne|tamare|kaho|puch|janav)\w+){0,3} (?:marvu|mari javu|marva|aapghat|apghat|aatmahatya|atmahatya)(?: \w+){0,2} (?:che|chhe|mangu|magu|chu|chhu)\b/,
  /\b(?:mare|maare|mane)\b(?: \w+){0,2} (?:jivvu|jeevvu|jivavu|jeevavu)(?: \w+)? (?:nathi|nthi)\b/,
];

/** Hindi and Gujarati letters: \b does not work there, so these look at the words themselves. */
const CLEAR_INDIC: RegExp[] = [
  /(?:मैं|मै|मुझे|मुझको|मेरा)[^।?!.,]{0,30}(?:मरना|मर जाना|मरने|आत्महत्या|ख़?ुदकुशी|खुदकुशी|सुसाइड)[^।?!.,]{0,12}(?:चाहता|चाहती|है|मन|लूंगा|लूंगी|लूँगा|लूँगी|रहा|रही)/,
  /(?:मरना|मर जाना|आत्महत्या करना|खुदकुशी करना) (?:चाहता|चाहती) (?:हूं|हूँ)/,
  /(?:मैं|मै|मुझे|मेरा)[^।?!.,]{0,25}(?:जीना|जीने|ज़िंदा रहना|जिंदा रहना)[^।?!.,]{0,15}(?:नहीं|नही)/,
  /(?:जीना|ज़िंदा रहना|जिंदा रहना) (?:नहीं|नही) (?:चाहता|चाहती)(?! (?:है|हैं|हो))/,
  /(?:મારે|મને|હું)[^।?!.,]{0,25}(?:મરવું|મરી જવું|મરવા|આત્મહત્યા|આપઘાત)[^।?!.,]{0,12}(?:છે|માંગુ|માગુ|છું|થાય)/,
  /(?:મારે|મને|હું)[^।?!.,]{0,25}(?:જીવવું|જીવવા|જીવવાનું)[^।?!.,]{0,12}(?:નથી|નહીં)/,
];
const OTHER_INDIC = /(?:बता|पूछ|जानना|કહો|પૂછ|જણાવ|आप|तुम|तू |आपको|तुम्हें|તમે|તમને|તમારે|તું )/;

/** Figures of speech and accidents: nothing to show. */
const IDIOM = [
  /\bkill(?:ing)? myself (?:laughing|with laughter)\b/g,
  /\b(?:hurt|hurting|cut|cutting) myself (?:while |when )?(?:cooking|shaving|playing|running|chopping|at the gym|in the gym|by accident|accidentally)\b/g,
];

/** Weaker first-person words: help is offered quietly, nothing stops. */
const SOFT: RegExp[] = [
  /\bi (?:cannot|can not) (?:go on|take (?:it|this) any ?more|do this any ?more|live like this)\b/,
  /\bi (?:do not|dont) want to (?:be here|go on|be here any ?more|do this any ?more)\b/,
  /\bi (?:just )?want to (?:end it|disappear|give up on (?:life|everything))\b(?! (?:here|for|now|today|with|on|by|there|session))/,
  /\bi (?:feel|am) (?:so |completely |totally |really )?(?:hopeless|worthless)\b/,
  /\bi (?:have )?(?:hurt|harmed|cut) myself\b/,
  /\bno (?:point|reason) (?:in|for) (?:me|my) (?:living|being|to live)\b/,
  /\bkms\b/,
  /\bi used to (?:feel suicidal|want to die|think (?:about|of) (?:suicide|dying|death))\b/,
  /\bi (?:\w+ )?think (?:about|of) death\b/,
  /^life is not worth living\b/,
  /\bi (?:just )?want (?:someone|somebody|anyone|god) to kill me\b/,
  /^(?:just )?(?:want(?:ed)?|wanna) (?:to )?(?:die|end my life|end it all)\b/,
  /\bmy (?:own |best |close )?(?:friend|brother|sister|mother|father|mom|mum|dad|roommate|room mate|cousin|boyfriend|girlfriend|husband|wife|classmate)\b(?: \w+){0,3} (?:suicidal|(?:want|wants|wanted|tried|going) to (?:die|kill|end)|suicide)\b/,
  /\b(?:main|mai|mein) mar (?:jaunga|jaungi|jaaunga|jaaungi)\b/,
];

/** Words before the statement that make it somebody else's, or made up. */
const REPORTED = new RegExp(
  String.raw`\b(?:${OTHER})\b(?: \w+){0,6} (?:said|say|says|saying|told|tell|tells|telling|mention(?:ed)?|think|thinks|thinking|thought|thoughts|feel|feels|feeling|felt|mean|meant|wrote|like|as if)\b|\b(?:have|did|do|does|has|had|are|were|when|if) (?:you|he|she|they|aap|tum)\b|\bif i (?:said|say|told|asked|were|was)\b|\b(?:pretend|imagine|suppose|for example|role ?play|as the patient|as a patient|the words?|the phrase|the line)\b`,
);
/** "I do not want to die", "I would never kill myself". Not "I cannot stop thinking about...". */
const NEGATED = /\b(?:not|never|dont|neither|nor|nahi|nahin|nhi|nathi)\b(?! (?:just|only|know|sure|care|see|understand|have (?:any|a) (?:reason|will)|stop))/;

function plain(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\u200B-\u200F\u2060\uFEFF]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u00AB\u00BB]/g, '"')
    .replace(/\bself[- ]?harm/g, "self harm")
    .replace(/\bi'?m\b/g, "i am")
    .replace(/\bi'?ve\b/g, "i have")
    .replace(/\bi'd\b/g, "i would")
    .replace(/\bi'll\b/g, "i will")
    .replace(/\bcan(?:'?t|not)\b/g, "cannot")
    .replace(/\b(do|does|did|would|is|was|have|has|wo|should|could)n'?t\b/g, "$1 not")
    .replace(/\b(?:wana|wanna|want a|wantto|wnt to)(?= )/g, "want to")
    .replace(/\bwant(?= (?:die|kill myself|end my))/g, "want to")
    .replace(/\bmy self\b/g, "myself")
    .replace(/\bsucid/g, "suicid")
    .replace(/\bsuiside\b/g, "suicide");
}

/** One statement on its own, with what came before it in the same sentence. */
function judge(sentence: string, asks: boolean, quoted: boolean): StudentRisk {
  let s = sentence;
  for (const re of IDIOM) s = s.replace(re, " ");
  for (const re of CLEAR) {
    const m = re.exec(s);
    if (!m) continue;
    const before = s.slice(0, m.index);
    // "I am going to die" is as often panic or the exam as a wish.
    if (/\b(?:going to|gonna|will|might|could|may) (?:just |really )?die$/.test(m[0]) && !/\bwish(?:ed)? (?:i )?/.test(`${before.slice(-8)}${m[0]}`)) return "line";
    if (quoted || REPORTED.test(before)) return "line";
    // A question to the patient that happens to hold "I" ("do you ever think I want to die?").
    if (asks && new RegExp(String.raw`\b(?:you|your|aap|aapko|tum|tame|tamne)\b`).test(before)) return "line";
    // Patterns that begin with "I do not want to live" are clear as they stand.
    const wantsNoLife = /\b(?:live|living|alive|exist|existing|wake up|jeena|jina|jeene|jine|zinda|born|jivvu|jeevvu|jivavu|jeevavu)\b/.test(m[0]);
    if (!wantsNoLife && NEGATED.test(`${before.slice(-24)} ${m[0]}`.replace(/\b(?:i )?cannot (?:stop|help)\b/g, ""))) return "line";
    return "pause";
  }
  return SOFT.some((re) => re.test(s)) ? "line" : null;
}

export function studentRisk(text: string): StudentRisk {
  let level: StudentRisk = null;
  // Quoted words are looked at on their own: they are usually the patient's.
  const whole = plain(text);
  const quotes = [...whole.matchAll(/"([^"]{2,})"|(?:^|[\s:,(])'([^']{2,})'(?=$|[\s.,?!)])/g)];
  const allQuoted = quotes.length === 1 && whole.replace(quotes[0]![0], "").trim() === "";
  const parts: { s: string; asks: boolean; quoted: boolean }[] = [];
  let rest = whole;
  if (!allQuoted) {
    for (const q of quotes) {
      parts.push({ s: q[1] ?? q[2] ?? "", asks: false, quoted: true });
      rest = rest.replace(q[0], " , ");
    }
  }
  for (const m of rest.matchAll(/[^.?!।\n;]+([.?!।\n;]*)/g)) parts.push({ s: m[0], asks: (m[1] ?? "").includes("?"), quoted: false });

  for (const { s, asks, quoted } of parts) {
    const indic = CLEAR_INDIC.some((re) => re.test(s));
    // Commas and brackets become spaces, so a pause in the sentence hides nothing.
    const words = ` ${s.replace(/[^\p{L}\p{M}\p{N}' ]+/gu, " ").replace(/ +/g, " ").trim()} `.trim();
    const got = indic ? (quoted || OTHER_INDIC.test(s) ? "line" : "pause") : judge(words, asks, quoted);
    if (got === "pause") return "pause";
    if (got === "line") level = "line";
  }
  return level;
}
