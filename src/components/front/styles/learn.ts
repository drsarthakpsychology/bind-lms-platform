/** "What will I learn?", the week, one case, the app and the question to try. Phone first; 700 tablet; 1024 laptop. */
export const LEARN_CSS = String.raw`
.s-learn h3,.s-app h3{margin:30px 0 12px}
.s-learn .big{margin-top:12px}
.nums{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:20px}
.nums li{border-radius:12px;padding:13px 13px 13px;background:#c5d0ff}
.nums li:nth-child(2){background:#ffd9bd}.nums li:nth-child(3){background:#c3e4d8}.nums li:nth-child(4){background:#ffc9c4}
.nums b{display:block;font:800 52px/.86 var(--big);letter-spacing:-.05em;margin-bottom:7px}
.nums span{display:block;font-weight:600;font-size:16px;line-height:1.22}

/* modules: a tile grows to the whole row when it opens */
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;grid-auto-flow:dense}
.tile{border-radius:12px;background:#fff;overflow:hidden;box-shadow:0 1px 2px rgba(16,19,31,.1),0 6px 16px rgba(16,19,31,.06);min-width:0}
.tile>summary{list-style:none;cursor:pointer;display:block}
.tile>summary::-webkit-details-marker,.tile-q>summary::-webkit-details-marker{display:none}
.tile>summary img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;transition:transform .3s var(--out)}
.tile h4{margin:0;font:600 16px/1.15 var(--text);padding:9px 4px 11px;text-align:center;letter-spacing:-.01em}
.tile>summary:active img{transform:scale(.96)}
.tile :focus-visible{outline-offset:-4px}
.tile[open]{grid-column:1/-1;box-shadow:0 0 0 3px var(--blue),0 14px 30px rgba(16,19,31,.12)}
.tile[open]>summary{display:grid;grid-template-columns:112px 1fr 48px;align-items:center;background:var(--tint)}
.tile[open]>summary::after{content:"";width:15px;height:15px;justify-self:center;background:linear-gradient(45deg,transparent 44%,var(--ink) 44% 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,var(--ink) 44% 56%,transparent 56%)}
.tile[open] h4{font:800 26px/1 var(--big);letter-spacing:-.035em;text-align:left;padding:0 0 0 16px}
.tile-in{padding:15px 16px 16px}
.tile-t{font-weight:700;margin-bottom:4px}
.tile-e{margin-top:12px}
.tile-e b,.tile-q b{color:var(--blue)}
.tile-q{margin-top:12px;background:#ffe6a8;border-radius:10px}
.tile-q>summary{list-style:none;cursor:pointer;padding:12px 14px}
.tile-q>summary span{display:block}
.tile-q em{font-style:normal;font-weight:700;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px;display:flex;align-items:center;min-height:44px;margin-bottom:-8px}
.tile-q[open] em{display:none}
.tile-q p{padding:0 14px 14px;font:800 20px/1.2 var(--big);letter-spacing:-.02em}

/* the shelf */
.shelf,.phones{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 calc(-1*var(--gut));padding:4px var(--gut) 18px;scroll-padding:var(--gut);scrollbar-width:none;overscroll-behavior-x:contain}
.shelf::-webkit-scrollbar,.phones::-webkit-scrollbar{display:none}
.shelf>li{flex:none;width:252px;scroll-snap-align:start}
.shelf a{display:flex;flex-direction:column;height:100%;background:#fff;border-radius:14px;overflow:hidden;text-decoration:none;box-shadow:0 1px 2px rgba(16,19,31,.1),0 8px 20px rgba(16,19,31,.07)}
.shelf img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
.shelf strong{font:800 22px/1.05 var(--big);letter-spacing:-.03em;padding:14px 14px 6px}
.shelf q{padding:0 14px;font-size:17px;line-height:1.32}
.shelf .soft{padding:2px 14px 0}
.shelf .ask{margin-top:auto;padding:12px 14px 16px;font-size:16px;line-height:1.32;color:var(--quiet)}
.shelf .ask b{display:block;color:var(--blue)}

/* three walls of names */
.walls{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:26px calc(-1*var(--gut)) 0;padding:0 var(--gut) 8px;scroll-padding:var(--gut);scrollbar-width:none;overscroll-behavior-x:contain}
.walls::-webkit-scrollbar{display:none}
.walls>div{flex:none;width:306px;scroll-snap-align:start}
.walls>div{border-radius:14px;padding:18px 16px 18px}
.s-learn .walls h3{margin:0 0 12px;font-size:20px}
.wl-a{background:#d8d0ff}.wl-b{background:var(--blue);color:#fff}.wl-c{background:#ffc9c4}
.wall{display:flex;flex-wrap:wrap;gap:3px 14px}
.wall li{font:800 20px/1.16 var(--big);letter-spacing:-.035em}
.wl-a .wall li:nth-child(3n+2){color:#5a3fd0}.wl-b .wall li:nth-child(3n+2){color:#b9c4ff}.wl-c .wall li:nth-child(3n+2){color:#a8321f}
.wl-c p{margin-top:12px}

/* one week, as a timetable */
.pick{position:absolute;opacity:0;width:1px;height:1px;bottom:70px;pointer-events:none}
.s-week{background:#ffe6a8}
.week{position:relative;margin-top:18px}
.week-pick{display:grid;grid-template-columns:1fr 1fr;background:#f3cf73;border-radius:12px;padding:4px;margin-bottom:14px}
.week-pick label{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:9px;font-weight:700;cursor:pointer}
#wk-person:checked~.week-pick label:first-child,#wk-online:checked~.week-pick label:last-child{background:var(--ink);color:#fff}
#wk-person:focus-visible~.week-pick label:first-child,#wk-online:focus-visible~.week-pick label:last-child{outline:3px solid var(--blue);outline-offset:2px}
.week-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;grid-template-rows:auto minmax(104px,auto) minmax(104px,auto) auto}
.day{font:700 16px/1 var(--text);text-align:center;padding-bottom:3px}
.wk{border-radius:12px;padding:12px;background:#fff;line-height:1.28;font-size:16px;min-width:0}
.wk strong{display:block;font:800 20px/1.08 var(--big);letter-spacing:-.03em;margin-bottom:4px}
.wk-am,.wk-pm{grid-column:1/6;display:flex;gap:11px;align-items:center}.wk-am{grid-row:2;background:#ffd9bd}.wk-pm{grid-row:3;background:#d8d0ff}
.wk svg{flex:none;width:44px;height:44px}
.wk-home{grid-column:1/6;grid-row:2/4;padding:0;overflow:hidden;background:#fff}
.wk-home img{width:100%;height:124px;object-fit:cover;object-position:50% 30%}.wk-home p{padding:11px 12px 13px}
.wk-end{grid-column:6/8;grid-row:2/4;background:var(--blue);color:#fff;display:flex;align-items:flex-end;padding:12px 9px}
.wk-end strong{font-size:17px;letter-spacing:-.045em}
.wk-all{grid-column:1/-1;font-weight:600}
.week-n{margin-top:12px}
#wk-person:checked~.week-grid .wk-home,#wk-person:checked~.wk-o,#wk-online:checked~.week-grid :is(.wk-am,.wk-pm,.wk-all),#wk-online:checked~.wk-p{display:none}

/* one case, step by step */
.s-case{background:#fff}
.case-top p{margin-top:10px}
.walk{position:relative;margin-top:18px}
.walk-nav{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:10px}
.walk-nav label{height:48px;border-radius:9px;background:var(--rest);display:grid;place-items:center;font:800 20px/1 var(--big);cursor:pointer;transition:background-color .15s ease}
.walk-all{display:grid}
.walk-p{grid-area:1/1;visibility:hidden;opacity:0;display:flex;flex-direction:column;background:var(--page);border-radius:14px;overflow:hidden;transition:opacity .2s ease,visibility 0s .2s}
.walk-p>img{width:100%;height:auto;aspect-ratio:9/5;object-fit:cover;object-position:50% 100%}
.walk-p:nth-child(n+5)>img{object-position:50% 68%}
.walk-p>div{padding:16px 16px 18px;display:flex;flex-direction:column;align-items:flex-start;flex:1}
.walk-p h3{font-size:25px;letter-spacing:-.035em;margin-bottom:10px}
.walk-p .btn{margin-top:auto;align-self:stretch;cursor:pointer}
.walk-p .more{margin-top:auto}
.walk-p>div>p:last-of-type{margin-bottom:16px}
.say{border-radius:14px;padding:10px 14px;margin-bottom:8px;max-width:94%;line-height:1.32}
.say b{display:block;font-size:16px}
.say.me{background:var(--blue);color:#fff;border-bottom-left-radius:3px}
.say.he{background:#c3e4d8;border-bottom-right-radius:3px;align-self:flex-end}
.s-case .walk-p .say:last-of-type:not(:last-child){margin-bottom:14px}

/* the app */
.s-app{background:#101a7a;color:#fff;--words:#fff}
.app-top .big{margin-top:10px}
.s-app .soft{color:#c9d0f5}
.phones{gap:16px;margin-top:20px}
.phones>li{flex:none;width:176px;scroll-snap-align:start}
.phone{display:block;border:6px solid #05081f;border-radius:30px;overflow:hidden;background:#fbfaf5;margin-bottom:12px}
.phone img{width:100%;height:auto;border-radius:23px}
.phones strong{display:block;font:800 22px/1.1 var(--big);letter-spacing:-.03em}
.phones li>span:last-child{line-height:1.3;color:#d6dbf7}

/* one question to try */
.s-try{background:#c3e4d8}
.try{position:relative;background:#fff;border-radius:16px;overflow:hidden;margin:18px 0 8px}
.try-pic{display:grid;background:#d5ede4}.try-pic img{background:none}
.try-pic img{grid-area:1/1;width:100%;height:auto;height:190px;object-fit:contain;object-position:50% 100%;opacity:0;transition:opacity .25s ease}
.try-pic .f0{opacity:1}
.try-q{padding:16px 16px 18px}
.try-says{font:800 24px/1.14 var(--big);letter-spacing:-.03em;margin:10px 0 4px}
.s-try h3{margin:16px 0 10px;font-size:18px;letter-spacing:-.01em}
.try-a+.try-a{margin-top:8px}
.try-a label{display:block;min-height:52px;padding:14px;border-radius:10px;background:var(--tint);font-weight:600;line-height:1.28;cursor:pointer;transition:background-color .15s ease}
.try-a p{display:none;padding:10px 14px 8px;line-height:1.36}
.try-a .yes b{color:#1c6b4d}.try-a .no b{color:#a8321f}
.s-try .more{--link:var(--ink)}
${[1, 2, 3].map((i) => `#try-${i}:checked~.try-pic .f0{opacity:0}#try-${i}:checked~.try-pic .f${i}{opacity:1}#try-${i}:checked~.try-q [for=try-${i}]{background:var(--blue);color:#fff}#try-${i}:checked~.try-q #try-then-${i}{display:block}#try-${i}:focus-visible~.try-q [for=try-${i}]{outline:3px solid var(--ink);outline-offset:2px}`).join("")}
${[1, 2, 3, 4, 5, 6].map((i) => `#walk-${i}:checked~.walk-nav label:nth-child(${i}){background:var(--blue);color:#fff}#walk-${i}:checked~.walk-all .walk-p:nth-child(${i}){visibility:visible;opacity:1;transition-delay:0s}#walk-${i}:focus-visible~.walk-nav label:nth-child(${i}){outline:3px solid var(--ink);outline-offset:2px}`).join("")}
@media(hover:hover) and (pointer:fine){.tile>summary:hover img{transform:scale(1.04)}.tile[open]>summary:hover img{transform:none}.shelf a:hover strong{color:var(--blue)}.walk-nav label:hover{background:#d4d8e4}.try-a label:hover{background:#d9deff}${[1, 2, 3, 4, 5, 6].map((i) => `#walk-${i}:checked~.walk-nav label:nth-child(${i}):hover`).join(",")},${[1, 2, 3].map((i) => `#try-${i}:checked~.try-q [for=try-${i}]:hover`).join(",")}{background:var(--deep)}}
@media(max-width:374px){.tile h4{font-size:15px}.wk strong{font-size:18px}.wk-end strong{font-size:15px}.wk{padding:10px}}

@media(min-width:700px){
  .learn-top{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:end}.s-learn .big{margin:0}
  .s-learn h3{margin:46px 0 16px;font-size:28px}
  .nums{grid-template-columns:repeat(4,1fr);gap:12px;margin-top:32px}.nums li{padding:20px 18px}.nums b{font-size:76px}.nums span{font-size:18px}
  .tiles{grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
  .tile[open]{display:block}
  .tile[open]>summary{grid-template-columns:150px 1fr 64px}.tile[open] h4{font-size:34px;padding-left:24px}
  .tile-in{padding:22px 24px 24px;display:grid;grid-template-columns:1fr 1fr;gap:4px 32px}
  .tile-t{grid-column:1/-1;font-size:20px}.tile-e{margin:0}.tile-in>p:nth-child(2){grid-row:2}.tile-in .tile-e{grid-row:3;margin-top:12px}.tile-q{grid-column:2;grid-row:2/4;margin:0;align-self:start}
  .shelf>li{width:290px}.shelf{gap:14px}
  .walls{display:grid;overflow:visible;gap:14px;margin:40px 0 8px;padding:0}.walls>div{width:auto}.walls>div{padding:26px 26px 28px}.s-learn .walls h3{font-size:24px}.wall li{font-size:32px}.wall{gap:4px 22px}
  .week{margin-top:28px}.week-pick{width:340px}
  .week-grid{gap:10px;grid-template-rows:auto minmax(132px,auto) minmax(132px,auto) auto}
  .day{font-size:20px;padding-bottom:6px}.wk{padding:20px 22px;font-size:18px}.wk strong,.wk-end strong{font-size:28px}.wk svg{width:72px;height:72px}.wk-am,.wk-pm{gap:22px}
  .wk-home{padding:0;display:grid;grid-template-columns:1.1fr 1fr;align-items:center}.wk-home img{height:100%;min-height:274px}.wk-home p{padding:24px}
  .walk{margin-top:28px}.walk-nav{width:420px;gap:8px;margin-bottom:14px}
  .walk-p{flex-direction:row}.walk-p>img{width:54%;aspect-ratio:auto;object-fit:contain;object-position:50% 100%;background:#c3e4d8}.walk-p:nth-child(n+5)>img{background:#ffe6a8}.walk-p>div{padding:30px 32px 30px}.walk-p h3{font-size:34px}.walk-p .btn{align-self:flex-start}
  .app-top .big{margin:0}.app-top{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:end}
  .phones{gap:22px;margin-top:34px}.phones>li{width:250px}
  .try{margin-top:28px}.try-pic img{height:270px}
  .try-q{padding:28px 30px 30px}.try-says{font-size:32px}
}
@media(min-width:1024px){
  .s-learn h3{margin-top:60px}
  .tiles{gap:16px}.tile h4{font-size:19px;padding:12px 6px 14px}
  .walls{grid-template-columns:1fr 1.25fr;grid-template-rows:auto auto}.wl-b{grid-row:1/3;grid-column:2}.wl-b .wall li{font-size:clamp(34px,3.1vw,46px)}
  .s-week .in{display:grid;grid-template-columns:minmax(0,.62fr) minmax(0,1.4fr);gap:0 clamp(40px,5vw,80px)}.week{margin:0}
  .s-case .in{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.4fr);gap:0 clamp(40px,5vw,80px)}.walk{margin:0}.case-top p{margin-top:18px}
  .s-case h2,.s-week h2{font-size:clamp(48px,4.4vw,66px)}
  .walk-p>img{width:57%}
  .phones{margin-left:0;margin-right:0;padding-left:0;padding-right:0;display:grid;grid-template-columns:repeat(4,1fr);overflow:visible;gap:clamp(24px,3vw,44px)}.phones>li{width:auto}
  .phones>li:nth-child(even){margin-top:44px}
  .try{display:grid;grid-template-columns:.9fr 1.1fr}.try-pic img{height:100%}
}
@media(min-width:1024px) and (pointer:fine){.shelf{scrollbar-width:thin;scrollbar-color:#9aa3bf transparent;margin:0;padding-left:0;padding-right:0;scroll-padding:0}.shelf::-webkit-scrollbar{display:block;height:10px}}
`;
