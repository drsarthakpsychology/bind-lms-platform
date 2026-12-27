/**
 * Where the 3D clinic stands: under the words on a phone and an upright tablet, the whole right side on a laptop.
 * The first screen is blue. From a.css in the workshop of the clinic, fitted to this page.
 */
export const PICTURE_A_CSS = String.raw`
html[data-picture=a] .v-top:not(.down){background:var(--blue);color:#fff;--words:#fff}
.v-first{background:var(--blue);color:#fff;--ground:var(--blue);--words:#fff;--link:#fff;--quiet:#e3e7ff;position:relative;overflow:hidden}
.v-first .v-rooms button:not([aria-pressed=true]){color:var(--ink)}
@media(hover:hover) and (pointer:fine){.v-first .btn-line:hover{background:rgba(255,255,255,.14)}.v-top:not(.down) nav>a:not(.btn):hover{color:#fff;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}}
#stage{overflow:hidden;isolation:isolate}
#stage canvas,#stage .flat{position:absolute;inset:0;width:100%;height:100%}
#stage canvas{opacity:0;cursor:grab;outline:0}
#stage canvas.point{cursor:pointer}
#stage.live canvas{opacity:1}
#stage.live .flat{visibility:hidden}
.flat{display:grid;place-items:center;container-type:size}
.frame{position:relative;width:min(100cqw,130cqh);aspect-ratio:1.3}
.frame img{position:absolute;inset:0;width:100%;height:100%;-webkit-user-drag:none;user-select:none}
.frame .up{opacity:0;transition:opacity .35s ease;border-radius:10px}
.frame .up.on{opacity:1}
.frame .shut{clip-path:inset(0)}
.frame .night{position:absolute;inset:0;background:#0b1240;opacity:.78;transition:opacity .3s ease}
.frame .night.lit{opacity:0}
.whole{position:absolute;right:10px;bottom:10px;z-index:3;min-height:48px;padding:0 16px;border-radius:10px;background:#fff;color:var(--ink);font-weight:600;font-size:16px;display:flex;align-items:center;gap:8px;opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .2s ease,transform .3s var(--out),visibility 0s .2s}
.whole svg{width:18px;height:18px}
.inside .whole{opacity:1;visibility:visible;transform:none;transition-delay:0s}
.v-door{min-height:48px;margin-left:auto}
.hint{position:absolute;left:50%;bottom:10px;z-index:3;padding:9px 16px;border-radius:10px;background:var(--ink);color:#fff;font-size:16px;font-weight:600;line-height:1.3;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,8px);transition:opacity .25s ease,transform .3s var(--out)}
.hinting .hint{opacity:1;transform:translate(-50%,0)}
@media(max-width:699px){#stage{margin-top:10px;height:clamp(270px,min(80vw,42svh),420px)}.v-note{padding-top:2px;min-height:48px}.v-rooms{padding-top:4px}.v-answers{padding-bottom:12px}}
@media(min-width:700px) and (max-width:1023px){.v-rooms button{padding:0 18px}#stage{height:clamp(480px,50svh,640px);margin-top:14px}}
@media(min-width:700px) and (max-width:1023px) and (max-height:560px){#stage{height:92svh}}
@media(min-width:1024px){
 .v-first{min-height:max(calc(100svh - 72px),628px);display:grid;grid-template-columns:minmax(0,39fr) minmax(0,61fr);grid-template-rows:auto auto auto;align-content:center;align-items:start}
 .v-words{grid-area:1/1;padding:0 0 0 var(--gut)}.v-show{display:contents}
 .v-acts{margin-top:20px}
 .v-words h1{font-size:clamp(42px,4.3vw,84px);white-space:nowrap}
 #stage .flat{left:1.5%;top:7.5%;right:auto;bottom:auto;width:96.5%;height:87%}
 #stage{position:absolute;right:0;top:0;width:62%;height:100%;-webkit-mask:linear-gradient(90deg,transparent 0,#000 var(--fade,1%));mask:linear-gradient(90deg,transparent 0,#000 var(--fade,1%))}
 #stage.inside{--fade:9%}
 .v-rooms{grid-area:2/1;padding:22px 0 0 var(--gut);margin-right:-24px;z-index:4;gap:8px;position:relative}
 .v-rooms button{padding:0 14px}
 .v-note{grid-area:3/1;padding:12px 0 20px var(--gut);min-height:80px;z-index:4;position:relative;align-self:start}
 .v-answers{position:absolute;right:var(--gut);bottom:28px;width:min(520px,38%);padding:0;z-index:5;pointer-events:none}
 .v-answers article{background:#fff;color:var(--ink);border-radius:14px;padding:20px 24px 22px;align-self:end}
 .v-answers article.on{pointer-events:auto}
 .whole{right:var(--gut);top:3%;bottom:auto}
 html:not(.room-open) .v-answers article.on{visibility:hidden;opacity:0;transform:translateY(10px)}
}
@media(min-width:1024px) and (max-width:1279px){.v-lead{font-size:17px}.v-facts{font-size:16px}.v-rooms button{padding:0 12px}.v-acts .btn{padding:0 16px;font-size:17px}}
@media(min-width:1024px) and (max-height:840px){.v-acts{margin-top:14px}.v-rooms{padding-top:14px}.v-note{padding-top:6px;padding-bottom:10px;min-height:64px}}
`;
