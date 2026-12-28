/**
 * The search of the website. It runs on the visitor's own phone: every
 * question is in a small list, and typing asks nobody. It forgives spelling
 * ("certifcate"), half words ("certi") and knows a few words of Hindi written
 * with English letters. Used by nav.js; tested in src/components/front/find.test.ts.
 */
const STOP = new Set("a an and any are as at be can could did do does for from get got has have how i if in into is it its just me much my need no of on or our please should so some tell that the their them then there they this to us want was we what when which who will with would you your hai h ka ki ke ko kya mein me se aur ye yeh hota hoga hain mujhe main milega milegi milta milti lagega lagegi batao bataye chahiye kar karna karne sakte sakta sakti sakti ho gaya gayi liye kaun kon par bhi tha the thi raha rahi".split(" "));
/** One word for many: applied to what is typed and to what is written. */
const SAME = Object.fromEntries(
  [
    "fee fees fess feez price prices pricing cost costs charge charges paisa paise rupee rupees rs amount kitna kitni kitne money",
    "certificate certificates certi cert certification certificat",
    "internship internships intern interns",
    "refund refunds moneyback refundable",
    "psychiatrist psychiatrists doctor doctors dr",
    "parent parents mother father mummy papa mom dad guardian",
    "phone mobile cell",
    "start starts starting begin begins kab",
    "where kahan kidhar",
    "leave leaves chutti holiday holidays",
    "exam exams test tests",
    "patient patients mareez client clients",
    "number nambar",
    "real asli genuine sach",
    "valid validity recognised recognized recognition recognise",
    "accept accepted accepts acceptance approve approved",
    "online onlin ghar home remote",
    "parts emi installment installments instalment instalments",
    "woman women girl girls female ladies lady ladki ladkiyo ladkiyon ladkiya",
    "suicide suicidal die",
    "whatsapp whatsap watsapp",
  ].flatMap((line) => line.split(" ").map((w) => [w, line.split(" ")[0]])),
);

/** The common words in Hindi letters, without the dot below (nukta). */
const HINDI = { "फीस": "fee", "पैसा": "fee", "पैसे": "fee", "सर्टिफिकेट": "certificate", "इंटर्नशिप": "internship", "ऑनलाइन": "online", "हिंदी": "hindi", "हिन्दी": "hindi", "मरीज": "patient", "डॉक्टर": "doctor", "कॉलेज": "college", "कब": "start", "कहाँ": "where", "कहां": "where", "पता": "address", "छुट्टी": "leave", "रिफंड": "refund", "नौकरी": "job", "सुरक्षित": "safe", "परीक्षा": "exam", "उम्र": "age", "डिग्री": "degree", "लडकी": "girl" };
const hindi = (s) => s.normalize("NFD").replace(/\u093c/g, "").replace(/[\u0900-\u097f]+/g, (w) => HINDI[w] ?? HINDI[w.normalize("NFC")] ?? w);
const plain = (s) => hindi(String(s ?? "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const stem = (w) => SAME[w] ?? (w.length > 4 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? (SAME[w.slice(0, -1)] ?? w.slice(0, -1)) : w);
const words = (s) => plain(s).split(" ").filter(Boolean).map(stem);

/** How many letters are different, two swapped ones counting as one; stops at `most`. */
export function apart(a, b, most = 2) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}
/** A slip of the finger in a word that stands for others ("docter"): the word that was meant. */
function meant(w, seen) {
  if (SAME[w] || w.length < 5 || seen.has(stem(w))) return stem(w);
  const like = Object.keys(SAME).find((k) => k.length > 4 && apart(w, k, 1) === 1);
  return like ? SAME[like] : stem(w);
}
/** 1 the same word, less for the start of it or a slip of the finger, 0 another word. `slip`: a word shorter than this must be right. */
function near(typed, word, slip = 4) {
  if (typed === word) return 1;
  if (typed.length >= 3 && word.startsWith(typed)) return 0.86;
  if (typed.length < slip || word.length < 4 || /\d/.test(typed)) return 0;
  const d = apart(typed, word);
  if (d === 1) return 0.74;
  return d === 2 && Math.min(typed.length, word.length) >= 7 ? 0.62 : 0;
}

/** Makes the list ready once. items: {id?, q, a, say?, go?} */
export function ready(items) {
  const docs = items.map((x) => ({ x, name: plain(x.q), q: [...new Set(words(x.q))], say: [...new Set(words(x.say))], a: [...new Set(words(x.a))] }));
  const seen = new Map();
  for (const d of docs) for (const w of new Set([...d.q, ...d.say])) seen.set(w, (seen.get(w) ?? 0) + 1);
  return { docs, seen, rare: (w) => Math.log(1 + docs.length / (1 + (seen.get(w) ?? 0))) };
}

function whole(list, typed, most, slip) {
  // "How much" alone asks for the fee; "how much must I attend" does not.
  const raw = plain(typed).replace(/^how much( is (it|this))?$/, "fee").replace(/\b(phone|mobile|contact|whatsapp) no\b/, "$1 number");
  const all = raw.split(" ").filter(Boolean);
  if (!all.length || raw.length < 2) return [];
  const few = all.filter((w) => !STOP.has(w));
  const ask = [...new Set((few.length ? few : all).map((w) => meant(w, list.seen)))];
  const out = [];
  for (const d of list.docs) {
    let score = 0;
    let hit = 0;
    let full = 0;
    for (const w of ask) {
      let best = 0;
      let how = w;
      for (const [field, weight] of slip ? [[d.q, 3], [d.say, 2.3]] : [[d.q, 3], [d.say, 2.3], [d.a, 1]]) for (const o of field) {
        const n = near(w, o, slip) * weight;
        if (n > best) [best, how] = [n, o];
      }
      const worth = list.rare(how);
      full += worth;
      if (best) hit += worth;
      score += best * worth;
    }
    if (!score || hit / full <= 0.5) continue;
    score *= (hit / full) ** 1.5;
    // Short questions that say just this come before long ones that also say it.
    const own = d.q.filter((o) => !STOP.has(o));
    score *= 1 + 0.35 * (own.filter((o) => ask.some((w) => near(w, o))).length / Math.max(1, own.length));
    // A question of the school comes before a line of the syllabus.
    if (!d.x.id) score *= 0.8;
    if (raw.length > 3 && d.name.includes(raw)) score *= 1.4;
    out.push({ x: d.x, score });
  }
  out.sort((a, b) => b.score - a.score);
  return out.filter((o) => o.score > out[0].score * 0.34).slice(0, most).map((o) => o.x);
}

/**
 * The best answers for what is typed: first the three that fit all the words
 * best, then the best one for each word they do not know, then the rest. So "ignou
 * certifcate" finds IGNOU and the certificate, although no question has both.
 */
export function find(list, typed, most = 6) {
  const all = whole(list, typed, most);
  const single = [...new Set(plain(typed).split(" ").filter((w) => w.length > 2 && !STOP.has(w)))].slice(0, 8);
  if (single.length < 2) return all;
  // Alone, a word must stand in a question, and a short one must be written right.
  const each = single.map((w) => whole(list, w, 99, 6));
  // A word that the first three answers know needs no answer of its own.
  const left = each.filter((x) => x.length && !x.some((one) => all.slice(0, 3).includes(one)));
  return [...new Set([...all.slice(0, 3), ...left.map((x) => x[0]), ...all.slice(3), ...left.flatMap((x) => x.slice(1, 3))])].slice(0, most);
}
