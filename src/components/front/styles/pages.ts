/** Styles of the pages around the homepage: /fees, /certificate, /doctors, /syllabus, /psychology-internship, /parents, /free. */
export const PAGES_CSS = String.raw`
/* one calm layout for the pages around the homepage; colours, type, top, bar and panel come from styles/shell.ts */
.p-head{padding:4px var(--gut) 36px;display:grid;gap:24px;max-width:1440px;margin:0 auto}
.p-head h1,.p-part h2,.p-close h2{font-family:var(--big);font-weight:800;text-wrap:balance}
.p-head h1{font-size:clamp(38px,11.2vw,46px);line-height:.98;letter-spacing:-.036em;margin:8px 0 12px}
.p-headWords{display:grid;justify-items:start}
.p-small{font-weight:600;font-size:16px;line-height:1.3;color:var(--soft)}
.p-lead{font-size:18px;line-height:1.42;color:var(--soft);max-width:34em}
.p-scene{position:relative;width:100%;aspect-ratio:3/2;overflow:hidden;border-radius:14px;background:var(--tint)}
.p-scene img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.p-head-questions .p-scene,.p-head-syllabus .p-scene{aspect-ratio:1.58}
.p-drawing{display:block;width:100%;height:auto;border-radius:14px}
.p-facts{margin-top:14px;font-weight:600;display:grid;gap:4px}
.p-acts{display:none}

.p-part{padding:44px max(var(--gut),calc((100% - 1440px)/2 + var(--gut)))}
.p-partIn{display:grid;gap:18px}
.p-part h2{font-size:clamp(31px,8.6vw,38px);line-height:1.02;letter-spacing:-.034em}
.p-partBody{display:grid;gap:22px;min-width:0}
.p-partBody>p{max-width:38em}
.p-partBody h3,.p-half h3{font-weight:700;font-size:19px;line-height:1.25}
:where(.p-part) a:where(:not([class])){color:var(--blue);font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
.p-go{color:var(--blue);font-weight:700;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px;min-height:48px;display:inline-flex;align-items:center;justify-self:start}
.p-white{background:var(--card)}
.p-tint{background:var(--tint)}
.p-blue{background:var(--blue);color:#fff}
:where(.p-part.p-blue) a:where(:not([class])),.p-blue .p-go{color:#fff}
.p-blue :focus-visible{outline-color:#fff!important}
.p-quiet{color:var(--soft);font-size:16px}
.p-blue .p-quiet{color:#e3e8ff}
.p-say{font:800 clamp(24px,6.6vw,34px)/1.12 var(--big);letter-spacing:-.03em;max-width:21em;text-wrap:pretty}

.p-ticks{display:grid;gap:10px}
.p-ticks li{position:relative;padding-left:32px;max-width:40em}
.p-ticks li::before{content:"";position:absolute;left:3px;top:.36em;width:15px;height:8px;border-left:3.5px solid var(--blue);border-bottom:3.5px solid var(--blue);transform:rotate(-45deg);border-radius:1px}
.p-blue .p-ticks li::before{border-color:#fff}
.p-halves{display:grid;gap:30px}
.p-half{display:grid;gap:12px;align-content:start}

.p-steps{counter-reset:n;display:grid}
.p-steps li{counter-increment:n;position:relative;padding:0 0 24px 58px;min-height:62px}
.p-steps li::before{content:counter(n);position:absolute;left:0;top:-5px;width:40px;height:40px;border-radius:10px;background:var(--blue);color:#fff;font:800 21px/40px var(--big);text-align:center;letter-spacing:-.03em}
.p-steps li:not(:last-child)::after{content:"";position:absolute;left:18.5px;top:41px;bottom:11px;width:3px;border-radius:2px;background:#c7cdf5}
.p-steps li:last-child{padding-bottom:0}
.p-steps p{color:var(--soft);max-width:36em;margin-top:2px}
.p-blue .p-steps li::before{background:#fff;color:var(--blue)}
.p-blue .p-steps p{color:#e3e8ff}

.p-fold{border-top:2px solid var(--line)}
.p-fold:last-child{border-bottom:2px solid var(--line)}
.p-fold summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:60px;padding:12px 2px;font-weight:700;font-size:18px;line-height:1.3}
.p-fold summary::-webkit-details-marker{display:none}
.p-fold summary small{display:block;font-weight:400;font-size:16px;color:var(--soft);margin-top:2px}
.p-fold summary svg{width:20px;height:20px;flex:none;color:var(--blue);transition:transform .2s cubic-bezier(.23,1,.32,1)}
.p-fold[open]>summary svg{transform:rotate(180deg)}
.p-foldIn{padding:2px 2px 22px;display:grid;gap:16px;max-width:46em}
.p-folds{display:block}

.p-headWords .p-go{margin-top:12px}
.p-keep{white-space:nowrap}

/* fees: the helper itself is styled in styles/fee.ts */
.p-fee{background:var(--card);border-radius:14px;padding:18px 16px 16px;box-shadow:0 1px 2px rgba(16,19,31,.1),0 14px 34px rgba(31,53,224,.16)}
.p-fee .btn{width:100%}
.p-big{font:800 clamp(34px,9.4vw,52px)/1 var(--big);letter-spacing:-.036em}

/* certificate */
.p-papers{display:grid;gap:24px}
.p-sheet{background:#fff;border-radius:4px;padding:22px 20px;box-shadow:0 1px 2px rgba(16,19,31,.14),0 12px 28px rgba(16,19,31,.13);display:grid;gap:14px;align-content:start}
.p-sheet:first-child{transform:rotate(-.5deg);outline:3px solid var(--blue);outline-offset:-11px;padding:32px 28px}
.p-sheet:nth-child(2){transform:rotate(.5deg)}
.p-sheet h3{font:800 28px/1.05 var(--big)!important;letter-spacing:-.034em}
.p-rows{display:grid}
.p-rows>div{border-top:2px solid #d5dbf7;padding:10px 0;display:grid;gap:1px}
.p-rows dt{color:var(--soft);font-size:16px}
.p-rows dd{font-weight:600}
.p-pick{display:flex;gap:8px;flex-wrap:wrap}
.p-pick button{flex:1 1 auto;min-height:50px;padding:0 14px;border:0;border-radius:10px;background:var(--tint);color:var(--blue);font:600 17px/1.2 var(--text);cursor:pointer}
.p-pick button[aria-pressed=true]{background:var(--blue);color:#fff}
.p-letter{display:grid;gap:14px;max-width:44em}
.p-letterText{white-space:pre-line;background:#fff;border-radius:4px;padding:20px 18px;box-shadow:0 1px 2px rgba(16,19,31,.14),0 12px 28px rgba(16,19,31,.1)}
.p-letterActs{display:grid;gap:10px}
.p-line{color:var(--blue);background:none;box-shadow:inset 0 0 0 2px currentColor}

/* clinic page: numbers, and college beside VIBHA */
.p-numbers{padding-block:6px 34px}
.p-numbers ul{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.p-numbers li{background:var(--tint);border-radius:12px;padding:14px;line-height:1.25;font-weight:600}
.p-numbers li:last-child{grid-column:1/-1}
.p-numbers b{display:block;font:800 46px/.9 var(--big);letter-spacing:-.05em;color:var(--blue);margin-bottom:7px}
.p-versus{display:grid}
.p-versus>div{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:12px 0;border-top:2px solid var(--line);line-height:1.32}
.p-versus>div:first-child{border-top:0}
.p-versus>div>:first-child{color:var(--soft)}.p-versus>div:not(:first-child)>:last-child{font-weight:600}
/* all questions */
.p-asks{padding:0 var(--gut) 40px;max-width:calc(1040px + 2*var(--gut));margin-left:max(0px,calc((100% - 1440px)/2))}
.p-asks .n-find{position:sticky;top:0;z-index:5;background:var(--page);padding:8px 0}
.p-askTo{margin-top:12px}
.p-askPart{padding-top:36px}
.p-askPart h2 img{width:64px;height:64px;object-fit:contain;flex:none}
.p-askPart h2{display:flex;align-items:center;gap:12px;font:800 31px/1.04 var(--big);letter-spacing:-.034em;margin-bottom:10px}
html[data-path="/questions"]{scroll-padding-top:76px}
@media(min-width:700px){.p-numbers ul{grid-template-columns:repeat(5,1fr)}.p-numbers li:last-child{grid-column:auto}.p-asks .n-find{top:72px}.p-askPart h2{font-size:42px}.p-askPart{padding-top:54px}html[data-path="/questions"]{scroll-padding-top:160px}.p-versus>div{gap:32px}}

/* doctors */
.p-faces{display:grid;grid-template-columns:1fr 1fr;gap:26px 14px}
.p-face{display:grid;gap:10px;align-content:start}
.p-face img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:14px}
.p-face>span{aspect-ratio:1;border-radius:14px;background:var(--blue);color:#fff;display:grid;place-items:center;font:800 clamp(48px,15vw,84px)/1 var(--big);letter-spacing:-.05em}
.p-face h3{font-weight:700;font-size:18px;line-height:1.22}
.p-face p{font-size:16px;line-height:1.35;color:var(--soft)}

/* syllabus */
.p-chips{display:flex;flex-wrap:wrap;gap:8px}
.p-chips a{min-height:48px;display:inline-flex;align-items:center;padding:0 15px;border-radius:10px;background:var(--tint);color:var(--blue);font-weight:600;text-decoration:none}
.p-tint .p-chips a{background:#fff}
.p-weeks{display:grid;gap:34px}
.p-week>h3{color:var(--soft);font-weight:600;font-size:17px;padding-bottom:8px}
.p-dots{display:grid;gap:6px}
.p-dots li{padding-left:20px;position:relative}
.p-dots li::before{content:"";position:absolute;left:3px;top:.58em;width:7px;height:7px;border-radius:50%;background:var(--blue)}
.p-sub{display:grid;gap:8px}
.p-sub>h4{font-weight:700;font-size:17px;line-height:1.3}
.p-inner{border-left:3px solid #c7cdf5;padding-left:14px}
.p-inner .p-fold summary{font-size:17px;min-height:54px}
.p-pairs{display:grid;gap:10px}
.p-pairs dt{font-weight:700}
.p-pairs dd{color:var(--soft)}
.p-alarm{background:var(--ink);color:#fff;border-radius:12px;padding:14px 16px;display:grid;gap:4px}
.p-alarm b{font-weight:700}

/* how the clinic works */
.p-session{display:grid;gap:26px}
.p-weekGrid{display:grid;gap:8px}
.p-weekGrid li{display:grid;grid-template-columns:54px 1fr;align-items:center;gap:12px;background:#fff;border-radius:10px;padding:12px 14px;min-height:60px}
.p-weekGrid b{font:800 20px/1 var(--big);letter-spacing:-.03em}
.p-weekGrid small{display:block;font-size:16px;color:var(--soft)}
.p-weekGrid .p-both{background:var(--blue);color:#fff}
.p-weekGrid .p-both small{color:#e3e8ff}
.p-answers{display:grid;gap:20px}
.p-answers dt{font-weight:700;font-size:18px}
.p-answers dd{color:var(--soft);max-width:38em;margin-top:2px}
.p-blue .p-answers dd{color:#e3e8ff}

/* free */
.p-crisis{background:var(--ink);color:#fff;border-radius:14px;padding:18px 18px 20px;display:grid;gap:8px}
.p-crisis a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:4px;white-space:nowrap;display:inline-block;padding:4px 0}
.p-crisis strong{font:800 24px/1.1 var(--big);letter-spacing:-.03em}
.p-tools{display:grid}
.p-tools a{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:center;padding:14px 2px;border-top:2px solid var(--line);text-decoration:none;min-height:64px}
.p-tools li:last-child a{border-bottom:2px solid var(--line)}
.p-tools b{font-size:18px;line-height:1.3;display:block}
.p-tools span span{display:block;color:var(--soft);font-size:16px;line-height:1.4}
.p-tools em{font-style:normal;color:var(--blue);font-weight:700}
.p-game{background:var(--page);border-radius:14px;padding:18px 16px;display:grid;gap:16px;align-content:start;box-shadow:inset 0 0 0 2px var(--line)}
.p-gameTop{display:flex;justify-content:space-between;gap:12px;color:var(--soft);font-size:16px;font-weight:600}
.p-game h3{font:800 23px/1.12 var(--big)!important;letter-spacing:-.03em}
.p-ask{font-size:18px;line-height:1.4;font-weight:600;min-height:3.9em}
.p-opts{display:grid;gap:8px}
.p-opts button,.p-match button{min-height:52px;border:0;border-radius:10px;background:var(--tint);color:var(--ink);font:600 16px/1.3 var(--text);padding:10px 14px;text-align:left;cursor:pointer;transition:background-color .15s ease,transform .14s var(--out)}
.p-opts button:active:not(:disabled),.p-match button:active:not(:disabled){transform:scale(.98)}
.p-opts button:disabled{cursor:default;opacity:1;color:var(--soft)}
.p-opts button[data-is=right]{background:var(--blue);color:#fff}
.p-opts button[data-is=wrong]{background:var(--rest);color:var(--ink);text-decoration:line-through}
.p-why{display:grid;gap:14px;justify-items:start;min-height:0}
.p-match{display:grid;grid-template-columns:1fr 1.35fr;gap:8px}
.p-match>div{display:grid;gap:8px;align-content:start;grid-auto-rows:1fr}
.p-match button{width:100%;padding:8px 10px;line-height:1.25;overflow-wrap:break-word;hyphens:auto}
.p-match button[data-is=picked]{background:var(--blue);color:#fff}
.p-match button[data-is=done]{background:var(--rest);color:var(--soft)}
.p-match button[data-is=miss]{background:var(--ink);color:#fff}
.p-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

/* tablet, standing */
@media(min-width:700px){
  .p-head{padding-bottom:52px;gap:32px}
  .p-head h1{font-size:62px;margin:10px 0 14px}
  .p-small{font-size:17px}.p-lead{font-size:20px}
  .p-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
  .p-head .p-scene.p-scene{aspect-ratio:16/7}
  .p-part{padding-block:60px}
  .p-part h2{font-size:46px}
  .p-partIn{gap:26px}
  .p-partBody{gap:28px}
  .p-halves{grid-template-columns:1fr 1fr;gap:40px}
  .p-papers{grid-template-columns:1fr 1fr}
  .p-faces{grid-template-columns:repeat(4,1fr);gap:32px 20px}
  .p-face>span{font-size:64px}
  .p-letterActs{display:flex}
  .p-fee{padding:26px}
  .p-session{grid-template-columns:1fr 1fr;gap:40px}
  .p-session{align-items:center}
  .p-weekGrid{grid-template-columns:repeat(4,1fr)}
  .p-weekGrid li{grid-template-columns:1fr;gap:6px;align-content:start;min-height:122px}
  .p-games{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .p-games>:last-child{grid-column:1/-1}
}
/* laptop, and tablet lying down */
@media(min-width:1024px){
  .p-head{grid-template-columns:minmax(0,5fr) minmax(0,6.6fr);align-items:center;gap:56px;padding-top:26px;padding-bottom:72px;min-height:min(600px,calc(100svh - 72px))}
  .p-headSide{align-content:center;row-gap:28px}
  .p-headSide>.p-fee{grid-column:2;grid-row:1/3}
  .p-headSide>.p-scene{grid-column:1}
  .p-headSide{grid-template-columns:minmax(0,6fr) minmax(0,5.4fr)}
  .p-headSide .p-scene.p-scene.p-scene{aspect-ratio:16/7}
  .p-head h1{font-size:clamp(48px,4.6vw,70px)}
  .p-head .p-scene.p-scene{aspect-ratio:1.64}
  .p-part{padding-block:76px}
  .p-partIn{grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:56px}
  .p-part h2{font-size:clamp(40px,3.5vw,52px)}
  .p-weekGrid{grid-template-columns:repeat(7,1fr);margin-left:0}
  .p-weekGrid li{padding:14px 12px}
  .p-wideBody>.p-partIn{grid-template-columns:1fr;gap:28px}
  .p-faces{gap:36px 28px}
  .p-face>span{font-size:88px}
}
.p-games{display:grid;gap:16px}
.p-face .p-name{font:700 18px/1.22 var(--text);letter-spacing:0}
.p-phone{color:inherit!important;text-decoration:none!important;white-space:nowrap}

.p-one{display:block}
.p-crisisRow{padding-top:0}
/* the close and the bottom */
.p-close{background:var(--blue);color:#fff;--words:#fff;padding:56px max(var(--gut),calc((100% - 1440px)/2 + var(--gut))) 52px;display:grid;justify-items:start;gap:16px}
.p-close h2{font-size:clamp(36px,10vw,68px);line-height:1;letter-spacing:-.036em}
.p-close h2 span{display:block}
.p-close a:not(.btn){font-weight:600;text-decoration:underline;text-underline-offset:4px;display:inline-block;padding:8px 0}
.v-foot{background:var(--ink);color:#fff;padding:26px max(var(--gut),calc((100% - 1440px)/2 + var(--gut))) 28px;--words:#fff;display:grid;gap:14px}
.v-foot a{text-decoration:none}
.v-foot address span{display:block;max-width:21em;line-height:1.4;color:#cdd1de}
.v-foot address a{display:inline-flex;align-items:center;min-height:48px;font-weight:700}
.v-foot nav{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
.v-foot nav a{min-height:48px;display:flex;align-items:center;font-weight:600}
.v-foot nav a[aria-current]{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}
.v-foot p:not(.v-brand){font-size:16px;color:#cdd1de}
.v-foot .v-help{grid-column:1/-1;display:flex;flex-wrap:wrap;column-gap:18px;font-size:16px;color:#cdd1de}.v-help a{display:inline-flex;align-items:center;min-height:48px;padding:0 9px;margin:0 -9px;color:#fff;font-weight:600;text-decoration:underline;text-underline-offset:5px}
.v-top nav>a[aria-current]:not(.btn){color:var(--blue)}
.p-callbar .btn{white-space:nowrap}
@media(hover:hover) and (pointer:fine){.v-foot a:hover{text-decoration:underline;text-underline-offset:5px}.p-fold summary:hover,.p-tools a:hover b{color:var(--blue)}.p-chips a:hover,.p-pick button:hover:not([aria-pressed=true]),.p-opts button:hover:enabled:not([data-is]),.p-match button:hover:enabled:not([data-is]){background:#d9deff}.p-tint .p-chips a:hover{background:#d9deff}}
@media(min-width:700px){.p-close{padding-block:76px 72px}.p-close h2{font-size:clamp(50px,5vw,72px)}.v-foot{padding-block:40px;gap:20px}.v-foot nav{grid-template-columns:repeat(4,auto);justify-content:space-between}}
@media(min-width:1024px){.v-foot{grid-template-columns:auto 1fr auto;align-items:start;column-gap:48px}.v-foot nav{grid-column:1/-1;grid-row:2}.v-foot address+p{grid-column:3}.v-foot address span{max-width:none}}
`;
