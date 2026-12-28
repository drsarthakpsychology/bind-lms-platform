import { CALL_CSS } from "./call";

/**
 * THE HOMEPAGE, one story to scroll through. One ground (wall or white) and one
 * accent on each screen: lime is the one lit thing, blue is one full moment.
 *
 * MOVEMENT. [data-see] is a part whose way through the window moves things in
 * it. New browsers do that alone (a view timeline). For the others
 * public/front/home.js writes the same way as --p from 0 to 1, so each movement
 * is written once, here. Only transform and opacity. Everything that moves or
 * stands still while one scrolls is inside LIVE: with less movement, without a
 * script, or with letters too large for one screen the page is still and whole.
 */
const LIVE = "@media (prefers-reduced-motion:no-preference) and (scripting:enabled) and ((min-height:34em) or ((orientation:landscape) and (min-height:20em)))";

/** What moves, how, and along which way: "contain" while a part stands still, "cover" from its first to its last line in the window. */
const MOVES: readonly (readonly [string, string, "contain" | "cover"])[] = [
  [".h-walk", "h-walk", "contain"],
  [".h-light", "h-light", "contain"],
  [".h-stage .h-say", "h-gone", "contain"],
  [".h-cue", "h-off", "contain"],
  [".h-class h2 span:first-child", "h-left", "cover"],
  [".h-class h2 span:last-child", "h-right", "cover"],
  [".h-deep img", "h-deep", "cover"],
  [".h-four>:nth-child(odd) .p-photo", "h-near", "cover"],
  [".h-four>:nth-child(even) .p-photo", "h-far", "cover"],
  [".h-wall img", "h-face", "cover"],
  [".h-come .p-photo", "h-back", "cover"],
];
const moves = `
@supports (animation-timeline:view()) and (animation-range:entry){[data-see]{view-timeline:--see block}${MOVES.map(([s, k, r]) => `${s}{animation:${k} linear both;animation-timeline:--see;animation-range:${r}}`).join("")}
/* one face after another */
.h-wall img{animation-range:cover calc(var(--n)*2.2%) cover calc(34% + var(--n)*2.2%)}}
${MOVES.map(([s, k]) => `.h-p ${s}{animation:${k} 1s linear both paused;animation-delay:calc(var(--p,0)*-1s)}`).join("")}
.h-p .h-wall img{animation-duration:.34s;animation-delay:calc(var(--n)*.022s + var(--p,0)*-1s)}
`;

export const HOME_CSS = CALL_CSS + String.raw`
/* the top lies on the picture */
.s-top{background:none;margin-bottom:-56px}
.s-words{display:none!important}
.s-top:not(.s-white) .s-brand,.s-top:not(.s-white) .s-login,.s-top:not(.s-white) .s-topMenu{color:#fff}
.s-top:not(.s-white) :focus-visible,.h-door :focus-visible,.h-session :focus-visible,.h-class :focus-visible,.h-come :focus-visible,.s-foot :focus-visible{outline-color:#fff}
.s-next{display:none}

/* 1. The door. The picture (3 to 4) is as wide as the window, or as high; never wider than 1.9 windows high.
   Its WARD sign stands at .285 of its height: the dark wall above it is the place for the words. */
.h-door{background:var(--wall);color:#fff}
.h-stage{--full:100vh;--full:100lvh;--w:max(calc(var(--full)*.75),min(100vw,calc(var(--full)*1.9)));--h:calc(var(--w)*1.3333);--t:min(calc(var(--h)*.13),calc(var(--h) - var(--full)));--l:max(min(0px,calc(50vw - var(--w)*.49)),calc((100vw - var(--w))/2));position:relative;height:var(--full);overflow:clip}
.h-walk{position:absolute;inset:0;transform-origin:calc(var(--l) + var(--w)*.47) calc(var(--h)*.425 - var(--t))}
.h-walk img{position:absolute;max-width:none;width:var(--w);height:var(--h);left:var(--l);top:calc(-1*var(--t))}
.h-light{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.h-say{position:relative;padding:60px var(--side) 0}
.h-say h1{font-size:min(clamp(36px,(100vw - 40px)*.1338,100px),14.6vw,8.5vh);line-height:.98}
.h-say h1 span{display:block}
.h-say p{margin-top:8px;font-size:min(18px,7vw);line-height:1.3}
.h-cue{position:absolute;left:0;right:0;margin:auto;width:fit-content;top:calc(100vh - var(--bar) - 60px);top:calc(100svh - var(--bar) - 60px);display:flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;color:#fff;font-weight:600;text-decoration:none;border-radius:10px;background:rgb(43 38 31/.72)}
.h-cue .i,.h-now .i{rotate:90deg}
@media(min-aspect-ratio:19/10){.h-walk img{mask-image:linear-gradient(90deg,#0000,#000 14%,#000 86%,#0000)}.h-stage{--full:100vh}}
@media(min-aspect-ratio:1/1){
  .h-say h1{font-size:calc(var(--w)*.064)}.h-say h1 span{display:inline}
  .h-say p{font-size:clamp(17px,calc(var(--w)*.0165),30px)}
}
@media(min-aspect-ratio:1/1) and (max-height:500px){.h-say{padding-top:46px}.h-say p{margin-top:0}}
@media(max-width:340px){.h-say{padding-top:50px}.h-say p{margin-top:4px;font-size:16px}}
/* no picture: the lit doorway holds the first facts */
.h-plain{min-height:100svh;display:grid;grid-template-rows:auto 1fr;padding-bottom:var(--bar)}
.h-lit{display:grid;align-content:center;margin:28px var(--side);background:#fff;color:var(--ink);padding:8px 20px;max-width:720px}
.h-lit>div{padding:16px 0}
.h-lit>div+div{border-top:1px solid var(--rule)}
.h-lit dt{font-size:15px;color:var(--soft);font-weight:600}
.h-lit dd{font-weight:650;line-height:1.3;font-size:22px}

/* 2. The question */
.h-hook{position:relative;padding:72px var(--side) 88px}
.h-hook h2{font-size:clamp(38px,11.4vw,60px);line-height:1;letter-spacing:-.022em}
.h-hook h2 span,.h-hook h2 b{display:block}
.h-hook h2 b{font-weight:inherit;margin-top:14px}
.h-hook h2 span{color:var(--soft)}
.h-hook fieldset{border:0;margin:28px 0 0;padding:0;display:grid;gap:8px;min-width:0}
.h-hook legend{padding:0;margin-bottom:12px;font-size:16px;color:var(--soft)}
.h-hook label{position:relative;cursor:pointer;display:block}
.h-hook input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.h-hook label span{display:flex;align-items:center;min-height:60px;padding:10px 18px;border-radius:10px;box-shadow:inset 0 0 0 1.5px var(--ink);font-size:20px;font-weight:650;line-height:1.2;transition:scale .16s var(--out)}
.h-hook label:active span{scale:.98}
.h-hook input:checked+span{background:var(--lime)}
.h-hook input:focus-visible+span{outline:3px solid var(--blue);outline-offset:3px}
.h-back{margin-top:20px;display:grid}
.h-back p{font-size:22px;line-height:1.28;font-weight:600;max-width:24em}
.h-back p+p{margin-top:12px}
.h-back i{font-style:normal;color:var(--soft)}
.h-now{display:inline-flex;align-items:center;gap:10px;min-height:48px;margin-top:16px;font-size:19px;font-weight:650;text-underline-offset:5px}
@media(scripting:enabled){
  /* all three answers lie on one place, so nothing below moves */
  .h-back p{grid-area:1/1;margin:0!important;opacity:0;visibility:hidden}
  .h-back i{display:none}
  .h-hook:has([value="0"]:checked) .h-back p:nth-child(1),.h-hook:has([value="1"]:checked) .h-back p:nth-child(2),.h-hook:has([value="2"]:checked) .h-back p:nth-child(3){opacity:1;visibility:visible;transition:opacity .2s ease,transform .3s var(--out)}
}

/* 3. One session */
.h-session{background:var(--wall);color:#fff}
.h-pin{padding:56px var(--side) 72px}
.h-pin>*{position:relative}
.h-pin h2{z-index:1;font-size:20px;letter-spacing:0;font-stretch:92%;font-weight:600}
.h-seats{overflow:visible;width:100%;max-width:560px;max-height:62vh;margin:12px auto}
.h-pin h3{font:750 clamp(34px,12vw,60px)/1 var(--title);font-stretch:84%;letter-spacing:-.018em}
.h-pin li p{margin-top:8px;font-size:20px;line-height:1.3}
.h-pin li+li{margin-top:24px}
.h-count{display:none}
.t-floor{fill:#fff;opacity:.07}
.t-one circle,.t-patient rect{fill:#fff;opacity:.6}
.t-doctor circle{fill:none;stroke:#fff;opacity:.6;stroke-width:8}
.h-seats text{font:650 14px/1 var(--text);fill:#fff;text-anchor:middle}
.t-one text{fill:var(--ink)}
.t-one .t-lit,.t-patient .t-lit,.t-doctor .t-lit{opacity:0}
.t-one .t-lit,.t-patient .t-lit{fill:var(--lime)}
.t-doctor .t-lit{stroke:var(--lime)}
.t-ask,.t-ask2{stroke:var(--lime);stroke-width:4;stroke-linecap:round;fill:none;opacity:0}
.t-sheet{opacity:0}.t-sheet path:first-child{fill:#fff}
.t-lines{stroke:var(--wall);stroke-width:2.500;fill:none}
.t-page{stroke:var(--lime);stroke-width:5;fill:none;opacity:0}
.h-seats g,.h-seats path,.t-lit{transition:transform .7s var(--out),opacity .3s ease}
[data-step="1"] .t-patient .t-lit.t-lit,[data-step="2"] :is(.t-2,.t-3) .t-lit,[data-step="3"] .t-one .t-lit,[data-step="4"] .t-doctor .t-lit.t-lit,[data-step="5"] .t-2 .t-lit,[data-step="6"] :is(.t-4,.t-5) .t-lit,[data-step="2"] .t-ask,[data-step="6"] .t-ask2,:is([data-step="3"],[data-step="4"]) .t-sheet,[data-step="5"] .t-page{opacity:1}
[data-step="1"] .t-one{opacity:.6}
[data-step="1"] .t-1{transform:translate(-14px,8px)}[data-step="1"] .t-2{transform:translate(-10px,-10px)}[data-step="1"] .t-3{transform:translate(0,-14px)}[data-step="1"] .t-4{transform:translate(10px,-10px)}[data-step="1"] .t-5{transform:translate(14px,8px)}
[data-step="2"] .t-2{transform:translate(20px,48px)}[data-step="2"] .t-3{transform:translate(0,66px)}
[data-step="3"] .t-1{transform:translate(100px,-14px)}[data-step="3"] .t-2{transform:translate(33px,9px)}[data-step="3"] .t-3{transform:translate(0,4px)}[data-step="3"] .t-4{transform:translate(-33px,9px)}[data-step="3"] .t-5{transform:translate(-100px,-14px)}
[data-step="3"] .t-patient,[data-step="4"] .t-patient,[data-step="5"] .t-patient{opacity:.45;transform:translate(0,26px)}
[data-step="4"] .t-doctor{transform:translate(-22px,-96px)}[data-step="4"] .t-sheet{transform:translate(-24px,13px)}
[data-step="6"] .t-1{transform:translate(44px,-92px)}[data-step="6"] .t-2{transform:translate(92px,-38px)}[data-step="6"] .t-3{transform:translate(92px,38px)}[data-step="6"] .t-4{transform:translate(-92px,28px)}[data-step="6"] .t-5{transform:translate(-64px,-36px)}

.h-class h2 span{display:block;width:fit-content}

/* 4. What you learn */
.h-learn{position:relative;padding:88px var(--side) 72px}
.h-learn>span{position:absolute;top:0}
.h-learn h2{font-size:20px;letter-spacing:0;font-stretch:92%;font-weight:600;color:var(--soft)}
.h-learn ul{margin-top:12px}
.h-learn li a{display:block;padding:11px 0 12px;color:var(--ink);text-decoration:none}
.h-learn h3{font:750 min(clamp(29px,8.6vw,38px),11.4vw)/1.06 var(--title);font-stretch:84%;letter-spacing:-.02em;text-wrap:balance}
.h-learn h3 span{position:relative;display:inline-block;z-index:0}
.h-learn h3 span::before{content:"";position:absolute;z-index:-1;inset:-.04em -.14em -.08em;background:var(--lime);transform:scaleX(0);transform-origin:0 50%}
.h-learn li p{margin-top:4px;font-size:16px;line-height:1.35;color:var(--soft)}
.h-more{display:inline-flex;align-items:center;gap:10px;min-height:48px;margin-top:16px;font-weight:650;font-size:19px}

/* 5. In class */
.h-class{background:var(--wall);color:#fff;padding:96px 0 48px;overflow:clip}
.h-class h2{font-size:clamp(54px,17.4vw,250px);line-height:.92;letter-spacing:-.03em;padding:0 var(--side)}
.h-deep{margin-top:40px;aspect-ratio:4/5;max-height:88svh;width:100%;overflow:clip}
.h-deep .p-photo{height:100%}
.h-deep img{height:116%;object-position:42% 50%}
.h-four{display:flex;flex-wrap:wrap;gap:8px;padding:8px 0 24px}
.h-four>div{flex:1 1 34%}
.h-four img{aspect-ratio:4/5}
.h-four>:nth-child(4n+1),.h-four>:nth-child(4n){flex-basis:54%}
.h-four>:nth-child(4n+2){margin-top:88px}.h-four>:nth-child(4n+3){margin-bottom:40px}
.h-class .h-more{color:#fff;margin-left:var(--side)}
.h-students{background:var(--wall);color:#fff;padding:56px 0 0;overflow:clip}
.h-studentsSay{padding:0 var(--side)}
.h-studentsSay h2{font-size:clamp(38px,11.4vw,60px);line-height:1}
.h-studentsSay h2 span{display:block;margin-top:.24em}
.h-studentsSay p{margin-top:16px;font-size:18px}
.h-wall{display:grid;grid-template-columns:repeat(var(--few),1fr);gap:4px;margin-top:32px}
.h-wall img{--n:var(--a);width:100%;height:auto}
@media(max-width:999px){.h-wall .w-few{display:none}}
.h-said{display:grid;gap:24px;padding:48px var(--side) 56px}
.h-said p{font-size:15px;font-weight:600}
.h-said blockquote{font-size:20px;line-height:1.35}
.h-said figcaption{font-size:16px;margin-top:4px}

/* 6. Short answers */
.h-short{padding:56px var(--side) 48px}
.h-short li{position:relative}
.h-short li>span{position:absolute;top:-60px}
.h-short li a{position:relative;display:block;padding:14px 32px 15px 0;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink)}
.h-short h3{font:750 clamp(25px,7.4vw,31px)/1.08 var(--title);font-stretch:84%;letter-spacing:-.018em}
.h-short p{margin-top:4px;line-height:1.35}
.h-short li .i{position:absolute;right:0;top:20px;color:var(--blue)}

/* 7. Two ways */
.h-ways{display:grid;gap:4px;background:var(--wall)}
.h-ways>a{position:relative;display:grid;align-items:end;min-height:max(300px,72vw);color:#fff;text-decoration:none;overflow:clip;background:var(--wall)}
.h-ways>a>*{grid-area:1/1}
.h-ways .p-photo{position:absolute;inset:0}
.h-ways img{height:100%}
.h-ways .p-photo::after,.h-come .p-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(#0000 30%,rgb(24 20 15/.86) 82%)}
.h-ways>a>div{position:relative;padding:20px 64px 24px var(--side)}
.h-ways h3{font:750 clamp(44px,13vw,84px)/1 var(--title);font-stretch:84%;letter-spacing:-.022em}
.h-ways p{margin-top:6px;font-size:19px;line-height:1.3;max-width:20em}
.h-ways .i{position:absolute;right:var(--side);bottom:30px;width:26px;height:26px}
.h-ways :focus-visible,.h-ways>a:focus-visible{outline-color:#fff;outline-offset:-6px}

/* 8. Kavya and the form */
.h-call{padding:80px var(--side) 88px;display:grid;gap:24px}
.h-callSay{position:relative}
.h-callSay h2{font-size:clamp(38px,11.4vw,60px);line-height:1;margin-bottom:20px}
.h-callSay .p-us a{min-height:44px;display:flex;align-items:center;padding:0}
.h-call .c-call form,.h-call .c-done{border:0;padding:0}
.h-call .c-call .soft{max-width:34em;line-height:1.45}
@media(max-width:340px){.h-callSay .p-us{--w:84px;gap:12px 14px}}

/* 9. The ward again */
.h-come{position:relative;min-height:100svh;display:grid;align-items:end;background:var(--wall);color:#fff;overflow:clip}
.h-come .p-photo{position:absolute;inset:0;transform-origin:62% 34%}
.h-come .p-photo img{height:100%;object-position:63% 50%}
.h-come .p-photo::after{background:linear-gradient(rgb(43 38 31/0) 34%,rgb(43 38 31/.84) 66%,var(--wall) 98%)}
.h-come>div{position:relative;padding:0 var(--side) 32px}
.h-come h2{font-size:clamp(48px,14.4vw,120px);line-height:.95;letter-spacing:-.026em}
.h-come p{margin-top:12px;font-size:20px}
.h-come address{margin-top:4px;max-width:24em}
.h-come .h-comeGo{display:flex;flex-wrap:wrap;gap:0 24px;margin-top:8px;font-size:17px}
.h-comeGo a{display:flex;align-items:center;min-height:48px;color:#fff;font-weight:650}

/* the bottom: small and calm */
.s-foot{background:var(--wall);color:#d9d4ca;font-size:15px;padding-top:16px;padding-bottom:calc(var(--bar) + 24px)}
.s-foot nav{border-top:1px solid rgb(255 255 255/.2);padding-top:16px}
.s-foot nav a,.s-foot address a{color:#d9d4ca;font-weight:400}
.s-foot address b{font-size:15px}

/* the phone bar: two things, floating; away while one reads on. Without a script it stays the plain one of every page. */
.s-bar .btn-line[href="/fees"]{display:none}
@media(scripting:enabled){
  .s-bar{position:fixed;left:0;right:0;width:fit-content;margin:auto;min-height:0;padding:0 0 calc(16px + env(safe-area-inset-bottom,0px));background:none;border:0;flex-wrap:nowrap;transition:transform .28s var(--out)}
  .s-bar .btn{min-height:52px;padding:0 22px;white-space:nowrap}
  .s-bar .btn:first-child{flex:none}
  .s-bar .btn-line{background:#fff}
  .h-away .s-bar:not(:focus-within){transform:translateY(110%)}
}

@media(min-width:700px){
  .h-hook{padding-top:104px}
  .h-hook label span{font-size:22px;min-height:68px}
  .h-ways{grid-template-columns:1fr 1fr}.h-ways>a{min-height:36vw}
  .h-deep{aspect-ratio:16/10}
  .h-learn h3{font-size:46px}
  .h-pin h3{font-size:72px}.h-pin li p{font-size:26px}
  .h-ways h3{font-size:clamp(50px,6vw,84px)}
}
@media(min-width:1000px){
  .s-top{border:0;margin-bottom:-72px;transition:transform .28s var(--out)}
  .s-top.s-white{background:#fff;border-bottom:1px solid var(--rule)}
  .s-topMenu{display:flex!important;min-width:44px;justify-content:center}
  .h-away .s-top.s-white:not(:focus-within){transform:translateY(-110%)}
  html{scroll-padding-top:0}
  .h-say{padding-top:76px}
  .h-cue{top:calc(100svh - 76px)}
  .h-hook{padding-top:120px;padding-bottom:120px;min-height:100svh;display:grid;grid-template-columns:1.15fr 1fr;gap:64px;align-items:center}
  .h-hook h2{font-size:clamp(56px,5.7vw,100px)}
  .h-hook fieldset{margin:0}
  .h-hook label span{font-size:26px;min-height:80px;padding:12px 26px}
  .h-back p{font-size:26px}
  .h-pin{display:grid;grid-template-columns:1.1fr 1fr;grid-template-rows:auto 1fr auto;gap:0 64px;padding-top:88px}
  .h-pin h2{grid-column:2;font-size:24px}
  .h-seats{grid-area:1/1/4/2;max-width:none;max-height:76vh;margin:0;align-self:center}
  .h-pin ol{grid-area:2/2;align-self:center}
  .h-pin h3{font-size:36px}
  .h-learn{padding-top:136px;padding-bottom:120px}
  .h-learn h2,.h-learn ul{grid-column:1}
  .h-learn h2{font-size:24px}
  .h-learn li a{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:baseline;padding:13px 0}
  .h-learn h3{font-size:clamp(44px,4.1vw,74px);line-height:1.02}
  .h-learn li p{font-size:19px}
  .h-class{padding-top:136px}
  .h-deep{margin-top:64px;aspect-ratio:auto;height:92svh;max-height:none}
  .h-four{flex-wrap:nowrap;gap:24px;padding:72px var(--side) 72px;align-items:center}
  .h-four>div{flex:1 1 0!important;margin:0!important}
  .h-four>:nth-child(even){flex-grow:.78!important}
  .h-students{padding-top:72px}
  .h-studentsSay{display:grid;grid-template-columns:2fr 1fr;gap:32px;align-items:end}
  .h-studentsSay h2{font-size:clamp(56px,5.7vw,100px)}
  .h-studentsSay p{font-size:20px}
  .h-wall{grid-template-columns:repeat(var(--many),1fr);margin-top:56px}.h-wall .w-many{display:none}.h-wall img{--n:var(--b)}
  .h-said{grid-template-columns:repeat(3,1fr);gap:28px}.h-said h3{grid-column:1/-1}
  .h-short{padding-top:112px;padding-bottom:104px}
  .h-short ul{display:grid;grid-template-columns:1fr 1fr;gap:0 64px}
  .h-short li a{height:100%;padding:26px 40px 28px 0}
  .h-short h3{font-size:clamp(34px,3.1vw,48px)}
  .h-short p{font-size:20px;margin-top:8px}
  .h-short li .i{top:36px;width:24px;height:24px}
  .h-ways>a{min-height:max(420px,36vw)}.h-ways p{font-size:24px}.h-ways>a>div{padding-bottom:48px}.h-ways .i{bottom:54px;width:40px;height:40px}
  .h-ways img{transition:scale .7s var(--out)}
  .h-call{padding-top:136px;padding-bottom:136px;grid-template-columns:1.1fr 1fr;gap:64px;align-items:start}
  .h-callSay h2{font-size:clamp(56px,5.7vw,100px);margin-bottom:40px}
  .h-callSay .p-us{--w:300px;gap:32px;align-items:end;flex-wrap:nowrap}
  .h-come>div{padding-bottom:56px}
  .h-come p{font-size:24px}.h-come .h-comeGo{font-size:20px}
  .s-foot{padding-bottom:56px}.s-foot nav{border-top:0}
}
/* very wide: the big words get their room */
@media(min-width:1500px){:root{--side:max(var(--gut),calc((100% - 1720px)/2))}}
@media(max-width:999px) and (orientation:landscape) and (max-height:500px){
  .h-stage{--full:100vh}.h-cue{top:calc(100svh - 58px);right:0;margin-right:calc(var(--side) - 16px)}
  .h-pin{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;gap:0 24px;padding-top:32px;padding-bottom:24px}
  .h-pin h2{grid-column:2}.h-pin h3{font-size:42px}.h-pin li p{font-size:19px}.h-seats{grid-area:1/1/3/2;max-height:84vh;margin:0}.t-floor{r:168px}.h-pin ol{grid-area:2/2;align-self:center}
  .h-deep{aspect-ratio:2}.h-four>div{flex:1 1 0!important;margin:0!important}
  .h-ways>a{min-height:max(260px,36vw)}
}
@media(hover:hover) and (pointer:fine){.h-hook label:hover input:not(:checked)+span{background:#f1f2f7}.h-learn li a:hover h3 span::before{transform:scaleX(1)}.h-ways>a:hover img{scale:1.04}.h-short li a:hover h3{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}.h-short li .i{transition:transform .2s var(--out)}.h-short li a:hover .i{transform:translateX(6px)}}

${LIVE}{
  .h-door:not(.h-plain){height:210vh;height:210lvh}
  .h-stage{position:sticky;top:0}
  /* the question already comes up in the light */
  .h-door:not(.h-plain)+.h-hook{margin-top:-52vh;margin-top:-52lvh}
  .h-walk{will-change:transform}
  .h-back p{transform:translateY(8px)}.h-hook:has(:checked) .h-back p{transform:none}
  .h-session{height:350svh}
  .h-pin{position:sticky;top:0;overflow:clip;height:100svh;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;padding-top:24px;padding-bottom:calc(var(--bar) + 8px)}
  .h-seats{height:100%;max-height:none;max-width:none;margin:0}
  .h-pin::before{content:"";position:absolute;inset:0;background:var(--blue);opacity:0;transition:opacity .4s ease}
  [data-step="4"] .h-pin::before{opacity:1}
  .h-pin ol{display:grid}
  .h-pin li{grid-area:1/1;margin:0!important;opacity:0;transform:translateY(14px);transition:opacity .14s ease,transform .4s var(--out)}
  .h-session[data-step="1"] li:nth-child(1),.h-session[data-step="2"] li:nth-child(2),.h-session[data-step="3"] li:nth-child(3),.h-session[data-step="4"] li:nth-child(4),.h-session[data-step="5"] li:nth-child(5),.h-session[data-step="6"] li:nth-child(6){opacity:1;transform:none;transition-delay:.08s}
  .h-count{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:20px}
  .h-count i{height:4px;background:rgb(255 255 255/.3)}
  .h-session[data-step="1"] i:nth-child(1),.h-session[data-step="2"] i:nth-child(2),.h-session[data-step="3"] i:nth-child(3),.h-session[data-step="4"] i:nth-child(4),.h-session[data-step="5"] i:nth-child(5),.h-session[data-step="6"] i:nth-child(6){background:var(--lime)}
  .h-learn h3{opacity:.62;transition:opacity .25s ease}
  .h-learn h3 span::before{transition:transform .45s var(--out)}
  .h-learn .h-lit1 h3{opacity:1}.h-learn .h-lit1 h3 span::before{transform:scaleX(1)}
  ${moves}
}
@media(min-width:1000px){${LIVE.slice(0)}{
  .h-pin{grid-template-rows:auto minmax(0,1fr) auto;padding:112px var(--side) 72px}
  .h-pin h3{font-size:clamp(56px,6vw,104px)}.h-pin li p{font-size:26px;margin-top:16px}
  .h-count{grid-area:3/2}
}}
@media(max-width:999px) and (orientation:landscape) and (max-height:500px){${LIVE}{.h-pin{grid-template-rows:auto minmax(0,1fr) auto;padding:20px var(--side)}.h-count{grid-area:3/2}}}

/* the platform: three phones, side by side; on a phone they are swiped */
.h-app{background:#e6e9fd;padding:72px 0 64px}
.h-app h2{font-size:clamp(36px,5vw,72px);line-height:1}
.h-app .in>p{margin-top:12px;font-size:18px;max-width:34em}
.h-app ul{list-style:none;margin:32px 0 0;padding:0 var(--side);display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 var(--side)}
.h-app li{flex:0 0 min(64vw,280px);scroll-snap-align:start}
.h-app img{display:block;width:100%;height:auto;border:6px solid #2b261f;border-radius:26px}
.h-app h3{margin-top:16px;font-size:20px}.h-app li p{margin-top:2px}
@media(min-width:1000px){.h-app ul{justify-content:center;gap:56px}.h-app li:nth-child(2){margin-top:56px}}

/* on a narrow screen the last picture stands above the words, whole, not cut to a strip of itself */
@media(max-width:999px) and (orientation:portrait){.h-come{display:block;min-height:0}.h-come .p-photo{position:relative;inset:auto}.h-come .p-photo img{height:auto;aspect-ratio:4/3;object-position:50% 50%}.h-come .p-photo::after{background:linear-gradient(rgb(43 38 31/0) 70%,var(--wall))}.h-come>div{padding-top:12px}}
.h-app img{object-fit:cover}

@keyframes h-walk{25%{transform:scale(1.22)}50%{transform:scale(1.62)}75%{transform:scale(2.3)}to{transform:scale(3.3)}}
@keyframes h-light{0%,34%{opacity:0}70%,to{opacity:1}}
@keyframes h-gone{45%,to{opacity:0;transform:translateY(-90px)}}
@keyframes h-off{14%,to{opacity:0;visibility:hidden}}
@keyframes h-left{0%{transform:translateX(-34%)}46%,to{transform:none}}
@keyframes h-right{0%{transform:translateX(46%)}46%,to{transform:none}}
@keyframes h-deep{0%{transform:translateY(-13.5%)}to{transform:none}}
@keyframes h-near{0%{transform:translateY(26px)}to{transform:translateY(-26px)}}
@keyframes h-far{0%{transform:translateY(80px)}to{transform:translateY(-50px)}}
@keyframes h-face{0%{opacity:0;transform:translateY(90px) scale(.7)}to{opacity:1;transform:none}}
@keyframes h-back{0%{transform:scale(1.4)}70%,to{transform:none}}
`;
