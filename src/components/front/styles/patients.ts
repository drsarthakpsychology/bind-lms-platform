/** "Patients": the red pen (../case-paper.tsx) and the door that opens from the homepage. */
export const PATIENTS_CSS = String.raw`
@font-face{font-family:Pen;src:url(/front/fonts/kalam.woff2) format("woff2");font-display:swap}
.x-try,.x-paper{border:1.5px solid var(--deep);border-radius:3px}
.x-try{padding:12px 16px 16px}
.x-strip{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 12px;font-size:15px;font-weight:600;color:var(--deep);border-bottom:1.5px solid var(--deep);padding-bottom:8px}
.x-strip span{font-weight:400}
.x-try blockquote{font-size:22px;line-height:1.3;font-weight:600;padding:14px 0;text-wrap:balance}
.x-try fieldset{border:0;margin:0;padding:0}
.x-try,.x-paper{overflow-wrap:break-word}
.x-try legend{padding:0;margin-bottom:8px}
.x-try fieldset>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.x-try label{position:relative;cursor:pointer}
.x-try input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.x-try label span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:4px 8px;border-radius:10px;background:var(--pale);color:var(--deep);font-weight:600;line-height:1.2}
.x-try input:checked+span{background:var(--blue);color:#fff}
.x-try input:focus-visible+span{outline:3px solid var(--blue);outline-offset:3px}
/* the answer has its place from the start, so nothing below moves */
.x-says{min-height:134px;padding-top:12px}
.x-says>div,.x-try:has(:checked) .x-0{display:none}
.x-try:has([value="1"]:checked) .x-1,.x-try:has([value="2"]:checked) .x-2{display:block}
.x-blue,.x-red{font-family:Pen,cursive;letter-spacing:0;line-height:1.3}
.x-blue{color:#1d2bb0;font-size:24px}
.x-red{color:var(--red);font-size:22px}
.x-try del,.x-paper del{position:relative;text-decoration:none;display:inline-block}
del svg{position:absolute;left:-3%;top:24%;width:106%;height:58%;max-width:none;overflow:visible;fill:none;stroke:var(--red);stroke-width:2.5;stroke-linecap:round}
del path{vector-effect:non-scaling-stroke}
.x-tick{display:inline-block;margin-left:6px;fill:none;stroke:var(--red);stroke-width:3;stroke-linecap:round}
.x-boxes{display:grid;overflow-wrap:anywhere;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-bottom:1.5px solid var(--deep)}
.x-boxes div{padding:8px 14px;border-bottom:1px solid var(--rule)}
.x-boxes div:nth-child(odd){border-right:1px solid var(--rule)}
.x-boxes div:nth-last-child(-n+2){border-bottom:0}
.x-boxes dt,.x-q{font-size:15px;color:var(--deep);font-weight:600}
.x-boxes dd{font-weight:600;line-height:1.3}
.x-boxes .x-blue,.x-boxes .x-red{font-size:19px;font-weight:400}
.x-line{padding:12px 14px}
.x-line+.x-line{border-top:1px solid var(--rule)}
@media(min-width:1000px){.x-try{padding:16px 24px 24px}.x-try blockquote{font-size:28px;padding:20px 0}.x-says{min-height:116px}.x-boxes{grid-template-columns:repeat(4,auto)}.x-boxes div{border-bottom:0!important;border-right:1px solid var(--rule);padding:10px 24px}.x-boxes div:last-child{border:0}.x-line{padding:16px 24px}.x-blue{font-size:28px}.x-red{font-size:25px}}

/* The door: the corridor grows and goes, the ward stands there. About 360 ms, only on the way in; without support the page simply opens. */
@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
.p-head .p-photo img{view-transition-name:door}
::view-transition-group(door){animation-duration:.36s;animation-timing-function:cubic-bezier(.3,0,.1,1);overflow:clip}
::view-transition-old(door),::view-transition-new(door){height:100%;width:100%;object-fit:cover;mix-blend-mode:normal;animation-duration:.36s;animation-timing-function:cubic-bezier(.3,0,.1,1);animation-fill-mode:both}
::view-transition-old(door){transform-origin:50% 45%;animation-name:door-go}
::view-transition-new(door){animation-name:door-come}
::view-transition-old(root){animation:.12s ease both root-go}
::view-transition-new(root){animation:.16s ease .08s both root-come}
@keyframes root-go{to{opacity:0}}
@keyframes root-come{from{opacity:0}}
@keyframes door-go{40%{opacity:1}to{opacity:0;transform:scale(1.35)}}
@keyframes door-come{0%{opacity:0;transform:scale(.72)}35%{opacity:0}to{opacity:1;transform:none}}
`;
