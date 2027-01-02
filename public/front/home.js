/**
 * What moves on the homepage. The movements themselves stand in
 * src/components/front/styles/home.ts; without this script the page is whole.
 * It says which steps of the session are read, which group lights up, whether one
 * reads on or goes back (the floating buttons), and, for browsers without
 * scroll timelines, how far each part has come (--p).
 */
const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const door = $(".h-door");
const form = $("#call form");
const top = $(".s-top");
const own = CSS.supports("(animation-timeline:view()) and (animation-range:entry)");
const still = matchMedia("(prefers-reduced-motion:reduce)");

const near = new Set();
let last = scrollY;
let asked = 0;
let rest = 0;

/** 0 to 1: a part that stands still, from its first to its last moment; any other, from entering to leaving. */
function way(el) {
  const r = el.getBoundingClientRect();
  const p = el.dataset.see === "pin" ? -r.top / (r.height - innerHeight || 1) : (innerHeight - r.top) / (innerHeight + r.height);
  return Math.min(1, Math.max(0, p));
}
/** The floating buttons never lie on the form. */
function onForm() {
  const r = form && !form.hidden && form.getBoundingClientRect();
  return r && r.top < innerHeight && r.bottom > innerHeight - 90;
}
const away = (yes) => root.classList.toggle("h-away", yes);

function draw() {
  asked = 0;
  if (!own && !still.matches) for (const el of near) el.style.setProperty("--p", way(el).toFixed(4));
  const y = scrollY;
  // The dark picture has become light: from here the top of a laptop has its own white ground.
  if (door) top.classList.toggle("s-white", door.getBoundingClientRect().bottom < innerHeight * 1.24 - (door.offsetHeight < innerHeight * 1.2 ? innerHeight : 0));
  if (onForm()) away(true);
  else if (y < 80 || y < last - 6) away(false);
  else if (y > last + 6) away(true);
  if (Math.abs(y - last) > 6) last = y;
  clearTimeout(rest);
  // Stops at the very end, under the last words: the buttons are there again.
  rest = setTimeout(() => { if (scrollY + innerHeight > root.scrollHeight - 40) away(false); }, 400);
}
const ask = () => { asked ||= requestAnimationFrame(draw); };

if (!own && !still.matches) {
  root.classList.add("h-p");
  const io = new IntersectionObserver((all) => {
    for (const x of all) {
      if (x.isIntersecting) near.add(x.target);
      else { near.delete(x.target); x.target.style.setProperty("--p", way(x.target)); }
    }
    ask();
  }, { rootMargin: "20% 0px" });
  $$("[data-see]").forEach((el) => io.observe(el));
}

const lit = new IntersectionObserver((all) => all.forEach((x) => x.target.classList.toggle("h-lit1", x.isIntersecting)), { rootMargin: "-46% 0px -53.9% 0px" });
$$(".h-learn li").forEach((el) => lit.observe(el));

// A step is on from the moment it passes the lower part of the window, and stays on above it.
const read = new IntersectionObserver((all) => all.forEach((x) => x.target.classList.toggle("h-on", x.isIntersecting || x.boundingClientRect.top < 0)), { rootMargin: "0px 0px -38% 0px" });
$$(".h-session li").forEach((el) => read.observe(el));

addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);
draw();
