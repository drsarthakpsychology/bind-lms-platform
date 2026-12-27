import { wordsWhole, type MyWords, type MyWordsAnswerBody, type MyWordsBody, type MyWordsPage, type SiteFact, type SiteFactBody, type SiteFactKey, type SiteFactsAdmin, type SiteFactUndoBody, type SiteFactValue, type StudentWordsAdmin, type StudentWordsAskBody, type StudentWordsBody, type StudentWordsItem } from "@/api/contract-site";
import { addMoment } from "@/next/preview-moments";
import { addMock, matcher, mockFail, mockOk } from "./hook";
import { at as moment, day, ME } from "./people";

/** Invented answers for Your website and students' own words, only in the web build with invented people. */
const first = (key: SiteFactKey, value: SiteFactValue, shown = true): SiteFact => ({ key, value, shown, by: null, at: null, rev: 0, before: null });
const facts: SiteFact[] = [
  { ...first("seats", { n: 55 }), by: "Kavya Bothra", at: moment(-1, "18:20"), rev: 1, before: { value: { n: 60 }, shown: true, by: null, at: null } },
  first("batch", { text: "Batch 3" }),
  first("start", { text: "starts in January" }),
  first("date", { day: null }),
  first("price", { n: null, line: "" }, false),
  first("courses", { text: "90, 180" }),
  first("gstin", { text: "" }),
  first("trained", { auto: true, n: null }),
  first("workshops", { n: 250, line: "4 hours each" }),
  first("whatsapp", { text: "+91 98250 00000" }),
  first("phone", { text: "+91 98250 00000" }),
  first("address", { text: "12, Sample House, Ahmedabad" }),
  first("hours", { from: "11:00", to: "17:00" }),
  first("announcement", { text: "" }, false),
];
const all = (side: string): SiteFactsAdmin => ({ v: 1, ready: true, canWrite: side !== "viewadmin", today: day(0), counted: 74, facts });
const set = (f: SiteFact, value: SiteFactValue, shown: boolean) => Object.assign(f, { before: { value: f.value, shown: f.shown, by: f.by, at: f.at }, value, shown, by: "Kavya Bothra", at: new Date().toISOString(), rev: f.rev + 1 });

const words = { asking: false, rev: 0 };
const none = { afraid: "", can: "", tell: "" };
const items: StudentWordsItem[] = [
  { id: "w1", rev: 1, who: "Ananya Rao", showAs: "Ananya", adult: true, state: "new", sentAt: moment(-1, "20:10"), by: null, at: null, use: null, answers: { afraid: "I was afraid the patient would ask me something and I would have no answer. I had a whole page of questions and my hands were shaking.", can: "I can sit with somebody who cries and not run to the next question.", tell: "My juniors. I would say: read one case before you come, and then forget the paper and listen." } },
  { id: "w2", rev: 2, who: "Kabir Mehta", showAs: null, adult: true, state: "shown", sentAt: moment(-6, "19:00"), by: "Kavya Bothra", at: moment(-5, "11:30"), use: { afraid: null, can: "I can ask about sleep, mood and safety in one talk...", tell: null }, answers: { ...none, can: "I can ask about sleep, mood and safety in one talk, and it does not sound like a form any more." } },
  { id: "w3", rev: 1, who: "Isha Verma", showAs: null, adult: false, state: "private", sentAt: moment(-8, "17:45"), by: null, at: null, use: null, answers: { ...none, afraid: "That I would laugh because I was nervous." } },
];
const desk = (side: string): StudentWordsAdmin => ({ v: 1, ready: true, canWrite: side !== "viewadmin", asking: words.asking, askingRev: words.rev, items });

let mine: MyWords | null = null;
let seen = false;
const FIRST_NAME = ME.name.split(" ")[0]!;
const page = (): MyWordsPage => ({ v: 1, ask: words.asking && !seen, open: words.asking || seen, fullName: ME.name, firstName: FIRST_NAME, mine });
addMoment("Asked for your own words", () => {
  words.asking = true;
  seen = false;
  mine = null;
});

addMoment("Your own words were shortened", () => {
  seen = true;
  mine = { answers: { ...none, can: "I can ask about sleep and mood without looking at my paper. My voice still shakes a little." }, name: "first", website: true, adult: true, sentAt: moment(-1, "20:10"), rev: 2, shown: null, pending: { name: FIRST_NAME, use: { afraid: null, can: "I can ask about sleep and mood without looking at my paper...", tell: null } } };
});

const changed = () => mockFail(409, "conflict", "Somebody changed this a moment ago. Look at it again, then save.");
addMock("website", (ask) => {
  const at = matcher(ask);
  const { side } = ask;
  if (side === "admin" || side === "viewadmin") {
    if (at("GET", "/admin/site-facts")) return mockOk(all(side));
    const put = at("PUT", "/admin/site-facts");
    if (put || at("POST", "/admin/site-facts/undo")) {
      const b = ask.body as unknown as SiteFactBody | SiteFactUndoBody;
      const f = facts.find((x) => x.key === b.key)!;
      if (f.rev !== b.rev) return changed();
      if ("value" in b) set(f, b.value, b.shown);
      else if (f.before) set(f, f.before.value, f.before.shown);
      return mockOk(all(side));
    }
    if (at("GET", "/admin/student-words")) return mockOk(desk(side));
    if (at("PUT", "/admin/student-words")) {
      words.asking = (ask.body as unknown as StudentWordsAskBody).asking;
      words.rev += 1;
      return mockOk(desk(side));
    }
    const one = at("POST", "/admin/student-words/:id");
    if (one) {
      const w = items.find((x) => x.id === one[0]);
      const b = ask.body as unknown as StudentWordsBody;
      if (!w || w.rev !== b.rev) return changed();
      Object.assign(w, { use: b.use, state: b.use ? (wordsWhole(w.answers, b.use) ? "shown" : "asked") : "hidden", by: "Kavya Bothra", at: new Date().toISOString(), rev: w.rev + 1 });
      return mockOk(desk(side));
    }
    return null;
  }
  if (at("GET", "/me/words")) return mockOk(page());
  if (at("POST", "/me/words/asked")) {
    seen = true;
    return mockOk(page());
  }
  if (at("PUT", "/me/words")) {
    const b = ask.body as unknown as MyWordsBody;
    seen = true;
    mine = { answers: b.answers, name: b.name, website: b.website, adult: b.adult, sentAt: new Date().toISOString(), rev: 1, pending: null, shown: null };
    return mockOk(page());
  }
  if (at("POST", "/me/words/answer")) {
    const b = ask.body as unknown as MyWordsAnswerBody;
    if (!mine?.pending || mine.rev !== b.rev) return changed();
    mine = { ...mine, rev: mine.rev + 1, shown: b.yes ? mine.pending : null, pending: null };
    return mockOk(page());
  }
  if (at("DELETE", "/me/words")) {
    mine = null;
    return mockOk(page());
  }
  return null;
});
