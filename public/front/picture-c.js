/* eslint-disable @typescript-eslint/no-unused-vars -- drawing code: every hair and every dress takes the same arguments */
/**
 * The first case sheet: the picture of the first screen, version C.
 * The server has already drawn it at rest (src/components/front/picture-c.tsx);
 * this file, loaded after the page can be read, makes it live: the opening of
 * ten seconds, the seven rooms, the pen, and people who look at your finger.
 */
import { Cast as C } from "./people.js";
import { Scenes as Sc } from "./rooms.js";
import { Move as M, Pen as P } from "./pen.js";

/** V: { rooms, facts, play, calm(), openRoom(id), onRoom(fn) }. Returns { again() }. */
export function start(stage, V) {
  var BLUE = "#1f35e0", RED = "#d8412a";
  var FOCUS = { reception: 268, consulting: 690, discussion: 690, notice: 378, desk: 420, doctors: 450, online: 604 };
  Sc.board(V.facts);
  var wide = window.matchMedia("(min-width:1024px)"), order = V.rooms;
  var root = stage.querySelector(".c"), big = root.querySelector(".c-big"), sheet = root.querySelector(".c-sheet"), cards = {}, svgs = {}, seen = {}, now = "reception", show = null, busy = null;
  order.forEach(function (id) { cards[id] = root.querySelector('[data-card="' + id + '"]'); svgs[id] = cards[id].querySelector("svg.room"); });
  root.classList.add("live");
  /* on a phone six rooms are drawn after the first picture stands */
  function fill(id) { if (!svgs[id].firstChild) { svgs[id].innerHTML = Sc.markup(id); Sc.first(svgs[id], id); } }
  function fillAll() { order.forEach(fill); }

  /* the two lines the opening writes; everything else on the sheet simply stands there */
  var lines = { want: P.run(root.querySelector('[data-line="want"] .pen')), who: P.run(root.querySelector('[data-line="who"] .pen')) };
  function set(line, t) { lines[line].to(t); }

  /* ------------------------------------------------ where everything stands (laptop: a building) */
  function layout() {
    if (!wide.matches) { order.forEach(function (id, i) { cards[id].style.cssText = "--i:" + i; svgs[id].style.cssText = ""; cards[id].querySelector(".c-pic").style.height = ""; }); return; }
    var W = root.clientWidth, H = root.clientHeight, g = 12, top = ["desk", "doctors", "online"], bottom = ["reception", "consulting", "discussion", "notice"], up = top.indexOf(now) >= 0;
    var sw = Math.round(Math.max(236, Math.min(292, W * .29))), say = up ? 204 : W > 860 ? 146 : 178, big = Math.round(Math.max(H * .57, 372)), small = H - big - g, ow = Math.round(W * (W > 860 ? .485 : .5));
    root.style.setProperty("--sheet-w", sw + "px"); root.style.setProperty("--say-h", say + "px");
    var put = function (list, y, h, width, open) { var x = 0; list.forEach(function (id) { var w = id === now ? open : width, on = id === now, c = cards[id], ph = on ? h - say : h - 62; c.style.setProperty("--open-w", ow + "px"); c.style.width = w + "px"; c.style.height = h + "px"; c.style.transform = "translate(" + x + "px," + y + "px)"; c.querySelector(".c-pic").style.height = ph + "px";
      var s = Math.max(ph / 620, w / 900), sv = svgs[id].style, vw = 900 * s, vh = 620 * s; /* moved and sized by transform alone, so the page is never laid out again while a room opens */ sv.transform = "translate(" + Math.min(0, Math.max(w - vw, w / 2 - (on ? 450 : FOCUS[id]) * s)) + "px," + Math.min(0, Math.max(ph - vh, (ph - vh) * .12)) + "px) scale(" + s + ")"; x += w + g; }); };
    var tw = W - sw - g + 6;
    var uo = Math.min(ow, tw - 2 * g - 2 * 132);
    put(top, 0, up ? big : small, up ? (tw - uo - 2 * g) / 2 : (tw - 2 * g) / 3, uo);
    put(bottom, (up ? big : small) + g, up ? small : big, up ? (W - 3 * g) / 4 : (W - ow - 3 * g) / 3, ow);
    if (up) cards[now].style.setProperty("--open-w", uo + "px");
  }

  function mark() {
    var nx = null;
    order.forEach(function (id) { var c = cards[id], on = id === now; if (!on && !seen[id] && !nx) nx = id; c.classList.toggle("now", on); c.classList.toggle("seen", !!seen[id]); c.classList.remove("next"); c.querySelector(".c-tab").setAttribute("aria-pressed", String(on)); });
    if (nx) cards[nx].classList.add("next");
  }
  function open(id) { now = id; fill(id); mark(); layout(); }

  function visit(id) {
    if (busy) busy();
    open(id); seen[id] = 1;
    var svg = svgs[id];
    if (V.calm()) { Sc.last(svg, id); return; }
    Sc.first(svg, id);
    var fn = Sc.play(svg, id), stop = null, wait = setTimeout(function () {
      stop = M.tween(1500, fn, "line");
    }, wide.matches ? 520 : 180);
    busy = function () { clearTimeout(wait); if (stop) stop(); busy = null; };
  }
  V.onRoom(function (id) { finish(); visit(id); });

  /* ------------------------------------------------ the ten seconds */
  var parts = {}; ["one", "two", "cross", "fix", "hand", "rule"].forEach(function (k) { parts[k] = big.querySelector('[data-m="' + k + '"]'); });
  var bigsvg = big.querySelector("svg"), ink = null;
  function css(el, o) { for (var k in o) el.style[k] = o[k]; }
  function place() { // the big sheet lies over the lower part of the open rooms, faces stay free
    var W = root.clientWidth, w, x, y;
    if (wide.matches) { w = Math.min(560, W * .6); var h = root.clientHeight, b = Math.max(h * .57, 372), pic = b - (W > 860 ? 146 : 178); x = W * .2; y = h - b + pic * .64; if (y + w * .5455 > h + 40) y = h + 40 - w * .5455; }
    else if (window.innerWidth >= 700) { var bx = cards.reception.querySelector(".c-box"), l = bx.offsetLeft, bw = bx.offsetWidth; w = bw * .94; x = l + bw * .03; y = bw * .655 * .62; }
    else { w = W - 8; x = 4; y = 58 + W * .655 * .54; var see = window.innerHeight - 72 - stage.getBoundingClientRect().top - window.scrollY, over = y + w * .5455 - 14 - see; if (over > 0) { y -= over; if (y < 58 + W * .655 * .42) return { x: x, y: Math.max(20, y), w: w, h: w * .5455, dip: Math.min(150, over + 40) }; } }
    return { x: x, y: y, w: w, h: w * .5455 };
  }
  function rest() { // everything as it stays afterwards
    root.classList.remove("playing", "go"); css(big, { visibility: "hidden", opacity: 0 });
    var d = root.querySelector(".c-door"); d.style.visibility = "hidden";
    var dark = svgs.reception.querySelector("[data-dark]"); if (dark) dark.setAttribute("opacity", 0);
    order.forEach(function (id) { css(cards[id].querySelector(".c-tab"), { transform: "", opacity: "" }); css(cards[id], { opacity: "" }); }); root.querySelector(".c-line").style.transform = "";
    set("want", 1); set("who", 1); sheet.style.opacity = "";
    now = "reception"; seen = {}; mark(); layout(); Sc.last(svgs.reception, "reception"); seen.reception = 1;
    void root.offsetWidth; root.classList.add("go");
  }
  function finish() { if (!show) return; show.stop(); show = null; off(); rest(); fillAll(); }
  function off() { ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (e) { window.removeEventListener(e, finish, true); }); window.removeEventListener("scroll", finish); }

  /* the whole opening; `from` leaves out what the visitor has already seen (in milliseconds) */
  function opening(from0) {
    if (busy) busy(); if (show) { show.stop(); off(); }
    fillAll(); now = "reception"; seen = {}; root.classList.remove("go"); mark(); root.querySelectorAll(".next").forEach(function (n) { n.classList.remove("next"); }); layout(); root.classList.add("playing");
    Sc.first(svgs.reception, "reception"); Sc.first(svgs.consulting, "consulting"); Sc.first(svgs.discussion, "discussion");
    ink = { one: P.run(parts.one, bigsvg), two: P.run(parts.two, bigsvg), cross: P.run(parts.cross, bigsvg), fix: P.run(parts.fix, bigsvg) };
    ["want", "who"].forEach(function (l) { set(l, 0); });
    var t = show = M.line(), pl, door = root.querySelector(".c-door"), leafs = door.querySelectorAll("b"), sign = door.lastChild, dark = svgs.reception.querySelector("[data-dark]"), tabs = order.map(function (id) { return cards[id].querySelector(".c-tab"); }), first = tabs[0].getBoundingClientRect(), phone = !wide.matches, path = root.querySelector(".c-line"), upright = window.innerWidth >= 700 && phone;
    css(door, { visibility: "visible" }); leafs[0].style.transform = leafs[1].style.transform = "none"; sign.style.opacity = 1; dark.setAttribute("opacity", .86); css(big, { visibility: "hidden", opacity: 0 });
    var from = tabs.map(function (b) { var q = b.getBoundingClientRect(); return [first.left - q.left, first.top - q.top]; });
    var fan = function (i, k) { if (phone) css(tabs[i], { transform: "translate(" + from[i][0] * (1 - k) + "px," + from[i][1] * (1 - k) + "px)", opacity: i ? Math.min(1, k * 4) : 1 }); else if (i) cards[order[i]].style.opacity = k; };
    for (var i = 1; i < 7; i++) fan(i, 0);
    path.style.transform = upright ? "scaleY(0)" : "scaleX(0)";
    /* 1 to 2: the door opens, the lights go on, the cards fan out */
    t.add(900, 1600, function (k) { leafs[0].style.transform = "rotateY(" + -104 * k + "deg)"; leafs[1].style.transform = "rotateY(" + 104 * k + "deg)"; sign.style.opacity = Math.max(0, 1 - k * 3); }, "io").at(1600, function () { door.style.visibility = "hidden"; });
    t.add(1050, 1500, function (k) { dark.setAttribute("opacity", .86 * (1 - k)); });
    for (i = 1; i < 7; i++) (function (i) { t.add(1350 + i * 60, 1900 + i * 60, function (k) { fan(i, k); }, phone ? "back" : "out"); })(i);
    t.add(1400, 2100, function (k) { path.style.transform = upright ? "scaleY(" + k + ")" : "scaleX(" + k + ")"; });
    /* 2 to 4: the sheet, and the student's pen */
    var lay = function (k) { css(big, { transform: "translate(" + pl.x + "px," + (pl.y + (1 - k) * 60) + "px) rotate(" + (-1.4 - 3 * (1 - k)) + "deg)", opacity: Math.min(1, k * 2.5) }); };
    t.at(1950, function () { pl = place(); css(big, { visibility: "visible", width: pl.w + "px", height: pl.h + "px" }); lay(0); parts.hand.innerHTML = '<g transform="scale(.82)">' + P.hand(C.SK.c, "#1f35e0", "#fff", BLUE) + "</g>"; });
    t.add(1950, 2350, lay);
    var hold = function (p) { if (p) { parts.hand.style.visibility = "visible"; parts.hand.setAttribute("transform", "translate(" + p[0].toFixed(1) + "," + p[1].toFixed(1) + ")"); } };
    var enter = function (a, b, x, y) { t.add(a, b, function (k) { hold([x + (1 - k) * 190, y + (1 - k) * 130]); parts.hand.style.opacity = Math.min(1, k * 3); }); }, leave = function (a, b) { var at0; t.add(a, b, function (k) { if (!at0) at0 = parts.hand.getAttribute("transform").match(/[-\d.]+/g).map(Number); hold([at0[0] + k * 200, at0[1] + k * 130]); parts.hand.style.opacity = 1 - k; }, "soft"); t.at(b + 1, function () { parts.hand.style.visibility = "hidden"; }); };
    enter(2250, 2520, 24, 50);
    t.add(2520, 3260, function (k) { hold(ink.one.to(k)); }, "line").add(3320, 3820, function (k) { hold(ink.two.to(k)); }, "line");
    leave(3840, 4100);
    /* on a low screen the sheet steps down while the faces speak */
    var dip = function (k) { if (pl && pl.dip) css(big, { transform: "translate(" + pl.x + "px," + (pl.y + pl.dip * k) + "px) rotate(-1.4deg)" }); };
    t.add(4120, 4420, dip, "io").add(6020, 6320, function (k) { dip(1 - k); }, "io").add(7850, 8150, dip, "io").add(8700, 8740, function (k) { if (pl.dip) { pl.y += pl.dip; pl.dip = 0; } });
    /* 4 to 6: room 2. Nervous, the patient looks up, she listens */
    t.at(4000, function () { root.classList.add("go"); now = "consulting"; mark(); root.querySelectorAll(".next").forEach(function (n) { n.classList.remove("next"); }); layout(); });
    var a2, a3; t.add(4350, 5850, function (k) { a2 = a2 || Sc.play(svgs.consulting, "consulting"); a2(k); }, "line");
    /* 6 to 8: room 3. The psychiatrist's hand crosses out and writes */
    t.at(6000, function () { now = "discussion"; mark(); root.querySelectorAll(".next").forEach(function (n) { n.classList.remove("next"); }); layout(); parts.hand.innerHTML = '<g transform="scale(.82)">' + P.hand(C.SK.b, "#24306f", "#c9d2ff", RED) + "</g>"; });
    enter(6250, 6520, 44, 90);
    t.add(6520, 6860, function (k) { hold(ink.cross.to(k)); }, "soft");
    t.add(6860, 6990, function (k) { var p = [322 + (96 - 322) * k, 76 + (8 - 76) * k]; hold(p); }, "soft");
    t.add(6990, 7560, function (k) { hold(ink.fix.to(k)); }, "line");
    leave(7600, 7850);
    t.add(7650, 8700, function (k) { a3 = a3 || Sc.play(svgs.discussion, "discussion"); a3(k); }, "line");
    /* 8 to 10: the sheet goes to its place, first card again, still */
    t.add(8750, 9350, function (k) { var a = sheet.querySelector(".motto svg").getBoundingClientRect(), r = root.getBoundingClientRect(), s = 1 + (a.width / pl.w - 1) * k; css(big, { transform: "translate(" + (pl.x + (a.left - r.left - pl.x) * k) + "px," + (pl.y + (a.top - r.top - pl.y) * k) + "px) rotate(" + (-1.4 + k) + "deg) scale(" + s + ")", boxShadow: k > .6 ? "none" : "" }); }, "io");
    t.at(9350, function () { root.classList.remove("playing"); css(big, { visibility: "hidden", opacity: 0, boxShadow: "" }); now = "reception"; mark(); layout(); Sc.first(svgs.reception, "reception"); });
    t.add(9350, 9900, function (k) { set("want", Math.min(1, k * 2)); set("who", Math.max(0, k * 2 - 1)); }, "line");
    var a1; t.add(9400, 10300, function (k) { a1 = a1 || Sc.play(svgs.reception, "reception"); a1(k); }, "line");

    if (from0) t.seek(from0);
    setTimeout(function () { if (show !== t) return; ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (e) { window.addEventListener(e, finish, { capture: true, passive: true }); }); window.addEventListener("scroll", finish, { passive: true }); }, 60);
    t.play(function () { if (show !== t) return; show = null; off(); rest(); }, from0);
  }

  /* ------------------------------------------------ people look at the finger or the mouse */
  var want = null, raf = 0, base = {};
  function look() {
    raf = 0; var svg = svgs[now], room = Sc.ROOM[now], r = Sc.rigs(svg), box = svg.getBoundingClientRect(), k = 900 / box.width, moving = false;
    (room.look || room.eyes).forEach(function (w) {
      var g = r[w], m = g.el.getAttribute("transform").match(/[-\d.]+/g).map(Number), b = base[now + w] = base[now + w] || Object.assign({}, g.now), t = Object.assign({}, b);
      if (want) { var dx = (want.x - box.left) * k - m[0], dy = (want.y - box.top) * k - m[1], near = Math.abs(dx) < 88; if (room.look) { t = near ? C.pose("smile", { gx: Math.max(-5, Math.min(5, dx / 20)), gy: Math.max(-4, Math.min(5, dy / 50)) }) : C.pose("reading", { turn: b.turn * .8 }); } else { t.gx = Math.max(-7, Math.min(7, dx / 34)); t.gy = Math.max(-6, Math.min(7, dy / 34)); t.turn = Math.max(-.85, Math.min(.85, b.turn * .35 + dx / 420)); } }
      var c = {}, n = g.now, d = 0; for (var key in t) { c[key] = n[key] + (t[key] - n[key]) * .2; d = Math.max(d, Math.abs(t[key] - n[key])); }
      if (d > .06) { g.patch(c); moving = true; }
    });
    if (moving) raf = requestAnimationFrame(look);
  }
  function eyes(e) { if (show || busy && Date.now() - began < 2300 || V.calm()) return; want = e; if (!raf) raf = requestAnimationFrame(look); }
  var began = 0, back = 0;
  V.onRoom(function (id) { began = Date.now(); want = null; for (var k in base) if (k.indexOf(id) === 0) delete base[k]; });
  root.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { var p = e.target.closest(".now .c-pic"); eyes(p ? { x: e.clientX, y: e.clientY } : null); } });
  root.addEventListener("pointerleave", function () { eyes(null); });

  /* a swipe goes to the next room; a tap makes them look at you */
  var sx = 0, sy = 0, st = 0;
  root.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); });
  root.addEventListener("pointerup", function (e) {
    if (!e.target.closest(".c-pic,.c-say") || e.pointerType === "mouse") return; var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 || Math.abs(dx) / Math.max(1, Date.now() - st) > .4 && Math.abs(dx) > 18) { var i = order.indexOf(now) + (dx < 0 ? 1 : -1); if (order[i]) V.openRoom(order[i]); }
    else if (e.target.closest(".c-pic")) { eyes({ x: e.clientX, y: e.clientY }); clearTimeout(back); back = setTimeout(function () { eyes(null); }, 1400); }
  });
  var rs, lastW = innerWidth; window.addEventListener("resize", function () { if (innerWidth === lastW && !wide.matches) return; lastW = innerWidth; clearTimeout(rs); rs = setTimeout(function () { if (show) finish(); root.classList.remove("go"); layout(); void root.offsetWidth; root.classList.add("go"); }, 80); });

  /* ------------------------------------------------ start */
  fillAll();
  if (!V.play) { rest(); return { again: opening }; }
  /* The door was opened by the page's own style while this file was on its way: go on from there. */
  var early = Math.max(0, 1750 - performance.now());
  mark(); layout(); Sc.last(svgs.reception, "reception");
  setTimeout(function () { if (scrollY < 40 && !document.hidden) opening(1940); else rest(); }, early);
  return { again: opening };
}
