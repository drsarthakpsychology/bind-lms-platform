/**
 * THE ONE LOOK of the public website: values, frame, parts of a page.
 * What only one page needs stands beside it (home, fee, patients, free).
 *
 * Colours have jobs: blue where one can go and where one is; lime the one main
 * action; red the psychiatrist's pen only; wall the first screen only; pale
 * blue only for things to choose. No shadows, no gradients, no grey floor.
 * Space 4 8 12 16 24 32 44 72 104. Corners: photos 0, paper 3, buttons 10.
 * Written in px; sent as rem and em (`grows` below), so that everything follows
 * the letter size a visitor has set. At 200 percent nothing may be cut: no
 * fixed height around words, rows may wrap.
 * Phone first; 700 tablet; 1000 laptop (no phone bar any more); 1240 menu words, 1440 all of them.
 */
export const FONTS = String.raw`@font-face{font-family:Vibha;src:url(/front/fonts/archivo.woff2) format("woff2");font-weight:400 750;font-stretch:84% 100%;font-display:swap}
/* the phone's own letters, as wide as ours, so that nothing moves when the font arrives */
@font-face{font-family:"Vibha wait";src:local("Arial"),local("Roboto"),local("Helvetica");size-adjust:99%;ascent-override:88%;descent-override:21%;line-gap-override:0%}
@font-face{font-family:"Vibha title wait";src:local("Arial Bold"),local("Roboto Bold"),local("Helvetica Bold"),local("Arial");size-adjust:87%;ascent-override:100%;descent-override:24%;line-gap-override:0%}
`;
export const TOKENS = String.raw`color-scheme:light;
--blue:#2a37e8;--deep:#1d28a6;--lime:#cdf24b;--red:#c4122f;--wall:#2b261f;--ink:#10131f;--soft:#474d63;--pale:#eceefe;--rule:#cdd1e4;
--text:Vibha,"Vibha wait",system-ui,sans-serif;--title:Vibha,"Vibha title wait",system-ui,sans-serif;
--out:cubic-bezier(.23,1,.32,1);--gut:20px;--side:max(var(--gut),calc((100% - 1312px)/2));--bar:calc(20px + 3.25rem + env(safe-area-inset-bottom,0px));`;
export const BUTTONS = String.raw`.btn{border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 20px;border-radius:10px;font-weight:650;font-size:17px;line-height:1.2;text-align:center;text-decoration:none;color:var(--ink);transition:scale .12s var(--out)}
.btn:active{scale:.98}
.btn-lime{background:var(--lime)}
.btn-blue{background:var(--blue);color:#fff}
.btn-line{box-shadow:inset 0 0 0 1.5px var(--ink)}
.btn-line[aria-current]{box-shadow:inset 0 0 0 1.5px var(--blue);color:var(--blue)}
`;
const SR = String.raw`.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.i{display:block;flex:none}
`;

/** The menu, the search and a folded question: also on the pages of the app (../site-menu.tsx). */
export const MENU_CSS = String.raw`${SR}${BUTTONS}
.s-menuGo{cursor:pointer}
.s-menu{border:0;padding:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;background:#fff;color:var(--ink);overflow:auto;overscroll-behavior:contain}
.s-menu::backdrop{background:rgb(16 19 31/.55)}
.s-menuTop{display:flex;align-items:center;justify-content:space-between;min-height:56px;padding:0 var(--gut)}
.s-menuTop h2{font:750 28px/1 var(--title);font-stretch:84%;letter-spacing:-.012em}
.s-menuTop button{min-height:48px;padding:0 0 0 20px;border:0;background:none;font:650 17px/1 var(--text);color:var(--blue);cursor:pointer}
.s-menu .s-find{padding:4px var(--gut) 12px;position:sticky;top:0;background:#fff;z-index:2}
.s-field{position:relative;display:block}
.s-field .i{position:absolute;left:14px;top:calc(50% - 10px);pointer-events:none}
.s-field input{display:block;width:100%;min-height:54px;border:1.5px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);font:400 17px/1.2 var(--text);padding:0 12px 0 44px;margin:0;-webkit-appearance:none;appearance:none}
.s-field input::placeholder{text-overflow:ellipsis;color:var(--soft);opacity:1}
.s-field input:focus-visible{outline:3px solid var(--blue);outline-offset:1px}
.s-find [data-found]{padding-top:8px}
.s-wait{padding:16px 0}
.s-kavya{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px;padding:16px 0 8px}
.s-menu .s-rows{border-top:1.5px solid var(--deep);margin:0 var(--gut);padding:0;list-style:none}
.s-rows a{display:block;min-height:56px;padding:8px 0;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink);font-size:16px;line-height:1.3}
.s-rows b{display:block;font:700 20px/1.2 var(--title);font-stretch:88%;color:var(--blue)}
.s-rows a[aria-current] b{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px;margin-bottom:4px}
.s-also{display:flex;flex-wrap:wrap;gap:0 24px;padding:12px var(--gut) calc(32px + env(safe-area-inset-bottom,0px));margin:0}
.s-also a{min-height:44px;display:flex;align-items:center;font-weight:600;color:var(--blue)}
.q,.p-fold{border-bottom:1px solid var(--rule)}
.q>summary,.p-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px;overflow-wrap:anywhere;min-height:56px;padding:9px 0;font-weight:650;font-size:17px;line-height:1.3}
.q>summary::-webkit-details-marker,.p-fold>summary::-webkit-details-marker{display:none}
.q>summary::after{content:"";flex:none;width:9px;height:9px;margin:-5px 5px 0 0;border:solid var(--blue);border-width:0 2.2px 2.2px 0;rotate:45deg;transition:rotate .16s var(--out),margin-top .16s var(--out)}
.q[open]>summary::after{rotate:225deg;margin-top:5px}
.q>div{padding:0 32px 16px 0;max-width:40em}
.q>div p{margin:0}
.q>div a{display:inline-flex;align-items:center;min-height:44px;margin-bottom:-10px;font-weight:650;color:var(--blue)}
@media(hover:hover) and (pointer:fine){.btn-lime:hover{background:#d9f770}.btn-blue:hover{background:var(--deep)}.btn-line:hover{background:var(--pale)}.s-rows a:hover b,.q>summary:hover,.p-fold>summary:hover{color:var(--deep);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}}
@media(min-width:700px){.s-menu{width:560px;margin:0 0 0 auto}.s-menuTop{min-height:72px}.s-menu .s-find,.s-menuTop,.s-also{padding-left:32px;padding-right:32px}.s-menu .s-rows{margin:0 32px}}
@media(prefers-reduced-motion:no-preference){.s-menu{opacity:0;translate:0 12px;transition:opacity .16s ease,translate .2s var(--out),overlay .2s allow-discrete,display .2s allow-discrete}.s-menu[open]{opacity:1;translate:0 0}@starting-style{.s-menu[open]{opacity:0;translate:0 12px}}.s-menu::backdrop{opacity:0;transition:opacity .16s ease,overlay .2s allow-discrete,display .2s allow-discrete}.s-menu[open]::backdrop{opacity:1}@starting-style{.s-menu[open]::backdrop{opacity:0}}}
`;

const FRAME = String.raw`
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:#fff;scroll-padding:16px 0 calc(var(--bar) + 16px)}
body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.5 var(--text);-webkit-font-smoothing:antialiased;overflow-x:clip;overflow-wrap:break-word}
h1,.p-big{overflow-wrap:anywhere}
h1,h2,h3,p,ul,ol,dl,dd,figure,blockquote,table{margin:0}
h1,h2{font-family:var(--title);font-stretch:84%;font-weight:750;letter-spacing:-.018em;text-wrap:balance}
h2{font-size:28px;line-height:1.06}
h3{font-size:20px;line-height:1.25;font-weight:700;font-stretch:92%}
p,li,dd,th,td,figcaption,.p-go,summary,summary span{text-wrap:pretty}
ul,ol{padding:0;list-style:none}
address{font-style:normal}
a{color:var(--blue);text-underline-offset:3px;text-decoration-thickness:1.5px}
a,button,input,label,summary{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button,input{font:inherit;color:inherit}
img,svg{display:block;max-width:100%}
[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
main:focus,[tabindex="-1"]:focus{outline:0}
.in{padding-left:var(--side);padding-right:var(--side)}
.soft{color:var(--soft);font-size:16px}
.p-keep{display:inline-block;max-width:100%}
a.p-keep{padding:10px 0;margin:-10px 0;min-height:44px}
.skip{position:absolute;left:12px;top:-80px;z-index:40;background:#fff;color:var(--ink);padding:14px 18px}
.skip:focus{top:12px}
.s-news{background:var(--ink);color:#fff;padding:10px var(--gut);font-weight:600;text-align:center}

/* top */
.s-top{position:relative;z-index:10;background:#fff}
.s-topIn{display:flex;flex-wrap:wrap;align-items:center;min-height:56px;padding:0 var(--side)}
.s-brand{font:750 24px/1 var(--title);font-stretch:100%;letter-spacing:-.01em;color:var(--blue);text-decoration:none;display:flex;align-items:center;min-height:48px;margin-right:auto}
.s-login,.s-topMenu,.s-words a{display:flex;align-items:center;min-height:48px;font-weight:600;font-size:16px;color:var(--ink);text-decoration:none;white-space:nowrap}
.s-login{padding-left:20px}
.s-words,.s-topMenu,.s-topGo{display:none}

/* phone bar: the last thing on the page, and always in sight; with large letters it takes two rows */
.s-bar{position:sticky;bottom:0;z-index:20;min-height:var(--bar);padding:10px 12px calc(9px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:8px;background:#fff;border-top:1px solid var(--rule);align-items:flex-start}
.s-bar .btn{padding:0 14px;flex:0 1 auto}
.s-bar .btn:first-child{flex:1 1 auto}
.s-bar .btn+.btn{min-width:74px}
.s-long{white-space:pre}
@media(max-width:374px){.s-long{display:none}}
/* the smallest phones: three buttons stay in one row */
@media(max-width:340px){.s-bar{gap:6px}.s-bar .btn{padding:0 10px}.s-bar .btn+.btn{min-width:60px}}
/* while the form "Ask for a call" is on screen the bar is away (it fades where it is: moved down, it would make the page longer): one button at a time (public/front/site.js). On /waitlist the form is there from the start. */
.s-bar{transition:opacity .16s ease,visibility .16s}
html[data-form=here] .s-bar,html[data-path="/waitlist"]:not([data-form]) .s-bar{opacity:0;visibility:hidden}
/* no phone bar: the menu stands in the top, and the page ends with its bottom */
.s-quiet .s-topMenu,html[data-path="/waitlist"] .s-topMenu{display:flex;padding-left:20px}

/* next and bottom */
.s-next a{display:block;background:var(--blue);color:#fff;text-decoration:none;margin-top:44px}
.s-next .in{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:16px;padding-top:20px;padding-bottom:24px}
.s-next small{grid-column:1/-1;font-size:15px}
.s-next b{text-wrap:balance;font:750 28px/1.08 var(--title);font-stretch:84%;letter-spacing:-.012em}
.s-next .i{width:26px;height:26px}
.s-foot{padding:32px 0 32px;font-size:16px}
.s-foot nav{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
.s-foot nav a{min-height:44px;display:flex;align-items:center;font-weight:600;text-decoration:none}
.s-foot a[aria-current]{color:var(--ink)}
.s-foot address{display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;margin:20px 0 12px}
/* two lines: how to reach us, and where to go */
.s-foot address p{display:flex;flex-wrap:wrap;gap:0 12px}
@media(max-width:699px){.s-foot address a{font-size:15px}}
.s-foot address b{font-size:17px}
.s-foot address span{margin-bottom:4px;text-wrap:balance}
.s-foot address a{min-height:44px;display:flex;align-items:center;font-weight:600}

@media(min-width:700px){:root{--gut:32px}.s-foot address p{column-gap:24px}.s-foot nav{grid-template-columns:repeat(3,1fr)}}
@media(min-width:1000px){
  :root{--gut:clamp(40px,4.45vw,64px)}
  html{scroll-padding:96px 0 24px}
  body{font-size:19px}
  h2{font-size:40px}h3{font-size:22px}
  .s-bar{display:none}
  .s-top{position:sticky;top:0;border-bottom:1px solid var(--rule)}
  .s-topIn{min-height:72px;gap:0 clamp(14px,1.4vw,20px)}
  .s-brand{font-size:27px}
  .s-topMenu,.s-topGo{display:flex}.s-topMenu{min-width:44px;justify-content:center}html .s-top .s-topMenu{padding-left:0}
  .s-topGo{min-height:48px;padding:0 18px;font-size:16px;white-space:nowrap}
  .s-login{padding:0}
  html[data-path="/fees"] .s-topGo{background:none;box-shadow:inset 0 0 0 1.5px var(--ink)}
  .s-next a{margin-top:72px}
  .s-next .in{padding-top:32px;padding-bottom:40px}
  .s-next small{font-size:17px}.s-next b{font-size:44px}.s-next .i{width:44px;height:44px}
  .s-foot{padding:44px 0 56px;font-size:17px}
  .s-foot .in{display:grid;grid-template-columns:7fr 5fr;gap:0 32px}
  .s-foot address{margin:0;grid-row:span 2;align-content:start}
}
@media(min-width:1240px){
  .s-words{display:flex;flex-wrap:nowrap;gap:0 clamp(12px,1.1vw,16px)}
  .s-brand{margin-right:auto}
  .s-words a[aria-current]{color:var(--blue);box-shadow:inset 0 -3px 0 var(--blue)}
}
/* from 1240 the words; the last two wait in the menu until there is room for all */
@media(min-width:1240px) and (max-width:1439px){.s-words a:nth-child(n+9){display:none}}
@media(min-width:1440px){html .s-top .s-topMenu{display:none}}
@media(hover:hover) and (pointer:fine){.s-words a:hover,.s-login:hover,.s-topMenu:hover{color:var(--blue)}.s-foot nav a:hover{text-decoration:underline}.s-next a:hover{background:var(--deep)}}
@media print{.s-bar,.s-top,.s-next,.s-menu{display:none!important}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;

/** The parts of a topic page (../parts.tsx). */
const PARTS = String.raw`
.p-photo img{width:100%;height:auto;object-fit:cover;object-position:var(--up)}
.p-photo figcaption{font-size:15px;line-height:1.4;color:var(--soft);padding:8px var(--side) 0}
.p-head .p-photo img{height:auto;aspect-ratio:3/2;object-position:var(--wide)}
.p-head .p-photo figcaption{padding:6px var(--side)}
.p-sign{background:var(--blue);color:#fff;padding:12px var(--side) 18px}
.p-sign>p:first-child{font-size:15px;line-height:1.4;font-weight:600}
.p-sign h1{font-size:min(40px,17vw);line-height:1}
.p-sign .p-answer{font-size:22px;line-height:1.24;font-weight:500;margin-top:8px;max-width:26em}
.p-intro{padding:16px var(--side) 0;display:grid;gap:8px}
.p-intro .p-lead{max-width:36em}

.p-part{padding:44px var(--side) 0}
.p-part+.p-part,.p-wide+.p-part{padding-top:60px}
.p-part>h2{margin-bottom:16px}
.p-body{display:grid;gap:16px;min-width:0}
.p-body>*{min-width:0}
.p-under{max-width:36em}
.p-go{display:inline-flex;align-items:center;min-height:44px;font-weight:650;justify-self:start}
.p-say{font-size:22px;line-height:1.3;font-weight:600;font-stretch:92%}
.p-big a{display:inline-block;padding:6px 0;margin:-6px 0}
.p-big{font:750 34px/1.04 var(--title);font-stretch:84%;letter-spacing:-.018em;text-wrap:balance}
.p-note{background:#fff;border:1.5px solid var(--deep);border-radius:3px;margin-top:24px;padding:4px 16px}
.p-note>div{padding:12px 0}
.p-note>div+div{border-top:1px solid var(--rule)}
.p-note b{display:block;line-height:1.35}
.p-note p{font-size:16px;line-height:1.42}

.p-facts{border-top:1.5px solid var(--deep)}
.p-facts>div,.p-answers>div,.p-rows>div,.p-pairs>div{padding:11px 0 12px;border-bottom:1px solid var(--rule)}
.p-facts dt,.p-rows dt{font-size:15px;line-height:1.4;color:var(--deep);font-weight:600}
.p-facts dd,.p-rows dd{line-height:1.4}
.p-answers{border-top:1.5px solid var(--deep)}
.p-answers dt,.p-pairs dt{font-weight:700;line-height:1.35}
.p-ticks{display:grid;gap:10px}
.p-ticks li{display:grid;grid-template-columns:20px 1fr;gap:12px;line-height:1.42}
.p-ticks .i{color:var(--blue);margin-top:2px}
.p-steps{counter-reset:n;border-top:1.5px solid var(--deep)}
.p-steps li{counter-increment:n;position:relative;padding:11px 0 12px 36px;border-bottom:1px solid var(--rule)}
.p-steps li::before{content:counter(n);position:absolute;left:2px;top:9px;font:750 22px/1.3 var(--title);font-stretch:84%;color:var(--blue)}
.p-steps h3{font-size:17px;font-stretch:100%;line-height:1.4}
.p-steps p{line-height:1.42}
.p-table{border-collapse:collapse;width:100%;line-height:1.38}
.p-table th,.p-table td{overflow-wrap:anywhere;text-align:left;vertical-align:top;padding:12px 12px 12px 0;border-bottom:1px solid var(--rule);font-weight:400}
.p-table thead th{font-size:15px;font-weight:600;color:var(--deep);border-bottom:1.5px solid var(--deep);vertical-align:bottom}
.p-table td:not(:first-child){width:84px;padding-right:0}
.p-versus td,.p-versus td:not(:first-child){width:50%}
.p-versus td b{font-weight:650}
@media(max-width:699px){.p-versus thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.p-versus tr{display:block;padding:12px 0;border-bottom:1px solid var(--rule)}.p-versus tr:first-child{border-top:1.5px solid var(--deep)}.p-versus td,.p-versus td:not(:first-child){display:block;width:auto;padding:0;border:0}.p-versus td+td{margin-top:4px}.p-versus td::before{content:attr(data-of);display:block;font-size:15px;font-weight:600;color:var(--deep)}}
.p-qs,.p-body>div:has(>.p-fold){border-top:1.5px solid var(--deep)}
.p-fold>summary small{display:block;font-size:15px;font-weight:400;color:var(--soft)}
.p-fold>summary .i{color:var(--blue);transition:rotate .16s var(--out)}
.p-fold[open]>summary .i{rotate:180deg}
.p-foldIn{padding:4px 0 24px;display:grid;gap:16px}
.p-foldIn>*{min-width:0}
.pick{display:flex;flex-wrap:wrap;gap:8px}
.pick label,.p-pick button{position:relative;cursor:pointer}
.pick input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.pick span,.p-pick button,.p-chips a{display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border:0;border-radius:10px;background:var(--pale);color:var(--deep);font-weight:600;text-align:center;text-decoration:none}
.pick input:checked+span,.p-pick button[aria-pressed=true]{background:var(--blue);color:#fff}
.pick input:focus-visible+span{outline:3px solid var(--blue);outline-offset:3px}

/* certificate, the message to a college */
.p-halves{display:grid;gap:32px}
.p-half{display:grid;gap:12px;align-content:start}
/* two papers line by line; on a phone each line has its question above and the two answers under each other */
.p-papers th[scope=row]{font-weight:600}
@media(max-width:699px){.p-papers thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.p-papers tr{display:block;padding:12px 0;border-bottom:1px solid var(--rule)}.p-papers tr:first-child{border-top:1.5px solid var(--deep)}.p-papers tbody th,.p-papers tbody td,.p-papers td:not(:first-child){display:block;width:auto;padding:0;border:0}.p-papers tbody th{font-weight:700;margin-bottom:4px}.p-papers td+td{margin-top:8px}.p-papers td::before{content:attr(data-of);display:block;font-size:15px;font-weight:600;color:var(--deep)}}
.p-pick{display:flex;flex-wrap:wrap;gap:8px}
.p-letter{display:grid;gap:16px}
.p-letterText{white-space:pre-line;border:1.5px solid var(--deep);border-radius:3px;padding:16px}
.p-letterActs{display:flex;flex-wrap:wrap;gap:8px}
@media(max-width:699px){.p-letterActs .btn{flex:1 1 auto}}
.p-call{display:flex;align-items:center;min-height:44px;width:fit-content;font:750 28px/1.1 var(--title);font-stretch:84%}
/* doctors: the board of names in a corridor */
/* those with a picture: equal ones, the name beside it on a phone, under it from 700 */
.p-faces{display:grid;gap:16px}
.p-faces li{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center}
.p-faces .p-photo{flex:0 0 min(144px,38vw)}
.p-faces img{aspect-ratio:4/5}
.p-faces li>div{flex:1 1 8rem;min-width:0}
.p-faces h3{font:750 24px/1.12 var(--title);font-stretch:84%;letter-spacing:-.012em}
@media(max-width:379px){.p-faces h3,.p-names h3{font-size:20px!important}}
.p-faces p{line-height:1.4;margin-top:4px}
.p-us{--w:144px;display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center}
.p-us .p-photo{flex:0 0 min(var(--w),36vw)}
.p-us img{aspect-ratio:4/5}
.p-us>div{flex:1 1 9rem;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;line-height:1.4}
.p-us h3{font:750 24px/1.12 var(--title);font-stretch:84%;letter-spacing:-.012em}
.p-us p{margin:0!important}
@media(max-width:379px){.p-us{--w:100px;gap:12px 14px}}
@media(max-width:340px){.p-us{--w:84px}}
.p-us a{display:block;max-width:100%;min-height:44px;padding:10px 0;font-weight:600;width:fit-content}
@media(min-width:1000px){.p-us{--w:220px}}
.p-names{border-top:1.5px solid var(--deep)}
.p-names li{padding:12px 0 13px;border-bottom:1px solid var(--rule)}
.p-names h3{font:750 24px/1.12 var(--title);font-stretch:84%;letter-spacing:-.012em}
.p-names p{line-height:1.4;margin-top:2px}
/* syllabus, all questions */
.p-chips{display:flex;flex-wrap:wrap;gap:8px}
.p-weeks{display:grid;gap:32px}
.p-week>h3{font-size:15px;font-stretch:100%;font-weight:600;color:var(--deep);padding-bottom:8px;border-bottom:1.5px solid var(--deep)}
.p-groups .p-fold>summary{font:700 21px/1.2 var(--title);font-stretch:88%;padding:12px 0 13px}
.p-groups .p-fold>summary small{margin-top:3px;font:400 16px/1.38 var(--text)}
.p-to{display:flex;flex-wrap:wrap;gap:0 20px;margin-bottom:-6px}
.p-to a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.p-dots{display:grid;gap:6px}
.p-dots li{position:relative;padding-left:20px;line-height:1.42}
.p-dots li::before{content:"";position:absolute;left:0;top:.52em;width:7px;height:7px;background:var(--blue)}
.p-sub{display:grid;gap:8px}
.p-sub>h3,.p-sub>h4{margin:0;font-size:17px;font-weight:700}
.p-inner{padding-left:14px;border-left:1.5px solid var(--deep)}
.p-inner .p-fold:last-child{border:0}
.p-pairs>div:last-child{border:0}
.p-pairs dd{line-height:1.42}
.p-alarm{border:1.5px solid var(--deep);border-radius:3px;padding:12px 16px}
.p-alarm b{display:block}
.p-asks{padding:24px var(--side) 0}
.p-asks>.s-find{position:sticky;top:0;z-index:5;background:#fff;padding:8px 0}
.p-askTo{margin-top:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px;border-top:1.5px solid var(--deep)}
/* ten topics: 2 or 5 in a row, never one alone */
@media(min-width:700px) and (max-width:999px){.p-askTo{grid-template-columns:repeat(5,minmax(0,1fr))}.p-chips.p-askTo a{font-size:16px;line-height:1.25;padding:6px 0}}
.p-askTo a{justify-content:start;min-height:46px;padding:0;background:none;border-radius:0;border-bottom:1px solid var(--rule);color:var(--blue);text-align:left}
.p-askPart{padding-top:60px}.p-askPart:first-child{padding-top:44px}
.p-askPart>h2{margin-bottom:12px}
.p-askPart>div{border-top:1.5px solid var(--deep)}
html[data-path="/questions"]{scroll-padding-top:76px}
/* here one comes to type: a lower picture, so that the field stands on the first screen of a small phone */
@media(max-width:699px){html[data-path="/questions"] .p-head .p-photo img{aspect-ratio:2}.p-asks{padding-top:8px}
/* here one comes to choose: the first choices stand above the phone bar */
html[data-path="/fees"] .p-head .p-photo img{aspect-ratio:9/4}
/* the whole group: nobody is cut away */
html[data-path="/parents"] .p-head .p-photo img{aspect-ratio:1600/710}}
/* what is pressed answers at once; colour only, nothing moves */
.s-next a:active{background:var(--deep)}
.s-rows a:active,.q>summary:active,.p-fold>summary:active{background:var(--pale)}
.pick input:not(:checked):active+span,.p-pick button:not([aria-pressed=true]):active{background:#dde1fd}
.p-chips a:active{background:var(--pale)}
.p-keep:active,.p-go:active,.s-foot a:active,.s-also a:active{opacity:.6}
/* a phone held sideways: picture and question on one screen */
@media(max-width:999px) and (max-height:500px){.p-head .p-photo img{aspect-ratio:auto!important;height:40svh}}
/* one wide picture between two parts */
.p-wide{margin-top:60px}
.p-wide img{aspect-ratio:4/3;object-position:var(--wide)}

@media(min-width:700px) and (max-width:999px){.s-bar{justify-content:center;padding-left:var(--gut);padding-right:var(--gut)}.s-bar .btn:first-child{flex:0 1 360px}}
@media(min-width:700px){
  .p-faces{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.p-faces li{display:block}.p-faces li>div{margin-top:12px}
  .p-halves{grid-template-columns:1fr 1fr}
  .p-papers td:not(:first-child){width:39%;padding-right:20px}
  .p-head .p-photo img{aspect-ratio:2}
  .p-wide img{aspect-ratio:2}
  .p-sign h1{font-size:56px}
}
@media(min-width:1000px){
  /* picture 7 of 12, sign 5, the same height; without a picture the sign is as wide as the page and the words stand under it, where the text of every part stands */
  .p-pic{display:grid;grid-template-columns:7fr 5fr}
  .p-head .p-photo img{aspect-ratio:auto;height:100%;min-height:clamp(360px,33vw,640px);position:absolute;inset:0}
  .p-head .p-photo{position:relative;min-height:clamp(360px,33vw,640px)}
  .p-sign{padding:24px 32px 32px;padding-right:var(--gut);display:flex;flex-direction:column}
  .p-head:not(.p-pic) .p-sign{padding:20px var(--side) 32px;min-height:220px}
  .p-sign>p:first-child{font-size:17px;margin-bottom:auto;padding-bottom:16px}
  .p-sign h1{font-size:clamp(52px,5vw,72px);line-height:.98}
  .p-sign .p-answer{font-size:clamp(24px,2.1vw,30px);line-height:1.22;margin-top:16px}
  .p-intro{grid-column:1/-1;padding-top:16px}
  .p-head:not(.p-pic) .p-intro{padding-top:32px}
  .p-intro,.p-part{display:grid;grid-template-columns:316px minmax(0,680px) minmax(0,260px);column-gap:28px;align-items:start;gap:0 28px}
  .p-intro>*{grid-column:2}
  /* under its picture, in the left column beside the first words */
  .p-head .p-photo figcaption{position:absolute;top:100%;left:0;padding-top:19px;max-width:calc(316px + var(--side))}
  .p-part,.p-part+.p-part,.p-wide+.p-part{padding-top:88px}
  .p-head+.p-part{padding-top:88px}
  .p-part>h2{grid-column:1;margin:-6px 0 0}
  .p-body{grid-column:2;gap:24px}
  .p-note{grid-column:3;margin:0;padding:4px 18px}
  .p-note p{font-size:17px}
  /* a part without a note uses the place of the note: one right edge on the whole page */
  .p-part:not(.p-noted)>.p-body{grid-column:2/-1}
  .p-part:not(.p-noted) .p-steps li{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:0 28px;align-items:baseline}
  .p-part:not(.p-noted) .p-steps li>h3:only-child{grid-column:1/-1}
  .p-part:not(.p-noted) .p-body>.p-ticks{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 28px}
  .p-part:not(.p-noted) .p-body>.p-ticks:has(>:last-child:nth-child(3)){grid-template-columns:repeat(3,minmax(0,1fr))}
  .p-body>p:not(.p-big){max-width:40em}
  .p-letter{grid-template-columns:minmax(0,680px) minmax(0,1fr);gap:16px 28px;align-items:start}
  .p-letter>*{grid-column:1}.p-letter>.p-letterActs{grid-column:2;display:grid;justify-items:stretch;justify-self:start}
  .p-say{font-size:28px;line-height:1.25}.p-big{font-size:52px}
  .p-facts>div{display:grid;grid-template-columns:220px 1fr;gap:20px;align-items:baseline;padding:14px 0 15px}
  .p-facts dt{font-size:17px}
  .p-steps li{padding:14px 0 15px 48px}.p-steps li::before{font-size:26px;top:10px}.p-steps h3{font-size:19px}
  .p-table td:not(:first-child){width:112px}.p-papers td:not(:first-child){width:39%;padding-right:20px}
  .p-faces{gap:28px}.p-faces h3{font-size:32px}
  .p-names li{display:grid;grid-template-columns:minmax(0,1fr) 260px;column-gap:28px;align-items:baseline;padding:14px 0 15px}.p-names h3{font-size:28px}.p-names p{margin:0}
  .p-call{font-size:34px}
  .p-table th,.p-table td{padding:14px 16px 14px 0}
  .q>summary,.p-fold>summary{font-size:19px;min-height:60px}
  .p-photo figcaption{font-size:16px}
  .p-wide{margin-top:88px}.p-wide img{aspect-ratio:16/9;height:auto;max-height:88vh}
  /* topics at the left stay in sight, the answers stand where the text of every page stands */
  .p-asks>.s-find{top:73px;margin-left:344px;max-width:680px;padding:16px 0 12px}
  .p-asks>[data-rest]{display:grid;grid-template-columns:316px minmax(0,680px);column-gap:28px;align-items:start}
  .p-askTo{display:grid;gap:0;margin:32px 0 0;position:sticky;top:120px;max-width:236px;border-top:1.5px solid var(--deep)}
  .p-askTo a{justify-content:start;min-height:46px;padding:0;background:none;border-radius:0;border-bottom:1px solid var(--rule);color:var(--blue);text-align:left}
  .p-askPart{padding-top:88px}.p-askPart:first-child{padding-top:32px}
  html[data-path="/questions"]{scroll-padding-top:160px}
}
@media(min-width:1000px) and (max-width:1239px){.p-intro,.p-part{grid-template-columns:minmax(0,1fr) 260px}.p-part>h2{grid-column:1/-1;margin-bottom:24px}.p-body,.p-intro>*{grid-column:1}.p-pic .p-intro{padding-top:56px}.p-note{grid-column:2}.p-pic .p-intro>.p-caption{grid-column:2}.p-part:not(.p-noted)>.p-body{grid-column:1/-1}.p-asks>.s-find{margin-left:0}.p-asks>[data-rest]{grid-template-columns:220px minmax(0,1fr)}}
`;

export const SITE_CSS = `${FONTS}:root{${TOKENS}}${MENU_CSS}${FRAME}${PARTS}`;

/** Letter sizes in rem and widths of the window in em: 17px stays 17px until somebody has asked the browser for larger letters. */
export const grows = (css: string) =>
  css
    .replace(/(font(?:-size)?:)([^;}]+)/g, (_, k: string, v: string) => k + v.replace(/(?<![\w.-])(\d+(?:\.\d+)?)px/g, (_px, n: string) => `${Number(n) / 16}rem`))
    .replace(/\((min|max)-width:(\d+)px\)/g, (_, k: string, n: string) => `(${k}-width:${Number(n) / 16}em)`);
