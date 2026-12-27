/* eslint-disable @typescript-eslint/no-unused-vars -- drawing code: every hair and every dress takes the same arguments */
/* The drawn people: one rig, five faces, many characters. Pure SVG, no pictures.
   Cast.markup(who, {face, arms, x, y, s, flip})  gives the drawing as text
   Cast.rig(element)                              gives {pose, to, look, at(p)} to move it
   A head is about 230 high; its middle is 0,0. Shoulders at 190. */
var INK = "#10131f", n1 = function (v) { return Math.round(v * 10) / 10; };
var SK = { a: ["#efc09a", "#dc9f76", "#e58b72"], b: ["#dba27a", "#c4855c", "#d2735a"], c: ["#c4875c", "#a86c43", "#c0603f"], d: ["#a26a44", "#864f2d", "#a84c30"], e: ["#83512f", "#683b1f", "#8c3d26"] };

/* ------------------------------------------------ faces: numbers only, so every face can turn into every other */
/* bi inner brow up, bo outer brow up, lid 0 open 1 shut, sq smiling lower lid, gx gy eyes, mw mouth width, mc corners up, mo open, mv bend, tilt turn nod, bl blush, sh shoulders up */
var REST = { bi: 0, bo: 0, lid: .06, sq: 0, gx: 0, gy: 0, mw: 17, mc: 1, mo: 0, mv: 0, tilt: 0, turn: 0, nod: 0, bl: .35, sh: 0 };
var FACES = {
  calm: {},
  worried: { bi: 13, bo: -5, lid: .1, gy: 2, mw: 14, mc: -6, mv: -2, nod: 4, sh: 7, bl: .15 },
  nervous: { bi: 11, bo: 3, lid: -.12, gy: 0, mw: 13, mc: -2.5, mv: 3.5, nod: 1, sh: 10, bl: .5 },
  listening: { bi: 3, bo: 4, lid: .02, sq: .12, mw: 16, mc: 3.5, nod: -1, tilt: -5, bl: .4 },
  ah: { bi: 15, bo: 17, lid: -.2, sq: .05, mw: 14, mc: 4, mo: 21, nod: -7, bl: .6 },
  relieved: { bi: 6, bo: 3, lid: .2, sq: .62, mw: 25, mc: 11, mo: 13, nod: -2, bl: .85, sh: -5 },
  proud: { bi: 3, bo: 7, lid: .3, sq: .55, mw: 25, mc: 12, mo: 11, nod: -8, bl: .85, sh: -3 },
  smile: { bi: 2, bo: 3, lid: .1, sq: .35, mw: 21, mc: 8, bl: .6 },
  down: { bi: 6, bo: -3, lid: .52, gy: 7, mw: 14, mc: -3, nod: 11, bl: .2, sh: 2 },
  reading: { bi: 0, bo: 0, lid: .5, gy: 7, mw: 15, mc: 1, nod: 9, bl: .3 },
  frown: { bi: -8, bo: 3, lid: .16, mw: 13, mc: -4, mv: 2, nod: 2, bl: .2, sh: 4 },
  unsure: { bi: 10, bo: -2, lid: .04, mw: 14, mc: -4, mv: 3, tilt: 4, bl: .3, sh: 5 },
  talk: { bi: 3, bo: 5, lid: .02, sq: .1, mw: 15, mc: 2, mo: 10, bl: .4 }
};
function pose(f, more) { return Object.assign({}, REST, typeof f === "string" ? FACES[f] : f, more || {}); }

/* ------------------------------------------------ shapes that depend on the pose */
function faceShape(p, t) {
  var w = p.w || 86, j = p.j || 60, c = p.c || 103, k = t * 9, a = w + (t > 0 ? -t * 5 : 0), b = w + (t < 0 ? t * 5 : 0);
  return "M" + -b + ",-16C" + -b + ",-92 " + n1(-w * .62) + ",-124 0,-124C" + n1(w * .62) + ",-124 " + n1(a) + ",-92 " + n1(a) + ",-16C" + n1(a) + ",22 " + n1(a * .92 + k * .4) + ",50 " + n1(j + k) + ",74C" + n1(j * .74 + k) + "," + (c - 7) + " " + n1(j * .42 + k) + "," + c + " " + n1(k) + "," + c + "C" + n1(-j * .42 + k) + "," + c + " " + n1(-j * .74 + k) + "," + (c - 7) + " " + n1(-j + k) + ",74C" + n1(-b * .92 + k * .4) + ",50 " + n1(-b) + ",22 " + n1(-b) + ",-16Z";
}
function eye(q) {
  var L = q.lid, u = L > .85 ? -7 : 27 * (1 - L) - 5 * L, l = L > .85 ? 7 : 20 * (1 - q.sq * .95);
  return { all: "M-16,3C-15," + n1(-u) + " 14," + n1(-u) + " 16,1C14," + n1(l) + " -13," + n1(l) + " -16,3Z", top: "M-16.5,3C-15," + n1(-u) + " 14," + n1(-u) + " 17,1", low: "M-13,8C-10," + n1(l * .9 + 1) + " 10," + n1(l * .9 + 1) + " 14,7" };
}
function brow(q, s, th) {
  var i = -47 - q.bi, o = -44 - q.bo, m = -56 - (q.bi + q.bo) * .5 - 1;
  return "M" + 17 * s + "," + n1(i - th * .5) + "C" + 28 * s + "," + n1(m - th * .5) + " " + 44 * s + "," + n1(m + 1 - th * .3) + " " + 57 * s + "," + n1(o) + "C" + 45 * s + "," + n1(m + 6 + th * .1) + " " + 30 * s + "," + n1(m + 4 + th * .5) + " " + 18 * s + "," + n1(i + th * .55) + "Z";
}
function mouth(q) {
  var w = q.mw, c = -q.mc, o = q.mo, v = q.mv, mid = q.mc * .75;
  var up = mid - o * .16, dn = mid + o * 1.25;
  return { all: "M" + n1(-w) + "," + n1(c) + "C" + n1(-w * .5) + "," + n1(up + v) + " " + n1(w * .5) + "," + n1(up - v) + " " + n1(w) + "," + n1(c) + "C" + n1(w * .62) + "," + n1(dn - v) + " " + n1(-w * .62) + "," + n1(dn + v) + " " + n1(-w) + "," + n1(c) + "Z", dn: dn, up: up, c: c };
}

/* ------------------------------------------------ hair, drawn front and back */
function blob(pts, fill, w) { // circles that melt into one outline
  var c = pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>'; }).join("");
  return '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="' + (w || 10) + '">' + c + '</g><g fill="' + fill + '">' + c + '</g>';
}
function S(d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
function L(d, c, w, o) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : "") + '/>'; }

var HAIR = {
  braid: function (h, hi) { return {
    back: S("M-95,-30C-112,30 -100,104 -62,150L66,150C104,104 112,30 96,-30Z", h),
    front: S("M-91,36C-106,-10 -107,-72 -72,-108C-48,-133 -16,-142 10,-140C64,-138 108,-98 103,-28C102,2 98,24 91,38C90,4 88,-32 79,-56C48,-64 4,-80 -18,-108C-34,-78 -62,-58 -76,-34C-85,-14 -88,10 -91,36Z", h) + L("M-4,-124C30,-116 66,-94 82,-58", hi, 7) + L("M-40,-112C-60,-98 -78,-74 -84,-46", hi, 6),
    over: (function () { var o = "", x = 86, y = 138; for (var i = 0; i < 5; i++) { var r = 25 - i * 2.4; o += S("M" + (x - r) + "," + (y - 12) + "C" + (x - r - 6) + "," + (y + 20) + " " + (x - 10) + "," + (y + 38) + " " + (x + 2) + "," + (y + 42) + "C" + (x + 14) + "," + (y + 34) + " " + (x + r + 6) + "," + (y + 16) + " " + (x + r) + "," + (y - 12) + "C" + (x + 10) + "," + (y - 20) + " " + (x - 10) + "," + (y - 20) + " " + (x - r) + "," + (y - 12) + "Z", h) + L("M" + (x - r * .5) + "," + y + "C" + (x - 6) + "," + (y + 14) + " " + x + "," + (y + 22) + " " + (x + 2) + "," + (y + 28), hi, 4); x += i < 2 ? 3 : -3; y += 34 - i; } return o + S("M" + (x - 13) + "," + (y - 6) + "h26v12h-26z", "#fff") + S("M" + (x - 11) + "," + (y + 6) + "C" + (x - 20) + "," + (y + 34) + " " + (x - 8) + "," + (y + 52) + " " + (x - 2) + "," + (y + 60) + "C" + (x + 10) + "," + (y + 46) + " " + (x + 20) + "," + (y + 30) + " " + (x + 11) + "," + (y + 6) + "Z", h); })() }; },
  curly: function (h, hi) { return { back: "",
    front: blob([[-82, -44, 21], [-84, -76, 24], [-62, -106, 26], [-30, -124, 28], [6, -128, 29], [42, -120, 28], [70, -98, 26], [86, -68, 24], [85, -38, 19], [-42, -86, 26], [0, -92, 27], [40, -84, 26], [64, -64, 20], [-64, -64, 21]], h) + L("M-46,-128a18,18 0 0 1 22,-8M18,-134a18,18 0 0 1 24,4M-80,-92a14,14 0 0 1 8,-16M-20,-94a16,16 0 0 1 20,-6M58,-88a13,13 0 0 1 14,2", hi, 5) }; },
  grey: function (h, hi) { return { back: "",
    front: S("M-89,6C-100,-50 -92,-104 -50,-126C-8,-146 58,-140 84,-102C101,-74 98,-26 89,6C85,-16 82,-40 74,-60C62,-84 40,-86 14,-82C-16,-78 -46,-88 -66,-66C-79,-48 -84,-20 -89,6Z", h) + L("M-54,-108C-24,-124 24,-124 58,-104M-74,-78C-60,-100 -40,-106 -24,-106", hi, 5) }; },
  bun: function (h, hi) { return {
    back: S("M42,-96C74,-150 142,-128 138,-76C136,-38 96,-22 70,-40Z", h) + L("M84,-110C104,-110 118,-96 118,-78M80,-90C94,-90 100,-80 100,-70", hi, 5) + S("M-92,-30C-98,10 -94,36 -84,50L84,50C94,36 98,10 92,-30Z", h),
    front: S("M-91,30C-106,-14 -106,-74 -68,-108C-42,-132 -10,-138 14,-136C64,-134 106,-94 102,-28C101,0 97,20 91,32C91,0 88,-32 78,-54C48,-64 14,-82 -6,-108C-22,-84 -56,-66 -74,-40C-85,-18 -88,8 -91,30Z", h) + '<path d="M-4,-122C26,-86 66,-66 82,-34C86,-24 88,-12 90,2C98,-30 78,-66 46,-88C28,-100 12,-112 6,-128Z" fill="#c9cbd6"/>' + L("M22,-122C56,-108 80,-84 90,-54M-26,-114C-54,-98 -78,-76 -86,-44", hi, 5) }; },
  bob: function (h, hi) { return {
    back: S("M-100,-40C-124,30 -120,92 -96,128C-50,140 50,140 96,128C120,92 124,30 100,-40Z", h),
    front: S("M-84,124C-112,112 -118,40 -106,-26C-100,-98 -58,-140 2,-140C62,-140 102,-98 107,-26C118,40 112,112 84,124C92,72 94,14 84,-28C70,-34 58,-46 50,-64C24,-40 -44,-34 -82,-32C-94,12 -92,72 -84,124Z", h) + L("M-60,-104C-30,-124 28,-126 62,-98M-100,20C-104,50 -102,76 -98,94M100,20C104,50 102,76 98,94", hi, 6) }; },
  crop: function (h, hi) { return { back: "",
    front: S("M-89,-4C-98,-52 -92,-98 -60,-118C-44,-142 26,-156 66,-130C98,-112 100,-52 89,-4C86,-22 84,-42 78,-60C58,-66 30,-80 14,-94C-6,-76 -46,-68 -76,-62C-83,-44 -86,-24 -89,-4Z", h) + L("M-30,-122C-4,-134 34,-132 58,-114M-6,-108C14,-116 40,-110 60,-98", hi, 5) }; },
  turban: function (h) { return { back: "",
    front: S("M-94,-30C-118,-76 -98,-150 -14,-162C74,-172 122,-108 97,-30C70,-56 34,-82 2,-88C-34,-80 -68,-58 -94,-30Z", h) + L("M2,-90C-30,-108 -72,-96 -100,-62M2,-90C34,-112 76,-98 102,-62M-2,-96C-34,-132 -72,-126 -92,-100M8,-98C36,-136 74,-130 94,-104M4,-104C-2,-128 -2,-146 6,-160", "rgba(255,255,255,.34)", 4.5) + S("M2,-88C-7,-98 -7,-108 2,-116C11,-108 11,-98 2,-88Z", "#fff", 4) }; },
  hijab: function (h, hi) { return {
    back: S("M-108,-20C-124,70 -124,140 -146,196C-60,236 60,236 146,196C124,140 124,70 108,-20Z", h),
    front: '<path fill-rule="evenodd" d="M0,-150C-78,-150 -120,-88 -114,-10C-112,60 -92,120 -34,142L36,142C92,120 112,60 114,-10C120,-88 78,-150 0,-150ZM0,-108C48,-108 76,-74 76,-20C77,30 54,80 0,97C-54,80 -77,30 -76,-20C-76,-74 -48,-108 0,-108Z" fill="' + h + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + L("M-66,-104C-40,-134 40,-134 66,-104M-96,20C-90,66 -72,98 -46,118", hi, 6),
    over: S("M-58,112C-20,150 60,150 92,96C124,150 116,200 70,214C10,224 -50,190 -58,112Z", h) + L("M-30,144C10,178 60,174 88,142M-10,176C20,194 54,192 80,178", hi, 5) }; },
  side: function (h, hi) { return { back: "",
    front: S("M-92,22C-114,2 -114,-54 -86,-82C-68,-58 -70,-32 -80,-12C-82,0 -86,12 -92,22Z", h) + S("M92,22C114,2 114,-54 86,-82C68,-58 70,-32 80,-12C82,0 86,12 92,22Z", h) + L("M-40,-96C-24,-108 0,-110 14,-106", "#fff", 7, .35) }; },
  big: function (h, hi) { return {
    back: blob([[-104, -20, 36], [-112, 26, 36], [-100, 70, 34], [104, -20, 36], [112, 26, 36], [100, 70, 34], [-84, -70, 40], [84, -70, 40], [-46, -112, 42], [46, -112, 42], [0, -124, 42], [-70, 60, 40], [70, 60, 40], [0, 0, 90]], h) + L("M-128,14a22,22 0 0 1 10,-22M118,-6a22,22 0 0 1 14,18M-118,62a20,20 0 0 1 4,-18M112,52a20,20 0 0 1 10,16", hi, 5),
    front: blob([[-78, -60, 22], [-58, -88, 26], [-24, -100, 25], [14, -102, 26], [48, -92, 26], [76, -64, 22]], h, 0) + L("M-88,-40C-84,-56 -78,-64 -66,-62C-60,-76 -44,-80 -34,-74C-26,-86 -6,-86 0,-76C8,-88 30,-86 36,-74C46,-80 60,-74 64,-62C76,-62 84,-54 88,-40") + L("M-66,-104a24,24 0 0 1 26,-14M-6,-122a24,24 0 0 1 28,2M50,-112a22,22 0 0 1 20,14", hi, 5) }; },
  long: function (h, hi) { return {
    back: S("M-98,-40C-128,50 -124,160 -118,232C-60,246 60,246 118,232C124,160 128,50 98,-40Z", h) + L("M-106,60C-110,110 -108,160 -104,204M106,60C110,110 108,160 104,204", hi, 6),
    front: S("M-92,70C-112,10 -112,-72 -70,-112C-46,-134 -20,-140 0,-140C64,-140 108,-100 106,-28C106,10 102,46 92,70C92,22 88,-18 70,-44C44,-62 16,-84 2,-112C-14,-84 -44,-62 -70,-44C-88,-18 -92,22 -92,70Z", h) + L("M18,-122C52,-110 80,-86 92,-50M-16,-122C-50,-110 -78,-86 -90,-50", hi, 6) }; }
};

/* ------------------------------------------------ clothes */
function torso(p) {
  var s = p.sw || 150;
  return "M-36,126C-48,152 -84,160 " + (-s + 34) + ",174C" + (-s + 4) + ",184 " + -s + ",214 " + (-s - 6) + ",262L" + (-s + 6) + ",620L" + (s - 6) + ",620L" + (s + 6) + ",262C" + s + ",214 " + (s - 4) + ",184 " + (s - 34) + ",174C84,160 48,152 36,126Z";
}
var WEAR = {
  kurta: function (c, d, a) { return S("M-40,138C-34,176 -14,190 0,190C14,190 34,176 40,138C50,146 58,150 62,152C54,196 22,212 0,212C-22,212 -54,196 -62,152C-58,150 -50,146 -40,138Z", a, 4.5) + L("M0,212L0,318M-9,212L-9,322L9,322L9,212", INK, 4) + '<circle cx="0" cy="240" r="4" fill="' + a + '"/><circle cx="0" cy="268" r="4" fill="' + a + '"/><circle cx="0" cy="296" r="4" fill="' + a + '"/>'; },
  shirt: function (c, d, a) { return L("M0,204L0,620", INK, 4) + S("M-36,124L0,204L-30,232L-66,158Z", a || c, 5) + S("M36,124L0,204L30,232L66,158Z", a || c, 5) + [250, 310, 370, 430].map(function (y) { return '<circle cx="12" cy="' + y + '" r="4.5" fill="' + INK + '"/>'; }).join(""); },
  check: function (c, d, a) { return '<g stroke="' + d + '" stroke-width="9" opacity=".6"><path d="M-104,176V620M-52,160V620M52,160V620M104,176V620M-146,236H146M-148,300H148M-148,364H148M-148,428H148M-148,492H148"/></g>' + WEAR.shirt(c, d, c); },
  sweater: function (c, d, a) { return S("M-40,130C-34,172 -14,184 0,184C14,184 34,172 40,130L58,146C52,196 22,208 0,208C-22,208 -52,196 -58,146Z", d, 5) + L("M-24,192L-30,176M0,206L0,186M24,192L30,176", INK, 3, .5); },
  hoodie: function (c, d, a) { return S("M-44,128C-90,138 -96,176 -62,196C-34,212 -16,214 0,222C16,214 34,212 62,196C96,176 90,138 44,128C40,166 18,184 0,190C-18,184 -40,166 -44,128Z", d, 5) + L("M-20,214L-24,286M20,214L24,276", "#fff", 7) + L("M-20,214L-24,286M20,214L24,276", INK, 1.5, .25); },
  blazer: function (c, d, a) { return S("M-48,132C-36,176 -16,188 0,188C16,188 36,176 48,132L62,160L0,366L-62,160Z", a, 5) + S("M-48,130L-82,152L-98,222L-68,226L-84,246L0,372C-20,290 -44,214 -48,130Z", d, 5) + S("M48,130L82,152L98,222L68,226L84,246L0,372C20,290 44,214 48,130Z", d, 5) + L("M0,372L0,620", INK, 4) + '<circle cx="16" cy="410" r="6" fill="' + INK + '"/>'; },
  saree: function (c, d, a) { return S("M-40,130C-36,170 -16,186 0,186C16,186 36,170 40,130L64,150C140,176 146,214 152,262L150,620L-20,620C-60,470 -20,330 86,166L62,152C54,196 24,208 0,208C-24,208 -50,196 -60,152Z", a, 5) + L("M100,176C0,330 -30,470 6,620M124,190C40,340 10,480 44,620", "#fff", 5, .45) + L("M84,166C-24,330 -64,470 -22,620", d, 12); },
  coat: function (c, d, a) { return S("M-48,132C-36,176 -16,188 0,188C16,188 36,176 48,132L62,160L0,386L-62,160Z", a, 5) + S("M-48,130L-84,152L-100,226L-70,232L-86,252L0,392C-22,300 -44,214 -48,130Z", "#fff", 5) + S("M48,130L84,152L100,226L70,232L86,252L0,392C22,300 44,214 48,130Z", "#fff", 5) + L("M0,392V620", INK, 4) + S("M62,296h48v44c0,8 -48,8 -48,0Z", "#fff", 4) + L("M78,288v24", "#1f35e0", 7); }
};

/* ------------------------------------------------ hands: ink first, skin after, so fingers melt together */
var HAND = {
  rest: { palm: "M-6,-19C14,-26 36,-24 46,-17L46,17C34,25 12,25 -6,19Z", f: [[38, -14, 74, -17], [42, -4.5, 82, -5], [41, 6, 78, 7], [36, 15, 66, 19]], t: [[10, -14, 26, -34, 46, -37]], l: "M49,-10L62,-11M50,1L66,1M48,11.5L60,13" },
  pen: { palm: "M-6,-19C16,-28 42,-24 50,-8C54,8 44,24 22,26C8,26 -2,22 -6,19Z", f: [[40, 14, 56, 20], [44, 5, 66, 12], [44, -6, 60, -16, 80, 2]], t: [[16, -14, 44, -30, 76, -4]], l: "M48,10L58,14" },
  point: { palm: "M-6,-19C14,-27 38,-26 48,-15C54,0 50,18 40,23C24,28 4,24 -6,19Z", f: [[36, 16, 50, 19, 40, 24], [42, 6, 58, 9, 46, 15], [44, -3, 60, -1, 48, 6], [38, -14, 92, -18]], t: [[12, 6, 34, 2, 48, -4]], l: "" },
  open: { palm: "M-6,-19C14,-27 36,-24 46,-18L46,16C34,25 12,25 -6,19Z", f: [[38, -14, 70, -28], [42, -5, 80, -11], [41, 5, 78, 7], [36, 14, 66, 24]], t: [[8, -12, 14, -36, 30, -48]], l: "M10,6C22,-4 32,-2 40,2" },
  hold: { palm: "M-6,-20C14,-26 30,-24 38,-16L38,18C26,26 8,25 -6,20Z", f: [[30, -14, 52, -15], [32, -4, 56, -4.5], [32, 6, 54, 6.5], [29, 15, 48, 16]], t: [[8, -12, 22, -30, 40, -30]], l: "M40,-9.5L48,-9.5M41,1L50,1M40,11L47,11.5" }
};
function hand(kind, sk, back) {
  var h = HAND[kind], seg = function (f) { return "M" + f[0] + "," + f[1] + (f.length > 4 ? "Q" + f[2] + "," + f[3] + " " + f[4] + "," + f[5] : "L" + f[2] + "," + f[3]); };
  var fs = h.f.map(seg).join(""), ts = h.t.map(seg).join("");
  var pen = kind === "pen" ? '<g transform="translate(93,30) rotate(' + (back === undefined ? -128 : back) + ')"><path d="M0,0L16,-6H118V6H16Z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M0,0L16,-6V6Z" fill="' + INK + '"/><path d="M96,-6h22v12h-22z" fill="#1f35e0" stroke="' + INK + '" stroke-width="4"/></g>' : "";
  return '<path d="' + h.palm + '" fill="' + sk[0] + '" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round"/><path d="' + fs + '" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/>' + '<path d="' + h.palm + '" fill="' + sk[0] + '"/><path d="' + fs + '" fill="none" stroke="' + sk[0] + '" stroke-width="13" stroke-linecap="round"/>' + (h.l ? L(h.l, sk[1], 3) : "") + pen +
    '<path d="' + ts + '" fill="none" stroke="' + INK + '" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="' + ts + '" fill="none" stroke="' + sk[0] + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>' + '<path d="' + h.palm + '" fill="' + sk[0] + '" transform="translate(-1,0) scale(.8)" />';
}
/* an arm: shoulder, elbow, wrist, then which hand and its angle. front = the forearm lies over the body */
function arm(p, a, part) {
  var sd = a.e[0] > 0 ? 1 : -1, S0 = a.s || [sd * ((p.sw || 150) - 29), 213];
  var w = a.w || 62, c = p.wear[1], sx = S0[0], sy = S0[1], ex = a.e[0], ey = a.e[1], hx = a.h[0], hy = a.h[1];
  var ang = a.r === undefined ? Math.atan2(hy - ey, hx - ex) * 57.3 : a.r, P = function (d, col, wd) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + wd + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
  var u = "M" + sx + "," + sy + "L" + ex + "," + ey, f = "M" + ex + "," + ey + "L" + hx + "," + hy, dx = hx - ex, dy = hy - ey, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d, w2 = w * .74;
  var fore = function (e) { // a forearm that gets thinner
    var a0 = w / 2 + e, a1 = w2 / 2 + e, nx = -uy, ny = ux; return "M" + n1(ex + nx * a0) + "," + n1(ey + ny * a0) + "L" + n1(hx + nx * a1) + "," + n1(hy + ny * a1) + "L" + n1(hx - nx * a1) + "," + n1(hy - ny * a1) + "L" + n1(ex - nx * a0) + "," + n1(ey - ny * a0) + "Z"; };
  var cuff = '<g transform="translate(' + hx + "," + hy + ") rotate(" + n1(Math.atan2(uy, ux) * 57.3) + ')"><path d="M-12,' + -w2 / 2 + "h16v" + w2 + 'h-16z" fill="' + (p.wear[3] || c) + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/></g>';
  var stripes = p.wear[0] === "check" ? function (d) { return '<path d="' + d + '" fill="none" stroke="' + p.wear[2] + '" stroke-width="' + (w - 6) + '" stroke-dasharray="9 52" stroke-dashoffset="-30" opacity=".6"/>'; } : function () { return ""; };
  if (part === "up") return '<path d="' + u + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 10) + '"/>' + P(u, c, w) + '<path d="M' + (sx + (sx < 0 ? 10 : -10)) + "," + (sy + 13) + "L" + sx * .5 + "," + (sy + 13) + '" stroke="' + c + '" stroke-width="' + (w + 14) + '" stroke-linecap="round"/>' + stripes(u);
  var kk = part === "out" ? .5 : .34, stub = "M" + n1(ex + (sx - ex) * kk) + "," + n1(ey + (sy - ey) * kk) + "L" + ex + "," + ey;
  return '<path d="' + fore(5) + '" fill="' + INK + '"/><circle cx="' + ex + '" cy="' + ey + '" r="' + (w / 2 + 5) + '" fill="' + INK + '"/>' + (part === "out" ? '<path d="' + stub + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 10) + '"/>' : "") + '<path d="' + "M" + n1(ex + (sx - ex) * (kk + .1)) + "," + n1(ey + (sy - ey) * (kk + .1)) + "L" + ex + "," + ey + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="butt"/><circle cx="' + ex + '" cy="' + ey + '" r="' + w / 2 + '" fill="' + c + '"/><path d="' + fore(0) + '" fill="' + c + '"/>' + stripes(f) + (a.extra || "") +
    '<g transform="translate(' + n1(hx + ux * 4) + "," + n1(hy + uy * 4) + ") rotate(" + n1(ang) + ") scale(" + (a.k || 1) + "," + (a.k || 1) * (a.m ? -1 : 1) + ')">' + hand(a.hand || "rest", p.sk, a.pen) + "</g>" + cuff;
}

/* ------------------------------------------------ the people. Invented, all of them. */
var PEOPLE = {
  asha: { sk: SK.c, hair: "braid", h: "#241a22", hi: "#4a3644", w: 85, j: 55, c: 102, lash: 1, wear: ["kurta", "#1f35e0", "#1828b8", "#fff"], ear: 1, th: 8 },
  dev: { sk: SK.d, hair: "curly", h: "#1d1a22", hi: "#40394a", w: 86, j: 62, c: 104, glass: "round", wear: ["shirt", "#e2674a", "#c04e34", "#e2674a"], th: 10, sw: 158 },
  patient: { sk: SK.b, hair: "grey", h: "#5f5d6b", hi: "#8b8998", w: 88, j: 66, c: 108, tash: 1, lines: 1, wear: ["check", "#8fc0b2", "#5d9787", "#8fc0b2"], th: 11, sw: 164 },
  doc: { sk: SK.b, hair: "bun", h: "#2a2430", hi: "#524a5c", w: 85, j: 58, c: 103, lash: 1, glass: "cat", lines: 1, bindi: "#a8321f", ear: 1, wear: ["saree", "#24306f", "#e8a93c", "#c9d2ff"], th: 8, sleeve: 1 },
  rupa: { sk: SK.a, hair: "bob", h: "#33201c", hi: "#5e3d34", w: 85, j: 58, c: 101, lash: 1, wear: ["blazer", "#f0a63a", "#d78a1c", "#fff"], ear: 0, th: 8 },
  imran: { sk: SK.c, hair: "crop", h: "#1b1920", hi: "#423d4a", w: 86, j: 66, c: 106, beard: 1, wear: ["sweater", "#cdd6ff", "#9fb0f5", "#cdd6ff"], th: 11, sw: 162 },
  harjit: { sk: SK.b, hair: "turban", h: "#1f35e0", w: 86, j: 66, c: 108, beard: 2, h2: "#2a2329", wear: ["coat", "#fff", "#dfe3f2", "#ffb9a3"], th: 11, sw: 164 },
  sana: { sk: SK.a, hair: "hijab", h: "#e5879b", hi: "#f6b4c1", w: 82, j: 56, c: 101, lash: 1, wear: ["coat", "#fff", "#dfe3f2", "#4b3a63"], th: 8 },
  rao: { sk: SK.d, hair: "side", h: "#d7d9e2", hi: "#fff", w: 88, j: 64, c: 106, glass: "round", wtash: 1, lines: 1, wear: ["coat", "#fff", "#dfe3f2", "#9db1ff"], th: 10, sw: 164 },
  leela: { sk: SK.e, hair: "big", h: "#241c20", hi: "#4d3d42", w: 84, j: 56, c: 101, lash: 1, ear: 1, wear: ["coat", "#fff", "#dfe3f2", "#e2674a"], th: 8 },
  mira: { sk: SK.b, hair: "long", h: "#3a231b", hi: "#6a4334", w: 84, j: 55, c: 101, lash: 1, phones: 1, wear: ["hoodie", "#a99cf0", "#8a7adf", "#a99cf0"], th: 8 }
};

function glasses(k) {
  var one = function (s) { return k === "cat" ? '<path d="M' + 12 * s + ",-24C" + 24 * s + ",-32 " + 50 * s + ",-32 " + 64 * s + ",-28C" + 64 * s + ",-2 " + 56 * s + ",20 " + 38 * s + ",20C" + 20 * s + ",20 " + 12 * s + ",0 " + 12 * s + ',-24Z"/>' : '<circle cx="' + 37 * s + '" cy="-4" r="27"/>'; };
  return '<g fill="rgba(255,255,255,0)" stroke="' + INK + '" stroke-width="5">' + one(-1) + one(1) + '</g>' + L(k === "cat" ? "M-12,-16Q0,-23 12,-16" : "M-10,-8Q0,-15 10,-8", INK, 5);
}

/* everything the pose decides, in one place: used for the first drawing and for every movement */
function shape(p, q) {
  var e = eye(q), m = mouth(q), t = q.turn, far = function (s) { return 1 - Math.max(0, s * t) * .14; };
  return {
    head: "translate(" + n1(t * 3) + "," + n1(q.nod) + ") rotate(" + n1(q.tilt) + " 0 112)", body: "translate(0," + n1(-q.sh) + ")",
    skin: faceShape(p, t), feat: "translate(" + n1(t * 17) + "," + n1(q.nod * .55) + ")", ears: "translate(" + n1(-t * 7) + ",0)", hf: "translate(" + n1(t * 3) + "," + n1(q.nod * .15) + ")", hb: "translate(" + n1(-t * 7) + ",0)",
    e: e, el: "translate(" + n1(-36) + ",-2) scale(" + n1(-far(-1) * 10) / 10 + ",1)", er: "translate(36,-2) scale(" + n1(far(1) * 10) / 10 + ",1)",
    gl: "translate(" + n1(-q.gx - .5) + "," + n1(q.gy + 1) + ")", gr: "translate(" + n1(q.gx - .5) + "," + n1(q.gy + 1) + ")", bl: brow(q, -1, p.th || 8), br: brow(q, 1, p.th || 8), m: m, blush: q.bl
  };
}
var uid = 0, mark = "c", POSES = {};
/* The server draws with its own letter, so its ids never meet those of the browser. */
function ids(letter) { uid = 0; mark = letter; }
function markup(who, o) {
  o = o || {}; var p = PEOPLE[who], sk = p.sk, q = pose(o.face || "calm", o.pose), z = shape(p, q), id = mark + (++uid), H = HAIR[p.hair](p.h, p.hi || "rgba(255,255,255,.3)");
  var eyeOne = function (s, k) { return '<g data-k="e' + s + '" transform="' + z["e" + s] + '"><clipPath id="' + id + s + '"><path data-k="ec" d="' + z.e.all + '"/></clipPath><path data-k="ew" d="' + z.e.all + '" fill="#fff"/><g clip-path="url(#' + id + s + ')"><g data-k="g' + s + '" transform="' + z["g" + s] + '"><circle r="11.5" fill="#33201a"/><circle r="6.5" fill="#0b0c12"/><circle cx="' + 4 * k + '" cy="-5" r="3.6" fill="#fff"/></g><path d="M-20,-24H20V-9Q0,-15 -20,-9Z" fill="' + INK + '" opacity=".12"/></g><path data-k="el2" d="' + z.e.low + '" fill="none" stroke="' + sk[1] + '" stroke-width="3" stroke-linecap="round"/><path data-k="et" d="' + z.e.top + '" fill="none" stroke="' + INK + '" stroke-width="' + (p.lash ? 6 : 5) + '" stroke-linecap="round"/>' + (p.lash ? '<path data-k="ls" d="M15,0L24,-6M11,-7L18,-15" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' : "") + "</g>"; };
  var beard = p.beard ? S("M-86,-8C-88,40 -76,84 -44,106C-20,120 20,120 44,106C76,84 88,40 86,-8C80,24 68,34 48,34C28,36 16,30 0,30C-16,30 -28,36 -48,34C-68,34 -80,24 -86,-8Z", p.h2 || p.h, 5) + (p.beard === 2 ? S("M-40,100C-30,142 30,142 40,100Z", p.h2 || p.h, 5) + '<path d="M-44,88C-20,112 20,112 44,88L38,106C16,124 -16,124 -38,106Z" fill="' + (p.h2 || p.h) + '"/>' : "") + '<path data-k="lip" d="M-24,56C-14,48 14,48 24,56C20,74 -20,74 -24,56Z" fill="' + sk[1] + '" opacity="0"/>' : "";
  var tash = p.tash || p.wtash ? S("M0,38C-10,32 -26,36 -34,50C-22,54 -8,54 0,48C8,54 22,54 34,50C26,36 10,32 0,38Z", p.wtash ? "#e4e6ee" : "#5f5d6b", 4) : "";
  var bodyC = p.wear[1], arms = (o.arms || []), behind = arms.filter(function (a) { return a.back; }), front = arms.filter(function (a) { return !a.back; });
  var t = torso(p);
  POSES[id] = q; return '<g class="who" data-id="' + id + '" data-who="' + who + '" transform="translate(' + (o.x || 0) + "," + (o.y || 0) + ") scale(" + (o.s || 1) * (o.flip ? -1 : 1) + "," + (o.s || 1) + ')">' +
    '<g data-k="headb" transform="' + z.head + '"><g data-k="hb" transform="' + z.hb + '">' + (H.back || "") + "</g></g>" +
    '<g data-k="body" transform="' + z.body + '">' + behind.map(function (a) { return arm(p, a, "up") + arm(p, a); }).join("") + S(t, bodyC, 5.5) + front.map(function (a) { return arm(p, a, "up"); }).join("") +
      S("M-35,60L-36,130C-30,164 -12,176 0,176C12,176 30,164 36,130L35,60Z", sk[0], 5) + '<path d="M-33,92C-14,124 22,124 34,88L34,124C16,146 -14,144 -34,122Z" fill="' + sk[1] + '"/>' +
      WEAR[p.wear[0]](p.wear[1], p.wear[2], p.wear[3]) + (o.mid || "") + (arms.length ? "" : L("M" + (-(p.sw || 150) + 40) + ",262C" + (-(p.sw || 150) + 46) + ",300 " + (-(p.sw || 150) + 44) + ",330 " + (-(p.sw || 150) + 40) + ",360M" + ((p.sw || 150) - 40) + ",262C" + ((p.sw || 150) - 46) + ",300 " + ((p.sw || 150) - 44) + ",330 " + ((p.sw || 150) - 40) + ",360", INK, 4)) + (H.over || "") + "</g>" +
    '<g data-k="head" transform="' + z.head + '"><g data-k="ears" transform="' + z.ears + '">' + (p.hair === "hijab" ? "" : S("M-80,-18C-104,-32 -112,4 -98,22C-92,32 -82,30 -78,22Z", sk[0]) + S("M80,-18C104,-32 112,4 98,22C92,32 82,30 78,22Z", sk[0]) + L("M-90,-6C-98,-4 -98,8 -90,12M90,-6C98,-4 98,8 90,12", sk[1], 4) + (p.ear ? '<g fill="#f3c04b" stroke="' + INK + '" stroke-width="3.5"><circle cx="-93" cy="36" r="6"/><circle cx="93" cy="36" r="6"/></g>' : "")) + "</g>" +
      '<path data-k="skin" d="' + z.skin + '" fill="' + sk[0] + '" stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round"/>' +
      '<g data-k="feat" transform="' + z.feat + '"><g data-k="blush" fill="' + sk[2] + '" opacity="' + z.blush + '"><ellipse cx="-50" cy="31" rx="15" ry="9"/><ellipse cx="50" cy="31" rx="15" ry="9"/></g>' + beard + tash +
        '<g data-k="mouth" transform="translate(0,60)"><clipPath id="' + id + 'm"><path data-k="mc" d="' + z.m.all + '"/></clipPath><path data-k="ma" d="' + z.m.all + '" fill="#5a1a1e"/><g clip-path="url(#' + id + 'm)"><path data-k="mt" d="' + teeth(q, z.m) + '" fill="#fff"/><ellipse data-k="mg" cx="0" cy="' + n1(z.m.dn * .8 + 6) + '" rx="13" ry="9" fill="#e0706b"/></g><path data-k="mo" d="' + z.m.all + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>' +
        L("M3,2C7,14 15,24 13,31C10,37 0,38 -6,34", p.sk === SK.e ? "#3d1f10" : INK, 4.2) + (p.lines ? L("M-24,44C-29,50 -31,56 -31,62M27,44C32,50 34,56 34,62M-48,16C-42,20 -34,22 -28,20M28,20C34,22 42,20 48,16", sk[1], 3.4) : "") +
        eyeOne("l", 1) + eyeOne("r", 1) + '<path data-k="bl" d="' + z.bl + '" fill="' + (p.wtash ? "#e4e6ee" : p.hair === "hijab" ? "#3a2622" : p.hair === "turban" ? "#2a2329" : p.h) + '"' + (p.wtash ? ' stroke="' + INK + '" stroke-width="2.5"' : "") + '/><path data-k="br" d="' + z.br + '" fill="' + (p.wtash ? "#e4e6ee" : p.hair === "hijab" ? "#3a2622" : p.hair === "turban" ? "#2a2329" : p.h) + '"' + (p.wtash ? ' stroke="' + INK + '" stroke-width="2.5"' : "") + "/>" + (p.bindi ? '<circle cx="0" cy="-46" r="5.5" fill="' + p.bindi + '"/>' : "") + (p.glass ? glasses(p.glass) : "") + "</g>" +
      '<g data-k="hf" transform="' + z.hf + '">' + (H.front || "") + (p.phones ? S("M-108,-6C-118,-168 118,-168 108,-6L96,-6C100,-146 -100,-146 -96,-6Z", "#fff") + S("M-122,-20C-122,-34 -92,-34 -90,-20L-90,34C-92,46 -122,46 -122,34Z", "#1f35e0") + S("M122,-20C122,-34 92,-34 90,-20L90,34C92,46 122,46 122,34Z", "#1f35e0") : "") + "</g></g>" +
    '<g data-k="arms" transform="' + z.body + '">' + (o.armsOut ? "" : front.map(function (a) { return arm(p, a); }).join("")) + (o.over || "") + "</g></g>";
}
function teeth(q, m) { var k = Math.max(0, Math.min(1, (q.mo - 4) / 8)) * (q.mc > 6 ? 1 : .55), y = m.up * .7; return "M-40,-30H40V" + n1(y + 7 * k) + "Q0," + n1(y + 10 * k) + " -40," + n1(y + 7 * k) + "Z"; }

/* ------------------------------------------------ movement */
function rig(el, more) {
  var p = PEOPLE[el.dataset.who], k = {}, q = POSES[el.dataset.id] || null;
  [el].concat(more || []).forEach(function (e) { e.querySelectorAll("[data-k]").forEach(function (n) { (k[n.dataset.k] = k[n.dataset.k] || []).push(n); }); });
  var set = function (key, a, v) { if (k[key]) for (var i = 0; i < k[key].length; i++) k[key][i].setAttribute(a, v); };
  function draw(next) {
    q = next; var z = shape(p, q);
    set("head", "transform", z.head); set("headb", "transform", z.head); set("body", "transform", z.body); set("arms", "transform", z.body);
    set("skin", "d", z.skin); set("feat", "transform", z.feat); set("ears", "transform", z.ears); set("hf", "transform", z.hf); set("hb", "transform", z.hb);
    set("el", "transform", z.el); set("er", "transform", z.er); set("gl", "transform", z.gl); set("gr", "transform", z.gr);
    set("ec", "d", z.e.all); set("ew", "d", z.e.all); set("et", "d", z.e.top); set("el2", "d", z.e.low);
    set("ls", "transform", "translate(0," + n1(Math.max(0, q.lid) * 9) + ")");
    set("bl", "d", z.bl); set("br", "d", z.br); set("mc", "d", z.m.all); set("ma", "d", z.m.all); set("mo", "d", z.m.all); set("mt", "d", teeth(q, z.m)); set("mg", "cy", n1(z.m.dn * .8 + 6)); set("blush", "opacity", q.bl);
  }
  var api = {
    el: el, who: el.dataset.who, get now() { return q; },
    set: function (f, more) { draw(pose(f, more)); return api; },
    /* a function of 0..1 that walks from the present face to the next one */
    way: function (f, more) { var a = null, b = pose(f, more); return function (t) { if (!a) a = Object.assign({}, q || REST); var c = {}; for (var key in b) c[key] = a[key] + (b[key] - a[key]) * t; draw(c); }; },
    patch: function (more) { draw(Object.assign({}, q || REST, more)); }
  };
  return api;
}

export const Cast = { ids: ids, reach: function (who, list) { var p = PEOPLE[who]; return '<g data-k="arms">' + list.map(function (a) { return arm(p, a, "out"); }).join("") + "</g>"; }, PEOPLE: PEOPLE, FACES: FACES, INK: INK, SK: SK, pose: pose, markup: markup, rig: rig, hand: hand, S: S, L: L, blob: blob };
