/**
 * The homepage's own script. The page is complete without it: every word,
 * link and answer is already there, and the green buttons open WhatsApp.
 * This adds: the small panel "How do you want to join?", the fee helper, the
 * form "Ask us to call you", the first picture (last, when the page is quiet)
 * and the private step counts (src/lib/funnel).
 */
import { wireFee } from "./fee.js";

const doc = document;
const root = doc.documentElement;
const $ = (s, el = doc) => el.querySelector(s);
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = (kind, key, value) => {
  try {
    return value === undefined ? window[kind].getItem(key) : window[kind].setItem(key, value);
  } catch {
    return null;
  }
};

/* ---------------------------------------------- somebody who is signed in */
/* Always goes on to the own start page. /go/home answers with /#visitor when the sign-in has ended, and that ends it: no loop, and nothing to remember. */
if (root.dataset.live) {
  if (location.hash === "#visitor") history.replaceState(null, "", location.pathname + location.search);
  else if (/(?:^|; )sb-[^=]*-auth-token(?:\.\d+)?=/.test(doc.cookie)) location.replace("/go/home");
}

/* ------------------------------------------------------------ the panel */
const panel = $("#join");
let opener = null;
doc.addEventListener("click", (e) => {
  const t = e.target.closest?.("[data-join],[data-close]");
  if (t?.matches("[data-join]") && panel?.showModal && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
    e.preventDefault();
    opener = t;
    panel.showModal();
  } else if (t?.matches("[data-close]") || e.target === panel) panel.close();
});
panel?.addEventListener("close", () => opener?.focus({ preventScroll: true }));

/* ------------------------------------------------------- the fee helper */
$$("[data-fee]").forEach(wireFee);

/* ----------------------------------------------- "Ask us to call you" */
const form = $("#call form");
// On tablet and laptop the form always stands open: its title is no button there.
if (matchMedia("(min-width:700px)").matches) $("#call summary")?.setAttribute("tabindex", "-1");
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.dataset.busy) return;
  const button = $("button", form);
  const note = $("[data-note]", form);
  const say = (text, bad) => {
    note.hidden = !text;
    note.classList.toggle("bad", !!bad);
    $("[data-said]", note).textContent = text;
    $("a", note).hidden = bad !== "send";
  };
  $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));
  form.dataset.busy = "1";
  button.disabled = true;
  button.textContent = "Sending";
  let r = null;
  try {
    const res = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), headers: { Accept: "application/json" }, signal: AbortSignal.timeout?.(20000) });
    r = await res.json();
  } catch {
    /* no internet, or no answer in time */
  }
  delete form.dataset.busy;
  button.disabled = false;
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
    const bad = form.elements[r.field];
    bad.setAttribute("aria-invalid", "true");
    say(r.error, true);
    bad.focus();
  } else say(r?.error || note.dataset.failed, r?.error && !r.away ? true : "send");
});
form?.addEventListener("input", () => count("form_start"), { once: true });

/* --------------------------------- the green button at the top, once the big one is gone */
const acts = $(".v-acts");
if (acts && "IntersectionObserver" in window)
  new IntersectionObserver(([x]) => $(".v-top").classList.toggle("down", !x.isIntersecting && x.boundingClientRect.top < 0)).observe(acts);

/* ---------------------------------------------------- the first picture */
const stage = $("#stage");
const facts = JSON.parse($("#front-facts")?.textContent || "{}");
const listeners = [];
let live = null;
let waiting = null;
function openRoom(id) {
  const b = $(`#stage [data-room="${id}"], .v-rooms [data-room="${id}"]`);
  if (!b) return;
  if (!live) {
    waiting = id;
    return void wake();
  }
  $$(".v-rooms [data-room]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.room === id)));
  $$("[data-answer]").forEach((x) => x.classList.toggle("on", x.dataset.answer === id));
  const q = facts.rooms.find((x) => x.id === id);
  $("#v-say").textContent = `${q.q} ${q.a}`;
  listeners.forEach((fn) => fn(id));
}
let coming = null;
/** Loads the picture's file once. play: with the opening. */
function wake(play = false) {
  coming ??= import(stage.dataset.script).then(
    (m) => {
      live = m.start(stage, { rooms: facts.rooms.map((x) => x.id), facts, play: play && !waiting, calm, openRoom, onRoom: (fn) => listeners.push(fn) }) || {};
      const again = $(".v-again");
      if (again && live.again && !calm()) {
        again.hidden = false;
        again.onclick = () => live.again();
      }
      if (waiting) openRoom(waiting);
    },
    () => (coming = null),
  );
  return coming;
}
stage?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-room]");
  if (b) openRoom(b.dataset.room);
});
$(".v-rooms")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-room]");
  if (b) openRoom(b.dataset.room);
});
if (stage) {
  const today = new Date().toDateString();
  const play = !calm() && !root.classList.contains("still");
  if (play) store("localStorage", "vibha-opening", today);
  // After everything else, and never on a line that asks to save data: there a tap brings it.
  if (!navigator.connection?.saveData) {
    const go = () => (window.requestIdleCallback ? requestIdleCallback(() => wake(play), { timeout: 1200 }) : setTimeout(() => wake(play), 200));
    if (doc.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
  }
}

/* --------------------------------- private counts: no cookie, no name, and nothing for who asks not to be followed */
const n = navigator;
const optedOut = n.doNotTrack === "1" || n.doNotTrack === "yes" || window.doNotTrack === "1" || n.globalPrivacyControl === true;
let visit = store("sessionStorage", "vibha-visit");
if (!/^[a-z0-9]{8,32}$/.test(visit || "")) {
  visit = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => (b % 36).toString(36)).join("");
  store("sessionStorage", "vibha-visit", visit);
}
function count(event, detail) {
  // Only at the real address: the preview at /new-home is not counted.
  if (!root.dataset.live || optedOut) return;
  try {
    n.sendBeacon("/api/funnel", new Blob([JSON.stringify({ visit, event, path: "/", detail: detail ?? null, ref: event === "view" ? doc.referrer || null : null })], { type: "application/json" }));
  } catch {
    /* counting must never break the page */
  }
}
count("view");
doc.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href]");
  const href = a?.getAttribute("href") ?? "";
  if (href.startsWith("tel:")) count("cta", "call");
  else if (href.includes("wa.me/") && !a.matches("[data-join]")) count("cta", "whatsapp");
  else if (href === "/login") count("cta", "login");
}, true);
