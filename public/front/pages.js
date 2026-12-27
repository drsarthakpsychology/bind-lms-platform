/**
 * The script of the pages around the homepage. Every page is complete without
 * it: all words and links are there, and the green buttons open WhatsApp.
 * It adds the panel "How do you want to join?", the fee helper, the message to
 * the college, the small games of the free page and the private step counts.
 */
import { wireFee } from "./fee.js";
import "./nav.js";

const doc = document;
const root = doc.documentElement;
const $ = (s, el = doc) => el.querySelector(s);
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
const make = (tag, text, className) => Object.assign(doc.createElement(tag), { textContent: text, className: className ?? "" });
const button = (text, press, className) => Object.assign(make("button", text, className), { type: "button", onclick: press });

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

/* the green button at the top, once the first part is gone */
const first = $(".p-head");
if (first && "IntersectionObserver" in window)
  new IntersectionObserver(([x]) => $(".v-top").classList.toggle("down", !x.isIntersecting && x.boundingClientRect.top < 0)).observe(first);

$$("[data-fee]").forEach(wireFee);
// The picture at the top gets a little depth, after everything else.
addEventListener("load", () => setTimeout(() => import("./scenes/scene.js").then((m) => m.scenes()).catch(() => {}), 300));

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

/* ------------------------------------------------------------- the games */
$$("[data-quiz]").forEach((box) => {
  const rounds = JSON.parse(box.dataset.quiz);
  const body = $("[data-body]", box);
  const why = $("[data-why]", box);
  let at = 0;
  let right = 0;
  const top = () => {
    $("[data-at]", box).textContent = at < rounds.length ? `Question ${at + 1} of ${rounds.length}` : "Done";
    $("[data-score]", box).textContent = `${right} right`;
  };
  function ask(focus) {
    top();
    why.replaceChildren();
    const r = rounds[at];
    if (!r) {
      body.replaceChildren(make("p", `${right} of ${rounds.length} right`, "p-big"));
      const again = button("Play again", () => { at = right = 0; ask(true); }, "btn btn-line");
      why.append(again);
      again.focus();
      return;
    }
    const opts = make("div", "", "p-opts");
    r.options.forEach((o, i) => opts.append(button(o, () => {
      if (i === r.a) right++;
      [...opts.children].forEach((b, j) => {
        b.disabled = true;
        if (j === r.a) b.dataset.is = "right";
        else if (j === i) b.dataset.is = "wrong";
      });
      top();
      const p = make("p", "");
      p.append(make("b", i === r.a ? (r.why ? "Yes. " : "Yes.") : r.why ? "Not quite. " : `It is ${r.options[r.a].toLowerCase()}.`), r.why ?? "");
      const next = button(at + 1 < rounds.length ? "Next question" : "See my score", () => { at++; ask(true); }, "btn btn-line");
      why.append(p, next);
      next.focus({ preventScroll: true });
    })));
    const q = make("p", r.q, "p-ask");
    q.tabIndex = -1;
    body.replaceChildren(q, opts);
    if (focus) q.focus({ preventScroll: true });
  }
  ask();
});

const shuffled = (xs) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
$$("[data-match]").forEach((box) => {
  const all = JSON.parse(box.dataset.match);
  const sides = $$("[data-side]", box);
  const why = $("[data-why]", box);
  const size = sides[0].children.length;
  let pick = null;
  let done = 0;
  let mistakes = 0;
  let busy = false;
  const mark = (b, is) => {
    if (is) b.dataset.is = is;
    else delete b.dataset.is;
    b.setAttribute("aria-pressed", is === "picked");
    b.disabled = is === "done";
  };
  function deal() {
    const pairs = shuffled(all).slice(0, size);
    let order = shuffled(pairs.keys());
    // Never leave a meaning right beside its own sign.
    if (order.some((id, row) => id === row)) order = order.map((_, row) => order[(row + 1) % size]);
    sides[0].replaceChildren(...pairs.map((p, i) => tile(p.term, i)));
    sides[1].replaceChildren(...order.map((i) => tile(pairs[i].meaning, i)));
    done = mistakes = 0;
    pick = null;
    why.replaceChildren();
    $("[data-score]", box).textContent = `0 of ${size}`;
  }
  const tile = (text, id) => {
    const b = button(text);
    b.dataset.id = id;
    return b;
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (!b || busy) return;
    if (!pick || pick.parentElement === b.parentElement) {
      const same = pick === b;
      if (pick) mark(pick);
      pick = same ? null : b;
      if (pick) mark(b, "picked");
      return;
    }
    const other = pick;
    pick = null;
    if (other.dataset.id === b.dataset.id) {
      mark(b, "done");
      mark(other, "done");
      done++;
      $("[data-score]", box).textContent = `${done} of ${size}`;
      if (done < size) return;
      const p = make("p", "");
      p.append(make("b", `All matched, with ${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}.`));
      why.replaceChildren(p, button("Play again", deal, "btn btn-line"));
      return;
    }
    mistakes++;
    busy = true;
    mark(b, "miss");
    mark(other, "miss");
    why.replaceChildren(make("p", "Not a match. Try again.", "sr"));
    setTimeout(() => { mark(b); mark(other); busy = false; why.replaceChildren(); }, 800);
  });
});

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
doc.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href]");
  const href = a?.getAttribute("href") ?? "";
  if (/^tel:\+/.test(href)) count("cta", "call");
  else if (href.includes("wa.me/9") && !a.matches("[data-join]")) count("cta", "whatsapp");
  else if (href === "/login") count("cta", "login");
}, true);
