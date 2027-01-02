import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { apart, find, ready } from "../../../public/front/find.js";
import { firstFacts, frontView } from "@/lib/front/facts";
import { searchList } from "@/lib/front/search-list";
import { questionGroups } from "./questions";

const v = frontView(firstFacts(Date.parse("2026-12-28T10:00:00+05:30")), Date.parse("2026-12-28T10:00:00+05:30"));
const items = questionGroups(v).flatMap((g) => g.items);
const list = ready(searchList(v));
const best = (typed: string, n = 3) => find(list, typed).slice(0, n).map((x: { id?: string; q: string }) => x.id ?? x.q);

describe("the questions", () => {
  it("stand once each, are short, promise nothing and show no price", () => {
    expect(items.length).toBeGreaterThan(110);
    expect(new Set(items.map((x) => x.id)).size).toBe(items.length);
    expect(new Set(items.map((x) => x.q.toLowerCase())).size).toBe(items.length);
    for (const x of items) {
      expect(x.a.length, x.q).toBeLessThan(190);
      expect(`${x.q} ${x.a}`, x.q).not.toMatch(/[\u2013\u2014]|\u20b9|\bRs\b|[Ii]nstal|mental health leave|undefined|null/);
      expect(x.a, x.q).not.toMatch(/\d+ seats? left|before you pay|[Ii]t depends/);
      // The first sentence is the answer, one or two more at most (Kavya, 28 December 2026).
      expect(x.a.replace(/\b(Dr|kavya@\w+)\./g, "$1").split(/[.!?]\s+(?=[A-Z\u201c])/).length, x.a).toBeLessThanOrEqual(4);
    }
  });
  it("stand beside every sentence on patients and corrections: in person", () => {
    for (const x of items) if (/(psychiatrist|psychologist) corrects/.test(x.a)) expect(x.a, x.q).toMatch(/[Ii]n person/);
  });
});

describe("the search", () => {
  it.each([
    ["fees", "cost"], ["fee kitni hai", "cost"], ["how much money", "cost"], ["paisa", "cost"], ["cost of internship", "cost"],
    ["certificate valid?", "valid"], ["certifcate valid", "valid"], ["is it online", "is-online"], ["onlin", "is-online"],
    ["rci", "rci"], ["ignou", "ignou"], ["240 hours", "hours"], ["real patients", "real"], ["refund", "refund"], ["money back", "refund"],
    ["emi", "parts"], ["installment", "parts"], ["when does it start", "start"], ["batch 3", "start"], ["start date", "start"],
    ["exam in college", "exams"], ["parents", "parents"], ["girls safe", "women"], ["safe", "safe"], ["leave", "leave"],
    ["who teaches", "who-teaches"], ["faculty", "who-teaches"], ["job", "job"], ["placement", "job"], ["stipend", "paid"],
    ["12th", "degree"], ["non psychology background", "working"], ["age limit", "age"], ["iphone", "phone"], ["app", "app"], ["recordings", "recordings"],
    ["internship leter", "letter"], ["will my college accept", "accept"], ["address", "where"], ["kahan hai", "where"], ["discount", "discount"],
    ["scolarship", "discount"], ["gst", "gst"], ["how to apply", "join"], ["timing", "when-sessions"], ["hypnosis", "hypnotherapy"],
    ["watch only", "watch"], ["medicines", "why-medicines"], ["fail", "fail"], ["zoom", "online-how"], ["workshop", "workshops"], ["i am depressed", "therapy-for-me"],
  ])("%s", (typed, id) => expect(best(typed), typed).toContain(id));
  it.each([
    // Written as people type on a phone: slips, half words, Hindi in English letters, two things at once.
    ["ignou certifcate", ["ignou", "certificate"]], ["certifcate ignou valid hai kya", ["valid", "ignou"]], ["intership kab start hoga", ["start"]], ["fess kitni hai", ["cost"]],
    ["kitna paisa lagega", ["cost"]], ["price batao", ["cost"]], ["onlin internship milega", ["is-online"]], ["ghar se kar sakte hai", ["is-online"]],
    ["refand milega kya", ["refund"]], ["paise wapas", ["refund"]], ["kist me pay", ["parts"]], ["hostal", ["room"]], ["rehne ki jagah", ["room"]],
    ["ladkiyo ke liye safe hai", ["women", "safe"]], ["mummy papa ko dikhana", ["parents"]], ["asli mareez", ["real"]], ["patiant real", ["real"]],
    ["umar limit", ["age"]], ["hindi me padhate ho", ["language"]], ["colege letter", ["letter", "accept"]], ["rci recognized", ["rci"]], ["ugc aproved", ["rci", "accept"]],
    ["sucide patient", ["wants-to-die"]], ["naukri milegi", ["job"]], ["exam fail ho gaya", ["fail"]], ["chutti chahiye", ["leave"]], ["bina degree", ["degree"]],
    ["docter kaun hai", ["who-teaches"]], ["addres kaha hai", ["where"]], ["watsapp number", ["talk-first"]], ["40 students", ["for-colleges"]], ["certificate kab milega", ["when-certificate"]],
    ["contact", ["talk-first"]], ["contact us", ["talk-first"]], ["how to contact", ["talk-first"]], ["number", ["talk-first"]], ["phone no", ["talk-first"]], ["email id", ["talk-first"]],
    ["how much", ["cost"]], ["how much is it", ["cost"]], ["how much must i attend", ["half"]], ["fess", ["cost"]], ["30 hours", ["hours"]], ["60 hours", ["hours"]], ["15 days internship", ["hours"]],
    ["offer letter", ["letter"]], ["bonafide", ["letter"]], ["lor", ["letter"]],
    ["फीस", ["cost"]], ["सर्टिफिकेट", ["certificate"]], ["हिंदी", ["language"]], ["हिन्दी", ["language"]], ["फीस कितनी है", ["cost"]],
  ])("as people type: %s", (typed, ids) => {
    const got = best(typed, 6);
    for (const id of ids) expect(got, typed).toContain(id);
    // The first of them stands among the first three.
    expect(got.slice(0, 3), typed).toContain(ids.find((id) => got.slice(0, 3).includes(id)) ?? ids[0]);
  });
  it("also finds what stands in the syllabus", () => {
    expect(best("schizophrenia", 2)).toContain("Schizophrenia");
    expect(best("gestalt", 2)).toContain("Gestalt");
    expect(best("lithium", 3)).toContain("Mood stabilisers");
  });
  it("says nothing when nothing fits", () => {
    for (const x of ["", " ", "x", "biryani recipe", "cricket score", "qwertyuiop"]) expect(best(x), x).toEqual([]);
  });
  it("counts slips of the finger", () => {
    expect([apart("letter", "leter"), apart("form", "from"), apart("abc", "abcdef")]).toEqual([1, 1, 3]);
  });
});
