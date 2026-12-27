/** The city as the first picture. The first part is map.css of the workshop, unchanged; below it, how the city stands on this page. */
export const CITY_CSS = String.raw`
/* The city map. The page gives #stage its size; everything inside is placed here. */
.city{position:relative;overflow:hidden;isolation:isolate;touch-action:pan-y;background:var(--ground,#1f35e0);-webkit-user-select:none;user-select:none}
.city .sky,.city .sky i,.city .flat,.city .pins,.city canvas{position:absolute;inset:0;display:block}
.city .sky{background:radial-gradient(closest-side,#5b8bff 0,rgba(68,106,248,.62) 50%,rgba(31,53,224,0) 100%)}
.city .sky i{opacity:0;transition:opacity 1.4s ease;background:radial-gradient(closest-side,#2b2189 0,#1b1c7c 58%,rgba(23,30,138,.86) 76%,rgba(31,53,224,0) 100%)}
.city.eve .sky i{opacity:1}
.city .flat{cursor:pointer;transform-origin:0 0;transition:transform 1s cubic-bezier(.65,0,.2,1)}
.city .flat img{position:absolute;display:block;-webkit-user-drag:none}
.city canvas{width:100%;height:100%;opacity:0;pointer-events:none;cursor:grab;outline:0}
.city canvas:active{cursor:grabbing}.city canvas.point{cursor:pointer}
.city.live canvas{opacity:1;pointer-events:auto}.city.live .flat{visibility:hidden}
.city .pins{pointer-events:none}
.city .pin{position:absolute;left:0;top:0;height:36px;padding:0;border:0;background:none;opacity:0;visibility:hidden;will-change:transform;transition:opacity .18s ease,visibility 0s .18s;-webkit-tap-highlight-color:transparent;touch-action:pan-y}
.city .pin.on{opacity:1;visibility:visible;pointer-events:auto;cursor:pointer;transition:opacity .22s ease}
.city .pin::before{content:"";position:absolute;inset:-5px -2px}
.city .pin span{position:relative;display:flex;align-items:center;height:36px;padding:0 13px;border-radius:9px;background:#fff;color:#10131f;font:700 16px/1 Archivo,system-ui,sans-serif;white-space:nowrap;box-shadow:0 1px 2px rgba(16,19,60,.2),0 5px 14px rgba(16,19,60,.26);transition:transform .14s cubic-bezier(.23,1,.32,1)}
.city .pin span::after{content:"";position:absolute;left:var(--tip,50%);bottom:-5px;width:12px;height:12px;margin-left:-6px;background:#fff;transform:rotate(45deg);border-radius:0 0 3px 0;z-index:-1}
.city .pin.low span::after{bottom:auto;top:-5px;border-radius:3px 0 0 0}
.city .pin:active span{transform:scale(.96)}
.city .pin:focus-visible{outline:0}.city .pin:focus-visible span{outline:3px solid #fff;outline-offset:2px;background:#10131f;color:#fff}
.city .tools{position:absolute;right:10px;top:10px;display:grid;gap:8px;z-index:3}
.city .tools button,.city .whole{height:48px;border:0;border-radius:10px;background:#fff;color:#10131f;cursor:pointer;box-shadow:0 5px 14px rgba(16,19,60,.22);-webkit-tap-highlight-color:transparent}
.city .tools button{width:48px;display:grid;place-items:center;padding:0}.city .tools button[hidden]{display:none}
.city .tools svg{width:25px;height:25px}
.t-sound .on{display:none}.t-sound[aria-pressed=true] .on{display:inline}.t-sound[aria-pressed=true] .off{display:none}
.city .whole{position:absolute;left:10px;top:10px;z-index:3;padding:0 16px;display:flex;align-items:center;gap:8px;font:700 16px/1 Archivo,system-ui,sans-serif;opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .2s ease,transform .3s cubic-bezier(.23,1,.32,1),visibility 0s .2s}
.city .whole svg{width:19px;height:19px}
.city.inside .whole{opacity:1;visibility:visible;transform:none;transition-delay:.25s}
.city .tools button:focus-visible,.city .whole:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(min-width:700px){.city .pin,.city .pin span{height:40px}.city .pin span{font-size:17px;padding:0 15px}.city .tools,.city .whole{top:16px}.city .tools{right:16px}.city .whole{left:16px}}
@media(prefers-reduced-motion:reduce){.city *{transition:none!important}}

/* on this page: under the words on a phone and an upright tablet, the whole right side on a laptop */
.v-first{background:var(--blue);color:#fff;--ground:var(--blue);--words:#fff;--link:#fff;--quiet:#e3e7ff;position:relative;overflow:hidden}
.v-top:not(.down){background:var(--blue);color:#fff;--words:#fff}
@media(hover:hover) and (pointer:fine){.v-first .btn-line:hover{background:rgba(255,255,255,.14)}.v-top:not(.down) nav>a:not(.btn):hover{color:#fff;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}}
#stage{container-type:size}
/* the picture the server sends, exactly where play.js puts its own */
#stage .still{left:50%;top:50%;transform:translate(-50%,-50%);--f:min(100cqw,97cqh);width:calc(var(--f)*1.18);height:calc(var(--f)*1.08);max-width:none}
@container (min-aspect-ratio:112/100){#stage .still{top:50.5%;--f:min(98cqw,134.9cqh);height:calc(var(--f)*.7606)}}
#stage .flat img{max-width:none;-webkit-mask:linear-gradient(#000 92%,transparent);mask:linear-gradient(#000 92%,transparent)}
#stage.inside{-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent)}
@media(max-width:699px){:root{--stage-h:clamp(290px,calc(100svh - 442px),470px)}}
@media(max-width:699px) and (max-height:780px){:root{--stage-h:clamp(256px,calc(100svh - 394px),420px)}}
@media(min-width:700px) and (max-width:1023px){:root{--stage-h:clamp(440px,calc(100svh - 520px),760px)}#stage{margin-top:10px}}
@media(min-width:1024px){
 .v-first{min-height:max(calc(100svh - 132px),560px);display:grid;grid-template-columns:minmax(0,39fr) minmax(0,61fr);align-items:center}
 .v-words{padding:0 10px 28px var(--gut)}.v-show{display:contents}
 .v-words h1{font-size:clamp(42px,4.3vw,84px);white-space:nowrap}
 #stage{position:absolute;right:0;top:0;width:62%;height:100%}
 #stage .whole{left:auto;right:80px}
 #stage.inside{-webkit-mask:linear-gradient(90deg,transparent,#000 8%);mask:linear-gradient(90deg,transparent,#000 8%)}
}
@media(min-width:1024px) and (max-width:1279px){.v-lead{font-size:17px}.v-acts .btn{padding:0 15px;font-size:17px}.v-small{font-size:16px;letter-spacing:-.01em}}
`;
