/* eslint-disable @typescript-eslint/no-unused-vars -- drawing code: every hair and every dress takes the same arguments */
/* Movement and handwriting, shared by B and C.
   Move.line()            a timeline that is only a function of time: add(from, to, fn, ease), at(time, fn), seek(ms), play(), stop()
   Move.tween(ms, fn)     one movement, returns a stop function
   Pen.write(text, opt)   handwriting made of real strokes; Pen.run(g) gives {to(0..1), tip} */
import { Cast } from "./people.js";

var E = {
  out: function (t) { return 1 - Math.pow(1 - t, 4); }, io: function (t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }, soft: function (t) { return t * t * (3 - 2 * t); }, line: function (t) { return t; },
  back: function (t) { var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
};
function line() {
  var tr = [], raf = 0, now = 0, end = 0, done = null, api = {
    add: function (a, b, fn, e) { tr.push({ a: a, b: b, fn: fn, e: E[e || "out"], s: 0 }); end = Math.max(end, b); return api; },
    at: function (a, fn) { tr.push({ a: a, b: a, fn: fn, s: 0 }); end = Math.max(end, a); return api; },
    seek: function (t) { now = t; tr.sort(function (x, y) { return x.a - y.a; }); tr.forEach(function (k) { if (t < k.a || k.s === 2) return; if (k.a === k.b) { k.s = 2; k.fn(); return; } var p = Math.min(1, (t - k.a) / (k.b - k.a)); k.s = p === 1 ? 2 : 1; k.fn(k.e(p)); }); },
    play: function (fn, from) { done = fn; var t0 = performance.now(), last = t0; now = from || 0; (function f(t) { now += Math.min(60, Math.max(0, t - last)); last = t; api.seek(now); if (now < end) raf = requestAnimationFrame(f); else if (done) done(); })(t0); },
    stop: function () { cancelAnimationFrame(raf); }, get end() { return end; }
  }; return api;
}
function tween(ms, fn, e, then) { var raf, t0 = null, ez = E[e || "out"]; raf = requestAnimationFrame(function f(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms); fn(ez(p)); if (p < 1) raf = requestAnimationFrame(f); else if (then) then(); }); return function () { cancelAnimationFrame(raf); }; }
export const Move = { line: line, tween: tween, ease: E };

/* our own handwriting: every letter is one or two pen strokes, base line at 0 */
var G = { a: ["M21,-19C17,-27 2,-26 2,-11C2,3 17,3 21,-14L21.5,-23C21,-8 21,2 28,-2", 27], b: ["M4,-50C3,-30 4,-16 4,-2M4,-12C6,-26 24,-27 24,-12C24,3 8,3 4,-5", 28], c: ["M21,-19C15,-27 2,-24 2,-11C2,3 16,3 23,-5", 23], d: ["M21,-18C17,-27 2,-26 2,-11C2,3 17,3 21,-12L22.5,-50C21,-28 19,2 28,-2", 28], e: ["M3,-12C12,-11 21,-14 19,-20C16,-27 2,-25 2,-11C2,3 16,3 23,-5", 23], f: ["M20,-45C14,-54 8,-48 8,-38L8,0M0,-24L18,-26", 18], g: ["M21,-19C17,-27 2,-26 2,-11C2,2 17,2 21,-14L22,-23L21,8C20,22 5,21 2,13", 27], h: ["M4,-50C3,-30 4,-14 4,0M4,-12C8,-26 21,-27 21,-14L21,-5C21,1 24,1 28,-2", 28], i: ["M4,-23C3,-12 3,2 11,-2M5,-36L5.6,-35", 12], k: ["M4,-50C3,-30 4,-14 4,0M20,-25L5,-11L21,0", 23], l: ["M4,-50C3,-24 2,3 11,-2", 12], m: ["M4,-23L4,0M4,-13C7,-26 17,-27 17,-14L17,0M17,-13C20,-26 31,-27 31,-14L31,-5C31,1 34,1 38,-2", 38], n: ["M4,-23L4,0M4,-12C8,-26 21,-27 21,-14L21,-5C21,1 24,1 28,-2", 28], o: ["M13,-24C1,-26 -1,0 12,0C25,0 25,-23 12,-24", 26], p: ["M4,-23C5,-8 4,6 4,20M4,-13C7,-27 24,-26 24,-12C24,3 8,3 4,-5", 28], r: ["M4,-23L4,0M4,-12C6,-21 12,-26 19,-23", 20], s: ["M18,-20C13,-27 2,-25 4,-17C6,-11 19,-13 18,-5C17,3 4,2 1,-5", 22], t: ["M8,-42C7,-24 5,3 18,-3M0,-25L17,-27", 18], u: ["M4,-23L4,-9C4,3 17,3 20,-9L20.5,-23C20,-6 21,2 27,-2", 28], x: ["M3,-23C10,-20 14,-2 22,0M20,-23C13,-18 8,-4 1,0", 24], y: ["M4,-23L4,-12C4,1 17,1 20,-10M21,-23L20,8C19,22 5,21 2,13", 26], I: ["M7,-49C6,-30 6,-16 6,0", 15], M: ["M3,0L7,-48L20,-16L34,-48L37,0", 43], A: ["M2,0L17,-49L32,0M8,-17L27,-19", 36], O: ["M22,-49C-3,-51 -4,1 20,1C44,1 42,-46 20,-49", 45], ".": ["M4,-1L4.8,0", 10], " ": ["", 14] };
function write(text, o) {
  o = o || {}; var x = 0, s = o.size || 1, out = "", n = 0;
  for (var i = 0; i < text.length; i++) { var g = G[text[i]]; if (!g) continue; var j = Math.sin(i * 12.9 + text.length) * 1.4, r = Math.sin(i * 7.3) * 1.6;
    g[0].split(/(?=M)/).forEach(function (d) { if (d) out += '<path d="' + d + '" transform="translate(' + x.toFixed(1) + "," + j.toFixed(1) + ") rotate(" + r.toFixed(1) + ') skewX(-7)"/>'; }); x += g[1]; }
  return { w: x * s, svg: '<g class="pen" transform="translate(' + (o.x || 0) + "," + (o.y || 0) + ") rotate(" + (o.r || 0) + ") scale(" + s + ')" fill="none" stroke="' + (o.color || "#1f35e0") + '" stroke-width="' + (o.w || 4.6) / s + '" stroke-linecap="round" stroke-linejoin="round">' + out + "</g>" };
}
function run(g, root) {
  var ps = [].slice.call(g.querySelectorAll("path")), ls = ps.map(function (p) { return p.getTotalLength() + .1; }), gap = 9, sum = ls.reduce(function (a, b) { return a + b + gap; }, 0);
  ps.forEach(function (p, i) { p.setAttribute("stroke-dasharray", ls[i] + " " + (ls[i] + 20)); });
  function to(t) { var left = t * sum, tip = null; ps.forEach(function (p, i) { var k = Math.max(0, Math.min(1, left / ls[i])); if (t >= 1) k = 1; p.style.visibility = k > 0 ? "visible" : "hidden"; p.setAttribute("stroke-dashoffset", ls[i] * (1 - k)); if (left > 0 || i === 0) tip = [p, k * ls[i]]; left -= ls[i] + gap; });
    if (!root || !tip) return null; var q = tip[0].getPointAtLength(tip[1]), a = tip[0].getCTM(), b = root.getCTM ? root.getCTM() : null; if (!a || !b) return null; var m = b.inverse().multiply(a); return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]; }
  to(0); return { to: to, length: sum };
}
/* a writing hand; its pen point is at 0,0 */
function hand(sk, sleeve, cuff, ink) { var C = Cast; return '<g transform="rotate(24) scale(-1,1) translate(-93,-30)"><path d="M-240,-37H-20V37H-240Z" fill="' + sleeve + '" stroke="#10131f" stroke-width="5"/>' + C.hand("pen", sk, -118).split("#1f35e0").join(ink).replace('fill="#10131f"/><path d="M96', 'fill="' + ink + '"/><path d="M96') + '<path d="M-26,-30h22v60h-22z" fill="' + cuff + '" stroke="#10131f" stroke-width="5" stroke-linejoin="round"/></g>'; }
export const Pen = { write: write, run: run, hand: hand };
