/**
 * The one script of the public website. Every page is complete without it: all
 * words and links are there, and the green buttons open WhatsApp. It adds the
 * fee helper, the form "Ask us to call you", the door between the homepage and
 * "Patients", the message to the college, and the private step counts
 * (src/lib/funnel). The menu and the search: ./nav.js.
 */
import { wireFee } from "./fee.js";
import "./nav.js";

const doc = document;
const root = doc.documentElement;
const $ = (s, el = doc) => el.querySelector(s);
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];

/* ---------------------------------------------- somebody who is signed in */
/* Always goes on to the own start page. /go/home answers with /#visitor when the sign-in has ended, and that ends it: no loop, and nothing to remember. */
if (root.dataset.live) {
  if (location.hash === "#visitor") history.replaceState(null, "", location.pathname + location.search);
  else if (/(?:^|; )sb-[^=]*-auth-token(?:\.\d+)?=/.test(doc.cookie)) location.replace("/go/home");
}

/* An address of the old homepage, such as /#curriculum: its part is a page of its own now. The parts that stayed keep their place. */
const MOVED = { programme: "/psychology-internship", patients: "/psychology-internship", curriculum: "/syllabus", disorders: "/syllabus", "in-depth": "/syllabus", week: "/psychology-internship#week", faq: "/questions", free: "/free", play: "/free#games" };
const moved = root.dataset.live && root.dataset.path === "/" && Object.hasOwn(MOVED, location.hash.slice(1)) && MOVED[location.hash.slice(1)];
if (moved) location.replace(moved);

/* ------------------------------------------------------- the fee helper */
$$("[data-fee]").forEach(wireFee);

/* ----------------------------------------------- "Ask us to call you" */
const form = $("#call form");
// Our own words beside the box, not the bubble of the browser. Without a script the browser's stay.
if (form) form.noValidate = true;
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.dataset.busy) return;
  const button = $("button", form);
  const note = $("[data-note]", form);
  const say = (text, withNumber) => {
    note.hidden = false;
    $("[data-said]", note).textContent = text;
    $("a", note).hidden = !withNumber;
  };
  $$("[data-note],[data-fault]", form).forEach((x) => (x.hidden = true));
  $$("[aria-invalid]", form).forEach((x) => ["aria-invalid", "aria-describedby"].forEach((a) => x.removeAttribute(a)));
  form.dataset.busy = "1";
  button.setAttribute("aria-disabled", "true"); // not "disabled": that would throw away the place of the keyboard
  button.textContent = "Sending";
  let r = null;
  try {
    const res = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), headers: { Accept: "application/json" }, signal: AbortSignal.timeout?.(20000) });
    r = await res.json();
  } catch {
    /* no internet, or no answer in time */
  }
  delete form.dataset.busy;
  button.removeAttribute("aria-disabled");
  button.textContent = button.dataset.label;
  if (r?.ok) {
    count("form_sent");
    const done = $("#call [data-done]");
    form.hidden = true;
    done.hidden = false;
    done.focus();
    return;
  }
  count("form_failed", r ? "refused" : "no-connection");
  if (r?.field) {
    // The fault stands beside its own box, and what was typed stays.
    const bad = form.elements[r.field];
    const fault = $(`[data-fault="${r.field}"]`, form);
    fault.textContent = r.error;
    fault.hidden = false;
    bad.setAttribute("aria-invalid", "true");
    bad.setAttribute("aria-describedby", fault.id);
    bad.focus();
  } else say(r?.error || note.dataset.failed, !r?.error || r.away);
});
form?.addEventListener("input", () => count("form_start"), { once: true });


/* ------------------------------------------------------------- the door */
/**
 * From the first picture of the homepage into "Patients" the door opens: a view
 * transition between two pages, only that way. The page "Patients" allows it in
 * its styles (styles/patients.ts); this one only in the moment of the press, so
 * every other way, and Back, is a plain change. Browsers that cannot, and
 * people who want less movement, get the plain page.
 */
const door = $(".h-pic");
if (door && "onpagereveal" in window) {
  const allow = Object.assign(doc.createElement("style"), { textContent: "@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}" });
  doc.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a.pathname.endsWith("/psychology-internship")) return;
    if (door.getBoundingClientRect().bottom > innerHeight * 0.3) doc.head.append(allow);
  });
  addEventListener("pagereveal", (e) => { allow.remove(); plain(e); });
} else addEventListener("pageswap", (e) => plain(e));
/** This way there is no movement; that it was left out is no fault to report. */
function plain({ viewTransition: t }) {
  if (!t) return;
  for (const x of [t.ready, t.finished]) x.catch(() => {});
  t.skipTransition();
}
/* On a laptop the top of the homepage turns white once the dark picture is gone. */
const first = $(".h-door");
if (first && "IntersectionObserver" in window)
  new IntersectionObserver(([x]) => $(".s-top").classList.toggle("s-white", !x.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(first);

/* a link to a folded part opens it (new browsers do this themselves, older phones do not) */
function openFromLink() {
  const el = location.hash.length > 1 && doc.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el) return;
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
  el.scrollIntoView();
}
openFromLink();
addEventListener("hashchange", openFromLink);
// The same link pressed again changes no address: open it all the same.
doc.addEventListener("click", (e) => {
  if (e.target.closest?.('a[href^="#"]')?.hash === location.hash) openFromLink();
});

/* ------------------------------------------------ the message to the college */
const letter = $("[data-letter]");
if (letter) {
  const said = $("[data-said]", letter);
  const now = () => $("[data-text]:not([hidden])", letter);
  const mail = $("[data-mail]", letter);
  $$("[data-way]", letter).forEach((b) => (b.onclick = () => {
    $$("[data-way]", letter).forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$("[data-text]", letter).forEach((x) => (x.hidden = x.dataset.text !== b.dataset.way));
    mail.href = mail.href.replace(/body=.*/, `body=${encodeURIComponent(now().textContent)}`);
    said.textContent = "";
  }));
  $("[data-copy]", letter).onclick = async () => {
    try {
      await navigator.clipboard.writeText(now().textContent);
      said.textContent = "Copied. Paste it in an email or a chat.";
    } catch {
      getSelection().selectAllChildren(now());
      said.textContent = "The message is selected. Now copy it.";
    }
  };
}

if ($("[data-quiz],[data-match]")) import("./games.js");

/* --------------------------------- private counts: no cookie, no name, and nothing for who asks not to be followed */
const n = navigator;
const quiet = n.doNotTrack === "1" || n.doNotTrack === "yes" || window.doNotTrack === "1" || n.globalPrivacyControl === true;
const KEY = "vibha-visit";
let visit = null;
try { visit = sessionStorage.getItem(KEY); } catch { /* storage is closed */ }
if (!/^[a-z0-9]{8,32}$/.test(visit || "")) {
  visit = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => (b % 36).toString(36)).join("");
  try { sessionStorage.setItem(KEY, visit); } catch { /* storage is closed */ }
}
function count(event, detail) {
  // Only once the new website is on.
  if (!root.dataset.live || quiet) return;
  try {
    n.sendBeacon("/api/funnel", new Blob([JSON.stringify({ visit, event, path: root.dataset.path, detail: detail ?? null, ref: event === "view" ? doc.referrer || null : null })], { type: "application/json" }));
  } catch { /* counting must never break the page */ }
}
count("view");
if (root.dataset.path === "/waitlist") count("form_open");
doc.addEventListener("click", (e) => {
  const href = e.target.closest?.("a[href]")?.getAttribute("href") ?? "";
  // Help lines have no "+": who calls them is nobody's business.
  if (href.startsWith("tel:+")) count("cta", "call");
  else if (href.includes("wa.me/9")) count("cta", "whatsapp");
  else if (href === "/login") count("cta", "login");
}, true);
