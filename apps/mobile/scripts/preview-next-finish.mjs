/**
 * Turns an Expo web export into files that work from any folder: relative addresses, and the small bar on top
 * (student or admin, day or night, text size). Called by preview-next.sh.
 */
import fs from "node:fs";
import path from "node:path";

const [, , from, to] = process.argv;
fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

// Folders whose name starts with "_" or is "node_modules" are left out by some hosts.
const names = [["_expo/static/js/web", "js"], ["assets/node_modules", "assets/lib"]];
for (const [a, b] of names) if (fs.existsSync(path.join(to, a))) {
  fs.mkdirSync(path.dirname(path.join(to, b)), { recursive: true });
  fs.renameSync(path.join(to, a), path.join(to, b));
}
fs.rmSync(path.join(to, "_expo"), { recursive: true, force: true });
fs.rmSync(path.join(to, "metadata.json"), { force: true });

let n = 0;
const js = walk(to).filter((f) => f.endsWith(".js"));
for (const f of js) {
  let s = fs.readFileSync(f, "utf8");
  s = s.replaceAll("/assets/node_modules/", "/assets/lib/").replaceAll("/_expo/static/js/web/", "/js/");
  // "/assets/x.png" becomes the page's own folder + "assets/x.png".
  s = s.replace(/(["'`])\/((?:assets|js)\/)/g, (_m, q, p) => (n++, `window.__vibhaBase+${q}${p}`));
  // The router reads its first page from the browser's address: here it is what stands after "#", else the front door.
  s = s.replaceAll("new URL(window.location.href)", "window.__vibhaFirst()");
  fs.writeFileSync(f, s);
}
const scripts = fs.readFileSync(path.join(to, "index.html"), "utf8").match(/<script[^>]+src="[^"]+"/g)?.map((m) => /src="([^"]+)"/.exec(m)[1].replace("/_expo/static/js/web/", "js/").replace(/^\//, "")) ?? [];
if (!scripts.length) throw new Error("no script in the export");
const css = `html,body{height:100%;margin:0}body{display:flex;flex-direction:column;background:#07080d;overflow:hidden}
#bar{flex:none;display:flex;gap:2px;justify-content:center;padding:3px 6px;background:#fff;color:#10131f;font:600 14px/1.1 system-ui,sans-serif;border-bottom:1px solid #e3e5ec}
#bar.n{background:#07080d;color:#f1f3fa;border-color:#2c3247}#bar button{flex:1 1 auto;max-width:150px;min-height:40px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer}
#bar button[aria-pressed=true]{background:#e6e8ef}#bar.n button[aria-pressed=true]{background:#2b3147}#menu{position:absolute;right:6px;top:47px;z-index:9;display:grid;min-width:220px;max-height:70vh;overflow:auto;padding:6px;border-radius:0 0 10px 10px;background:inherit;box-shadow:0 14px 34px #0006}#bar #menu button{max-width:none;text-align:left;padding:0 12px;min-height:46px}#bar{position:relative;z-index:9}
#root{flex:1;min-height:0;display:flex;position:relative;width:100%;margin:auto;overflow:hidden}
@media(min-width:700px){#root{width:var(--w,400px);max-height:860px;border-radius:26px}}`;
const bar = `(()=>{const q=new URLSearchParams(location.search),S={side:q.get("as")||"admin",theme:q.get("theme")==="dark"?"dark":"light",scale:+(q.get("text")||100)};const b=document.getElementById("bar");
const send=o=>window.vibhaPreview&&window.vibhaPreview(o);
const mk=(t,on,f)=>{const e=document.createElement("button");e.textContent=t;if(on!=null)e.setAttribute("aria-pressed",on);e.onclick=f;return e};
const draw=()=>{b.className=S.theme==="dark"?"n":"";b.replaceChildren(mk("Kavya",S.side==="admin",()=>{S.side="admin";send({side:"admin"});draw()}),mk("Student",S.side==="student",()=>{S.side="student";send({side:"student"});draw()}),mk("Night",S.theme==="dark",()=>{S.theme=S.theme==="dark"?"light":"dark";send({theme:S.theme});draw()}),mk("Text "+S.scale+"%",S.scale>100,()=>{S.scale={100:130,130:160,160:200,200:100}[S.scale]||100;send({scale:S.scale/100});draw()}),mk("More",null,menu))};
const menu=()=>{const old=document.getElementById("menu");if(old)return old.remove();const m=document.createElement("div");m.id="menu";m.append(mk("All parts",null,()=>{m.remove();send({at:"/kit"})}),...(window.vibhaMoments?window.vibhaMoments():[]).map(n=>mk(n,null,()=>{m.remove();send({moment:n})})));b.append(m)};
if(q.get("bar")==="0")b.remove();else draw();const first=location.hash.slice(1);window.addEventListener("vibha-ready",()=>{send({theme:S.theme,scale:S.scale/100,side:S.side,at:/^\\/(admin|clinic|learn|kit|me|practise)/.test(first)?first:undefined})},{once:true});if(q.get("wide")==="1")document.body.style.setProperty("--w","min(94vw,834px)")})()`;
fs.writeFileSync(
  path.join(to, "index.html"),
  `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>VIBHA, the new app</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><style>${css}</style></head>
<body><div id="bar" role="group" aria-label="Try"></div><div id="root"></div>
<script>window.__vibhaBase=location.href.split(/[?#]/)[0].replace(/[^/]*$/,"");window.__vibhaFirst=()=>new URL(/^#\\//.test(location.hash)?location.hash.slice(1):"/","https://preview.invalid");</script>
<script>${bar}</script>
${scripts.map((s) => `<script src="${s}" defer></script>`).join("\n")}
</body></html>
`,
);
if (!js.some((f) => fs.readFileSync(f, "utf8").includes("window.__vibhaFirst()"))) throw new Error("the router's first page was not found: expo-router changed");
const left = js.flatMap((f) => fs.readFileSync(f, "utf8").match(/["'`]\/assets\/[^"'`]{0,60}/g) ?? []);
console.log(`preview in ${to}: ${walk(to).length} files, ${n} addresses made relative${left.length ? `, STILL ABSOLUTE: ${left.slice(0, 3)}` : ""}`);
