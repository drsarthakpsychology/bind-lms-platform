/**
 * Finding the way, on every public page: the menu, the search, the row of
 * topics on the homepage and the places of the picture. Every link works
 * without it. Sheets close with the button, Escape, a tap beside them and the
 * Back key of the phone.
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
/** modal: the page behind stands still. Not modal: a panel beside the picture. */
export function openSheet(dialog, { modal = true, onShut, opener = doc.activeElement } = {}) {
  if (open?.dialog === dialog) return;
  const replace = !!open;
  if (open) {
    const old = open;
    open = null;
    old.dialog.close();
    old.onShut?.(true);
  }
  history[replace ? "replaceState" : "pushState"]({ sheet: dialog.id }, "");
  open = { dialog, onShut, opener };
  if (modal) dialog.showModal();
  else dialog.show();
}
export function shutSheet() {
  open?.dialog.close();
}
function closed(dialog) {
  if (open?.dialog !== dialog) return;
  const { opener, onShut } = open;
  open = null;
  if (history.state?.sheet === dialog.id) history.back();
  onShut?.();
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}
addEventListener("popstate", () => {
  if (open && history.state?.sheet !== open.dialog.id) shutSheet();
});
/** Everything is wired once. In the app's own pages (policies, self-checks) React puts in a new menu when the page changes: it is wired when it opens. */
const wired = new WeakSet();
const fresh = (list) => list.filter((x) => !wired.has(x) && wired.add(x));
const wireSheets = () => fresh($$("#menu,#place")).forEach((d) => {
  d.addEventListener("close", () => closed(d));
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-shut]")) return shutSheet();
    // A link in a sheet takes the place of the sheet: Back then leads to where one was.
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.matches("[data-join]") || !plainClick(e) || !/^https?:$/.test(a.protocol)) return;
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
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && open && !open.dialog.matches(":modal") && !$("dialog:modal")) shutSheet();
});

/* ------------------------------------------------------------- the questions */
const fold = (x, isOpen) => {
  const d = make("details", "", "n-q");
  d.open = isOpen;
  const div = make("div");
  div.append(make("p", x.a));
  if (x.go) div.append(Object.assign(make("a", x.go.label), { href: x.go.href }));
  d.append(make("summary", x.q), div);
  return d;
};
/** What is written on the page itself: enough when the list cannot be loaded. */
const onPage = () => $$(".n-q[id]").map((d) => {
  const a = $("a", d);
  return { id: d.id.slice(2), q: $("summary", d).textContent, a: $("p", d).textContent, say: d.dataset.say, go: a && { href: a.getAttribute("href"), label: a.textContent } };
});
let list = null;
let coming = null;
/** Loaded once, when the page is quiet. From then on typing asks nobody. */
const load = () => (coming ??= fetch("/api/front/questions").then((r) => (r.ok ? r.json() : Promise.reject())).then((x) => (list = ready(x)), () => { coming = null; }));
const lists = () => list ?? (list = null, ready(onPage()));
const quiet = window.requestIdleCallback ?? ((f) => setTimeout(f, 1500));
if ($("[data-ask],#place")) addEventListener("load", () => navigator.connection?.saveData || quiet(load), { once: true });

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
    if (!list && coming && !$(".n-q[id]")) return found.replaceChildren(make("p", "One moment", "n-wait"));
    const got = find(lists(), typed);
    const ask = make("div", "", "n-kavya");
    const to = Object.assign(make("a", "Ask Kavya", "btn btn-lime"), { href: box.dataset.wa + encodeURIComponent(typed), target: "_blank", rel: "noopener" });
    if (!got.length) ask.append(Object.assign(make("img"), { src: "/front/scenes/objects/bubbles.webp", alt: "", width: 72, height: 72 }));
    ask.append(make("p", got.length ? "Not what you meant?" : "We have no answer to this here yet."), to);
    found.replaceChildren(...got.map((x, i) => fold(x, i === 0)), ask);
    clearTimeout(wait);
    // Said once when the typing stops, not after every letter.
    wait = setTimeout(() => (count.textContent = got.length ? `${got.length} ${got.length === 1 ? "answer" : "answers"}. First: ${got[0].q}` : "No answer. You can ask Kavya."), 700);
  };
  input.addEventListener("input", show);
  input.addEventListener("focus", () => load().then(() => { if (last) { last = ""; show(); } }), { once: true });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && input.value) { e.preventDefault(); e.stopPropagation(); input.value = ""; show(); }
    if (e.key === "Enter") input.blur();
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
  openSheet(menu, { opener: b });
});
doc.addEventListener("keydown", (e) => {
  if (e.key === " " && e.target.matches?.("[data-menu]")) { e.preventDefault(); e.target.click(); }
});

/* ------------------------------------------------------ the places of the picture */
/**
 * places.open(id, {opener, from})  opens the information of a place: a sheet on a phone, a panel over the words, beside the picture, on a laptop
 * places.on(fn)    fn(id) when a place opens, fn(null) when it shuts
 */
const place = $("#place");
const told = [];
let at = null;
const tell = (id) => told.forEach((fn) => fn(id));
export const places = {
  list: $$("template[data-place]").map((t) => t.dataset.place),
  on: (fn) => told.push(fn),
  shut: shutSheet,
  /** from: "city" when a building was tapped; opener: what gets the focus back. */
  open(id, { opener, from } = {}) {
    const t = $(`template[data-place="${CSS.escape(id)}"]`);
    if (!place || !t) return false;
    const body = $("[data-body]", place);
    body.replaceChildren(t.content.cloneNode(true));
    const title = $("h2", body);
    title.id = "place-title";
    const room = $("[data-ids]", body);
    for (const q of room.dataset.ids.split(" ").filter(Boolean)) {
      const d = $(`#q-${q}`)?.cloneNode(true);
      if (!d) continue;
      d.removeAttribute("id");
      d.open = false;
      room.append(d);
    }
    place.scrollTop = 0;
    // The sheet leaves the city in sight: on a phone and a tablet it stands below it.
    const wide = matchMedia("(min-width:1024px)").matches;
    const city = $("#stage");
    if (city && !(from === "city" && wide)) scrollTo({ top: wide ? 0 : Math.max(0, city.getBoundingClientRect().top + scrollY - (innerWidth < 700 ? 0 : 72)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (open?.dialog !== place) openSheet(place, { modal: !wide, opener, onShut: () => { at = null; tell(null); } });
    title.focus({ preventScroll: true });
    at = id;
    tell(id);
    return true;
  },
  get now() { return at; },
};
/* --------------------------------------------- the row of topics on the homepage */
const chips = $("[data-chips]");
if (chips) {
  const links = $$('a[href^="#"]:not([data-menu])', chips);
  const parts = links.map((a) => $(a.hash));
  // The parts in the order of the page, not of the row.
  const order = parts.map((p, i) => ({ p, i })).filter((x) => x.p);
  let now = -1;
  let due = false;
  const look = () => {
    due = false;
    const line = chips.getBoundingClientRect().bottom + innerHeight * 0.22;
    let best = -1;
    let top = -Infinity;
    for (const { p, i } of order) {
      const y = p.getBoundingClientRect().top;
      if (y <= line && y > top) [top, best] = [y, i];
    }
    // While the city is in sight nothing is marked, except the place that is open.
    if (places.now) best = links.findIndex((a) => a.dataset.to === places.now);
    else if (chips.getBoundingClientRect().top > parseFloat(getComputedStyle(chips).top) + 2) best = -1;
    if (best === now) return;
    links[now]?.removeAttribute("aria-current");
    now = best;
    const a = links[now];
    if (!a) return void chips.scrollTo({ left: 0 });
    a.setAttribute("aria-current", "true");
    chips.scrollTo({ left: a.offsetLeft - (chips.clientWidth - a.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // While the city is in sight, a tap flies there and opens the information.
  chips.addEventListener("click", (e) => {
    const a = e.target.closest("[data-to]");
    const city = $("#stage")?.getBoundingClientRect();
    if (!a || !city || !plainClick(e) || city.bottom < innerHeight * 0.25) return;
    if (places.open(a.dataset.to, { opener: a })) e.preventDefault();
  });
  addEventListener("scroll", () => { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true });
  requestAnimationFrame(look);
  places.on(look);
}

// A link such as /#place-fees opens the place at once.
const fromLink = () => {
  const id = location.hash.match(/^#place-([a-z]+)$/)?.[1];
  if (!id) return;
  history.replaceState(null, "", location.pathname + location.search);
  places.open(id);
};
fromLink();
addEventListener("hashchange", fromLink);
