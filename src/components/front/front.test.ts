// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { asks, feeText, seatText, wireFee, withText } from "../../../public/front/fee.js";
import { firstFacts, frontView, MEDIA, type FrontFacts } from "@/lib/front/facts";
import { pageHtml } from "@/lib/front/pages";
import { homeHtml } from "@/lib/front/render";
import { columns } from "./home";
import { MENU, nextOf } from "./menu";
import { missingPictures, photoBase, PHOTOS, shows, WALL } from "./photos";

const NOW = Date.parse("2026-12-28T10:00:00+05:30");
const facts = firstFacts(NOW);
const doc = (html: string) => new DOMParser().parseFromString(html, "text/html");
const draw = async (f: FrontFacts = facts, media = MEDIA, now = NOW, path: "/" | "/new-home" = "/new-home") => doc(await homeHtml(path, f, media, now));
const text = (d: Document) => (d.querySelectorAll("script").forEach((s) => s.remove()), d.body.textContent!).replace(/\s+/g, " ");
const seats = (n: number, confirmed: string | null) => ({ ...facts, seats: { n, confirmed, line: "" } });
afterEach(() => void vi.unstubAllEnvs());

describe("the fee helper", () => {
  it("writes the agreed message, also with fewer taps", () => {
    expect(feeText("Batch 3", [-1, -1, -1])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. My name is ");
    expect(feeText("Batch 3", [0, 1, 2])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join in person in Ahmedabad for 180 hours. I am joining through my college. My name is ");
    expect(feeText("Batch 3", [1, 3, 0])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join online. I am not sure about the hours. I am joining alone. My name is ");
    expect(feeText(null, [-1, 0, -1])).toBe("Hi VIBHA, I want to know my exact fee for the next batch. I want to join for 90 hours. My name is ");
    expect(seatText("Batch 3")).toBe("Hi VIBHA, I want to ask about a seat in Batch 3. My name is ");
    expect(asks([])[1]!.say.map(([x]) => x)).toEqual(["Not sure"]);
    expect(feeText("Batch 3", [-1, 2, -1], [60, 240, 400])).toContain("I want to join for 400 hours.");
    expect(feeText("Batch 3", [-1, 3, -1], [60, 240, 400])).toContain("for more than 400 hours");
  });
  it("takes what was chosen into every WhatsApp button of the page", async () => {
    const d = doc(await pageHtml("/fees", facts, NOW));
    const form = d.querySelector<HTMLFormElement>("[data-fee]")!;
    const stop = wireFee(form);
    form.querySelector<HTMLInputElement>('[data-ask="how"][value="1"]')!.checked = true;
    form.dispatchEvent(new Event("change"));
    const all = [...d.querySelectorAll("a[data-chat],[data-fee-go]")];
    expect(all).toHaveLength(4);
    for (const a of all) expect(a.getAttribute("href")).toBe(withText("https://wa.me/917877049920", feeText("Batch 3", [1, -1, -1])));
    expect(form.querySelector("[data-fee-said]")!.textContent).toContain("I want to join online");
    stop();
  });
  it("writes the message again when the browser has put earlier choices back after Back", async () => {
    const d = doc(await pageHtml("/fees", facts, NOW));
    const form = d.querySelector<HTMLFormElement>("[data-fee]")!;
    const stop = wireFee(form);
    // The browser does this itself, without a "change".
    form.querySelector<HTMLInputElement>('[data-ask="hours"][value="1"]')!.checked = true;
    window.dispatchEvent(new Event("pageshow"));
    for (const a of d.querySelectorAll("a[data-chat],[data-fee-go]")) expect(decodeURIComponent(a.getAttribute("href")!)).toContain("for 180 hours");
    stop();
  });
});

describe("facts", () => {
  const view = (n: number, confirmed: string | null, now = NOW) => frontView(seats(n, confirmed), now);
  it("shows the seats only when 15 or fewer are left, for 14 days after they were confirmed", async () => {
    expect(view(16, "2026-12-27").seats).toBeNull();
    expect(view(15, "2026-12-27").seats).toBe("15 seats left");
    expect(view(1, "2026-12-27").seats).toBe("1 seat left");
    expect(view(9, "2026-12-27").confirmed).toBe("confirmed 27 December");
    expect(view(9, "2026-12-27", Date.parse("2027-01-09T23:00:00+05:30")).seats).toBe("9 seats left");
    expect(view(9, "2026-12-27", Date.parse("2027-01-10T00:30:00+05:30")).seats).toBeNull();
    expect(view(9, null).seats).toBeNull();
    expect(text(await draw())).not.toMatch(/seats? left/);
    expect(text(await draw(seats(9, "2026-12-27")))).toContain("9 seats left");
  });
  it("says full at nought", async () => {
    expect(view(0, "2026-12-01").start).toBe("Batch 3 is full");
    expect(text(await draw(seats(0, "2026-12-27")))).toContain("Batch 3 is full. Ask for the next one.");
  });
  it("leaves out what is not there and keeps the two numbers of students apart", async () => {
    const bare = await draw({ ...facts, hours: null, start: null, seats: null, trained: null, workshops: null, whatsapp: null, phone: null, address: null, announcement: null });
    expect(bare.querySelector(".counts")).toBeNull();
    expect(text(bare)).not.toContain("null");
    const both = await draw({ ...facts, trained: { n: 150, line: "", confirmed: null } });
    expect([...both.querySelectorAll(".counts")].map((p) => p.textContent)).toEqual(["More than 250 students came to our 4-hour workshops.", "150 students on our platform."]);
  });
  it("shows an announcement on top of the page", async () => {
    expect((await draw({ ...facts, announcement: "We moved." })).querySelector(".s-news")!.textContent).toBe("We moved.");
  });
});

describe("the homepage", () => {
  it("says on the first screen what it is, in person or online, who leads, and has WhatsApp and the fees", async () => {
    const d = await draw();
    const first = d.querySelector(".h-door")!.textContent!.replace(/\s+/g, " ");
    for (const t of ["Learn Psychology, Practically.", "internship", "in Ahmedabad", "online", "Dr. Sarthak Dave, MD Psychiatry", "Fees and dates", "Patients"]) expect(first).toContain(t);
    const bar = d.querySelector(".s-bar")!;
    expect(bar.querySelector('a[href^="https://wa.me/"]')).not.toBeNull();
    expect([...bar.querySelectorAll("a")].map((a) => a.textContent)).toEqual(["Write on WhatsApp", "Fees", "Menu"]);
  });
  it("has one main heading, nine answers one can read without a tap, and at most 900 words", async () => {
    const d = await draw();
    expect(d.querySelectorAll("h1")).toHaveLength(1);
    expect(d.querySelectorAll(".h-short li a")).toHaveLength(9);
    const ids = [...d.querySelectorAll("[id]")].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    d.querySelectorAll("dialog").forEach((x) => x.remove());
    expect(text(d).split(" ").length).toBeLessThan(900);
  });
  it("old addresses such as /#faculty still lead to a place", async () => {
    const d = await draw();
    for (const id of ["programme", "patients", "faculty", "fees", "apply", "curriculum", "disorders", "in-depth", "week", "faq"]) expect(d.getElementById(id), id).not.toBeNull();
  });
  it("says what is true, and nothing that is not", async () => {
    const all = text(await draw());
    expect(all).toContain("Batch 3 starts from January onwards");
    expect(all).not.toMatch(/\bin January\b|never photograph|never show a patient|\bcity\b|at any time/);
  });
  it("shows no price and no long dash anywhere", async () => {
    for (const path of ["/", "/new-home"] as const) {
      const html = await homeHtml(path, facts, MEDIA, NOW);
      expect(html.match(/\bRs\b|\u20b9|\bINR\b|[Rr]upee/g)).toBeNull();
      expect(html.match(/.{0,30}[\u2013\u2014].{0,30}/g)).toBeNull();
    }
  });
  it("shows students' words when there are some", async () => {
    expect(text(await draw())).not.toContain("What students say");
    expect(text(await draw(facts, { words: [{ id: "1", name: "Asha", words: [{ question: "What I can do now", text: "Words." }] }] }))).toContain("What students say");
  });
  it("keeps somebody who looks before the switch day among the new pages", async () => {
    const hrefs = [...(await draw()).querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    expect(hrefs.filter((h) => h === "/" || /^\/(psychology-internship|free)(#|$)/.test(h))).toEqual([]);
    expect([...(await draw(facts, MEDIA, NOW, "/")).querySelectorAll("a[href]")].some((a) => /\/new-home|\/site\//.test(a.getAttribute("href")!))).toBe(false);
  });
  it("keeps search engines away until it is the homepage, and gives them only what stands on the page", async () => {
    const trial = await draw();
    expect(trial.querySelector('[name="robots"]')!.getAttribute("content")).toBe("noindex, nofollow");
    expect(trial.querySelector('[rel="canonical"]')).toBeNull();
    const live = await draw(facts, MEDIA, NOW, "/");
    expect(live.querySelector('[name="robots"]')!.getAttribute("content")).toBe("index, follow");
    expect(live.querySelector('[rel="canonical"]')!.getAttribute("href")).toBe("https://vibhapsychology.com/");
    expect(live.querySelector('[type="application/ld+json"]')!.textContent).not.toContain("FAQPage");
  });
  it("takes the phone and the address from the facts, for people and for search engines", async () => {
    const d = await draw({ ...facts, phone: { text: "+91 90000 00000", href: "tel:+919000000000" }, address: "9 New Street, Surat" });
    expect(d.documentElement.outerHTML).not.toMatch(/tel:\+917877|Mahakant/);
    expect(d.querySelector('[type="application/ld+json"]')!.textContent).toContain("9 New Street, Surat");
  });
  it("prints every fact as text, never as markup", async () => {
    const evil = "<img/src=x/onerror=alert(1)>";
    const d = await draw({ ...facts, start: { line: `${evil} opens`, batch: evil, day: null }, address: evil, phone: { text: evil, href: "tel:1" }, announcement: evil, seats: { n: evil as unknown as number, line: "", confirmed: "2026-12-27" } });
    expect(d.querySelectorAll("[onerror], img")).toHaveLength(0);
  });
});

describe("one list of names", () => {
  it("menu, laptop bar and bottom are the same list on every page, and every page has a next one", async () => {
    const names = MENU.map((x) => x.word);
    for (const d of [await draw(), doc(await pageHtml("/parents", facts, NOW))]) {
      expect([...d.querySelectorAll(".s-words a")].map((a) => a.textContent)).toEqual(names);
      expect([...d.querySelectorAll("#menu .s-rows b")].map((a) => a.textContent)).toEqual(names);
      expect([...d.querySelectorAll("#pages a")].map((a) => a.textContent).slice(0, names.length)).toEqual(names);
    }
    for (const x of MENU) expect(nextOf(x.href), x.href).toBeDefined();
  });
});

describe("pictures", () => {
  it("are served from public/front/photos as soon as they stand there, and nowhere before", async () => {
    // What next.config.ts found there when the website was built.
    expect(photoBase(undefined, "")).toBeNull();
    expect(photoBase(undefined, "4,358")).toBe("/front/photos");
    expect([shows("4", undefined, "4,358"), shows("358", undefined, "4,358"), shows("511", undefined, "4,358")]).toEqual([true, true, false]);
    expect([photoBase("none", "4,358"), shows("4", "none", "4,358")]).toEqual([null, false]);
    expect([photoBase("https://pictures.example/a/", ""), shows("511", "https://pictures.example/a", "")]).toEqual(["https://pictures.example/a", true]);
    expect(await homeHtml("/new-home", facts, MEDIA, NOW)).not.toMatch(/<img|photo needed/i);
    vi.stubEnv("FRONT_PHOTOS_HERE", "4");
    expect(await pageHtml("/certificate", facts, NOW)).toContain('src="/front/photos/4-s.webp"');
    expect(await pageHtml("/online", facts, NOW)).not.toContain("<img");
  });
  it("the switch without the pictures stops the build and says what to do", () => {
    const all = Object.keys(PHOTOS).join(",");
    expect(missingPictures(true, "", undefined)).toMatch(/pictures are missing in public\/front\/photos: .*350/);
    expect(missingPictures(true, all.replace("358,", ""), undefined)).toContain("photos: 358.");
    for (const x of [missingPictures(false, "", undefined), missingPictures(true, all, undefined), missingPictures(true, "", "none"), missingPictures(true, "", "https://pictures.example")]) expect(x).toBeNull();
  });
  it("may be shown by the browser: the security header allows our own pictures", () => {
    const csp = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    expect(csp).toMatch(/"img-src 'self' data:/);
    expect(csp).toContain("env: { FRONT_PHOTOS_HERE: PHOTOS_HERE }");
  });
  it("somebody who is taken out is gone, and the wall closes up", async () => {
    vi.stubEnv("FRONT_PHOTOS", "/front/photos");
    expect((await draw()).querySelectorAll(".h-wall img")).toHaveLength(WALL.length);
    PHOTOS[WALL[2]!].agreed = false;
    try {
      const d = await draw();
      expect(d.querySelectorAll(".h-wall img")).toHaveLength(WALL.length - 1);
      expect(d.documentElement.outerHTML).not.toContain(`${WALL[2]}-`);
    } finally {
      PHOTOS[WALL[2]!].agreed = true;
    }
    expect([columns(16, [4, 5, 3]), columns(16, [8, 7, 5, 6]), columns(15, [4, 5, 3]), columns(14, [8, 7, 5, 6])]).toEqual([4, 8, 5, 7]);
  });
  it("say what happens and never who", () => {
    for (const p of Object.values(PHOTOS)) expect(p.alt).not.toMatch(/\bDr\b|Sarthak|Kavya|psychiatrist\b|college|\bour students/i);
  });
});
