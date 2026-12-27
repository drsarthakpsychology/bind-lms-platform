/**
 * The search of the website. It runs on the visitor's own phone: every
 * question is in a small list, and typing asks nobody. It forgives spelling
 * ("certifcate"), half words ("certi") and knows a few words of Hindi written
 * with English letters. Used by nav.js; tested in src/components/front/find.test.ts.
 */
const STOP = new Set("a an and any are as at be can could did do does for from get got has have how i if in into is it its just me much my need of on or our please should so some tell that the their them then there they this to us want was we what when which who will with would you your hai h ka ki ke ko kya mein me se aur ye yeh hota hoga hain mujhe".split(" "));
/** One word for many: applied to what is typed and to what is written. */
const SAME = Object.fromEntries(
  [
    "fee fees price prices pricing cost costs charge charges paisa paise rupee rupees rs amount kitna kitni kitne money",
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
    "valid validity recognised recognized recognition recognise",
    "accept accepted accepts acceptance approve approved",
    "online onlin ghar home remote",
    "parts emi installment installments instalment instalments",
    "woman women girl girls female ladies lady",
    "suicide suicidal die",
    "whatsapp whatsap watsapp",
  ].flatMap((line) => line.split(" ").map((w) => [w, line.split(" ")[0]])),
);

const plain = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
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
/** 1 the same word, less for the start of it or a slip of the finger, 0 another word. */
function near(typed, word) {
  if (typed === word) return 1;
  if (typed.length >= 3 && word.startsWith(typed)) return 0.86;
  if (typed.length < 4 || word.length < 4 || /\d/.test(typed)) return 0;
  const d = apart(typed, word);
  if (d === 1) return 0.74;
  return d === 2 && Math.min(typed.length, word.length) >= 7 ? 0.62 : 0;
}

/** Makes the list ready once. items: {id?, q, a, say?, go?} */
export function ready(items) {
  const docs = items.map((x) => ({ x, name: plain(x.q), q: [...new Set(words(x.q))], say: [...new Set(words(x.say))], a: [...new Set(words(x.a))] }));
  const seen = new Map();
  for (const d of docs) for (const w of new Set([...d.q, ...d.say])) seen.set(w, (seen.get(w) ?? 0) + 1);
  return { docs, rare: (w) => Math.log(1 + docs.length / (1 + (seen.get(w) ?? 0))) };
}

/** The best answers for what is typed, best first. */
export function find(list, typed, most = 6) {
  const raw = plain(typed);
  const all = raw.split(" ").filter(Boolean);
  if (!all.length || raw.length < 2) return [];
  const few = all.filter((w) => !STOP.has(w));
  const ask = [...new Set((few.length ? few : all).map(stem))];
  const out = [];
  for (const d of list.docs) {
    let score = 0;
    let hit = 0;
    let full = 0;
    for (const w of ask) {
      let best = 0;
      let how = w;
      for (const [field, weight] of [[d.q, 3], [d.say, 2.3], [d.a, 1]]) for (const o of field) {
        const n = near(w, o) * weight;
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
