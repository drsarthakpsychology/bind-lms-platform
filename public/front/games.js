/** The small games of the free page. Loaded by site.js only where a game stands; the first question is on the page without it. */
const doc = document;
const $ = (s, el = doc) => el.querySelector(s);
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
const make = (tag, text, className) => Object.assign(doc.createElement(tag), { textContent: text, className: className ?? "" });
const button = (text, press, className) => Object.assign(make("button", text, className), { type: "button", onclick: press });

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
