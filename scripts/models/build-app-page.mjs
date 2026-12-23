/**
 * Puts the website's 3D models into the phone app:
 *   apps/mobile/src/models3d/generated/page.ts    the model page (one HTML string)
 *   apps/mobile/src/models3d/generated/brain.ts   the brain's shape
 *   apps/mobile/src/models3d/shared/*.ts          word lists and state types, copied
 * Run it after any change to src/components/models3d/core, src/lib/models or
 * brain-paths.ts:  node scripts/models/build-app-page.mjs
 * src/components/models3d/app-copy.test.ts fails when the copies are old.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const app = path.join(root, "apps/mobile/src/models3d");
export const COPIES = {
  "states.ts": "src/components/models3d/core/states.ts",
  "brain-info.ts": "src/components/models3d/core/brain-info.ts",
  "brain-paths.ts": "src/components/study/scenes/brain-paths.ts",
  "brain-parts.ts": "src/lib/models/brain-parts.ts",
  "brain-spots.ts": "src/lib/models/brain-spots.ts",
  "receptors.ts": "src/lib/models/receptors.ts",
  "dopamine.ts": "src/lib/models/dopamine.ts",
  "stimulation.ts": "src/lib/models/stimulation.ts",
  "synapse-drugs.ts": "src/lib/models/synapse-drugs.ts",
};
export const copyOf = (file) =>
  `/* Copied from ${file} by scripts/models/build-app-page.mjs. Change it there. */\n` +
  fs.readFileSync(path.join(root, file), "utf8").replace(/"@\/components\/models3d\/core\/([\w-]+)"/g, '"./$1"').replace('import type { V3 } from "./kit";', 'import type { Vec as V3 } from "./states";');

async function main() {
  const out = await build({ absWorkingDir: root, entryPoints: ["src/components/models3d/app-page.ts"], bundle: true, minify: true, write: false, format: "iife", target: "es2020", legalComments: "none", tsconfig: "tsconfig.json", alias: { "@": "./src" } });
  const js = out.outputFiles[0].text.replaceAll("</script", "<\\/script");
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:"><style>html,body{margin:0;height:100%;overflow:hidden;background:radial-gradient(circle at 50% 42%,rgba(29,68,216,.10),rgba(29,68,216,0) 68%);font-family:system-ui,sans-serif;-webkit-user-select:none;user-select:none}#c{position:fixed;left:0;top:0;width:100%;height:100%;display:block;touch-action:none}#o{position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none}</style></head><body><canvas id="c"></canvas><div id="o"></div><script>${js}</script></body></html>`;
  fs.mkdirSync(path.join(app, "generated"), { recursive: true });
  fs.mkdirSync(path.join(app, "shared"), { recursive: true });
  const head = "/* Made by scripts/models/build-app-page.mjs. Do not edit. */\n/* eslint-disable */\n";
  fs.writeFileSync(path.join(app, "generated/page.ts"), `${head}export const PAGE: string = ${JSON.stringify(html)};\n`);
  fs.writeFileSync(path.join(app, "generated/brain.ts"), `${head}export const BRAIN: string = "${fs.readFileSync(path.join(root, "public/models/brain-light-1.bin")).toString("base64")}";\nexport const BRAIN_FULL: string = "${fs.readFileSync(path.join(root, "public/models/brain-full-1.bin")).toString("base64")}";\n`);
  for (const [to, from] of Object.entries(COPIES)) fs.writeFileSync(path.join(app, "shared", to), copyOf(from));
  console.log("page KB", Math.round(html.length / 1024));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
