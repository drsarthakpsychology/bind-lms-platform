// @vitest-environment jsdom
import { execFileSync } from "node:child_process";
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
import { closeUp } from "./pages/class-page";
import { photoBase, PHOTOS, shows, WALL } from "./photos";
import { HOME_CSS, RISE } from "./styles/home";
import { SITE_CSS } from "./styles/site";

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
    expect(feeText("Batch 3", [0, 2, 2])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join in person in Ahmedabad for 180 hours. I am joining through my college. My name is ");
    expect(feeText("Batch 3", [1, 4, 0])).toBe("Hi VIBHA, I want to know my exact fee for Batch 3. I want to join online. I am not sure about the hours. I am joining alone. My name is ");
    expect(feeText(null, [-1, 1, -1])).toBe("Hi VIBHA, I want to know my exact fee for the next batch. I want to join for 90 hours. My name is ");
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
    form.querySelector<HTMLInputElement>('[data-ask="hours"][value="2"]')!.checked = true;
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
  it("leaves out what is not there and says the number of the workshops only to colleges", async () => {
    const bare = await draw({ ...facts, hours: null, start: null, seats: null, trained: null, workshops: null, whatsapp: null, phone: null, address: null, announcement: null });
    expect(bare.querySelector(".counts")).toBeNull();
    expect(text(bare)).not.toContain("null");
    // The homepage gives no such numbers; the number of the workshops stands once, for colleges.
    expect((await draw()).querySelector(".counts")).toBeNull();
    expect(text(doc(await pageHtml("/colleges", facts, NOW)))).toContain("More than 250 students have come.");
  });
  it("shows an announcement on top of the page", async () => {
    expect((await draw({ ...facts, announcement: "We moved." })).querySelector(".s-news")!.textContent).toBe("We moved.");
  });
});

describe("the homepage", () => {
  // Kavya, 28 December 2026, 22:59: "You could have simply written: Led by Dr. Sarthak Dave", "too many buttons downside in the phone", "short answers".
  it("says on the first screen: the headline, one sentence, the ward and four places to go", async () => {
    vi.stubEnv("FRONT_PHOTOS", "/front/photos");
    const door = (await draw()).querySelector(".h-door")!;
    expect(door.querySelector(".h-say")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Learn Psychology, Practically.Real patients in Ahmedabad. Or live online.");
    expect([...door.children].map((x) => x.className)).toEqual(["h-say", "h-pic", "h-start"]);
    // The picture everybody waits for comes first; all others wait until one is near them.
    const [first, ...others] = [...(await draw()).querySelectorAll("img")];
    expect([first!.getAttribute("fetchpriority"), first!.getAttribute("loading")]).toEqual(["high", null]);
    expect(others.every((x) => x.getAttribute("loading") === "lazy")).toBe(true);
  });
  it("has WhatsApp and the menu in the phone bar; the third button of the other pages is not shown", async () => {
    const bar = (await draw()).querySelector(".s-bar")!;
    expect(bar.querySelector('a[href^="https://wa.me/"]')).not.toBeNull();
    expect(bar.querySelector("[data-menu]")).not.toBeNull();
    // Kavya's phone, 2 January 2027: the buttons lay on the text. The bar is the solid one of every page (styles/site.ts), and nothing else.
    expect(HOME_CSS.match(/[^{}]*\.s-bar[^{}]*\{[^}]*\}/g)!.map((x) => x.replace(/\/\*[\s\S]*?\*\//g, "").trim())).toEqual(['.s-bar .btn-line[href="/fees"]{display:none}']);
    expect(SITE_CSS).toMatch(/\.s-bar\{position:sticky;bottom:0;[^}]*background:#fff/);
  });
  it("has one main heading, six answers of one line, and at most 340 words", async () => {
    const d = await draw();
    expect(d.querySelectorAll("h1")).toHaveLength(1);
    const said = [...d.querySelectorAll(".h-short li p")].map((x) => x.textContent!);
    expect(said).toHaveLength(6);
    for (const a of said) expect(a.length, a).toBeLessThanOrEqual(44);
    const ids = [...d.querySelectorAll("[id]")].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    d.querySelectorAll("dialog").forEach((x) => x.remove());
    expect(text(d).split(" ").length).toBeLessThan(340);
  });
  it("shows you with a patient as one photo and three short lines, no steps and no numbers (Kavya, 2 January 2027)", async () => {
    vi.stubEnv("FRONT_PHOTOS", "/front/photos");
    const d = await draw();
    const part = d.querySelector(".h-patients")!;
    expect([...part.querySelectorAll("li")].map((x) => x.textContent)).toEqual(["You ask the patient.", "A psychiatrist or a clinical psychologist corrects you.", "You write the case."]);
    expect(part.querySelector("h2")!.textContent).toBe("In person");
    expect([part.querySelectorAll("img").length, part.querySelector("a")!.getAttribute("href")]).toEqual([1, "/site/psychology-internship"]);
    expect(d.querySelector("main ol")).toBeNull();
    for (const h of d.querySelectorAll("h1,h2,h3")) expect(h.textContent).not.toMatch(/\bfive\b/i);
  });
  it("asks the visitor nothing, and offers four places to go at the end of the first screen", async () => {
    const d = await draw();
    expect(d.querySelector(".h-hook, main fieldset:not(form fieldset)")).toBeNull();
    // Four places: 2 by 2, or 4 in a row. Never 3 and 1, which left an empty box.
    expect(/\.h-start ul\{[^}]*grid-template-columns:([^;]*);/.exec(HOME_CSS)?.[1]).toBe("repeat(2,minmax(0,1fr))");
    expect([...d.querySelectorAll(".h-door .h-start a")].map((x) => x.getAttribute("href"))).toEqual(["/site/psychology-internship", "/certificate", "/fees", "/syllabus"]);
  });
  // Kavya, 2 January 2027: "I like that scroll kind of animation, but they were too much. So subtle motions, and not this weird kind of spacing."
  it("moves only where people want movement, gently, and everything stands there when it does not move", () => {
    const frames = [...HOME_CSS.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].map(([, name, body]) => ({ name: name!, body: body! }));
    expect(frames.length).toBeGreaterThan(5);
    for (const { name, body } of frames) {
      for (const [, p] of body.matchAll(/(?:^|[{;])\s*([a-z-]+):/g)) expect(["transform", "opacity"], name).toContain(p);
      for (const [, n] of body.matchAll(/opacity:([\d.]+)/g)) expect(Number(n), name).toBeGreaterThanOrEqual(0.35);
      for (const [, px] of body.matchAll(/translateY\((\d+)px\)/g)) expect(Number(px), name).toBeLessThanOrEqual(16);
      // What comes in starts and ends at the finished state: below the window, in a picture of the whole page and on paper it is all there.
      if (name === "h-sink" || name === "h-settle") continue;
      const [, first, last] = /^0%,44%\{([^}]*)\}.*,to\{([^}]*)\}$/.exec(body)!;
      expect(first, name).toBe(last);
    }
    // Movement is asked for in one place only, behind the three questions: can the browser, is it a screen, does the visitor want it.
    const gate = HOME_CSS.indexOf("@supports (animation-timeline:view())");
    expect(HOME_CSS.slice(gate)).toMatch(/^@supports[^{]*\{@media screen and \(prefers-reduced-motion:no-preference\)\{/);
    expect(HOME_CSS.slice(0, gate)).not.toMatch(/animation|opacity:|visibility:|scripting:/);
    expect(HOME_CSS).not.toMatch(/position:(sticky|fixed)/);
    // The words of the first screen never fade.
    expect(RISE).not.toMatch(/h-door|h-say|h-start/);
  });
  it("moves the same parts where a script has to do it", () => {
    const js = readFileSync(join(process.cwd(), "public/front/home.js"), "utf8");
    expect(/const RISE = "([^"]+)"/.exec(js)![1]).toBe(RISE);
  });
  it("gives the four tiles of the blue bar one inner edge and one height at every width", () => {
    expect(HOME_CSS).toMatch(/\.h-start ul\{[^}]*grid-auto-rows:1fr/);
    expect(HOME_CSS).not.toMatch(/\.h-start li:[a-z-]+(\([^)]*\))? (a|\.i)\{/);
  });
  it("shows the page links in the top on a computer, as every other page does", () => {
    expect(HOME_CSS).not.toMatch(/\.s-(words|topMenu)\{display/);
    expect(HOME_CSS).toMatch(/\.s-top:not\(\.s-white\) \.s-words a[^{]*\{color:#fff\}/);
  });
  it("leaves no white strip under the dark bottom while the phone bar is away", () => {
    expect(HOME_CSS).toMatch(/\.s-foot\{background:var\(--wall\)[^}]*box-shadow:0 var\(--bar\) 0 var\(--wall\)/);
    // Moved down, the hidden bar made the page longer by its own height.
    expect(SITE_CSS).not.toMatch(/\.s-bar\{translate/);
  });
  it("leaves air between words and arrows, and a long address of a mail never pushes a page wider", () => {
    expect(SITE_CSS).toMatch(/\.s-next \.in\{[^}]*column-gap:16px/);
    expect(SITE_CSS).toMatch(/\.p-us>div\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
    expect(SITE_CSS).toMatch(/\.p-us a\{[^}]*max-width:100%/);
  });
  it("ends every page with twelve links, full in 2, 3, 4 or 6 columns, and the policies beside the contact lines", async () => {
    for (const d of [await draw(), doc(await pageHtml("/fees", facts, NOW))]) {
      expect(d.querySelectorAll("#pages a")).toHaveLength(12);
      expect([...d.querySelectorAll(".s-foot address a")].at(-1)!.textContent).toBe("Policies");
    }
    for (const css of [HOME_CSS, SITE_CSS]) for (const [rule] of css.matchAll(/\.s-foot nav\{[^}]*grid-template-columns[^}]*\}/g)) expect(rule).toMatch(/repeat\([2346],|1fr 1fr/);
  });
  it("leaves no empty half beside a blue head without a picture, and no empty third beside a part without a note", () => {
    expect(SITE_CSS).not.toMatch(/\.p-head\{display:grid/);
    expect(SITE_CSS).toMatch(/\.p-part:not\(\.p-noted\)>\.p-body\{grid-column:2\/-1\}/);
    expect(SITE_CSS).not.toMatch(/\.p-askTo\{[^}]*auto-fit/);
  });
  it("does not offer the fees right above the blue way to the fees", async () => {
    const d = doc(await pageHtml("/waitlist", facts, NOW));
    expect(d.querySelector('main a[href$="/fees"]')).toBeNull();
    expect(d.querySelector('.s-next a[href$="/fees"]')).not.toBeNull();
  });
  it("old addresses such as /#faculty still lead to a place", async () => {
    const d = await draw();
    for (const id of ["programme", "patients", "faculty", "fees", "apply", "curriculum", "disorders", "in-depth", "week", "faq"]) expect(d.getElementById(id), id).not.toBeNull();
  });
  it("says what is true, and nothing that is not", async () => {
    const all = text(await draw());
    expect(all).toContain("Batch 3 enrolment starts in January 2027");
    expect(all).not.toMatch(/never photograph|never show a patient|\bcity\b|at any time/);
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
    expect(d.querySelectorAll("[onerror], img:not([src^='/front/app/'])")).toHaveLength(0);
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
    expect(photoBase(undefined, "570,358")).toBe("/front/photos");
    expect([shows("570", undefined, "570,358"), shows("358", undefined, "570,358"), shows("511", undefined, "570,358")]).toEqual([true, true, false]);
    expect([photoBase("none", "570,358"), shows("570", "none", "570,358")]).toEqual([null, false]);
    expect([photoBase("https://pictures.example/a/", ""), shows("511", "https://pictures.example/a", "")]).toEqual(["https://pictures.example/a", true]);
    expect(await homeHtml("/new-home", facts, MEDIA, NOW)).not.toMatch(/<img[^>]*src="(?!\/front\/app\/)|photo needed/i);
    vi.stubEnv("FRONT_PHOTOS_HERE", "570");
    expect(await pageHtml("/certificate", facts, NOW)).toContain('src="/front/photos/570-s.webp"');
    expect(await pageHtml("/online", facts, NOW)).not.toContain("<img");
  });
  it("come from the storage on the real website: only what is there and shown", async () => {
    const base = "https://db.supabase.co/storage/v1/object/public/site-photos";
    const h = await pageHtml("/certificate", facts, NOW, false, { base, have: ["570"] });
    expect(h).toContain(`src="${base}/570-s.webp"`);
    expect(await pageHtml("/certificate", facts, NOW, false, { base, have: [] })).not.toContain("<img");
    const share = async (have: string[]) => doc(await homeHtml("/new-home", facts, MEDIA, NOW, { base, have })).querySelector('meta[property="og:image"]')!.getAttribute("content");
    expect(await share(["350", "share-home"])).toBe(`${base}/share-home.jpg`);
    for (const have of [["350"], ["share-home"], []]) expect(await share(have)).not.toContain("share-home");
    // The emergency switch wins, and nothing is left over for the next page.
    vi.stubEnv("FRONT_PHOTOS", "none");
    expect(await pageHtml("/certificate", facts, NOW, false, { base, have: ["570"] })).not.toContain("<img");
    vi.unstubAllEnvs();
    expect(photoBase(undefined, "")).toBeNull();
    // Hiding would not reach pictures at another address, so the real website knows none.
    vi.stubEnv("NODE_ENV", "production");
    expect(photoBase("https://pictures.example", "")).toBeNull();
  });
  it("are in no commit: the repository is public", () => {
    expect(execFileSync("git", ["ls-files", "public/front/photos"], { encoding: "utf8" })).toBe("");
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
    expect([columns(16, [4, 5, 3]), columns(16, [8, 7, 5, 6]), columns(15, [4, 5, 3]), columns(14, [8, 7, 5, 6])].map((c) => c.cols)).toEqual([4, 8, 5, 7]);
    // Any number that is left fills its rows.
    for (let n = 3; n <= 16; n++) for (const wish of [[4, 5, 3], [8, 7, 5, 6]]) {
      const c = columns(n, wish);
      expect([(n - c.over) % c.cols, c.cols <= n, c.over < c.cols], String(n)).toEqual([0, true, true]);
    }
  });
  it("one hidden picture leaves no hole: tiles, rows and teachers", async () => {
    const base = "https://x.example";
    const all = Object.keys(PHOTOS);
    const without = async (path: "/new-home" | "/class" | "/doctors", ...gone: string[]) => {
      const have = all.filter((id) => !gone.includes(id));
      return doc(path === "/new-home" ? await homeHtml(path, facts, MEDIA, NOW, { base, have }) : await pageHtml(path, facts, NOW, false, { base, have }));
    };
    const four = async (...gone: string[]) => (await without("/new-home", ...gone)).querySelector(".h-four");
    expect((await four("758"))!.getAttribute("data-n")).toBe("3");
    expect((await four("758", "592"))!.querySelectorAll("img")).toHaveLength(2);
    expect(await four("758", "592", "386")).toBeNull();
    expect((await without("/new-home", ...WALL.slice(2))).querySelector(".h-wall")).toBeNull();
    const d = await without("/doctors", "teacher-2");
    expect([d.querySelectorAll(".p-faces li").length, d.querySelectorAll(".p-names li").length]).toEqual([2, (await without("/doctors")).querySelectorAll(".p-names li").length + 1]);
    expect((await without("/doctors", "teacher-1", "teacher-2", "teacher-3")).querySelector(".p-faces")).toBeNull();
    const c = await without("/class", ...all);
    expect([c.querySelectorAll(".c-rows").length, c.querySelectorAll(".c-part").length > 0]).toEqual([0, true]);
  });
  it("a row that has become too short joins its neighbour; whole rows stay as they are", () => {
    const rows = [["620", "426", "373"], ["412", "99", "653", "758"], ["386", "614"]] as const;
    const but = (...gone: string[]) => closeUp(rows, (id) => !gone.includes(id));
    expect(but()).toEqual(rows);
    expect(but("412", "99")).toEqual([["620", "426", "373", "653", "758"], ["386", "614"]]);
    expect(but("620")).toEqual([["426", "373", "412", "99", "653", "758"], ["386", "614"]]);
    expect(but("620", "426", "373")).toEqual(rows.slice(1));
    expect(closeUp([["620", "426"]], (id) => id === "426")).toEqual([["426"]]);
  });
  it("a page names a middle file only when it was sent", async () => {
    const base = "https://x.example";
    expect(await pageHtml("/online", facts, NOW, false, { base, have: ["511"] })).not.toContain("-m.webp");
    expect(await pageHtml("/online", facts, NOW, false, { base, have: ["511", "511-m"] })).toContain(`${base}/511-m.webp 1080w`);
  });
  it("say what happens and never who", () => {
    for (const p of Object.values(PHOTOS)) expect(p.alt).not.toMatch(/\bDr\b|Sarthak|Kavya|psychiatrist\b|college|\bour students/i);
  });
});

describe("Ask for a call", () => {
  it("shows the form before any picture, and the phone bar is away while the form is on screen", async () => {
    const d = doc(await pageHtml("/waitlist", facts, NOW));
    const form = d.querySelector("#call form")!;
    for (const img of d.querySelectorAll("main img")) expect(form.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(SITE_CSS).toMatch(/html\[data-form=here\] \.s-bar,html\[data-path="\/waitlist"\]:not\(\[data-form\]\) \.s-bar\{[^}]*visibility:hidden/);
    expect(readFileSync(join(process.cwd(), "public/front/site.js"), "utf8")).toContain("root.dataset.form = x.isIntersecting");
  });
  it("has one name on every page", async () => {
    for (const p of ["/waitlist", "/fees", "/questions"] as const) expect(text(doc(await pageHtml(p, facts, NOW)))).not.toMatch(/request an invitation|ask to join|sign in\b/i);
  });
});
