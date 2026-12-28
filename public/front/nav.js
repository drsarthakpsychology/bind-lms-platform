/**
 * Finding the way, on every public page: the menu and the search. Every link
 * works without it. The menu closes with the button, Escape, a tap beside it
 * and the Back key of the phone, and the focus goes back to where it was.
 */
import { find, ready } from "./find.js";

const doc = document;
const $ = (s, el = doc) => el.querySelector(s);
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
const make = (tag, text = "", className = "") => Object.assign(doc.createElement(tag), { textContent: text, className });
const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);

/* ------------------------------------------- one way to open and shut a sheet */
// A page loaded again never thinks that a sheet is still open.
if (history.state?.sheet) history.replaceState(null, "");
let open = null;
function openSheet(dialog, opener) {
  if (open) return;
  history.pushState({ sheet: dialog.id }, "");
  open = { dialog, opener };
  dialog.showModal();
}
function shutSheet() {
  open?.dialog.close();
}
function closed(dialog) {
  if (open?.dialog !== dialog) return;
  const { opener } = open;
  open = null;
  if (history.state?.sheet === dialog.id) history.back();
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}
addEventListener("popstate", () => {
  if (open && history.state?.sheet !== open.dialog.id) shutSheet();
});
/** Everything is wired once. In the app's own pages (policies, self-checks) React puts in a new menu when the page changes: it is wired when it opens. */
const wired = new WeakSet();
const fresh = (list) => list.filter((x) => !wired.has(x) && wired.add(x));
const wireSheets = () => fresh($$("#menu")).forEach((d) => {
  d.addEventListener("close", () => closed(d));
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-shut]")) return shutSheet();
    // A link in a sheet takes the place of the sheet: Back then leads to where one was.
    const a = e.target.closest("a[href]");
    if (!a || a.target || !plainClick(e) || !/^https?:$/.test(a.protocol)) return;
    e.preventDefault();
    const same = a.pathname === location.pathname && a.hash;
    if (!same) return location.replace(a.href);
    const to = $(a.hash);
    open.opener = null;
    shutSheet();
    // After the step back in the history, so that the browser does not scroll twice.
    setTimeout(() => {
      history.pushState(null, "", a.hash);
      dispatchEvent(new Event("hashchange"));
      to?.scrollIntoView();
      to?.querySelector("h1,h2,h3,input")?.focus?.({ preventScroll: true });
    }, 60);
  });
});
wireSheets();

/* ------------------------------------------------------------- the questions */
const fold = (x, isOpen) => {
  const d = make("details", "", "q");
  d.open = isOpen;
  const div = make("div");
  div.append(make("p", x.a));
  if (x.go) div.append(Object.assign(make("a", x.go.label), { href: x.go.href }));
  d.append(make("summary", x.q), div);
  return d;
};
/** What is written on the page itself: enough when the list cannot be loaded. */
const onPage = () => $$(".q[id]").map((d) => {
  const a = $("a", d);
  return { id: d.id.slice(2), q: $("summary", d).textContent, a: $("p", d).textContent, say: d.dataset.say, go: a && { href: a.getAttribute("href"), label: a.textContent } };
});
let list = null;
let coming = null;
/** Loaded once, when the page is quiet. From then on typing asks nobody. */
const load = () => (coming ??= fetch("/api/front/questions").then((r) => (r.ok ? r.json() : Promise.reject())).then((x) => (list = ready(x)), () => { coming = null; }));
const lists = () => list ?? (list = null, ready(onPage()));
const quiet = window.requestIdleCallback ?? ((f) => setTimeout(f, 1500));
if ($("[data-ask]")) addEventListener("load", () => navigator.connection?.saveData || quiet(load), { once: true });

const wireFind = () => fresh($$("[data-find]")).forEach((box) => {
  const input = $("input", box);
  const found = $("[data-found]", box);
  const count = $("[data-count]", box);
  const rest = $("[data-rest]", box.closest("[data-ask],dialog"));
  let last = "";
  let wait = 0;
  const show = () => {
    const typed = input.value.trim();
    if (typed === last) return;
    last = typed;
    const busy = typed.length > 1;
    found.hidden = !busy;
    if (rest) rest.hidden = busy;
    if (!busy) return void (count.textContent = "");
    // Nothing to search in yet: say so, instead of "no answer".
    if (!list && coming && !$(".q[id]")) return found.replaceChildren(make("p", "One moment", "s-wait"));
    const got = find(lists(), typed);
    const ask = make("div", "", "s-kavya");
    const to = Object.assign(make("a", "Ask Kavya", "btn btn-line"), { href: box.dataset.wa + encodeURIComponent(typed), target: "_blank", rel: "noopener" });
    ask.append(make("p", got.length ? "Not what you meant?" : "We have no answer to this here yet."), to);
    found.replaceChildren(...got.map((x, i) => fold(x, i === 0)), ask);
    clearTimeout(wait);
    // Said once when the typing stops, not after every letter.
    wait = setTimeout(() => (count.textContent = got.length ? `${got.length} ${got.length === 1 ? "answer" : "answers"}. First: ${got[0].q}` : "No answer. You can ask Kavya."), 700);
  };
  input.addEventListener("input", show);
  // An answer that leads to a place on this page: end the search, or that place stays hidden.
  found.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!rest || !a || a.pathname !== location.pathname || !a.hash || box.closest("dialog")) return;
    input.value = "";
    show();
  });
  input.addEventListener("focus", () => load().then(() => { if (last) { last = ""; show(); } }), { once: true });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && input.value) { e.preventDefault(); e.stopPropagation(); input.value = ""; show(); }
    // On to the first answer (this also shuts the keyboard of the phone).
    if (e.key === "Enter") { show(); ((found.hidden ? null : $("summary,a", found)) ?? input).focus(); if (found.hidden) input.blur(); }
  });
  show();
});
wireFind();

/* ------------------------------------------------------------------ the menu */
doc.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-menu]");
  const menu = b && $("#menu");
  if (!b || !menu?.showModal || !plainClick(e)) return;
  e.preventDefault();
  wireSheets();
  wireFind();
  load();
  openSheet(menu, b);
  if (b.dataset.menu === "find") $("input", menu).focus();
});
doc.addEventListener("keydown", (e) => {
  if (e.key === " " && e.target.matches?.("[data-menu]")) { e.preventDefault(); e.target.click(); }
});
