/**
 * Takes the still pictures of the 3D models: shown while a model loads and on
 * devices that cannot draw 3D. Writes public/models/still-*.webp, the same
 * files in apps/mobile/assets/models, and src/lib/models/brain-spots.ts (where
 * each part's number goes on the two brain pictures).
 *   node scripts/models/build-stills.mjs [path to a Chromium]
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = await build({ absWorkingDir: root, entryPoints: ["scripts/models/stills-page.ts"], bundle: true, write: false, format: "iife", tsconfig: "tsconfig.json", alias: { "@": "./src" } });
const page = `<!doctype html><body style="margin:0;font-family:Archivo,system-ui,sans-serif"></body><script>${out.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`;
const srv = http
  .createServer((q, r) => {
    const f = path.join(root, "public", path.normalize(q.url));
    if (q.url.startsWith("/models/") && fs.existsSync(f)) r.end(fs.readFileSync(f));
    else {
      r.setHeader("content-type", "text/html; charset=utf-8");
      r.end(page);
    }
  })
  .listen(0);
const syn = { drug: "none", tx: "messenger" };
const rec = { build: "coupled", crowd: 0.5 };
const SHOTS = [
  ["brain-side", "brain", { focus: [], pick: null, view: "side" }],
  ["brain-inside", "brain", { focus: ["thalamus", "hypothalamus", "amygdala", "hippocampus", "basal-ganglia"], pick: null, view: "inside" }],
  ...["mesolimbic", "mesocortical", "nigrostriatal", "tuberoinfundibular"].map((p) => [`path-${p}`, "brain", { path: p }]),
  ["neuron-myelin", "neuron", { myelin: true, shot: 0 }, 230],
  ["neuron-bare", "neuron", { myelin: false, shot: 0 }, 230],
  ...["signal", "calcium", "release", "bind", "reuptake", "breakdown"].map((s) => [`synapse-${s}`, "synapse", { step: s, ...syn }]),
  ["receptor-on", "receptor", { ...rec, ligand: "full", ligandName: "messenger", signal: 1 }],
  ["receptor-off", "receptor", { ...rec, ligand: "none", signal: 0.1 }],
  ["receptor-blocked", "receptor", { ...rec, ligand: "antagonist", ligandName: "blocker", signal: 0.1 }],
  ["gaba-open", "receptor", { build: "pentamer", ligand: "full", ligandName: "GABA", signal: 0.85, ion: "chloride" }],
  ["gaba-shut", "receptor", { build: "pentamer", ligand: "none", signal: 0.02, ion: "chloride" }],
  ["nmda-open", "receptor", { build: "tetramer", ligand: "full", ligandName: "glutamate and glycine", signal: 1, ion: "calcium" }],
  ["nmda-shut", "receptor", { build: "tetramer", ligand: "full", ligandName: "glutamate and glycine", signal: 0.02, plug: { look: "magnesium", name: "magnesium" }, ion: "calcium" }],
];
const b = await chromium.launch({ executablePath: process.argv[2], args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 360, height: 310 }, deviceScaleFactor: 2 });
const conv = await b.newPage();
const spots = {};
for (const [name, kind, state, h = 310] of SHOTS) {
  await p.goto(`http://localhost:${srv.address().port}/`);
  const s = await p.evaluate(([k, st, hh]) => window.shoot(k, st, 360, hh), [kind, state, h]);
  if (s) Object.assign(spots, s);
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 360, height: h }, omitBackground: true });
  const webp = await conv.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.8).split(",")[1];
  }, png.toString("base64"));
  for (const dir of ["public/models", "apps/mobile/assets/models"]) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    fs.writeFileSync(path.join(root, dir, `still-${name}.webp`), Buffer.from(webp, "base64"));
  }
}
fs.writeFileSync(
  path.join(root, "src/lib/models/brain-spots.ts"),
  `/* Made by scripts/models/build-stills.mjs. Do not edit. */\n/** Where each part is on the still brain pictures, in percent from the left and the top. */\nexport const BRAIN_SPOTS: Record<string, [number, number]> = ${JSON.stringify(spots, null, 2)};\n`,
);
await b.close();
srv.close();
console.log("stills", SHOTS.length);
