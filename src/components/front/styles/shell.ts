/** Colours, type, top, words of the first screen, buttons, phone bar and panel. Phone first; 700 tablet; 1024 laptop. */
export const SHELL_CSS = String.raw`
@font-face{font-family:Bricolage;src:url(/front/fonts/bricolage-display.woff2) format("woff2");font-weight:800;font-display:swap}
@font-face{font-family:Archivo;src:url(/front/fonts/archivo.woff2) format("woff2");font-weight:400 700;font-display:swap}
/* the phone's own letters, made as wide as ours, so no line breaks differently when the fonts arrive */
@font-face{font-family:"Bricolage wait";src:local("Arial Black"),local("Roboto Black"),local("Arial Bold"),local("Roboto Bold"),local("Arial");size-adjust:98%;ascent-override:93%;descent-override:27%;line-gap-override:0%}
@font-face{font-family:"Archivo wait";src:local("Arial"),local("Roboto"),local("Helvetica");size-adjust:99%;ascent-override:88%;descent-override:21%;line-gap-override:0%}
:root{
  color-scheme:light;
  --blue:#1f35e0;--deep:#1828b8;--night:#101a7a;--tint:#e9ecff;--page:#fbfaf5;--card:#fff;--ink:#10131f;--soft:#555b6d;--quiet:#454b5e;
  --lime:#c9f04d;--rest:#e6e8ef;--line:#dfe2ec;
  --out:cubic-bezier(.23,1,.32,1);--move:cubic-bezier(.77,0,.175,1);
  --big:Bricolage,"Bricolage wait",sans-serif;--text:Archivo,"Archivo wait",system-ui,sans-serif;
  --ground:var(--page);--words:var(--ink);--link:var(--blue);
  --bar:calc(72px + env(safe-area-inset-bottom,0px));--gut:16px;
  --stage-h:clamp(300px,42svh,420px);
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:var(--ground);scroll-padding-top:16px}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
body{margin:0;background:var(--ground);color:var(--words);font:400 17px/1.45 var(--text);-webkit-font-smoothing:antialiased;overflow-x:clip;min-height:100svh}
button,a,input{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button{border:0;background:none;padding:0;cursor:pointer}
h1,h2,h3,p,ul,ol,dl,dd,figure,blockquote{margin:0}
ul,ol{padding:0;list-style:none}
svg,img,video{display:block;max-width:100%}
address{font-style:normal}
[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--words);outline-offset:3px;border-radius:10px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.keep{white-space:nowrap}
.skip{position:absolute;left:12px;top:-80px;z-index:30;background:#fff;color:var(--ink);padding:14px 18px;border-radius:10px}
.skip:focus{top:12px}
.news{background:var(--tint);color:var(--ink);padding:12px var(--gut);font-weight:600;text-align:center}

/* top */
.v-top{display:flex;align-items:center;justify-content:space-between;height:56px;padding:0 var(--gut);position:relative;z-index:6}
.v-brand{font:800 26px/1 var(--big);letter-spacing:-.045em;text-decoration:none;display:flex;align-items:center;min-height:48px}
.v-top nav{display:flex;gap:2px;margin-right:-12px;align-items:center}
.v-top nav>a:not(.btn){min-height:48px;padding:0 12px;display:flex;align-items:center;font-weight:600;font-size:17px;text-decoration:none;border-radius:10px}
.v-top .v-stick{display:none}

/* words */
.v-words{padding:4px var(--gut) 0;position:relative;z-index:4}
.v-small{font-weight:600;font-size:16px;line-height:1.3;color:var(--quiet)}
.v-words h1{font:800 clamp(35px,10.6vw,44px)/.98 var(--big);letter-spacing:-.036em;margin:8px 0 10px;text-wrap:balance}
.v-words h1 span{display:block}
h1 i,h2 i{font-style:normal}
.v-lead{font-size:17px;line-height:1.38;color:var(--quiet);max-width:33em}
.v-facts{margin-top:10px;font-size:16px;line-height:1.35;font-weight:600}
.v-facts li{display:inline}
.v-facts li+li::before{content:" · ";font-weight:700;opacity:.55}
.v-acts{display:none;align-items:center;gap:10px;margin-top:22px;flex-wrap:wrap}

.btn{min-height:56px;padding:0 22px;border-radius:10px;font-weight:700;font-size:18px;display:inline-flex;align-items:center;justify-content:center;gap:10px;text-decoration:none;white-space:nowrap;transition:transform .14s var(--out),background-color .14s ease}
.btn:active{transform:scale(.97)}
.btn-lime{background:var(--lime);color:var(--ink)}
.btn-white{background:#fff;color:var(--ink)}
.btn-blue{background:var(--blue);color:#fff}
.btn-line{color:var(--link);box-shadow:inset 0 0 0 2px currentColor}
.btn svg{width:22px;height:22px;flex:none}
@media(hover:hover) and (pointer:fine){.btn-lime:hover{background:#d6f76b}.btn-blue:hover{background:var(--deep)}.btn-line:hover{background:var(--tint)}.v-top nav>a:not(.btn):hover{color:var(--blue)}}

/* picture */
.v-show{position:relative;min-width:0}
#stage{position:relative;width:100%;height:var(--stage-h);touch-action:pan-y;contain:layout}
.v-note{padding:10px var(--gut) 0;font-size:16px;line-height:1.35;color:var(--quiet);display:flex;flex-wrap:wrap;align-items:center;gap:0 14px;min-height:58px}
.v-again{min-height:48px;font-weight:600;color:var(--link);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
.v-rooms{display:flex;gap:8px;overflow-x:auto;padding:10px var(--gut) 4px;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding:var(--gut)}
.v-rooms::-webkit-scrollbar{display:none}
.v-rooms button{flex:none;min-height:48px;padding:0 16px;border-radius:10px;background:#fff;font-weight:600;font-size:16px;scroll-snap-align:start}
.v-rooms button[aria-pressed=true]{background:var(--ink);color:#fff}
.v-answers{display:grid;padding:10px var(--gut) 24px}
.v-answers article{grid-area:1/1;visibility:hidden;opacity:0;transition:opacity .22s ease,visibility 0s .22s}
.v-answers article.on{visibility:visible;opacity:1;transition-delay:0s}
.v-answers h3{font:800 26px/1.08 var(--big);letter-spacing:-.03em;margin-bottom:6px}

/* phone bar: never moves */
.v-bar{position:fixed;inset:auto 0 0 0;z-index:20;height:var(--bar);padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;background:var(--ink)}
.v-bar .btn{height:56px;font-size:17px;padding:0 12px}
.v-bar .btn-lime{flex:1.35}.v-bar .btn-white{flex:1}
.v-bar :focus-visible{outline-color:var(--blue);outline-offset:-5px}
@media(max-width:699px){.v-foot{padding-bottom:calc(var(--bar) + 4px)!important}.v-wide{display:none!important}}
/* most phones show less than 780: the headline takes two lines, so the picture is on the first screen */
@media(max-width:699px) and (max-height:780px){.v-words h1{font-size:min(7.95vw,40px);line-height:1.02;letter-spacing:-.04em;margin:4px 0 8px;white-space:nowrap}.v-top{height:50px}.v-words{padding-top:0}.v-lead{font-size:16px;line-height:1.34}.v-facts{margin-top:7px;line-height:1.32}}
@media(max-width:374px) and (min-height:781px){.v-words h1{font-size:33px}}
@media(max-width:374px){.v-bar .btn{font-size:16px;padding:0 8px;gap:7px}.v-bar .btn svg{width:20px}.v-small{letter-spacing:-.024em;white-space:nowrap}}

@media(min-width:700px){
  :root{--gut:40px;--stage-h:clamp(420px,46svh,560px)}
  html{scroll-padding-top:88px}
  .v-top{height:72px;position:sticky;top:0;z-index:10;transition:background-color .2s ease}
  .v-top.down{background:var(--page);box-shadow:0 1px 0 var(--line);color:var(--ink)}
  .v-brand{font-size:30px}
  .v-top .v-stick{display:inline-flex;min-height:48px;font-size:17px;visibility:hidden;opacity:0;width:0;padding:0;margin:0;overflow:hidden}
  .v-top.down .v-stick{visibility:visible;opacity:1;width:auto;padding:0 16px;margin-left:10px;transition:opacity .2s ease}
  .v-bar{display:none}
  .v-acts{display:flex}
  .v-words h1{font-size:62px;margin:10px 0 14px}
  .v-lead{font-size:19px}.v-facts{font-size:18px;margin-top:12px}.v-small{font-size:17px}
  .v-rooms{flex-wrap:wrap;overflow:visible;padding-top:12px}
}
@media(min-width:1024px){
  :root{--gut:clamp(32px,3.9vw,64px)}
  .v-words h1{font-size:clamp(50px,4.7vw,78px)}
}

/* the panel */
.v-panel{border:0;padding:0;margin:auto;color:var(--ink);background:var(--card);border-radius:14px;width:min(560px,calc(100vw - 32px));max-height:min(86svh,760px);overflow:auto;overscroll-behavior:contain;opacity:0;transform:translateY(12px) scale(.985);transition:opacity .18s ease,transform .3s cubic-bezier(.32,.72,0,1),overlay .3s allow-discrete,display .3s allow-discrete}
.v-panel[open]{opacity:1;transform:none}
@starting-style{.v-panel[open]{opacity:0;transform:translateY(12px) scale(.985)}}
.v-panel::backdrop{background:rgba(9,12,34,.58)}
.v-panel :focus-visible{outline-color:var(--blue)}
.v-in{padding:22px 24px 26px}
.v-ph{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
.v-ph h2{font:800 29px/1.05 var(--big);letter-spacing:-.035em;margin-top:9px}
.v-x{width:48px;height:48px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--rest);margin-right:-6px}
.v-two{display:grid;gap:10px;margin:14px 0 4px}
.v-two .btn{min-height:60px;white-space:normal}
.v-qr{display:none}
@media(min-width:1024px) and (pointer:fine){.v-qr{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}.v-qr figure{font-size:16px;color:var(--soft)}.v-qr img{width:100%;height:auto;margin-bottom:6px}.v-two{grid-template-columns:1fr 1fr}}
@media(max-width:699px){.v-panel{margin:auto 0 0;width:100%;max-width:none;border-radius:16px 16px 0 0;transform:translateY(100%);opacity:1}@starting-style{.v-panel[open]{opacity:1;transform:translateY(100%)}}.v-in{padding:16px 18px calc(22px + env(safe-area-inset-bottom,0px))}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition-duration:.01ms!important;transition-delay:0s!important}}
`;
