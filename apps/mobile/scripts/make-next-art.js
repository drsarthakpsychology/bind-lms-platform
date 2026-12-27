/* global ART, __dirname */
/* Turns the model's art file (art/art.js: the marker icons and Soch in cut paper) into plain data for the app.
 *   node scripts/make-next-art.js <path to art.js>
 * Writes src/next/kit/icons.gen.ts and src/next/kit/soch.gen.ts. The result is committed; run it again only when a
 * picture is added or changed. New icons go in EXTRA, in the same words as art.js: points of one marker stroke,
 * "/" for a sharp corner, "o x,y r" a dot, "c x,y r" a ring, "f" a filled shape, "w1.9" a thinner marker. */
const fs = require("node:fs");
const path = require("node:path");
const EXTRA = {
bookmark:"6,3.2/ 18,3.2/ 18,20.8/ 12,15.8/ 6,20.8/ 6,3",
full:"9.4,3.6/ 3.6,3.6/ 3.6,9.4;14.6,3.6/ 20.4,3.6/ 20.4,9.4;20.4,14.6/ 20.4,20.4/ 14.6,20.4;9.4,20.4/ 3.6,20.4/ 3.6,14.6",
unfull:"3.6,9.4/ 9.4,9.4/ 9.4,3.6;20.4,9.4/ 14.6,9.4/ 14.6,3.6;14.6,20.4/ 14.6,14.6/ 20.4,14.6;9.4,20.4/ 9.4,14.6/ 3.6,14.6",
highlighter:"14.8,3.4/ 20.6,9.2/ 12.4,16.4/ 7.6,11.6/ 14.8,3.4;7.4,12.2/ 5.4,15.8/ 8.2,18.6/ 11.8,16.6;w2.6 3.4,21 20.6,20.9",
minus:"w2.8 3.8,12.1 20.2,11.9",
warn:"12,3.4/ 21.6,20.2/ 2.4,20.2/ 12,3.2;w2.4 12,9.4 12,14.2;o 12,17.3 1.4",
  info:"c 12,12 8.9;w2.4 12,11.2 12,16.6;o 12,7.8 1.45",
  trash:"4,6.6 20,6.4;6,6.8/ 7.2,20.8/ 16.8,20.8/ 18,6.8;9,6.2/ 9.4,3.2/ 14.6,3.2/ 15,6.2;w1.8 10.2,10.4 10.6,17;w1.8 13.8,10.4 13.4,17",
  photo:"3,4.4/ 21,4.4/ 21,19.6/ 3,19.6/ 3,4.2;3.6,17.4/ 9.2,11.4/ 13.4,15.8/ 16.2,13.2/ 20.6,17;o 15.8,8.8 1.7",
  mail:"2.8,5.2/ 21.2,5.2/ 21.2,18.8/ 2.8,18.8/ 2.8,5;3.4,6/ 12,13/ 20.6,6",
  settings:"3,7.2 5.6,7.2;11.4,7.2 21,7.1;3,16.9 12.6,16.9;18.4,16.8 21,16.8;c 8.5,7.2 2.7;c 15.5,16.8 2.7",
  share:"12,3.4 12,14.6;7.2,7.8/ 12,3/ 16.8,7.8;7.6,11/ 4.4,11/ 4.4,20.8/ 19.6,20.8/ 19.6,11/ 16.4,11",
  download:"12,3.2 12,14.8;7.2,10.6/ 12,15.4/ 16.8,10.6;4,17.2/ 4,20.6/ 20,20.6/ 20,17.2",
  offline:"7.2,18.6 3.8,17.6 2.4,14.4 4,11.2 7,10.4 8.2,7.2 11.6,5.4 15.2,6.6 17,10 20.2,11.2 21.6,14.4 20,17.6 16.8,18.6 7,18.6;w2.5 4,3.6 20.4,21.2",
  down:"w2.6 5,8.8/ 12,16/ 19,8.8",
  up:"w2.6 5,15.6/ 12,8.4/ 19,15.6",
  next:"w2.6 9,5/ 16,12/ 9,19",
  key:"c 7.8,15.6 4.4;11,12.4 20.4,3.6;16.2,7.8/ 19.4,11;13.4,10.4/ 15.6,12.6",
  pause:"w3.2 8,4.6 8,19.4;w3.2 16,4.6 16,19.4",
  copy:"8.4,8.2/ 20.6,8.2/ 20.6,20.8/ 8.4,20.8/ 8.4,8;15.4,5.4/ 15.4,3.2/ 3.4,3.2/ 3.4,15.8/ 5.6,15.8",
  video:"2.6,6/ 15.4,6/ 15.4,18/ 2.6,18/ 2.6,5.8;15.8,10.6/ 21.4,7.2/ 21.4,16.8/ 15.8,13.4",
  mic:"12,3 14.6,4.2 15.2,7 15.2,10.4 14.4,13 12,14 9.6,13 8.8,10.4 8.8,7 9.4,4.2 12,3;5.4,11 6.6,15.8 12,17.8 17.4,15.8 18.6,11;12,18 12,21.4",
  sun:"c 12,12 4.1;12,2.4 12,4.8;12,19.2 12,21.6;2.4,12 4.8,12;19.2,12 21.6,12;5.2,5.2 6.9,6.9;17.1,17.1 18.8,18.8;18.8,5.2 17.1,6.9;6.9,17.1 5.2,18.8",
  refresh:"19.8,9.4 16.8,5.2 11.8,3.8 6.8,6 4.2,10.8 5,16 9,19.6 14.2,20 18.6,17.2;w2.3 20.6,3.8/ 20,9.8/ 14.2,9",
  seat:"6.6,3.4/ 7.4,13/ 16.6,13/ 17.4,3.4;4.6,13.4/ 19.4,13.4;6.4,13.8 5.8,20.8;17.6,13.8 18.2,20.8",
  qr:"3.4,3.4/ 9.6,3.4/ 9.6,9.6/ 3.4,9.6/ 3.4,3.2;14.4,3.4/ 20.6,3.4/ 20.6,9.6/ 14.4,9.6/ 14.4,3.2;3.4,14.4/ 9.6,14.4/ 9.6,20.6/ 3.4,20.6/ 3.4,14.2;o 15.4,15.4 1.5;o 19.8,15.4 1.3;o 15.4,19.8 1.3;o 19.8,19.8 1.5",
  device:"6.6,2.8/ 17.4,2.8/ 17.4,21.2/ 6.6,21.2/ 6.6,2.6;w1.9 10.4,17.8 13.6,17.7",
  sound:"3,9.2/ 6.8,9.2/ 11.8,4.8/ 11.8,19.2/ 6.8,14.8/ 3,14.8/ 3,9;15.2,9 16.4,12 15.2,15;18.4,6.4 20.8,12 18.4,17.6",
  certificate:"3,4/ 21,4/ 21,15.4/ 16.6,15.4;7.6,15.4/ 3,15.4/ 3,3.8;c 12.1,13.6 3.2;10.4,16.6/ 9.6,21.4/ 12.1,20/ 14.6,21.4/ 13.8,16.6;w1.8 7,8 17,7.9"
};
global.window = global;
let src = fs.readFileSync(process.argv[2], "utf8");
src = src.replace("const W=2.25;", `Object.assign(I,${JSON.stringify(EXTRA)});const W=2.25;`).replace("return{icon,soch,", "return{icon,I,build,").replace(/return`<svg viewBox="0 0 200 200"/, 'return{dx:{hello:-6,think:-4,win:-5,rest:-7}[pose],L};return`<svg viewBox="0 0 200 200"');
(0, eval)(src);
const out = (f, t) => fs.writeFileSync(path.join(__dirname, "../src/next/kit", f), t);
const head = "// Made by scripts/make-next-art.js. Do not edit by hand.\n";
const d = (k) => / d="([^"]+)"/.exec(ART.icon(k))[1];
out("icons.gen.ts", head + "export const ICONS = {\n" + Object.keys(ART.I).map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(d(k))},`).join("\n") + "\n} as const;\n");
const poses = {};
for (const p of ["hello", "think", "win", "rest"]) {
  const { dx, L } = ART.build(p);
  poses[p] = { dx, pieces: L.map((l) => [l.d, l.f, l.lift, l.edge ? 1 : 0, l.card || 0]) };
}
out("soch.gen.ts", head + "/** One paper piece: path, colour, lift (shadow), on the white backing (1) or not, white rim. */\nexport type Piece = [string, string, number, number, number];\nexport const SOCH = " + JSON.stringify(poses) + " as unknown as Record<\"hello\" | \"think\" | \"win\" | \"rest\", { dx: number; pieces: Piece[] }>;\n");
