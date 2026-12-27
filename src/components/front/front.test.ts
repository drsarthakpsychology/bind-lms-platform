// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { asks, feeText, seatText, wireFee, withText } from "../../../public/front/fee.js";
import { firstFacts, frontView, MEDIA, type FrontFacts } from "@/lib/front/facts";
import { homeHtml } from "@/lib/front/render";
import { Scenes } from "../../../public/front/rooms.js";
import { existsSync, readFileSync } from "node:fs";
import { DISORDERS, MODULES } from "@/components/home/content";
import { CASE_STEPS, MODULE_MORE, TRY } from "./learn-words";
import { ART_NAMES, artSvg } from "./step-art";
import { questionGroups } from "./questions";
import { PINS, TOPICS } from "./topics";
import { STEPS } from "./words";

const NOW = Date.parse("2026-12-28T10:00:00+05:30");
const facts = firstFacts(NOW);
const draw = async (f: FrontFacts = facts, media = MEDIA, now = NOW, path: "/" | "/new-home" = "/new-home") => new DOMParser().parseFromString(await homeHtml(path, f, media, now), "text/html");
const text = (d: Document) => (d.querySelectorAll("script").forEach((s) => s.remove()), d.body.textContent!).replace(/\s+/g, " ");

describe("the fee helper", () => {
  it("writes the agreed message, also with fewer taps", () => {
    expect(feeText("Batch 3", [-1, -1, -1])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. My name is ");
    expect(feeText("Batch 3", [0, 1, 2])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join in person in Ahmedabad for 180 hours. I am joining through my college. My name is ");
    expect(feeText("Batch 3", [1, 3, 0])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join online. I am not sure about the hours. I am joining alone. My name is ");
    expect(feeText(null, [-1, 0, -1])).toBe("Hi VIBHA, I want to know my exact fee for the next batch. I want to join for 90 hours. My name is ");
    expect(seatText("Batch 3", "online")).toBe("Hi VIBHA, I want to ask about a seat in Batch 3, online. My name is ");
  });
  it("follows the taps", async () => {
    const d = await draw();
    const form = d.querySelector<HTMLFormElement>("[data-fee]")!;
    const stop = wireFee(form);
    form.querySelector<HTMLInputElement>('[data-ask="how"][value="1"]')!.checked = true;
    form.dispatchEvent(new Event("change"));
    expect(form.querySelector("[data-fee-go]")!.getAttribute("href")).toBe(withText("https://wa.me/917877049920", feeText("Batch 3", [1, -1, -1])));
    expect(form.querySelector("[data-fee-said]")!.textContent).toContain("I want to join online");
    stop();
    expect(asks([])[1]!.say.map(([x]) => x)).toEqual(["Not sure"]);
    expect(feeText("Batch 3", [-1, 2, -1], [60, 240, 400])).toContain("I want to join for 400 hours.");
    expect(feeText("Batch 3", [-1, 3, -1], [60, 240, 400])).toContain("for more than 400 hours");
  });
});

describe("facts", () => {
  const seats = (n: number, confirmed: string | null, now = NOW) => frontView({ ...facts, seats: { n, confirmed, line: "" } }, now);
  it("shows the seats for 14 days after they were confirmed, then nowhere", async () => {
    expect(seats(55, "2026-12-27").seats).toBe("55 seats left");
    expect(seats(55, "2026-12-27").confirmed).toBe("confirmed 27 December");
    expect(seats(55, "2026-12-27", Date.parse("2027-01-09T23:00:00+05:30")).seats).toBe("55 seats left");
    const late = Date.parse("2027-01-10T00:30:00+05:30");
    expect(seats(55, "2026-12-27", late).seats).toBeNull();
    expect(seats(55, null).seats).toBeNull();
    expect(text(await draw(facts, MEDIA, late))).not.toMatch(/seats left|confirmed/);
  });
  it("says full at nought", async () => {
    expect(seats(1, "2026-12-27").seats).toBe("1 seat left");
    expect(text(await draw({ ...facts, seats: { n: 0, confirmed: "2026-12-27", line: "" } }))).toContain("Batch 3 is full. Ask for the next one.");
    expect(seats(0, "2026-12-01").start).toBe("Batch 3 is full");
  });
  it("leaves out what is not there and keeps the two trained numbers apart", async () => {
    const bare = await draw({ ...facts, hours: null, start: null, seats: null, trained: null, workshops: null, whatsapp: null, phone: null, address: null, announcement: null });
    expect(bare.querySelector(".v-facts,.board,.counts")).toBeNull();
    expect((await draw()).querySelector(".v-first")!.textContent).not.toMatch(/seat/);
    expect(text(bare)).not.toContain("null");
    const both = await draw({ ...facts, trained: { n: 150, line: "", confirmed: null } });
    expect([...both.querySelectorAll(".counts p")].map((p) => p.textContent)).toEqual(["More than 250students came to our 4-hour workshops", "150students on our platform"]);
    expect(text(both)).not.toMatch(/(finished|completed|trained)[^.]{0,40}(150|250)|(150|250)[^.]{0,40}(finished|completed|trained)/);
  });
  it("has places for the video, the room and student words, gone while empty", async () => {
    const empty = await draw();
    expect(empty.querySelector("video,.room-photo,.said")).toBeNull();
    expect(text(empty)).not.toContain("What students say");
    const d = await draw(facts, { sessionVideo: { src: "/v.mp4", poster: "/p.jpg", captions: null }, roomPhoto: { src: "/r.jpg", width: 4, height: 3, alt: "Our room" }, words: [{ id: "1", name: "Asha", words: [{ question: "What I can do now", text: "Words." }] }], doctors: {} });
    expect(d.querySelectorAll("video,.room-photo,.said")).toHaveLength(3);
  });
});

describe("the page", () => {
  it("has one main heading, every step, every answer and every question as ordinary text", async () => {
    const d = await draw();
    expect(d.querySelectorAll("h1")).toHaveLength(1);
    const all = text(d);
    for (const t of [...STEPS, ...questionGroups(frontView(facts, NOW)).flatMap((g) => [g.title, ...g.items.flatMap((x) => [x.q, x.a])])]) expect(all).toContain(t);
    const ids = [...d.querySelectorAll("[id]")].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(d.querySelectorAll(".faces li")).toHaveLength(8);
  });
  it("shows no price and no long dash anywhere", async () => {
    for (const path of ["/", "/new-home"] as const) {
      const html = await homeHtml(path, facts, MEDIA, NOW);
      expect(html.match(/\bRs\b|₹|\bINR\b|[Rr]upee/g)).toBeNull();
      expect(html.match(/.{0,30}[\u2013\u2014].{0,30}/g)).toBeNull();
    }
  });
  it("has the whole of what one learns in the page itself, for people and for search engines", async () => {
    const d = await draw();
    expect(d.querySelectorAll(".tile")).toHaveLength(MODULES.length);
    expect(MODULE_MORE).toHaveLength(MODULES.length);
    expect(d.querySelectorAll(".shelf > li")).toHaveLength(DISORDERS.length);
    const all = text(d);
    for (const m of MODULE_MORE) for (const t of [m.example, m.ask, m.answer]) expect(all).toContain(t);
    for (const x of [...CASE_STEPS.map((c) => c.title), ...TRY.answers.map((a) => a.then)]) expect(all).toContain(x);
    for (const [, name] of d.documentElement.outerHTML.matchAll(/\/api\/front\/art\/([^".]+)\.svg/g)) expect(ART_NAMES, name).toContain(name);
    for (const [, src] of d.documentElement.outerHTML.matchAll(/src="(\/front\/[^"]+\.\w+)"/g)) expect(existsSync(`public${src}`), src).toBe(true);
    for (const l of d.querySelectorAll("label[for]")) expect(d.getElementById(l.getAttribute("for")!), l.outerHTML).not.toBeNull();
    // The syllabus names suicide risk as something one learns; no example, question or case plays with it. And no doses.
    expect(JSON.stringify([MODULE_MORE, CASE_STEPS, TRY]) + d.querySelector(".shelf")!.textContent).not.toMatch(/suicid|self-harm|not worth living|\bmg\b/i);
  });
  it("shows the way: every topic in the menu, in the row and as a place of the picture", async () => {
    const d = await draw();
    for (const t of TOPICS) {
      expect(d.querySelector(`#menu a[href="${t.href ? (t.href === "/psychology-internship" || t.href === "/free" ? `/site${t.href}` : t.href) : `/new-home#${t.home}`}"]`), t.id).not.toBeNull();
      expect(d.querySelector(`[data-chips] a[href="#${t.home}"]`), t.id).not.toBeNull();
      expect(d.getElementById(t.home!), t.home).not.toBeNull();
      expect(PINS).toContain(t.id);
      const place = d.querySelector<HTMLTemplateElement>(`template[data-place="${t.id}"]`)!;
      expect(place.content.querySelector("h2")!.textContent).toBe(t.title);
      for (const id of place.content.querySelector<HTMLElement>("[data-ids]")!.dataset.ids!.split(" ").filter(Boolean)) expect(d.getElementById(`q-${id}`), id).not.toBeNull();
    }
    // The buildings of the city and the topics of the website are the same.
    const play = readFileSync("public/front/city/play.js", "utf8");
    const built = [...play.slice(play.indexOf("PLACES=["), play.indexOf("].map((")).matchAll(/\['([a-z]+)',/g)].map((m) => m[1]);
    expect([...built].sort()).toEqual([...PINS].sort());
    expect(JSON.parse(d.getElementById("front-facts")!.textContent!).places.map((p: { id: string }) => p.id)).toEqual([...PINS]);
  });
  it("keeps somebody who looks before the switch day among the new pages", async () => {
    const hrefs = [...(await draw()).querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    expect(hrefs.filter((h) => h === "/" || /^\/(psychology-internship|free)(#|$)/.test(h))).toEqual([]);
    expect([...(await draw(facts, MEDIA, NOW, "/")).querySelectorAll("a[href]")].some((a) => a.getAttribute("href")!.includes("/new-home") || a.getAttribute("href")!.includes("/site/"))).toBe(false);
  });
  it("says what is true about paying, the test, leave and the letter", async () => {
    const all = text(await draw());
    expect(all).toMatch(/exact fee, including GST/);
    expect(all).not.toMatch(/[Ii]nstalment|mental health leave|Fees and dates\s*Write/);
    for (const t of ["Only through your bank", "Everybody can try again", "day and night, for something urgent", "you interview real patients", "Batch 3 starts in January"]) expect(all).toContain(t);
  });
  it("keeps search engines away until it is the homepage, and gives them only what stands on the page", async () => {
    const trial = await draw();
    expect(trial.querySelector('[name="robots"]')!.getAttribute("content")).toBe("noindex, nofollow");
    expect(trial.querySelector('[rel="canonical"]')).toBeNull();
    const live = await draw(facts, MEDIA, NOW, "/");
    expect(live.querySelector('[name="robots"]')!.getAttribute("content")).toBe("index, follow");
    expect(live.querySelector('[rel="canonical"]')!.getAttribute("href")).toBe("https://vibhapsychology.com/");
    // The questions are marked once, on /questions, never twice.
    expect(live.querySelector('[type="application/ld+json"]')!.textContent).not.toContain("FAQPage");
  });
  it("takes the phone and the address from the facts, for people and for search engines", async () => {
    const d = await draw({ ...facts, phone: { text: "+91 90000 00000", href: "tel:+919000000000" }, address: "9 New Street, Surat" });
    expect(d.documentElement.outerHTML).not.toMatch(/tel:\+917877|Mahakant/);
    expect(d.querySelector('[type="application/ld+json"]')!.textContent).toContain("9 New Street, Surat");
  });
  it("prints every fact as text, never as markup, also in the drawings", async () => {
    const evil = "<img/src=x/onerror=alert(1)>";
    const d = await draw({ ...facts, start: { line: `${evil} opens`, batch: evil, day: null }, address: evil, phone: { text: evil, href: "tel:1" }, announcement: evil, seats: { n: evil as unknown as number, line: "", confirmed: "2026-12-27" } });
    expect(d.querySelectorAll("[onerror], img[src='x/onerror=alert(1)'], img[src='x']")).toHaveLength(0);
    // The browser draws the notice board itself, through innerHTML.
    Scenes.board({ cohort: `${evil} ${evil}`, seats: evil });
    const box = document.createElement("div");
    box.innerHTML = `<svg>${Scenes.markup("notice")}</svg>`;
    expect(box.querySelector("img,[onerror]")).toBeNull();
    expect(box.textContent).toContain(evil);
    Scenes.board({ cohort: null, seats: null });
  });
  it("has every scene for a phone and a laptop, day and evening, and the page chooses as scene.js does", () => {
    for (const id of PINS) for (const x of ["phone-day", "phone-evening", "phone-depth", "wide-day", "wide-evening", "wide-depth"]) expect(existsSync(`public/front/scenes/${id}-${x}.webp`), `${id} ${x}`).toBe(true);
    const own = readFileSync("public/front/scenes/scene.js", "utf8");
    for (const rule of ["return h<5||h>=17", "el.clientWidth/el.clientHeight>1.6"]) expect(own).toContain(rule);
  });
  it("draws every picture as a proper file", () => {
    for (const n of ART_NAMES) expect(new DOMParser().parseFromString(artSvg(n)!, "image/svg+xml").querySelector("parsererror")).toBeNull();
    expect(artSvg("constructor")).toBeNull();
  });
});
