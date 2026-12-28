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
  [".h-class h2 span:first-child", "h-left", "cover"],
  [".h-class h2 span:last-child", "h-right", "cover"],
  [".h-deep img", "h-deep", "cover"],
  [".h-four .p-photo", "h-rise", "cover"],
  [".h-wall img", "h-face", "cover"],
  [".h-come .p-photo", "h-back", "cover"],
];
const moves = `
@supports (animation-timeline:view()) and (animation-range:entry){[data-see]{view-timeline:--see block}${MOVES.map(([s, k, r]) => `${s}{animation:${k} linear both;animation-timeline:--see;animation-range:${r}}`).join("")}
/* one face after another */
.h-wall img{animation-range:cover calc(var(--n)*2.2%) cover calc(34% + var(--n)*2.2%)}
.h-four .p-photo{animation-range:cover calc(var(--n)*4%) cover calc(26% + var(--n)*4%)}}
${MOVES.map(([s, k]) => `.h-p ${s}{animation:${k} 1s linear both paused;animation-delay:calc(var(--p,0)*-1s)}`).join("")}
.h-p .h-four .p-photo{animation-duration:.26s;animation-delay:calc(var(--n)*.04s + var(--p,0)*-1s)}
.h-p .h-wall img{animation-duration:.34s;animation-delay:calc(var(--n)*.022s + var(--p,0)*-1s)}
`;

export const HOME_CSS = CALL_CSS + String.raw`
/* the top lies on the picture */
.s-top{background:none;margin-bottom:-56px}
.s-words{display:none!important}
.s-top:not(.s-white) .s-brand,.s-top:not(.s-white) .s-login,.s-top:not(.s-white) .s-topMenu{color:#fff}
.s-top:not(.s-white) :focus-visible,.h-door :focus-visible,.h-start :focus-visible,.h-class :focus-visible,.h-come :focus-visible,.s-foot :focus-visible{outline-color:#fff}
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
.h-say div{margin-top:10px;max-width:24em}
.h-say p{font-size:min(16.500px,6vw);line-height:1.32}
.h-say .h-tag{font:700 min(21px,7vw)/1.2 var(--title);font-stretch:88%;margin-bottom:3px}
/* an upright window: the picture begins lower and grows out of the dark, so the words have the wall for themselves */
@media(max-aspect-ratio:999/1000){.h-stage{--t:calc(-1*max(var(--full)*.095,88px))}.h-walk img{mask-image:linear-gradient(#0000,#000 13%)}}
@media(min-aspect-ratio:1/1){
  /* a wide window: the ward stands on the right and melts into the dark wall, where the words are */
  .h-stage{--full:100vh;--w:max(calc(var(--full)*.9),min(74vw,calc(var(--full)*1.35)));--t:calc(var(--h)*.105);--l:calc(100vw - var(--w))}
  .h-walk img{mask-image:linear-gradient(90deg,#0000 1%,#000 32%),linear-gradient(#0000 9%,#000 24%);mask-composite:intersect}
  .h-say h1{font-size:min(6.3vw,15vh)}.h-say h1 span{display:inline}
  .h-say div{margin-top:clamp(10px,2.4vh,28px);max-width:min(40vw,17em)}
  .h-say p{font-size:clamp(16px,min(1.55vw,2.7vh),28px);line-height:1.4}
  .h-say .h-tag{font-size:clamp(21px,min(2.5vw,4.4vh),46px);line-height:1.15;margin-bottom:.35em;text-wrap:balance}
}
@media(min-aspect-ratio:1/1) and (max-height:500px){.h-say{padding-top:46px}.h-say h1{font-size:min(6.3vw,14vh)}.h-say div{margin-top:4px;max-width:40vw}.h-say p{font-size:15px;line-height:1.3}.h-say .h-tag{font-size:18px;margin-bottom:2px}}
@media(max-width:340px){.h-say{padding-top:50px}.h-say div{margin-top:6px}.h-say p{font-size:15px}}
/* no picture: the lit doorway holds the first facts */
.h-plain{min-height:100svh;display:grid;grid-template-rows:auto 1fr;padding-bottom:var(--bar)}
.h-lit{display:grid;align-content:center;margin:28px var(--side);background:#fff;color:var(--ink);padding:8px 20px;max-width:720px}
.h-lit>div{padding:16px 0}
.h-lit>div+div{border-top:1px solid var(--rule)}
.h-lit dt{font-size:15px;color:var(--soft);font-weight:600}
.h-lit dd{font-weight:650;line-height:1.3;font-size:22px}

/* 2. Four places to go */
.h-start{--peek:calc(154px + 84px + env(safe-area-inset-bottom,0px));position:relative;background:var(--blue);color:#fff}
.h-start ul{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgb(255 255 255/.35)}
.h-start li{display:grid;background:var(--blue)}
.h-start a{position:relative;display:grid;align-content:start;gap:3px;min-height:76px;padding:13px 34px 12px var(--side);color:#fff;text-decoration:none}
.h-start li:nth-child(even) a{padding-left:16px}
.h-start b{font:700 19px/1.15 var(--title);font-stretch:88%}
.h-start span{font-size:14.500px;line-height:1.25}
.h-start .i{position:absolute;right:10px;top:13px}
@media(max-width:340px){.h-start b{font-size:17px}.h-start span{display:none}.h-start a{min-height:60px}.h-start{--peek:206px}}

/* 3. One session: the steps are written, a line fills beside them */
.h-session{padding:80px var(--side) 40px}
.h-session h2{font-size:clamp(38px,11.4vw,60px);line-height:1}
.h-sessionSay>p{margin-top:12px;font-size:19px;line-height:1.35;max-width:22em}
.h-session .p-photo{margin-top:24px}
.h-session .p-photo img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
.h-session ol{position:relative;margin-top:32px;counter-reset:s}
.h-session li{position:relative;counter-increment:s;padding:5px 0 30px 60px}
.h-session li:not(:last-child)::after{content:"";position:absolute;left:19px;top:41px;bottom:0;width:3px;background:var(--blue);transform-origin:50% 0}
.h-session li:not(:last-child){background:linear-gradient(var(--rule),var(--rule)) 19px 100%/3px calc(100% - 41px) no-repeat}
.h-session li::before{content:counter(s);position:absolute;left:0;top:0;width:41px;height:41px;border-radius:50%;display:grid;place-items:center;background:var(--blue);color:#fff;font-weight:700;font-size:18px}
.h-session h3{font:750 clamp(25px,7.4vw,34px)/1.08 var(--title);font-stretch:84%;letter-spacing:-.018em}
.h-session li p{margin-top:4px;font-size:18px;line-height:1.35}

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
.h-class h2{font-size:clamp(46px,14vw,132px);line-height:.95;letter-spacing:-.028em;padding:0 var(--side)}
.h-deep{margin-top:32px;aspect-ratio:3/2;max-height:88svh;width:100%;overflow:clip}
.h-deep .p-photo{height:100%}
.h-deep img{width:100%;height:108%;object-fit:cover;object-position:50% 40%}
/* one even grid: every picture has the same size and the same edges */
.h-four{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px 0 20px}
.h-four .p-photo{--n:0;margin:0}
.h-four .p-photo:nth-child(2){--n:1}.h-four .p-photo:nth-child(3){--n:2}.h-four .p-photo:nth-child(4){--n:3}
.h-four img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover}
.h-four[data-n="3"] .p-photo:last-child{grid-column:1/-1}.h-four[data-n="3"] .p-photo:last-child img{aspect-ratio:3/2}
.h-led{padding:4px var(--side) 0}.h-led p{font-size:19px;line-height:1.35}
.h-class .h-more{color:#fff;margin-top:4px}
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
.h-short{position:relative;background:#fff;padding:56px var(--side) 48px}
.h-short h2{font-size:clamp(38px,11.4vw,60px);line-height:1;margin-bottom:12px}
.h-short li{position:relative}
.h-short li>span{position:absolute;top:-60px}
.h-short li a{position:relative;display:block;padding:14px 32px 15px 0;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink)}
.h-short h3{font:750 clamp(25px,7.4vw,31px)/1.08 var(--title);font-stretch:84%;letter-spacing:-.018em}
.h-short p{margin-top:4px;line-height:1.35}
.h-short li .i{position:absolute;right:0;top:20px;color:var(--blue)}

/* 7. Two ways */
.h-ways{padding:72px var(--side) 24px}
.h-ways h2{font-size:clamp(38px,11.4vw,60px);line-height:1}
.h-ways>ul{display:grid;gap:44px;margin-top:28px}
.h-ways a{display:block;color:var(--ink);text-decoration:none}
.h-ways .p-photo{overflow:clip}
.h-ways img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
.h-ways h3{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;font:750 clamp(26px,7.6vw,34px)/1.1 var(--title);font-stretch:84%;letter-spacing:-.018em}
.h-ways h3 .i{flex:none;color:var(--blue);width:24px;height:24px}
.h-ways li ul{margin-top:10px}
.h-ways li li{display:grid;grid-template-columns:20px 1fr;gap:12px;align-items:start;padding:6px 0;font-size:18px;line-height:1.35}
.h-ways li li .i{margin-top:2px;color:var(--blue)}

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
.h-come .p-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(43 38 31/0) 34%,rgb(43 38 31/.84) 66%,var(--wall) 98%)}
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
  .h-start{--peek:164px}.h-start ul{grid-template-columns:repeat(4,1fr)}.h-start a{min-height:80px}
  .h-start li:nth-child(n) a{padding-left:20px}.h-start li:first-child a{padding-left:var(--side)}
  .h-ways>ul{grid-template-columns:1fr 1fr;gap:28px}
  .h-four{grid-template-columns:repeat(4,1fr)}.h-four[data-n="3"]{grid-template-columns:repeat(3,1fr)}.h-four[data-n="2"]{grid-template-columns:1fr 1fr}
  .h-four[data-n="3"] .p-photo:last-child{grid-column:auto}.h-four[data-n="3"] .p-photo:last-child img{aspect-ratio:4/5}
  .h-deep{aspect-ratio:16/9}
  .h-learn h3{font-size:46px}
}
@media(min-width:1000px){
  .s-top{border:0;margin-bottom:-72px;transition:transform .28s var(--out)}
  .s-top.s-white{background:#fff;border-bottom:1px solid var(--rule)}
  .s-topMenu{display:flex!important;min-width:44px;justify-content:center}
  .h-away .s-top.s-white:not(:focus-within){transform:translateY(-110%)}
  html{scroll-padding-top:0}
  .h-say{padding-top:76px}
  .h-start{--peek:108px}.h-start a{min-height:108px;padding-top:22px;padding-bottom:22px}
  .h-start b{font-size:24px}.h-start span{font-size:16px}.h-start .i{right:20px;top:24px}
  .h-session{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:start;padding-top:128px;padding-bottom:88px}
  .h-session h2,.h-short h2,.h-ways h2{font-size:clamp(56px,5vw,88px)}
  .h-sessionSay>p{font-size:22px}
  .h-session ol{margin-top:0;padding-top:8px}
  .h-session li{padding:3px 0 52px 72px}
  .h-session h3{font-size:40px}.h-session li p{font-size:20px}
  .h-learn{padding-top:136px;padding-bottom:120px}
  .h-learn h2,.h-learn ul{grid-column:1}
  .h-learn h2{font-size:24px}
  .h-learn li a{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:baseline;padding:13px 0}
  .h-learn h3{font-size:clamp(44px,4.1vw,74px);line-height:1.02}
  .h-learn li p{font-size:19px}
  .h-class{padding-top:136px}
  .h-deep{margin-top:48px;aspect-ratio:auto;height:86svh;max-height:none}
  .h-four{padding-bottom:40px}
  .h-led{display:flex;justify-content:space-between;align-items:center;gap:40px}.h-led p{font-size:24px}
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
  .h-ways{padding-top:120px}.h-ways>ul{gap:40px;margin-top:44px}.h-ways li li{font-size:19px}.h-ways h3{font-size:36px;margin-top:20px}
  .h-ways img{transition:scale .7s var(--out)}
  .h-call{padding-top:136px;padding-bottom:136px;grid-template-columns:1.1fr 1fr;gap:64px;align-items:start}
  .h-callSay h2{font-size:clamp(56px,5.7vw,100px);margin-bottom:40px}
  .h-callSay .p-us{--w:300px;gap:32px;align-items:end;flex-wrap:nowrap}
  .h-come>div{padding-bottom:56px}
  .h-come p{font-size:24px}.h-come .h-comeGo{font-size:20px}
  .s-foot{padding-bottom:56px}.s-foot nav{border-top:0}
}
/* very wide: the big words get their room */
@media(min-width:1500px){.h-start li:first-child a{padding-left:max(var(--gut),calc((100vw - 1720px)/2))}:root{--side:max(var(--gut),calc((100% - 1720px)/2))}}
@media(max-width:999px) and (orientation:landscape) and (max-height:500px){
  .h-stage{--full:100vh}
  .h-deep{aspect-ratio:2}
}
@media(hover:hover) and (pointer:fine){.h-start a:hover{background:#1f2bd0}.h-learn li a:hover h3 span::before{transform:scaleX(1)}.h-ways a:hover img{scale:1.03}.h-short li a:hover h3,.h-ways a:hover h3{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}.h-short li .i{transition:transform .2s var(--out)}.h-short li a:hover .i{transform:translateX(6px)}}

${LIVE}{
  .h-door:not(.h-plain){height:210vh;height:210lvh}
  .h-stage{position:sticky;top:0}
  /* the four places already look in from below, above the floating buttons, and slide over the picture */
  .h-door:not(.h-plain)+.h-start{margin-top:calc(100vh - var(--peek) - 210vh);margin-top:calc(100svh - var(--peek) - 210lvh)}
  .h-walk{will-change:transform}
  .h-session li::before{background:#fff;color:var(--blue);box-shadow:inset 0 0 0 2px var(--blue);transition:background-color .25s ease,color .25s ease}
  .h-session li.h-on::before{background:var(--blue);color:#fff}
  .h-session li:not(:last-child)::after{transform:scaleY(0);transition:transform .6s var(--out) .1s}
  .h-session li.h-on:not(:last-child)::after{transform:none}
  .h-session li>*{opacity:.5;transform:translateY(10px);transition:opacity .3s ease,transform .5s var(--out)}
  .h-session li.h-on>*{opacity:1;transform:none}
  .h-learn h3{opacity:.62;transition:opacity .25s ease}
  .h-learn h3 span::before{transition:transform .45s var(--out)}
  .h-learn .h-lit1 h3{opacity:1}.h-learn .h-lit1 h3 span::before{transform:scaleX(1)}
  ${moves}
}
@media(min-width:1000px){${LIVE}{.h-sessionSay{position:sticky;top:104px}}}

/* the platform: three phones, side by side; on a phone they are swiped */
.h-app{background:#e6e9fd;padding:72px 0 64px}
.h-app h2{font-size:clamp(36px,5vw,72px);line-height:1}
.h-app .in>p{margin-top:12px;font-size:18px;max-width:34em}
.h-app ul{list-style:none;margin:32px 0 0;padding:0 var(--side);display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 var(--side)}
.h-app li{flex:0 0 min(64vw,280px);scroll-snap-align:start}
.h-app img{display:block;width:100%;height:auto;border:6px solid #2b261f;border-radius:26px}
.h-app h3{margin-top:16px;font-size:20px}.h-app li p{margin-top:2px}
@media(min-width:1000px){.h-app ul{justify-content:center;gap:56px}}

/* on a narrow screen the last picture stands above the words, whole, not cut to a strip of itself */
@media(max-width:999px) and (orientation:portrait){.h-come{display:block;min-height:0}.h-come .p-photo{position:relative;inset:auto}.h-come .p-photo img{height:auto;aspect-ratio:4/3;object-position:50% 50%}.h-come .p-photo::after{background:linear-gradient(rgb(43 38 31/0) 70%,var(--wall))}.h-come>div{padding-top:12px}}
.h-app img{object-fit:cover}

@keyframes h-walk{25%{transform:scale(1.22)}50%{transform:scale(1.62)}75%{transform:scale(2.3)}to{transform:scale(3.3)}}
@keyframes h-light{0%,48%{opacity:0}to{opacity:1}}
@keyframes h-gone{45%,to{opacity:0;transform:translateY(-90px)}}
@keyframes h-left{0%{transform:translateX(-34%)}46%,to{transform:none}}
@keyframes h-right{0%{transform:translateX(46%)}46%,to{transform:none}}
@keyframes h-deep{0%{transform:translateY(-7.4%)}to{transform:none}}
@keyframes h-rise{0%{opacity:0;transform:translateY(64px)}to{opacity:1;transform:none}}
@keyframes h-face{0%{opacity:0;transform:translateY(90px) scale(.7)}to{opacity:1;transform:none}}
@keyframes h-back{0%{transform:scale(1.4)}70%,to{transform:none}}
`;
