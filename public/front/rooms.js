/* The seven rooms, drawn once, used by B and C. A room is 900 x 620.
   Scenes.markup(id)  the drawing: layers data-l = 0 wall, 1 people, 2 table and things in front, and the dark (data-dark)
   Scenes.play(svg, id)  a function of 0..1 that changes the faces once; Scenes.first / Scenes.last set them at once */
import { Cast } from "./people.js";

var C = Cast, INK = C.INK, S = C.S, L = C.L, W = 900, H = 620;
function R(x, y, w, h, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"/>'; }
function RS(x, y, w, h, f, r, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 5) + '" stroke-linejoin="round"/>'; }
/* what stands in a drawing can come from the facts: always plain text, never markup */
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
function T(x, y, s, t, f, a) { return '<text x="' + x + '" y="' + y + '" font-family="Bricolage,sans-serif" font-weight="800" font-size="' + s + '" letter-spacing="' + -s * .035 + '" fill="' + (f || INK) + '" text-anchor="' + (a || "middle") + '">' + esc(t) + "</text>"; }
function wall(c, low, y) { return R(-60, -60, W + 120, H + 120, c) + R(-60, y || 400, W + 120, 320, low) + R(-60, (y || 400) - 7, W + 120, 14, "rgba(255,255,255,.4)"); }
function light(x, w, y) { return '<path d="M' + x + ",-60L" + (x + w) + ",-60L" + (x + w - 210) + "," + (y || 680) + "L" + (x - 210) + "," + (y || 680) + 'Z" fill="#fff" opacity=".2"/>'; }
function win(x, y, w, h, sky, fr) { return R(x - 12, y - 12, w + 24, h + 24, fr || "#fff", 10) + R(x, y, w, h, sky || "#a9c8ff", 4) + '<path d="M' + x + "," + (y + h * .72) + "q" + w * .16 + ",-34 " + w * .34 + ",-6q" + w * .16 + ",-40 " + w * .36 + ",-4q" + w * .16 + ",-22 " + w * .3 + ",2V" + (y + h) + "H" + x + 'Z" fill="#6fae93"/>' + R(x + w / 2 - 5, y, 10, h, fr || "#fff") + R(x, y + h * .46, w, 9, fr || "#fff") + R(x - 22, y + h + 10, w + 44, 14, fr || "#fff", 5); }
function leaf(x, y, s, r, c) { return '<path transform="translate(' + x + "," + y + ") rotate(" + r + ") scale(" + s + ')" d="M0,0C-30,-34 -26,-92 0,-124C26,-92 30,-34 0,0Z" fill="' + c + '" stroke="' + INK + '" stroke-width="' + 4.5 / s + '" stroke-linejoin="round"/><path transform="translate(' + x + "," + y + ") rotate(" + r + ") scale(" + s + ')" d="M0,-6V-86" stroke="' + INK + '" stroke-width="' + 3 / s + '" stroke-linecap="round"/>'; }
function plant(x, y, s, pot) { return '<g transform="translate(' + x + "," + y + ") scale(" + (s || 1) + ')">' + leaf(-12, 0, .95, -52, "#2f8a68") + leaf(12, 0, .95, 50, "#2f8a68") + leaf(-6, 0, 1.15, -22, "#3fa57f") + leaf(8, 0, 1.2, 20, "#3fa57f") + leaf(0, 4, 1.2, -1, "#56bd95") + S("M-44,-6H44L34,70H-34Z", pot || "#fff") + S("M-50,-16H50V6H-50Z", pot || "#fff") + "</g>"; }
function plantFar(x, y, s, c, pot) { var f = function (r, k) { return '<path transform="rotate(' + r + ") scale(" + k + ')" d="M0,0C-30,-34 -26,-92 0,-124C26,-92 30,-34 0,0Z" fill="' + c + '"/>'; }; return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')">' + f(-54, .95) + f(52, .95) + f(-24, 1.2) + f(22, 1.25) + f(0, 1.3) + '<path d="M-46,-12H46L34,72H-34Z" fill="' + pot + '"/></g>'; }
function books(x, y, list) { var o = "", X = x; list.forEach(function (b) { o += '<rect x="' + X + '" y="' + (y - b[1]) + '" width="' + b[0] + '" height="' + b[1] + '" rx="3" fill="' + b[2] + '"' + (b[3] ? ' transform="rotate(' + b[3] + " " + X + " " + y + ')"' : "") + "/>"; X += b[0] + 4; }); return o; }
function shelf(x, y, w, c) { return R(x, y, w, 13, c, 4); }
function table(y, c, side, x0, x1, bend) { x0 = x0 === undefined ? -80 : x0; x1 = x1 === undefined ? W + 80 : x1; return S("M" + x0 + "," + y + "Q" + (x0 + x1) / 2 + "," + (y - (bend || 0)) + " " + x1 + "," + y + "V" + (y + 34) + "Q" + (x0 + x1) / 2 + "," + (y + 34 - (bend || 0)) + " " + x0 + "," + (y + 34) + "Z", c) + S("M" + x0 + "," + (y + 34) + "Q" + (x0 + x1) / 2 + "," + (y + 34 - (bend || 0)) + " " + x1 + "," + (y + 34) + "V" + (H + 80) + "H" + x0 + "Z", side); }
function glass(x, y) { return S("M" + (x - 19) + "," + (y - 58) + "H" + (x + 19) + "L" + (x + 14) + "," + y + "H" + (x - 14) + "Z", "#e8f3ff", 4.5) + '<path d="M' + (x - 15) + "," + (y - 34) + "H" + (x + 15) + "L" + (x + 12) + "," + (y - 4) + "H" + (x - 12) + 'Z" fill="#9fd0ff"/>'; }
function mug(x, y, c) { return L("M" + (x + 20) + "," + (y - 40) + "c26,-4 26,30 0,26", INK, 14) + L("M" + (x + 20) + "," + (y - 40) + "c26,-4 26,30 0,26", c, 5) + S("M" + (x - 24) + "," + (y - 52) + "H" + (x + 24) + "V" + (y - 8) + "q0,8 -8,8H" + (x - 16) + "q-8,0 -8,-8Z", c, 5); }
function paper(x, y, w, h, r, inner) { return '<g transform="translate(' + x + "," + y + ") rotate(" + (r || 0) + ')">' + '<rect width="' + w + '" height="' + h + '" rx="4" fill="#fff" stroke="' + INK + '" stroke-width="4.5"/>' + (inner || "") + "</g>"; }
function flat(x, y, w, d, sk, inner) { return '<g transform="matrix(1,0,' + (sk || 0) + ",.42," + x + "," + y + ')"><rect width="' + w + '" height="' + d + '" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="6"/>' + (inner || "") + "</g>"; }
function lines(x, y, w, n, g, c, k) { var o = ""; for (var i = 0; i < n; i++) o += "M" + x + "," + (y + i * g) + "h" + (i === n - 1 ? w * .58 : w - (i % 3) * w * .07); return L(o, c || "#aab2c8", k || 5); }
/* set while a room is drawn as it stays afterwards: who, and the face at the end */
var END = null;
function at(who, face, x, y, s, o) { o = o || {}; var e = END && END[who]; if (e) { face = e[3]; o = Object.assign({}, o, { pose: e[4] }); } return '<g data-act="' + (o.id || who) + '">' + C.markup(who, { face: face, x: x, y: y, s: s, arms: o.arms, pose: o.pose, over: o.over, mid: o.mid, armsOut: o.out }) + "</g>"; }
/* people whose hands lie on the table: the same list is drawn again, over the table */
var SEAT = {
  consulting: { dev: [452, 262, .76, []],
    asha: [206, 236, 1.04, [{ e: [-160, 306], h: [-58, 330], hand: "rest", r: 6 }, { e: [172, 296], h: [152, 318], hand: "pen", m: 1, r: 160 }]],
    patient: [692, 230, 1.04, [{ e: [-170, 300], h: [-52, 330], r: 8 }, { e: [170, 300], h: [30, 336], m: 1, r: 176 }]] },
  discussion: { dev: [440, 256, .78, []],
    asha: [204, 236, 1.04, [{ e: [-160, 306], h: [-60, 332], r: 12 }, { e: [164, 304], h: [66, 336], m: 1, r: 172 }]],
    doc: [690, 226, 1.06, [{ e: [166, 306], h: [48, 334], m: 1, r: 176 }, { e: [-172, 276], h: [-116, 292], hand: "pen", m: 1, r: 166, k: 1.08, pen: -140 }]] },
  doctors: ["harjit", "leela", "doc", "sana", "rao"].reduce(function (m, w, i) { m[w] = [104 + i * 173, 258, .72, [{ e: [-150, 312], h: [-52, 336] }, i % 2 ? { e: [150, 312], h: [46, 342], hand: "pen", m: 1 } : { e: [150, 312], h: [56, 336], m: 1 }]]; return m; }, {}),
  online: { mira: [604, 240, 1.06, [{ e: [-168, 296], h: [-112, 314], m: 1, r: 176 }, { e: [160, 300], h: [30, 326], m: 1, r: 178 }]] },
  desk: { asha: [204, 240, 1.06, [{ e: [-160, 330], h: [32, 246], hand: "hold", r: -14 }]], imran: [690, 240, 1.04, [{ e: [-172, 286], h: [-128, 214], hand: "hold", r: 204, m: 1 }, { e: [166, 300], h: [50, 326], m: 1, r: 176 }]] }
};
function sit(room, who, face, o) { var a = SEAT[room][who]; return at(who, face, a[0], a[1], a[2], Object.assign({ arms: a[3], out: 1 }, o)); }
function hands(room, list) { return (list || Object.keys(SEAT[room])).map(function (w) { var a = SEAT[room][w]; return '<g data-armsof="' + w + '" transform="translate(' + a[0] + "," + a[1] + ") scale(" + a[2] + ')">' + C.reach(w, a[3]) + "</g>"; }).join(""); }
function top(y, c, edge) { return '<path d="M-80,' + (y + 10) + "Q450," + (y - 12) + " 980," + (y + 10) + "V" + (H + 90) + 'H-80Z" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>' + '<path d="M-80,' + (H - 8) + "Q450," + (H - 24) + " 980," + (H - 8) + "V" + (H + 90) + 'H-80Z" fill="' + edge + '" stroke="' + INK + '" stroke-width="5"/>'; }
var aL = function (o) { return Object.assign({ e: [-160, 386] }, o); }, aR = function (o) { return Object.assign({ e: [160, 386], m: 1 }, o); };
var bag = S("M-106,168C-112,230 -112,330 -104,430L-74,430C-82,330 -82,230 -76,160Z", "#e2674a") + S("M106,168C112,230 112,330 104,430L74,430C82,330 82,230 76,160Z", "#e2674a");

/* ---------------------------------------------- the rooms */
/* What the notice board says: a fact that is not there (null) has no paper on the board. */
var F = { cohort: null, seats: null };
function board(f) { F = f; }
var ROOM = {
  reception: { wall: "#c5d0ff",
    back: function () { return wall("#c5d0ff", "#a9b8fb", 420) + light(330, 190) + R(20, 66, 200, 420, "#8fa3f7", 8) + R(36, 82, 168, 404, "#eaf4ff") + '<path d="M36,330q50,-60 96,-16q40,-40 72,-10V486H36Z" fill="#7cb99c"/>' + R(112, 82, 12, 404, "#8fa3f7") + '<circle cx="136" cy="300" r="8" fill="#5a6fe6"/>' +
      T(618, 122, 92, "VIBHA", "#1f35e0") + R(470, 152, 300, 10, "#1f35e0", 5) + [0, 1, 2].map(function (i) { return shelf(790, 210 + i * 78, 150, "#8fa3f7"); }).join("") + books(800, 210, [[16, 56, "#e2674a"], [20, 48, "#fff"], [14, 60, "#1f35e0"], [22, 44, "#f0a63a"]]) + books(800, 288, [[22, 40, "#fff"], [22, 40, "#e9ecff"], [22, 40, "#fff"], [22, 40, "#e9ecff"]]) + books(804, 366, [[14, 52, "#2f8a68"], [18, 58, "#24306f"], [16, 46, "#fff"]]) +
      L("M618,-60V-10", "#5a6fe6", 5); },
    people: function () { return at("rupa", "reading", 640, 268, .98, { pose: { turn: -.35, gx: -3 }, arms: [aL({ h: [-52, 372], r: 8, hand: "rest" }), aR({ h: [38, 384], hand: "pen" })] }) +
      at("asha", "worried", 268, 232, 1.06, { pose: { turn: .65, gx: 5 }, arms: [aL({ e: [-164, 372], h: [-86, 286], hand: "hold", r: -62 }), aR({ e: [166, 372], h: [92, 290], hand: "hold", r: 242 })], mid: bag }); },
    front: function () { return table(492, "#fff", "#1f35e0", 430, 1000, 0) + L("M470,570H960", "#5a70ff", 6) + flat(556, 486, 170, 60, -.3, lines(18, 18, 130, 2, 22, "#9aa6c8", 7)) + '<g transform="translate(486,486)">' + S("M-34,4C-34,-36 34,-36 34,4Z", "#f0a63a") + S("M-42,4H42V14H-42Z", INK, 3) + '<circle cx="0" cy="-32" r="7" fill="' + INK + '"/></g>' + plant(838, 432, .82, "#e2674a"); },
    acts: [["asha", "worried", { turn: .65, gx: 5 }, "relieved", { turn: .12, gx: 0 }, .35, 1], ["rupa", "reading", { turn: -.35, gx: -3 }, "smile", { turn: -.6, gx: -5, mo: 6 }, 0, .55]], eyes: ["asha", "rupa"] },

  consulting: { wall: "#ffd9bd",
    back: function () { return wall("#ffd9bd", "#fbc49d", 430) + light(560, 230) + win(338, 54, 230, 214, "#bfe0ff") + '<path d="M300,30H606V50H300Z" fill="#e2875f"/><path d="M306,50C330,140 322,240 300,316H350C362,230 350,130 344,50ZM600,50C576,140 584,240 606,316H556C544,230 556,130 562,50Z" fill="#fff3e6"/>' + R(716, 74, 120, 96, "#fff", 6) + R(728, 86, 96, 72, "#f3a67d", 3) + '<circle cx="776" cy="124" r="20" fill="#fff3e6"/>' + plantFar(66, 356, 1.2, "#dc8d62", "#fff3e6"); },
    people: function () { return sit("consulting", "dev", "listening", { pose: { turn: .55, gx: 5, tilt: 0 } }) + sit("consulting", "asha", "nervous", { pose: { turn: .75, gx: 5 } }) + sit("consulting", "patient", "down", { pose: { turn: -.6, gx: -3 } }); },
    front: function () { return top(512, "#fff", "#d9764e") + flat(262, 552, 170, 120, -.4, lines(24, 26, 120, 3, 28, "#9aa6c8", 8)) + hands("consulting", ["asha", "patient"]) + glass(492, 588); },
    acts: [["asha", "nervous", { turn: .75, gx: 5 }, "listening", { turn: .8, gx: 6, tilt: 5 }, .42, 1], ["patient", "down", { turn: -.6, gx: -3 }, "calm", { turn: -.75, gx: -6, bi: 5, mc: 3, lid: .04 }, 0, .5]], eyes: ["asha", "patient", "dev"] },

  discussion: { wall: "#2740e8",
    back: function () { return wall("#2740e8", "#1c30c4", 440) + '<path d="M600,-60L860,-60L560,680L300,680Z" fill="#fff" opacity=".07"/>' + R(196, 40, 430, 250, "#8f9dff", 12) + R(208, 52, 406, 226, "#fff", 6) + R(232, 78, 104, 56, "#dbe2ff", 8) + R(376, 78, 104, 56, "#ffd9bd", 8) + R(376, 182, 104, 56, "#c9ead9", 8) + L("M340,106H370M428,140V176", "#10131f", 5) + lines(504, 92, 86, 3, 22, "#aab2c8", 6) + lines(504, 194, 86, 2, 22, "#aab2c8", 6) + shelf(730, 130, 200, "#8f9dff") + books(748, 130, [[18, 64, "#ffd9bd"], [22, 52, "#fff"], [16, 70, "#8fc0b2"], [24, 58, "#e2674a"], [16, 66, "#fff"]]) + '<circle cx="86" cy="116" r="46" fill="#fff"/>' + L("M86,116V86M86,116L106,126", INK, 6); },
    people: function () { return sit("discussion", "dev", "listening", { pose: { turn: .2, gx: 2, gy: 4, tilt: 0 } }) + sit("discussion", "asha", "unsure", { pose: { turn: .65, gx: 5, gy: 5 } }) + sit("discussion", "doc", "talk", { pose: { turn: -.65, gx: -5, gy: 5, tilt: -5 } }); },
    front: function () { return top(508, "#fff", "#8fa3ff") + flat(352, 532, 232, 158, -.3, lines(26, 34, 180, 3, 36, "#9aa6c8", 10) + '<path data-red="164" d="M20,70L184,70" fill="none" stroke="#d8412a" stroke-width="11" stroke-linecap="round"/><path data-red="150" d="M60,54q10,-22 18,-2t18,-6t18,4t18,-8t18,6" fill="none" stroke="#d8412a" stroke-width="9" stroke-linecap="round"/>') + hands("discussion", ["asha", "doc"]) + mug(846, 574, "#ffd9bd"); },
    acts: [["asha", "unsure", { turn: .65, gx: 5, gy: 5 }, "ah", { turn: .7, gx: 5 }, .3, .75], ["doc", "talk", { turn: -.65, gx: -5, gy: 5, tilt: -5 }, "smile", { turn: -.7, gx: -5, tilt: -3 }, .7, 1]], eyes: ["asha", "doc", "dev"] },

  notice: { wall: "#c3e4d8",
    back: function () { var pin = function (x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5"/>'; };
      return wall("#c3e4d8", "#a5d3c2", 470) + light(700, 200) + R(226, 34, 448, 400, "#1828b8", 14) + R(240, 48, 420, 372, "#3a50f0", 6) +
      paper(262, 70, 232, 128, -2, T(116, 54, 42, "Your", INK) + T(116, 102, 46, "exact fee", INK)) + pin(376, 74, "#e2674a") +
      paper(518, 66, 122, 132, 3, R(0, 0, 122, 34, "#e2674a", 4) + L("M22,58h14M54,58h14M86,58h14M22,84h14M54,84h14M86,84h14M22,110h14M54,110h14", "#aab2c8", 10) + '<circle cx="93" cy="84" r="17" fill="none" stroke="#1f35e0" stroke-width="6"/>') + pin(578, 70, "#fff") +
      (F.seats ? paper(270, 226, 150, 168, 2, T(75, 88, 78, F.seats, "#1f35e0") + T(75, 132, 32, F.seats === 1 ? "seat left" : "seats left", INK)) : paper(270, 226, 150, 168, 2, lines(22, 34, 106, 5, 24, "#aab2c8", 8))) + pin(344, 230, "#f0a63a") +
      paper(444, 222, 198, 118, -2, T(99, 50, 38, (F.cohort || "Next batch").split(" ")[0], INK) + T(99, 92, 38, (F.cohort || "Next batch").split(" ").slice(1).join(" "), INK)) + pin(542, 224, "#e2674a") + paper(462, 356, 160, 44, 1, L("M16,22h110", "#aab2c8", 8)); },
    people: function () { return at("asha", "frown", 138, 262, 1.04, { pose: { turn: .8, gx: 6, gy: -3 }, arms: [aL({ h: [-46, 330], r: -14 }), aR({ e: [168, 368], h: [66, 338], r: 188 })] }) +
      at("dev", "frown", 768, 252, 1.04, { pose: { turn: -.8, gx: -6, gy: -3 }, arms: [aR({ h: [64, 350], r: 176 }), aL({ e: [-190, 330], h: [-150, 222], hand: "point", r: -122, m: 1 })] }); },
    front: function () { return ""; },
    acts: [["asha", "frown", { turn: .8, gx: 6, gy: -3 }, "relieved", { turn: .7, gx: 6 }, .4, 1], ["dev", "frown", { turn: -.8, gx: -6, gy: -3 }, "smile", { turn: -.75, gx: -6 }, 0, .55]], eyes: ["asha", "dev"] },

  desk: { wall: "#d8d0ff",
    back: function () { return wall("#d8d0ff", "#c0b4fb", 430) + light(420, 210) + [0, 1].map(function (i) { return shelf(300, 150 + i * 116, 300, "#9a8bf0"); }).join("") + books(318, 150, [[24, 74, "#1f35e0"], [24, 74, "#1f35e0"], [24, 74, "#fff"], [24, 74, "#1f35e0"], [24, 74, "#1f35e0"]]) + '<g fill="#fff"><circle cx="500" cy="134" r="16"/><circle cx="534" cy="134" r="16"/><circle cx="568" cy="134" r="16"/><circle cx="517" cy="106" r="16"/><circle cx="551" cy="106" r="16"/></g><g fill="#c0b4fb"><circle cx="500" cy="134" r="6"/><circle cx="534" cy="134" r="6"/><circle cx="568" cy="134" r="6"/><circle cx="517" cy="106" r="6"/><circle cx="551" cy="106" r="6"/></g>' + books(318, 266, [[16, 60, "#e2674a"], [22, 52, "#fff"], [18, 66, "#f0a63a"], [20, 56, "#24306f"]]) + plantFar(548, 212, .62, "#8a7adf", "#fff") + R(40, 70, 130, 100, "#fff", 6) + R(52, 82, 106, 76, "#b7a9f8", 3) + '<path d="M52,158L92,112L116,136L132,118L158,158Z" fill="#fff"/>'; },
    people: function () { return sit("desk", "imran", "smile", { pose: { turn: -.6, gx: -5 } }) + sit("desk", "asha", "unsure", { pose: { turn: .6, gx: 5, gy: 4, tilt: 0 } }); },
    front: function () { return table(540, "#fff", "#7a68e8", 330, 1000, 0) + '<g transform="translate(300,372) rotate(-4)">' + RS(0, 0, 268, 184, "#fff", 6, 5.5) + '<rect x="14" y="14" width="240" height="156" rx="3" fill="none" stroke="#1f35e0" stroke-width="5"/>' + T(134, 62, 34, "Certificate", INK) + lines(52, 84, 164, 2, 20, "#aab2c8", 7) + L("M40,142q12,-22 20,-4t18,-6t18,2", "#1f35e0", 5) + '<g transform="translate(-54,4)"><path d="M196,134L188,168L206,158L224,168L216,134Z" fill="#1f35e0" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="206" cy="124" r="20" fill="#f0a63a" stroke="' + INK + '" stroke-width="4.5"/></g></g>' +
      hands("desk"); },
    acts: [["asha", "unsure", { turn: .6, gx: 5, gy: 4, tilt: 0 }, "proud", { turn: .35, gx: 2 }, .2, 1]], eyes: ["asha", "imran"] },

  doctors: { wall: "#e6eaf8",
    back: function () { return wall("#e6eaf8", "#cfd7f0", 430) + R(-60, 30, 420, 340, "#24306f", 8) + R(-48, 42, 396, 96, "#182155") + R(-48, 152, 396, 96, "#182155") + R(-48, 262, 396, 96, "#182155") + books(8, 138, [[24, 78, "#e2674a"], [18, 68, "#fff"], [26, 82, "#5a70ff"], [20, 62, "#f0a63a"], [24, 76, "#8fc0b2"], [18, 80, "#fff"], [24, 66, "#c5d0ff"], [20, 78, "#e2674a", 0], [26, 70, "#5a70ff"], [20, 76, "#fff"]]) + books(8, 248, [[22, 70, "#8fc0b2"], [26, 80, "#fff"], [18, 62, "#5a70ff"], [24, 76, "#ffb9a3"], [30, 60, "#c5d0ff"], [18, 78, "#f0a63a"], [22, 70, "#fff"], [26, 80, "#5a70ff"], [22, 66, "#e2674a"]]) + win(500, 60, 280, 220, "#bfe0ff"); },
    people: function () { return ["harjit", "rao", "leela", "sana", "doc"].map(function (w) { var i = ["harjit", "leela", "doc", "sana", "rao"].indexOf(w); return sit("doctors", w, "reading", { pose: { turn: [.35, .2, 0, -.2, -.35][i] } }); }).join(""); },
    front: function () { return top(516, "#fff", "#1f35e0") + [104, 277, 450, 623, 796].map(function (x, i) { return flat(x - 52, 540, 112, 92, [-.2, -.1, 0, .1, .2][i], lines(16, 22, 76, 2, 24, "#9aa6c8", 7)); }).join("") + hands("doctors"); },
    acts: [["doc", "reading", { turn: 0 }, "smile", { turn: 0 }, .1, .9]], eyes: [], look: ["harjit", "leela", "doc", "sana", "rao"] },

  online: { wall: "#ffc9c4",
    back: function () { return wall("#ffc9c4", "#f9b0aa", 450) + win(610, 50, 210, 210, "#ffe6b8", "#fff") + '<circle cx="668" cy="116" r="30" fill="#f7a94e"/>' + light(480, 200) + shelf(56, 118, 250, "#ea8f88") + books(76, 118, [[18, 60, "#1f35e0"], [22, 50, "#fff"], [16, 66, "#8a7adf"], [22, 54, "#f0a63a"]]) + /* a cat asleep on the shelf */ '<path d="M196,118C190,84 224,72 250,82C262,70 262,64 266,58L276,72H290L300,58C304,76 304,92 296,102C294,112 286,118 276,118Z" fill="#fff"/><path d="M196,116C176,112 176,96 190,96" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>' + L("M272,88q5,5 10,0M288,88q4,5 9,0", "#b0625c", 3.5); },
    people: function () { return sit("online", "mira", "down", { pose: { turn: -.6, gx: -5, gy: 3, lid: .3 } }); },
    front: function () { var mini = function (who, f, x, y, bg) { return '<g transform="translate(' + x + "," + y + ')"><clipPath id="mn' + x + y + '"><rect width="134" height="96" rx="8"/></clipPath><rect width="134" height="96" rx="8" fill="' + bg + '"/><g clip-path="url(#mn' + x + y + ')">' + C.markup(who, { face: f, x: 67, y: 52, s: .34, pose: { turn: .3 } }) + "</g></g>"; };
      return top(512, "#fff", "#e2675f") + '<g transform="matrix(1,.05,-.09,1,104,246)">' + RS(-16, -16, 322, 242, INK, 14, 5) + R(0, 0, 290, 210, "#1828b8", 6) + mini("doc", "talk", 8, 6, "#8fa3ff") + mini("asha", "smile", 148, 6, "#ffd9bd") + mini("dev", "calm", 8, 108, "#c9ead9") + mini("sana", "smile", 148, 108, "#d8d0ff") + "</g>" + S("M66,474L404,490L470,556L62,548Z", "#dfe3ee") + L("M110,504L398,516M108,522L420,534", "#9aa6c8", 7) + hands("online") + mug(836, 578, "#1f35e0"); },
    acts: [["mira", "down", { turn: -.6, gx: -5, gy: 3, lid: .3 }, "relieved", { turn: -.6, gx: -5 }, .1, .9]], eyes: ["mira"] }
};

/* end: with the faces as they are after the visit (the server draws this one) */
function markup(id, end) {
  var r = ROOM[id], out; END = null;
  if (end) { END = {}; r.acts.forEach(function (a) { END[a[0]] = a; }); }
  out = '<g data-l="0">' + r.back() + '</g><g data-l="1">' + r.people() + '</g><g data-l="2">' + r.front() + '</g><rect data-dark="" x="-80" y="-80" width="1060" height="780" fill="#0c1350" opacity="0"/>';
  END = null; return out;
}
function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
function rigs(svg) { if (!svg.__r) { svg.__r = {}; svg.querySelectorAll("[data-act]").forEach(function (g) { svg.__r[g.dataset.act] = C.rig(g.querySelector(".who"), [].slice.call(svg.querySelectorAll('[data-armsof="' + g.dataset.act + '"]'))); }); } return svg.__r; }
function play(svg, id) {
  var r = rigs(svg), ways = ROOM[id].acts.map(function (a) { r[a[0]].set(a[1], a[2]); return [r[a[0]].way(a[3], a[4]), a[5], a[6]]; });
  return function (t) { ways.forEach(function (w) { var k = (t - w[1]) / (w[2] - w[1]); if (k > 0 || t === 0) w[0](ease(k)); }); };
}
function first(svg, id) { var r = rigs(svg); ROOM[id].acts.forEach(function (a) { r[a[0]].set(a[1], a[2]); }); }
function last(svg, id) { var r = rigs(svg); ROOM[id].acts.forEach(function (a) { r[a[0]].set(a[3], a[4]); }); }
export const Kit = { R: R, sit: sit, hands: hands, table: table, plant: plant, wall: wall, light: light, win: win, books: books, shelf: shelf, plantFar: plantFar, glass: glass, mug: mug, paper: paper, flat: flat, lines: lines, at: at, top: top };
export const Scenes = { board: board, ROOM: ROOM, W: W, H: H, markup: markup, play: play, first: first, last: last, rigs: rigs, ease: ease };
