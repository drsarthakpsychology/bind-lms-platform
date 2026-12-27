/** Styles of version C of the first picture: phone first, then tablet standing, then the building for laptop and lying tablet. */
export const PICTURE_C_CSS = String.raw`
/* C, the first case sheet. Phone first; tablet standing; then the building for laptop and lying tablet. */
html[data-picture=c]{--stage-h:calc(58px + var(--pic) + var(--say) + var(--sheet) - 12px);--pic:calc((100vw - 32px) * .655);--say:196px;--sheet:332px}
.c{position:absolute;inset:0 var(--gut)}
.c-line{position:absolute;left:24px;right:24px;top:23px;height:4px;border-radius:2px;background:#c7cdf5;transform-origin:0 50%}
.c-card{position:absolute;inset:0;pointer-events:none}
.c-tab{position:absolute;top:0;left:calc((100% - 48px) / 6 * var(--i));width:48px;height:48px;pointer-events:auto;z-index:3;display:block;text-align:left;border-radius:10px}
.c-num{width:44px;height:44px;margin:2px;border-radius:9px;display:grid;place-items:center;font:800 22px/1 Bricolage,sans-serif;letter-spacing:-.03em;background:#fff;color:var(--ink);box-shadow:inset 0 0 0 2px #c7cdf5;transition:background-color .2s ease,color .2s ease,transform .14s var(--out),box-shadow .2s ease;position:relative}
.c-tab:active .c-num{transform:scale(.94)}
.c-num svg{width:22px;height:22px}
.c-num .tick,.seen .c-num .n{display:none}.seen .c-num .tick{display:block}
.seen .c-num{background:var(--tint);color:var(--blue);box-shadow:none}
.now .c-num{background:var(--blue)!important;color:#fff;box-shadow:none}
.now .c-num .n{display:block}.now .c-num .tick{display:none}
/* the lamp: a lime light over the door to open next */
.c-lamp{position:absolute;width:20px;height:20px;border-radius:50%;background:var(--lime);border:3px solid var(--ink);right:-6px;top:-7px;display:none}
.next .c-lamp{display:block}
.c-word{display:none}.c-foot{display:contents}
.c-box{position:absolute;left:0;right:0;top:58px;height:calc(var(--pic) + var(--say));background:var(--blue);color:#fff;border-radius:14px;overflow:hidden;visibility:hidden;opacity:0;transition:opacity .16s ease,visibility 0s .16s;box-shadow:0 1px 2px rgba(16,19,31,.1),0 14px 30px rgba(31,53,224,.22)}
.now .c-box{visibility:visible;opacity:1;transition:opacity .16s ease;pointer-events:auto}
.c-pic{position:absolute;left:0;right:0;top:0;height:var(--pic);overflow:hidden;touch-action:pan-y;cursor:pointer}
.c-pic svg.room{position:absolute;left:0;top:0;width:100%;height:100%}
.c-say{position:absolute;left:0;right:0;top:var(--pic);height:var(--say);padding:13px 16px 0}
.c-say h3{font:800 27px/1.04 Bricolage,sans-serif;letter-spacing:-.032em;margin:0 0 6px}
.c-say p{margin:0;font-size:17px;line-height:1.4}
.c-door{position:absolute;inset:0;perspective:900px;pointer-events:none;visibility:hidden}
.c-door b{position:absolute;top:0;bottom:0;left:0;width:50%;background:var(--deep);transform-origin:0 50%;box-shadow:inset -3px 0 0 #0f1a80;backface-visibility:hidden}
.c-door b+b{left:50%;transform-origin:100% 50%;box-shadow:inset 3px 0 0 #0f1a80}
.c-door i{position:absolute;left:17%;right:20%;top:34%;bottom:14%;border-radius:8px;background:linear-gradient(115deg,#5d72ff 0 30%,#7d8eff 30% 44%,#5d72ff 44% 52%,#7d8eff 52% 57%,#5d72ff 57%)}
.c-door b::after{content:"";position:absolute;right:12px;top:52%;width:9px;height:44px;border-radius:5px;background:#fff}
.c-door b+b::after{right:auto;left:12px}.c-door b+b i{left:20%;right:17%}
.c-door span{position:absolute;left:0;right:0;top:9%;text-align:center;font:800 34px/1 Bricolage,sans-serif;letter-spacing:-.045em;color:#fff}

/* the sheet at rest */
.c-sheet{position:absolute;left:0;right:0;bottom:0;height:var(--sheet);background:#fff;color:var(--ink);border-radius:4px;padding:14px 16px 0;box-shadow:0 1px 2px rgba(16,19,31,.12),0 12px 28px rgba(16,19,31,.13);z-index:4;transform:rotate(-.6deg)}
.c-title{margin:0;font:700 17px/1.2 Archivo,sans-serif;color:var(--soft)}
.c-sheet .motto svg{height:112px;width:auto;max-width:100%;margin:0 0 2px -2px;overflow:visible}
.c-sheet dl{margin:0}
.c-row{display:grid;grid-template-columns:112px 1fr;align-items:center;min-height:42px;border-top:2px solid #d5dbf7}
.c-row dt{font-size:16px;line-height:1.15;color:var(--soft)}
.c-row dd{margin:0;height:38px;display:flex;align-items:center;gap:8px}
.c-row dd svg{height:36px;width:auto;overflow:visible;flex:none;max-width:100%}
.c-row.join{min-height:62px}
.c-row.join dd{height:50px}
.c-pick{height:48px;padding:0 11px;border-radius:9px;background:var(--lime);display:flex;align-items:center;transition:transform .14s var(--out)}
.c-pick:active{transform:scale(.97)}
.c-pick svg{height:32px!important}

/* the big sheet of the opening */
.c-big{position:absolute;z-index:8;background:#fff;border-radius:5px;box-shadow:0 2px 4px rgba(16,19,31,.16),0 22px 50px rgba(16,19,31,.3);visibility:hidden;left:0;top:0;transform-origin:0 0;pointer-events:none}
.c-big svg{width:100%;height:100%;overflow:visible}
.c-sheet{transition:opacity .3s ease}.c.playing .c-sheet{opacity:0;pointer-events:none;transition:none}
@media(max-width:699px){html[data-picture=c] .v-show{padding-top:14px}}
html[data-picture=c] .v-note{padding-top:14px;padding-bottom:20px}

@media(max-width:699px) and (max-height:780px){html[data-picture=c]{--pic:calc((100vw - 32px) * .6)}}
@media(max-width:374px){html[data-picture=c]{--say:222px;--sheet:340px}.c-num{width:40px;height:40px;margin:4px}.c-row{grid-template-columns:96px 1fr}.c-pick{padding:0 8px}.c-pick svg{height:27px!important}.c-row dd svg{height:31px}}

/* tablet, standing: path at the left, open card at the right, sheet below */
@media(min-width:700px) and (max-width:1023px){
  html[data-picture=c] .v-show{padding-top:28px}
  html[data-picture=c]{--left:214px;--pic:calc((100vw - 80px - var(--left)) * .655);--say:172px;--sheet:210px;--stage-h:calc(var(--pic) + var(--say) + var(--sheet) + 4px)}
  .c-line{left:26px;right:auto;top:28px;width:4px;height:calc((var(--pic) + var(--say) - 56px));transform-origin:50% 0}
  .c-tab{left:0;top:calc((var(--pic) + var(--say) - 56px) / 6 * var(--i));width:calc(var(--left) - 14px);height:56px;display:flex;align-items:center;gap:10px}
  .c-num{width:52px;height:52px;flex:none;font-size:25px;margin:2px}
  .c-word{display:block;font-weight:600;font-size:17px;line-height:1.12}
  .now .c-word{color:var(--blue)}
  .c-box{left:var(--left);top:0}
  .c-say{padding:18px 22px 0}.c-say h3{font-size:33px}.c-say p{font-size:19px}
  .c-sheet{left:24px;right:0;bottom:0;height:var(--sheet);display:grid;grid-template-columns:270px 1fr;gap:0 26px;padding:18px 24px 0;transform:rotate(-.8deg)}
  .c-sheet .motto svg{height:auto;width:270px}
  .c-row{grid-template-columns:140px 1fr;min-height:40px}.c-row:first-child{border-top:0}.c-row.join{min-height:58px}
}

/* laptop and lying tablet: a building of seven rooms */
@media(min-width:1024px){
  html[data-picture=c]{--stage-h:clamp(590px,calc(100svh - 138px),860px)}
  html[data-picture=c] .v-first{display:grid;grid-template-columns:minmax(378px,31.5vw) minmax(0,1fr);align-items:center}
  html[data-picture=c] .v-words{padding-right:0;align-self:center;padding-bottom:56px}
  html[data-picture=c] .v-words h1{font-size:clamp(46px,4.5vw,76px);line-height:.95}
  html[data-picture=c] .v-acts{flex-wrap:nowrap;gap:8px}html[data-picture=c] .v-acts .btn{padding:0 clamp(12px,1.15vw,20px);font-size:clamp(16px,1.2vw,18px)}
  html[data-picture=c] .v-lead{font-size:clamp(17px,1.3vw,20px)}
  .c{inset:0 clamp(20px,2.4vw,40px) 0 clamp(20px,2vw,36px)}
  .c-line{display:none}
  .c-card{inset:auto;left:0;top:0;pointer-events:auto;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(16,19,31,.1),0 8px 22px rgba(16,19,31,.1)}
  .c-card.now{background:var(--blue);box-shadow:0 1px 2px rgba(16,19,31,.12),0 20px 44px rgba(31,53,224,.3);z-index:2}
  .c-tab{inset:0;width:auto;height:auto;border-radius:12px;display:flex;align-items:flex-end;padding:0;cursor:pointer}
  .c-tab .c-foot{height:62px;width:100%;display:flex;align-items:center;gap:9px;padding:0 9px;background:#fff}
  .c-num{width:42px;height:42px;margin:0;flex:none}
  .c-word{display:block;font-weight:600;font-size:16px;line-height:1.1;color:var(--ink);text-wrap:balance}
  .now .c-tab{pointer-events:none}.now .c-tab .c-foot{visibility:hidden}
  .c-lamp{right:-7px;top:-8px}
  .c-box{inset:0;height:auto;visibility:visible;opacity:1;border-radius:0;box-shadow:none;background:none;transition:none;pointer-events:none}
  .now .c-box{pointer-events:auto}
  .c-pic{height:calc(100% - 62px);right:auto;width:100%}
  .c-pic svg.room{width:900px;height:620px;transform-origin:0 0}
  .c-say{top:auto;bottom:0;height:var(--say-h);width:var(--open-w);right:auto;padding:16px 22px 0;visibility:hidden;opacity:0}
  .now .c-say{visibility:visible;opacity:1;transition:opacity .22s ease .3s}
  .c-say h3{font-size:clamp(26px,2.1vw,33px)}.c-say p{font-size:clamp(16px,1.2vw,18px);line-height:1.38;max-width:34em}
  .c.go .c-card{transition:transform .62s var(--move),width .62s var(--move),height .62s var(--move)}
  .c.go .c-pic{transition:height .62s var(--move)}
  .c.go .c-pic svg.room{transition:transform .62s var(--move)}
  .c-sheet{left:auto;right:-8px;top:-14px;bottom:auto;width:var(--sheet-w);height:auto;padding:13px 15px 6px;transform:rotate(2deg);z-index:5}
  .c-sheet .motto svg{width:auto;height:min(88px,9.8svh)}
  .c-row{display:block;min-height:0;padding:2px 0 0}.c-row dd{height:28px}.c-row dd svg{height:28px}.c-row:nth-child(-n+2){display:grid;grid-template-columns:104px 1fr;padding:1px 0}.c-row:nth-child(-n+2) dd{height:30px}.c-row.join{min-height:0}.c-row.join dd{height:50px}
html[data-picture=c] .v-note{padding:10px var(--gut) 0 clamp(20px,2vw,36px)}
}
@media(min-width:1024px){
  .c-tab .c-foot{position:relative;height:62px;padding:0 10px}.c-num{position:absolute;left:8px;bottom:56px}
  .c-word{hyphens:manual}
}
@media(min-width:1024px) and (max-width:1379px),(min-width:1024px) and (max-height:799px){.c-sheet .c-row:nth-child(-n+2){display:none}html[data-picture=c] .v-small{font-size:16px;letter-spacing:-.022em;white-space:nowrap}}
@media(min-width:1024px) and (max-width:1279px){html[data-picture=c] .v-acts .btn svg{display:none}}
@media(hover:hover) and (pointer:fine){.c-tab:hover .c-num{background:var(--tint)}.c-pick:hover{background:#d6f76b}}
@media(prefers-reduced-motion:reduce){.c.go .c-card,.c.go .c-pic,.c.go .c-pic svg.room{transition:none!important}}

.c svg{max-width:none}
/* a card cuts what is outside it, so the frame of the keyboard stands inside */
@media(min-width:1024px){.c-tab:focus-visible{outline-offset:-5px}}
/* before the script: the door opens by itself, once a day; the class "still" (set in the head) leaves it out */
.c-door{visibility:hidden}
@media(prefers-reduced-motion:no-preference){
  html:not(.still) .c:not(.live) .c-door{visibility:visible;animation:c-gone 0s 1.6s forwards}
  html:not(.still) .c:not(.live) .c-door b{animation:c-left .7s .9s cubic-bezier(.77,0,.175,1) forwards}
  html:not(.still) .c:not(.live) .c-door b+b{animation-name:c-right}
  html:not(.still) .c:not(.live) .c-door span{animation:c-sign .25s .9s forwards}
}
@keyframes c-gone{to{visibility:hidden}}
@keyframes c-left{to{transform:rotateY(-104deg)}}
@keyframes c-right{to{transform:rotateY(104deg)}}
@keyframes c-sign{to{opacity:0}}
/* laptop, before the script: the same places the script works out, so nothing moves when it comes */
@media(min-width:1024px){
  .c{container-type:size}
  .c:not(.live)>*{--g:12px;--sw:clamp(236px,29cqw,292px);--bh:max(57cqh,372px);--sh:calc(100cqh - var(--bh) - var(--g));--ow:48.5cqw;--say-h:146px;--tw:calc((100cqw - var(--sw) - 30px)/3);--bw:calc((100cqw - var(--ow) - 36px)/3)}
  .c:not(.live) .c-sheet{width:clamp(236px,29cqw,292px)}
  .c:not(.live) .c-card{width:var(--bw);height:var(--bh);transform:translate(calc(var(--ow) + var(--g) + (var(--i) - 1)*(var(--bw) + var(--g))),calc(var(--sh) + var(--g)));--open-w:var(--ow)}
  .c:not(.live) .c-card.now{width:var(--ow);transform:translate(0,calc(var(--sh) + var(--g)))}
  .c:not(.live) .c-card:nth-of-type(n+5){width:var(--tw);height:var(--sh);transform:translate(calc((var(--i) - 4)*(var(--tw) + var(--g))),0)}
  .c:not(.live) .now .c-pic{height:calc(100% - var(--say-h))}
  .c:not(.live) .c-pic svg.room{width:100%;height:100%}
  .c:not(.live) .now .c-pic svg.room{--ph:calc(var(--bh) - var(--say-h));width:max(var(--ow),calc(var(--ph)*900/620));height:max(var(--ph),calc(var(--ow)*620/900));left:calc((var(--ow) - max(var(--ow),calc(var(--ph)*900/620)))/2);top:calc((var(--ph) - max(var(--ph),calc(var(--ow)*620/900)))*.12)}
}
@container (max-width:860px){
  .c:not(.live)>*{--ow:50cqw;--say-h:178px}
}
`;
