import { CALL_CSS } from "./call";

/** The homepage: door, short answers, wall of students, two ways, call form, visit. */
export const HOME_CSS = CALL_CSS + String.raw`
/* the top is a piece of the dark wall */
.s-top{background:var(--wall)}
.s-top:not(.s-white) .s-brand,.s-top:not(.s-white) .s-login,.s-top:not(.s-white) .s-topMenu,.s-top:not(.s-white) .s-words a{color:#fff}
.s-top:not(.s-white) :focus-visible,.h-door :focus-visible{outline-color:#fff}

/* The picture hangs on the words, not on the screen: its WARD sign (at .265 of its height) always stands just under them. */
.h-door{--w:160vw;--h:calc(var(--w)*1.3333);position:relative;overflow:clip;display:grid;grid-template-rows:auto 1fr auto;min-height:clamp(440px,calc(-1*var(--bar) + 100svh - 56px),844px);background:var(--wall);color:#fff}
.h-say{position:relative;z-index:1;padding:6px var(--side) 0;pointer-events:none}
.h-say h1{font-size:min(clamp(36px,(100vw - 40px)*.1338,72px),17.5vw);line-height:.98}
.h-say h1 span{display:block}
.h-say p{margin-top:12px;line-height:1.36;max-width:26em}
.h-pic{position:relative;display:block;min-height:120px}
.h-pic img{position:absolute;max-width:none;width:var(--w);height:var(--h);left:calc(50% - var(--w)*.49);top:calc(var(--h)*-.248);mask-image:linear-gradient(#0000,#000 22%)}
.h-signs{position:relative;z-index:2;background:var(--blue)}
.h-signs a{display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:16px;min-height:62px;padding:8px var(--side);color:#fff;text-decoration:none;line-height:1.25}
.h-signs a+a{border-top:1px solid rgb(255 255 255/.35)}
.h-signs a:nth-child(n+3){display:none}
.h-signs b{font:700 20px/1.2 var(--title);font-stretch:88%}
.h-signs span{grid-row:2;font-size:15px}
.h-signs .i{grid-row:1/3;grid-column:2}
.h-signs :focus-visible{outline-offset:-5px}
/* no picture: the lit doorway holds the first facts */
.h-lit{display:grid;grid-auto-rows:1fr;margin:28px var(--side) 0;background:#fff;color:var(--ink);padding:8px 16px;min-height:0}
.h-lit>div{padding:7px 0;display:grid;align-content:center}
.h-lit>div+div{border-top:1px solid var(--rule)}
.h-lit dt{font-size:15px;line-height:1.3;color:var(--deep);font-weight:600}
.h-lit dd{font-weight:600;line-height:1.3;font-size:18px}
.h-plain{min-height:calc(-1*var(--bar) + 100svh - 56px)}
@media(max-width:999px) and (max-height:700px){.h-door{--w:120vw}.h-say{padding-top:0}.h-say p{margin-top:8px;line-height:1.32}.h-signs a{min-height:54px;padding-top:5px;padding-bottom:5px}.h-lit>div{padding:5px 0}.h-lit>div:last-child{display:none}.h-lit dd{font-size:17px}.h-lit{margin-top:14px}}

.h-short{padding-top:44px}
.h-signs a:active{background:var(--deep)}
.h-short li a:active,.h-else:active{background:var(--pale)}
.h-short h2{margin-bottom:16px}
.h-short ul{border-top:1.5px solid var(--deep)}
.h-short li{position:relative}
.h-short li>span{position:absolute;top:-80px}
.h-short li a{display:block;padding:13px 0 14px;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink);line-height:1.42}
.h-short h3{color:var(--blue);margin-bottom:2px;font-stretch:88%}
.h-short em{display:none}
.h-else{display:flex;align-items:center;gap:10px;margin-top:20px;min-height:54px;padding:0 14px;border:1.5px solid var(--ink);border-radius:10px;color:var(--ink);text-decoration:none}

.h-class{padding-top:72px}
.h-class>.p-photo{margin-top:16px}
.h-class>.p-photo img{aspect-ratio:3/2;object-position:30% 50%}
.h-four{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:8px}
.h-four img{aspect-ratio:4/5}
/* somebody was taken out: the others share the row */
.h-four[data-n="3"]{grid-template-columns:repeat(3,1fr)}
.h-class>.in+.h-four{margin-top:16px}
.h-classEnd{padding-top:14px}
.h-classEnd p{max-width:30em}
.h-students>.p-photo{margin-top:16px}

.h-students{padding-top:72px}
.h-studentsSay{display:grid;gap:12px}
.h-studentsSay h2{font-size:34px}
.h-studentsSay h2 span{display:block}
.h-studentsSay .counts{margin-top:8px}
.h-wall{display:grid;grid-template-columns:repeat(var(--few),1fr);gap:4px;margin-top:16px}
.h-wall img{width:100%;height:auto}
@media(max-width:999px){.h-wall .w-few{display:none}}
.h-said{display:grid;gap:20px;padding-top:32px}
.h-said p{font-size:15px;color:var(--deep);font-weight:600}
.h-said blockquote{font-size:20px;line-height:1.35}
.h-said figcaption{font-size:16px;color:var(--soft);margin-top:4px}

.h-ways{padding-top:72px}
.h-ways>div{display:grid;gap:32px;margin-top:16px}
.h-ways>div>div{border-top:1.5px solid var(--deep);padding-top:16px;display:grid;gap:12px;align-content:start}
.h-ways .p-ticks{gap:8px}
.h-ways>div>div>p{font-weight:600}

.h-call{padding-top:72px}
.h-callSay p{margin:12px 0 16px;max-width:30em}

.h-come{padding-top:72px}
.h-come p,.h-come address{margin-top:10px;max-width:26em}
.h-come address{font-weight:600}
.h-comeGo{display:flex;flex-wrap:wrap;gap:0 24px}
/* the whole group: nobody is cut away */
.h-come .p-photo{margin-top:16px}
.s-next{display:none}

@media(min-width:700px){.h-door{--w:112vw;min-height:max(440px,calc(-1*var(--bar) + 100svh - 56px))}.h-say p{font-size:21px}.h-ways>div{grid-template-columns:1fr 1fr}}
@media(min-width:1000px){
  .s-top{border-color:var(--wall)}
  .s-top.s-white{background:#fff;border-color:var(--rule)}
  /* the photo stands flush right; its left edge goes over into the wall */
  .h-door{--w:max(72vw,720px);grid-template-columns:minmax(0,1fr);min-height:calc(max(640px,min(100svh,1080px,66vw)) - 73px)}
  /* title above, words and picture in one row: the row grows with the words */
  .h-say{display:contents}
  .h-pic,.h-lit{grid-area:2/1}
  .h-signs{grid-row:3}
  .h-say h1{position:relative;z-index:1;pointer-events:none;padding:23px var(--side) 0;font-size:clamp(60px,6.4vw,104px)}
  .h-say h1 span{display:inline}
  .h-say p{grid-area:2/1;align-self:start;position:relative;z-index:1;pointer-events:none;width:min(23em,30vw);margin:36px 0 36px var(--side);font-size:22px;line-height:1.36}
  .h-pic img{left:auto;right:0;top:calc(var(--h)*-.235);mask-image:linear-gradient(90deg,#0000 2%,#000 30%),linear-gradient(#0000 15%,#000 25%);mask-composite:intersect}
  .h-signs{display:grid;grid-template-columns:repeat(4,1fr);padding:0 calc(var(--side) - 20px)}
  .h-signs a,.h-signs a:nth-child(n+3){display:grid;min-height:92px;padding:12px 20px;align-content:center}
  .h-signs a+a{border-top:0;border-left:1px solid rgb(255 255 255/.35)}
  .h-signs b{font-size:24px}.h-signs span{font-size:16px}
  .h-plain{min-height:calc(min(100svh,860px) - 73px)}
  .h-lit{margin:36px var(--side) 0 auto;width:min(620px,48vw);padding:12px 32px}
  .h-lit>div{padding:15px 0;display:grid;grid-template-columns:130px 1fr;align-items:baseline}
  .h-lit dt{font-size:17px}.h-lit dd{font-size:24px}

  .h-short{padding-top:104px}
  .h-short h2{margin-bottom:32px}
  .h-short li a>span{max-width:34em}
  .h-short li a{display:grid;grid-template-columns:316px minmax(0,1fr) 190px;column-gap:28px;align-items:baseline;padding:18px 0 19px}
  .h-short h3{font-size:24px;line-height:1.2;margin:0}
  .h-short em{display:flex;align-items:center;justify-content:space-between;gap:12px;font-style:normal;font-size:16px;font-weight:600;color:var(--blue)}
  .h-else{margin:28px 0 0 344px;max-width:680px}
  .h-class{padding-top:104px}.h-class>.p-photo{margin-top:32px}.h-class>.p-photo img{height:min(74vh,760px);object-position:50% 40%}.h-four{grid-template-columns:repeat(4,1fr);margin-top:8px}.h-four[data-n="2"]{grid-template-columns:1fr 1fr}.h-four[data-n="2"] img{aspect-ratio:auto;height:min(74vh,760px)}.h-class>.in+.h-four{margin-top:32px}.h-classEnd{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:baseline;padding-top:20px}
  .h-students>.p-photo{margin-top:32px}.h-students>.p-photo img{height:min(80vh,820px);object-position:50% 30%}.h-come .p-photo img{height:min(74vh,760px);object-position:50% 45%}
  .h-students{padding-top:104px}
  .h-studentsSay{grid-template-columns:1fr 1fr;gap:32px;align-items:end}
  .h-studentsSay h2{font-size:56px;line-height:1.04}
  .h-wall{grid-template-columns:repeat(var(--many),1fr);margin-top:32px}.h-wall .w-many{display:none}
  .h-said{grid-template-columns:repeat(3,1fr);gap:28px}.h-said h3{grid-column:1/-1}
  .h-ways,.h-call,.h-come{padding-top:104px}
  .h-ways>div{gap:32px;margin-top:32px}
  .h-call{display:grid;grid-template-columns:316px minmax(0,680px);gap:28px;align-items:start}
  .h-callSay h2{font-size:40px}.h-come h2{font-size:56px}
  .h-callSay p{margin-top:16px}
  .h-come .in{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:end}
  .h-come p{margin-top:16px;font-size:22px}.h-come address{margin:0}
  .h-come .h-comeGo{font-size:19px;margin-top:8px}
  .h-come .p-photo{margin-top:32px}
  .s-foot{margin-top:72px}
}
/* a phone held sideways: words left, the door right */
@media(min-width:560px) and (max-width:999px) and (max-height:500px){.h-door{--w:52vw;grid-template-columns:44% 1fr;grid-template-rows:1fr auto;min-height:calc(-1*var(--bar) + 100svh - 56px)}.h-say h1{font-size:36px}.h-say p{font-size:16px;margin-top:8px;line-height:1.35}.h-pic{grid-column:2;overflow:clip}.h-pic img{left:0;width:100%;height:auto;top:-34%;mask-image:none}.h-signs{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr}.h-signs a+a{border-top:0;border-left:1px solid rgb(255 255 255/.35)}.h-lit{margin-top:8px}}
/* a low laptop window: a smaller picture, so that one still sees the class */
@media(min-width:1000px) and (max-height:740px){.h-door{--w:max(56vw,680px);min-height:calc(max(560px,min(100svh,66vw)) - 73px)}.h-say h1{padding-top:11px;font-size:clamp(56px,5.6vw,80px)}.h-say p{margin-top:24px;margin-bottom:24px;width:min(23em,34vw);font-size:20px}.h-signs a,.h-signs a:nth-child(n+3){min-height:76px;padding-top:8px;padding-bottom:8px}}
@media(min-width:1000px) and (max-width:1239px){.h-short li a{grid-template-columns:260px minmax(0,1fr) 150px}.h-else{margin-left:0}}
@media(hover:hover) and (pointer:fine){.h-signs a:hover{background:var(--deep)}.h-short li a:hover h3{color:var(--deep);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}.h-else:hover{background:var(--pale)}}
/* the door opens into "Patients" (styles/patients.ts, public/front/site.js) */
.h-pic{view-transition-name:door}
`;
