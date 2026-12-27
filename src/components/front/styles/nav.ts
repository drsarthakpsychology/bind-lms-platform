/** The menu, the search, the row of topics, "Next", the questions and the places of the picture. For every public page. */
export const NAV_CSS = String.raw`
.n-wide{display:none!important}
.n-menu{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 14px;border-radius:10px;font-weight:700;font-size:17px;text-decoration:none;cursor:pointer;transition:transform .14s var(--out),background-color .14s ease}
.v-top nav>a.n-menu{font-weight:700;padding:0 12px 0 10px;gap:8px}
.n-menu:active{transform:scale(.97)}

/* the full page of topics */
.n-full{border:0;padding:0;margin:0;width:100vw;max-width:none;height:100dvh;max-height:none;background:var(--page);color:var(--ink);overflow:auto;overscroll-behavior:contain;--words:var(--ink);opacity:0;transform:translateY(14px);transition:opacity .16s ease,transform .24s var(--out),overlay .24s allow-discrete,display .24s allow-discrete}
.n-full[open]{opacity:1;transform:none}
@starting-style{.n-full[open]{opacity:0;transform:translateY(14px)}}
.n-full::backdrop{background:rgba(9,12,34,.58)}
.n-full :focus-visible,.n-place :focus-visible{outline-color:var(--blue)}
.n-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px var(--gut) 4px}
.n-top h2{font:800 29px/1.02 var(--big);letter-spacing:-.035em}
.n-top .v-x{margin-right:0}
.n-full .n-find{padding:8px var(--gut) 12px;position:sticky;top:0;background:var(--page);z-index:2}
.n-rows{display:grid;padding:0 var(--gut) 8px}
.n-rows a{display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center;min-height:72px;padding:6px 0;text-decoration:none;border-top:2px solid var(--line);line-height:1.28;color:var(--soft)}
.n-rows img{width:72px;height:72px;object-fit:contain}
.n-rows strong{display:block;font:800 21px/1.12 var(--big);letter-spacing:-.025em;color:var(--ink);margin-bottom:2px}
.n-rows a[aria-current] strong{color:var(--blue)}
.n-low{display:flex;flex-wrap:wrap;gap:0 24px;padding:6px var(--gut) calc(24px + env(safe-area-inset-bottom,0px));border-top:2px solid var(--line)}
.n-low a{min-height:48px;display:flex;align-items:center;font-weight:600;text-underline-offset:5px}

/* the search */
.n-field{position:relative;display:block}
.n-field svg{position:absolute;left:16px;top:17px;color:var(--blue);pointer-events:none}
.n-field input{width:100%;height:56px;border:2px solid #8b91a3;border-radius:12px;background:#fff;color:var(--ink);font-size:18px;padding:0 14px 0 50px;-webkit-appearance:none;appearance:none}
.n-field input::placeholder{color:#5d6377;opacity:1}
.n-field input:focus{outline:3px solid var(--blue);outline-offset:1px;border-color:var(--blue)}
.n-find [data-found]{padding-top:8px;background:inherit}
.n-wait{padding:14px 0}
.n-kavya{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 18px;padding:16px 0 6px}
.n-kavya p{font-weight:600}.n-kavya img{width:72px;height:72px}

/* a question */
.n-q{border-top:2px solid var(--line)}
.n-q>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:54px;padding:9px 0;font-weight:700;font-size:17px;line-height:1.27}
.n-q>summary::-webkit-details-marker,.n-g>summary::-webkit-details-marker{display:none}
.n-q>summary::after,.n-g>summary::after{content:"";flex:none;width:11px;height:11px;border:solid var(--blue);border-width:0 3px 3px 0;transform:translateY(-3px) rotate(45deg);transition:transform .2s var(--out);margin-right:5px}
.n-q[open]>summary::after,.n-g[open]>summary::after{transform:translateY(3px) rotate(225deg)}
.n-q>div{padding:0 34px 16px 0;max-width:40em}
.n-q>div a{display:inline-flex;align-items:center;min-height:48px;margin-bottom:-10px;font-weight:700;color:var(--blue);text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}
.n-groups{margin-top:16px}
.n-g{border-top:2px solid var(--line)}
.n-groups>.n-g:last-child{border-bottom:2px solid var(--line)}
.n-g>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 0}
.n-g>summary img{width:48px;height:48px;object-fit:contain}
.n-g>summary h3{font:800 21px/1.12 var(--big);letter-spacing:-.025em;margin:0 auto 0 0}
.n-g>summary small{font-size:16px;color:var(--soft);white-space:nowrap}
.n-g>div{padding:0 0 12px 14px;border-left:4px solid var(--blue)}
.n-g>div .n-q:first-child{border-top:0}

/* the row of topics on the homepage */
.n-chips{position:sticky;top:0;z-index:9;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;background:var(--page);box-shadow:0 2px 0 var(--line);padding:6px var(--gut) 6px 0;overscroll-behavior-x:contain}
.n-chips::-webkit-scrollbar{display:none}
.n-chips>a{flex:none;display:inline-flex;align-items:center;min-height:48px;padding:0 13px;border-radius:10px;font-weight:600;font-size:16px;text-decoration:none;white-space:nowrap;color:var(--ink);transition:background-color .15s ease,color .15s ease}
.n-chips>a[aria-current]{background:var(--ink);color:#fff}
.n-chips>.n-chipMenu{position:sticky;left:0;z-index:1;background:var(--page);border-radius:0 10px 10px 0;padding:0 12px 0 var(--gut);margin-right:2px;color:var(--blue);font-weight:700;box-shadow:8px 0 10px -6px rgba(16,19,31,.18)}
html[data-picture]{scroll-padding-top:60px}

/* next */
.n-next{display:grid;gap:4px 10px;padding:26px max(var(--gut),calc((100% - 1440px)/2 + var(--gut))) 24px;background:var(--page);grid-template-columns:auto auto 1fr}
.n-nextGo{grid-column:1/-1;display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center;text-decoration:none;line-height:1.3;color:var(--soft)}
.n-nextGo img{width:96px;height:96px;object-fit:contain;transition:transform .2s var(--out)}
.n-nextGo:active img{transform:scale(.97)}
.n-nextGo small{display:block;font-size:16px;font-weight:700;color:var(--blue)}
.n-nextGo strong{display:block;font:800 26px/1.05 var(--big);letter-spacing:-.03em;color:var(--ink);margin:1px 0 3px;text-wrap:balance}
.n-back{min-height:48px;display:inline-flex;align-items:center;font-weight:600;text-decoration:underline;text-underline-offset:5px;margin-right:14px}

/* a place of the picture: a sheet from below on a phone, a panel beside the picture on a laptop */
.n-place{border:0;padding:0;background:var(--page);color:var(--ink);--words:var(--ink);--link:var(--blue);overflow:auto;overscroll-behavior:contain;margin:auto 0 0;width:100%;max-width:none;height:62dvh;max-height:none;border-radius:18px 18px 0 0;transform:translateY(100%);transition:transform .32s cubic-bezier(.32,.72,0,1),overlay .32s allow-discrete,display .32s allow-discrete}
.n-place[open]{transform:none}
@starting-style{.n-place[open]{transform:translateY(100%)}}
.n-place::backdrop{background:rgba(9,12,34,.12)}
.n-place>.v-x{position:sticky;top:10px;float:right;margin:10px 12px -58px 8px;z-index:2;background:#fff}
.n-scene{margin:-20px -18px 16px;aspect-ratio:2;background:var(--tint)}.n-scene img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
.n-place>[data-body]{padding:20px 18px calc(28px + env(safe-area-inset-bottom,0px))}
.n-place h2{font:800 30px/1.03 var(--big);letter-spacing:-.035em;text-wrap:balance;outline:0}
.n-place h3{font:800 21px/1.12 var(--big);letter-spacing:-.025em;margin:22px 0 8px;clear:both}
.n-facts{margin-top:14px;display:grid;gap:9px}
.n-facts li{position:relative;padding-left:22px;line-height:1.4}
.n-facts li::before{content:"";position:absolute;left:2px;top:.5em;width:9px;height:9px;border-radius:3px;background:var(--blue)}
.n-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.n-acts .btn{min-height:52px;font-size:17px;padding:0 18px}
@media(max-width:699px){.n-acts .btn{flex:1 1 auto}}

@media(hover:hover) and (pointer:fine){.n-menu:hover{background:rgba(120,130,190,.18)}.n-chips>a:not([aria-current]):hover{background:var(--tint)}.n-rows a:hover strong,.n-nextGo:hover strong,.n-q>summary:hover,.n-g>summary:hover{color:var(--blue)}}
@media(min-width:700px){
  .n-top,.n-full .n-find,.n-rows,.n-low{padding-left:max(var(--gut),calc((100% - 1120px)/2));padding-right:max(var(--gut),calc((100% - 1120px)/2))}
  .n-top{padding-top:26px}.n-top h2{font-size:44px}
  .n-rows{grid-template-columns:1fr 1fr;gap:0 40px}
  .n-rows a{grid-template-columns:108px 1fr;gap:18px;min-height:112px}.n-rows img{width:104px;height:104px}.n-rows strong{font-size:26px}
  .n-field input{height:62px;font-size:20px}.n-field svg{top:20px}
  .n-q>summary{font-size:19px;min-height:60px}.n-g>summary{min-height:72px}.n-g>summary h3{font-size:26px}
  .n-chips>.n-chipMenu{display:none}
  .n-place{height:56dvh}.n-scene{aspect-ratio:3}
  .n-chips{top:72px;padding-left:calc(var(--gut) - 13px);padding-top:5px;padding-bottom:5px}
  html[data-picture]{scroll-padding-top:126px}
  .n-next{padding-top:44px;padding-bottom:40px}.n-nextGo{grid-template-columns:150px 1fr;gap:26px}.n-nextGo img{width:150px;height:150px}.n-nextGo strong{font-size:40px}
}
@media(min-width:1024px){
  .n-place{position:fixed;inset:72px auto 0 0;margin:0;width:max(380px,39vw);max-height:none;height:auto;border-radius:0 18px 0 0;transform:translateX(-100%);z-index:30;box-shadow:18px 0 50px rgba(9,12,34,.3)}
  .n-place[open]{transform:none}
  @starting-style{.n-place[open]{transform:translateX(-100%)}}
  .n-place>[data-body]{padding:30px 30px 40px var(--gut);max-width:640px}.n-place h2{font-size:38px}.n-scene{margin:-30px -30px 22px calc(var(--gut)*-1);aspect-ratio:2}
}
@media(min-width:1240px){.n-wide{display:flex!important}.v-top .n-menu{order:9}}
@media(prefers-reduced-motion:reduce){.n-place,.n-full{transform:none!important}}
`;
