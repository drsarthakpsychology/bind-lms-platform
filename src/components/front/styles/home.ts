import { CALL_CSS } from "./call";

/**
 * THE HOMEPAGE. The first screen is dark and ends in the blue bar; after it
 * calm white parts with the same space between them (--gap above and below
 * each), one dark part (you with a patient), one pale one (the app).
 * Pictures stand in even grids: same size, same edges, every row full.
 *
 * MOVEMENT, at the end (MOVES): small and early. The first picture sinks a
 * little into the wall; a heading, a picture, a face rises by 12px as it comes
 * in; lines grow, ticks are drawn, the three phones arrive one after another.
 * The browser does it alone, from the place of the page, with transform and
 * opacity only. Each movement begins AND ends at the finished state and takes
 * its starting place only just below the window: so a picture of the whole
 * page, a print, an old browser, no script or the wish for less movement all
 * show everything.
 */
/** Who rises when it comes in. The same list stands in public/front/home.js for browsers that can not do it alone. */
export const RISE = ".h-short h2,.h-class h2,.h-studentsSay,.h-ways h2,.h-learn h2,.h-app>div,.h-callSay h2,.h-come h2,.h-patients li,.h-class .p-photo,.h-wall img,.h-ways .p-photo,.h-callSay .p-photo,.h-patients .p-photo,.h-come .p-photo";
/** The way of a movement: 40vh before the lower edge of the window to 40vh after it, so 50% is the edge. `late`: so many small steps after its neighbour. */
const frames = (name: string, from: string, done: string, long: number, late = 0) =>
  `@keyframes ${name}{0%,44%{${done}}45%,${50 + 2.5 * late}%{${from}}${50 + long + 2.5 * late}%,to{${done}}}`;
const STEPS = [0, 1, 2, 3, 4, 5, 6, 7];
const MOVES = `
:root{--edge:var(--bar)}
/* the bar is away while the form above it is on screen */
.h-come{--edge:0px}
@media(min-width:1000px){:root{--edge:0px}}
@supports (animation-timeline:view()) and (animation-range:entry){@media screen and (prefers-reduced-motion:no-preference){
.h-pic img{animation:h-sink linear both;animation-timeline:scroll(root);animation-range:0px 90vh}
${RISE},.h-short li::after,.h-learn li::after,.h-ways li li::after,.h-app li{animation:h-rise0 cubic-bezier(.33,1,.68,1) both;animation-timeline:view(block 0px var(--edge));animation-range:entry -40vh entry 40vh}
.h-patients img,.h-class img,.h-ways img,.h-come img{animation:h-settle linear both;animation-timeline:view();animation-range:entry 0% cover 45%}
.h-short li::after,.h-learn li::after{animation-name:h-line}
.h-ways li li::after{animation-name:h-tick}
.h-app li{animation-name:h-up;--up:10px}.h-app li:nth-child(2){--up:22px}.h-app li:nth-child(3){--up:34px}
${STEPS.slice(1, 4).map((k) => `.h-four .p-photo:nth-child(4n+${k + 1}),.h-wall img:nth-child(4n+${k + 1}),.h-patients li:nth-child(${k + 1}){animation-name:h-rise${k}}`).join("")}
.h-ways>ul>li+li .p-photo{animation-name:h-rise2}
@media(min-width:1000px){${STEPS.map((k) => `.h-wall img:nth-child(8n+${k + 1}){animation-name:h-rise${k}}`).join("")}}
}}
@keyframes h-sink{to{opacity:.5;transform:translateY(3.5%)}}
@keyframes h-settle{0%{transform:scale(1.05)}to{transform:none}}
${STEPS.map((k) => frames(`h-rise${k}`, "opacity:.4;transform:translateY(12px)", "opacity:1;transform:none", 22.5, k)).join("\n")}
${frames("h-line", "transform:scaleX(.3)", "transform:none", 30)}
${frames("h-tick", "transform:scaleX(.7)", "transform:scaleX(0)", 30, 2)}
${frames("h-up", "transform:translateY(var(--up))", "transform:none", 45)}
`;

export const HOME_CSS = CALL_CSS + String.raw`
:root{--gap:32px}
/* the top is part of the dark wall; on a laptop it turns white once the picture is gone (public/front/home.js) */
.s-top{background:var(--wall);border:0}
.s-top:not(.s-white) .s-brand,.s-top:not(.s-white) .s-words a,.s-top:not(.s-white) .s-login,.s-top:not(.s-white) .s-topMenu{color:#fff}
.s-top:not(.s-white) :focus-visible,.h-door :focus-visible,.h-patients :focus-visible,.h-come :focus-visible,.s-foot :focus-visible{outline-color:#fff}
.s-next{display:none}

/* 1. The first screen: words, the ward, four places. Together with the top and the phone bar exactly one window high. */
.h-door{--w:160vw;--h:calc(var(--w)*1.3333);position:relative;overflow:clip;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(120px,1fr) auto;min-height:calc(100svh - 56px - var(--bar));background:var(--wall);color:#fff}
.h-say{position:relative;z-index:1;padding:6px var(--side) 0;pointer-events:none}
.h-say h1{font-size:min(clamp(36px,(100vw - 40px)*.1338,72px),14.6vw);line-height:.98}
.h-say h1 span{display:block}
.h-say p{margin-top:10px;line-height:1.36}.h-say p span{display:inline-block}
.h-pic{position:relative}
.h-pic img{position:absolute;max-width:none;width:var(--w);height:var(--h);left:calc(50% - var(--w)*.49);top:calc(var(--h)*-.248);mask-image:linear-gradient(#0000,#000 22%)}
.h-start{position:relative;z-index:2;background:var(--blue)}
/* every tile has the same inner edge: the words of the first stand under the headline, the lines go out to the sides */
.h-start ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;gap:1px;margin:0 calc(var(--side) - 20px);background:rgb(255 255 255/.35)}
.h-start li{display:grid;background:var(--blue)}
.h-start a{position:relative;display:grid;align-content:center;gap:2px;min-height:68px;padding:10px 40px 10px 20px;color:#fff;text-decoration:none}
.h-start b{font:700 19px/1.15 var(--title);font-stretch:88%}
.h-start span{font-size:14.500px;line-height:1.25}
.h-start .i{position:absolute;right:12px;top:calc(50% - 10px)}
.h-start :focus-visible{outline-offset:-5px}
.h-start a:active{background:var(--deep)}
/* what is pressed answers at once */
.h-start a,.h-short li a,.h-ways a,.h-learn a,.h-more,.h-comeGo a{transition:scale .12s var(--out)}
.h-start a:active,.h-short li a:active,.h-ways a:active,.h-learn a:active,.h-more:active,.h-comeGo a:active{scale:.98}
/* an announcement above takes its line from the picture */
.s-news~main .h-door{min-height:calc(100svh - 56px - var(--bar) - 46px)}
@media(max-width:379px){.h-start b{font-size:18px}.h-start span{font-size:14px}}
@media(max-width:359px){.h-start b{font-size:16px!important}.h-start a{padding-right:34px}.h-start .i{right:8px}}
@media(max-width:340px){.h-start b{font-size:17px}.h-start span{display:none}.h-start a{min-height:56px}}
/* no picture: the lit doorway holds the first facts */
.h-lit{display:grid;align-content:center;margin:20px var(--side);background:#fff;color:var(--ink);padding:4px 20px;max-width:720px}
.h-lit>div{padding:12px 0}
.h-lit>div+div{border-top:1px solid var(--rule)}
.h-lit dt{font-size:15px;color:var(--soft);font-weight:600}
.h-lit dd{font-weight:650;line-height:1.3;font-size:20px}

/* every part below: the same space, the same title, the same link */
.h-short,.h-patients,.h-class,.h-students,.h-ways,.h-learn,.h-app,.h-call,.h-come{padding-top:var(--gap);padding-bottom:var(--gap)}
.h-short,.h-studentsSay,.h-led,.h-class h2,.h-ways,.h-learn,.h-app,.h-call,.h-said{padding-left:var(--side);padding-right:var(--side)}
.h-short h2,.h-class h2,.h-students h2,.h-ways h2,.h-learn h2,.h-app h2,.h-call h2,.h-come h2{font-size:min(36px,11vw);line-height:1}
.h-more{display:inline-flex;align-items:center;gap:10px;min-height:48px;font-weight:650;font-size:17px}
.h-short,.h-learn,.h-callSay{position:relative}
.h-patients .p-photo,.h-class .p-photo,.h-ways .p-photo,.h-come .p-photo{overflow:clip}
/* a picture still on its way has its place and a quiet colour, never an empty hole */
.h-class img,.h-wall img,.h-ways img,.h-call img{background:#ddd9d1}.h-patients img,.h-come img{background:#4a4338}.h-app img{background:#fff}

/* 2. Short answers: one line each */
.h-short{padding-bottom:calc(var(--gap) - 12px)}
.h-short h2{margin-bottom:6px}
.h-short li{position:relative}
.h-short li>span{position:absolute;top:-60px}
.h-short li::after,.h-learn li::after{content:"";position:absolute;inset:auto 0 0;border-top:1px solid var(--rule);transform-origin:0 0}
.h-short li a{position:relative;display:block;padding:10px 36px 12px 0;text-decoration:none;color:var(--ink)}
.h-short li a:active{background:var(--pale)}
.h-short h3{font:750 22px/1.12 var(--title);font-stretch:84%;letter-spacing:-.012em}
.h-short p{margin-top:2px;font-size:16px;line-height:1.35}
.h-short li .i{position:absolute;right:0;top:calc(50% - 10px);color:var(--blue)}
.h-else{margin-top:6px}

/* 3. You with a patient */
.h-patients{background:var(--wall);color:#fff;padding-top:0;padding-bottom:calc(var(--gap) - 14px)}
.h-patients img{aspect-ratio:16/10;object-position:50% 30%}
.h-patients>div{padding:20px var(--side) 0}
.h-patients h2{font:600 16px/1.4 var(--text);letter-spacing:0;color:#d9d4ca}
.h-patients ul{margin:4px 0 8px}
.h-patients li{font:750 min(29px,8.4vw)/1.24 var(--title);font-stretch:84%;letter-spacing:-.018em;text-wrap:balance}
.h-patients a{color:#fff}

/* 4. In class: one wide picture, then an even grid */
.h-class{padding-bottom:calc(var(--gap) - 14px)}
.h-wide{margin-top:18px}
.h-wide img{aspect-ratio:2;object-position:50% 46%}
.h-four{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px}
.h-four img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;object-position:50% 30%}
.h-four[data-n="3"]{grid-template-columns:repeat(3,1fr)}.h-four[data-n="3"] img{aspect-ratio:3/4}
.h-led{padding-top:12px}.h-led p{line-height:1.35}

/* the faces: even, quiet, all there at once */
.h-studentsSay p{margin-top:8px}
.h-wall{display:grid;grid-template-columns:repeat(var(--few),1fr);gap:4px;margin:16px var(--side) 0}
.h-wall img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;object-position:50% 22%}
@media(max-width:999px){.h-wall .w-few{display:none}}
.h-said{display:grid;gap:20px;padding-top:28px}
.h-said p{font-size:15px;font-weight:600}
.h-said blockquote{font-size:19px;line-height:1.35}
.h-said figcaption{font-size:16px;margin-top:4px;color:var(--soft)}

/* 5. Two ways */
.h-ways>ul{display:grid;gap:18px;margin-top:10px}
.h-ways a{display:block;color:var(--ink);text-decoration:none}
/* on a phone the words are enough: the class stands right above */
@media(max-width:699px){.h-ways .p-photo{display:none}}
.h-ways h3{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;font:750 24px/1.1 var(--title);font-stretch:84%;letter-spacing:-.018em;padding-top:6px}
.h-ways h3 .i{flex:none;color:var(--blue)}
.h-ways li li{position:relative;display:grid;grid-template-columns:20px 1fr;gap:10px;align-items:start;padding:3px 0;font-size:16px;line-height:1.35}
.h-ways li li .i{color:var(--blue)}
/* a white leaf that draws back from the tick while it comes in; otherwise it has no width */
.h-ways li li::after{content:"";position:absolute;left:0;top:0;width:20px;height:100%;background:#fff;transform:scaleX(0);transform-origin:100% 0}

/* 6. What you learn: names only */
.h-learn>span{position:absolute;top:0}
.h-learn ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9.2rem),1fr));gap:0 16px;margin-top:10px}
.h-learn li{position:relative;display:grid}
.h-learn a{display:flex;align-items:center;gap:8px;min-height:51px;padding:6px 0;font-size:16px;font-weight:600;line-height:1.2;color:var(--ink);text-decoration:none}
.h-learn .h-all{color:var(--blue)}
@media(max-width:374px){.h-learn a{font-size:15px}}

/* 7. The app: three phones in one row */
.h-app{background:#e6e9fd}
.h-app>div p{margin-top:8px}
.h-app ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px}
.h-app img{width:100%;height:auto;border:3px solid var(--wall);border-radius:16px}
.h-app h3{margin-top:6px;font-size:min(16px,4.4vw);text-align:center}

/* 8. Kavya and the form */
.h-call{display:grid;gap:18px}
.h-callSay h2{margin-bottom:16px}
.h-callSay .p-us{--w:116px;gap:12px 16px;align-items:start}
.h-callSay .p-us>div{gap:0}
.h-callSay .p-us a{min-height:44px;display:flex;align-items:center;padding:0;margin:0}
.h-call .c-call form,.h-call .c-done{border:0;padding:0}
.h-call .c-call .soft{max-width:34em;font-size:15px;line-height:1.4}
@media(max-width:340px){.h-callSay .p-us{--w:84px;gap:12px 14px}}

/* 9. Come and look */
.h-come{background:var(--wall);color:#fff;padding-top:0;padding-bottom:20px}
.h-come img{aspect-ratio:2;object-position:50% 50%}
.h-come>div{padding:22px var(--side) 0}
.h-come p,.h-come address{margin-top:6px}
.h-come .h-comeGo{display:flex;flex-wrap:wrap;gap:0 24px;margin-top:4px}
.h-comeGo a{display:flex;align-items:center;min-height:48px;color:#fff;font-weight:650}

/* the bottom: small and calm; the address stands right above it */
/* the ground goes on behind the phone bar: while the bar is away (the form is on screen) no white strip is left */
.s-foot{background:var(--wall);color:#d9d4ca;font-size:15px;padding:0 0 20px;box-shadow:0 var(--bar) 0 var(--wall)}
.s-foot nav{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;border-top:1px solid rgb(255 255 255/.2);padding-top:8px}
.s-foot nav a,.s-foot address a{color:#d9d4ca;font-weight:400;line-height:1.2}
.s-foot address{margin:8px 0 0}
.s-foot address b{font-size:15px}
.s-foot address span{display:none}

/* twelve links: 2, 3, 4 or 6 in a row, every row full */
@media(min-width:341px) and (max-width:699px){.s-foot nav{grid-template-columns:repeat(3,minmax(0,1fr))}}

/* the phone bar is the one of every page; here without its third button */
.s-bar .btn-line[href="/fees"]{display:none}

@media(min-width:700px) and (max-width:999px){
  .h-door{--w:112vw}
  .h-say p{font-size:21px}
  .h-start b{font-size:22px}.h-start span{font-size:16px}.h-start a{min-height:84px}
}
@media(min-width:700px){
  .h-short h2,.h-class h2,.h-students h2,.h-ways h2,.h-learn h2,.h-app h2,.h-call h2,.h-come h2{font-size:48px}
  .h-short ul{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
  .h-patients li{font-size:44px;line-height:1.16}
  .h-patients h2{font-size:18px}
  .h-four,.h-four[data-n]{grid-template-columns:repeat(4,1fr)}.h-four[data-n="3"]{grid-template-columns:repeat(3,1fr)}.h-four[data-n="2"]{grid-template-columns:1fr 1fr}
  .h-four img,.h-four[data-n="3"] img{aspect-ratio:4/5}
  .h-ways>ul{grid-template-columns:1fr 1fr;gap:28px}.h-ways img{aspect-ratio:3/2}
  .h-learn ul{grid-template-columns:repeat(3,1fr);gap:0 28px}
  .h-app ul{grid-template-columns:repeat(3,200px);justify-content:center;gap:40px}
  .h-app img{border-width:5px;border-radius:24px}
  .h-callSay .p-us{--w:144px}
  .s-foot nav{grid-template-columns:repeat(4,minmax(0,1fr))}
}
/* four in one row only where "Fees and dates" stays on one line; a phone held sideways has smaller letters */
@media(min-width:880px),(min-width:560px) and (orientation:landscape) and (max-height:500px){.h-start ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:1000px){
  :root{--gap:54px}
  .s-top.s-white{background:#fff;box-shadow:0 1px 0 var(--rule)}
  /* the ward stands on the right and melts into the wall, where the words are */
  .h-door{--w:max(72vw,720px);min-height:calc(max(560px,min(100svh,1080px,66vw)) - 72px)}
  .s-news~main .h-door{min-height:calc(max(560px,min(100svh,1080px,66vw)) - 72px - 49px)}
  .h-say{display:contents}
  .h-pic,.h-lit{grid-area:2/1}.h-start{grid-row:3}
  .h-say h1{position:relative;z-index:1;pointer-events:none;padding:20px var(--side) 0;font-size:clamp(60px,6.4vw,104px)}
  .h-say h1 span{display:inline}
  .h-say p{grid-area:2/1;align-self:start;position:relative;z-index:1;pointer-events:none;width:min(15em,27vw);margin:28px 0 28px var(--side);font-size:24px;line-height:1.34}
  .h-pic img{left:auto;right:0;top:calc(var(--h)*-.235);mask-image:linear-gradient(90deg,#0000 2%,#000 30%),linear-gradient(#0000 15%,#000 25%);mask-composite:intersect}
  .h-plain .h-lit{margin:130px var(--side) 40px;width:720px}
  .h-start a{min-height:92px;padding-top:12px;padding-bottom:12px}
  .h-start b{font-size:24px}.h-start span{font-size:16px}.h-start a{padding-right:52px}.h-start .i{right:20px}
  .h-short h2,.h-class h2,.h-students h2,.h-ways h2,.h-learn h2,.h-app h2,.h-call h2,.h-come h2{font-size:clamp(48px,4.4vw,68px)}
  .h-more{font-size:19px}
  .h-short h2{margin-bottom:14px}
  .h-short ul{gap:0 64px}
  .h-short li a{padding:16px 40px 17px 0}.h-short h3{font-size:30px}.h-short p{font-size:19px;margin-top:4px}
  .h-patients{display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:0}
  .h-patients .p-photo{height:100%}.h-patients img{height:100%;aspect-ratio:3/2}
  .h-patients>div{padding:40px var(--side) 40px 64px}.h-patients>div:first-child{grid-column:1/-1;padding-left:var(--side)}
  .h-patients h2{font-size:20px}
  .h-patients ul{margin:10px 0 18px}.h-patients li{font-size:clamp(34px,3.5vw,56px);line-height:1.2}
  /* the pictures of the class share one frame with the words */
  .h-class .p-photo.h-wide,.h-four{margin-left:var(--side);margin-right:var(--side)}
  .h-wide{margin-top:28px}.h-wide img{aspect-ratio:21/9;object-position:50% 52%}
  .h-four,.h-wall{gap:8px}.h-four{margin-top:8px}
  .h-led{display:flex;justify-content:space-between;align-items:center;gap:40px;padding-top:16px}.h-led p{font-size:21px}
  .h-studentsSay{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 28px}.h-studentsSay p{margin:0;font-size:21px}
  .h-wall{grid-template-columns:repeat(var(--many),1fr);margin-top:24px}.h-wall .w-many{display:none}
  .h-wall img{aspect-ratio:4/5}
  .h-said{grid-template-columns:repeat(3,1fr);gap:28px}.h-said h3{grid-column:1/-1}
  .h-ways>ul{gap:40px;margin-top:28px}.h-ways img{aspect-ratio:2}.h-ways h3{font-size:32px;padding-top:14px;padding-bottom:6px}.h-ways li li{font-size:19px;padding:4px 0}.h-ways li li .i{margin-top:3px}
  .h-learn ul{grid-template-columns:repeat(4,1fr);gap:0 32px;margin-top:18px}.h-learn a{min-height:72px;font-size:19px}
  .h-app{display:grid;grid-template-columns:2fr 3fr;gap:64px;align-items:center}.h-app ul{margin:0;grid-template-columns:repeat(3,minmax(0,220px));justify-content:end}.h-app>div p{font-size:21px}.h-app h3{font-size:19px}
  .h-call{grid-template-columns:1.1fr 1fr;gap:64px;align-items:start}
  .h-callSay h2{margin-bottom:28px}
  .h-callSay .p-us{--w:150px;gap:20px;flex-wrap:nowrap}
  .h-come{display:grid;grid-template-columns:3fr 2fr;align-items:center;padding:0}
  .h-come .p-photo{height:100%}.h-come img{height:100%;aspect-ratio:16/9}
  .h-come>div{padding:40px var(--side) 40px 64px}.h-come>div:first-child{grid-column:1/-1;padding-left:var(--side)}
  .h-come p,.h-come address{font-size:21px;margin-top:12px}
  .s-foot{padding:24px 0 40px}.s-foot nav{border-top:0;padding-top:0}
  .s-foot address{align-content:start;margin:10px 0 0}
}
/* a phone held sideways: words left, the ward right, the places below */
@media(max-width:999px) and (orientation:landscape) and (max-height:500px){
  .h-door{--w:56vw;grid-template-columns:44% 1fr;grid-template-rows:1fr auto}
  .h-say h1{font-size:36px}.h-say p{font-size:16px;margin-top:8px}
  .h-pic{grid-column:2;overflow:clip}.h-pic img{left:0;top:calc(var(--h)*-.3);mask-image:linear-gradient(90deg,#0000,#000 24%)}
  .h-start{grid-column:1/-1}.h-start a{min-height:56px;padding-right:34px}.h-start .i{right:8px}.h-start span{display:none}.h-start b{font-size:17px}
}
@media(min-width:1240px){.h-callSay .p-us{--w:260px;gap:28px}}
@media(min-width:1440px){.s-foot nav{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(min-width:1500px){:root{--side:max(var(--gut),calc((100% - 1600px)/2))}}
@media(hover:hover) and (pointer:fine){.h-start a:hover{background:#1f2bd0}.h-learn a:hover,.h-short li a:hover h3,.h-ways a:hover h3{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}}
${MOVES}`;
