/** Parts 2 to 7, the close and the bottom. Phone first; then the tablet and the laptop as layouts of their own. */
export const HOME_CSS = String.raw`
.s{padding:32px var(--gut) 34px;position:relative}
.in{max-width:1312px;margin:0 auto;position:relative}
.s h2{font:800 40px/.98 var(--big);letter-spacing:-.04em;text-wrap:balance}
.s h3{font:800 22px/1.12 var(--big);letter-spacing:-.025em}
.big{font-size:19px;line-height:1.35}
.soft{font-size:16px;color:var(--soft)}
.more{display:inline-flex;align-items:center;min-height:48px;font-weight:700;color:var(--link);text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}
@media(hover:hover) and (pointer:fine){.more:hover{text-decoration-thickness:4px}}

/* 2. how: a page from a picture story, on blue */
.s-how{background:var(--blue);color:#fff;--link:#fff;--words:#fff}
.s-how h2{margin-bottom:22px}
.s-how h2 span{display:block}
.s-how h2 strong{display:block;font-size:116px;line-height:.8;letter-spacing:-.06em;margin:4px 0 6px -4px;font-weight:800}
.film{width:100%;aspect-ratio:16/9;border-radius:12px;background:var(--night);margin-bottom:16px}
.comic{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.comic li{background:#fff;color:var(--ink);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.comic img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:#c5d0ff}
.comic li>p{padding:11px 12px 13px;display:flex;gap:10px;font-weight:600;line-height:1.25;font-size:17px}
.comic b{flex:none;width:34px;height:34px;border-radius:8px;background:var(--blue);color:#fff;font:800 19px/34px var(--big);text-align:center;margin-top:-2px}
.comic .k1,.comic .k4{grid-column:1/-1}
.comic .k1 img{aspect-ratio:900/425;object-position:50% 0}
.comic .k2 img,.comic .k3 img{aspect-ratio:1/.94}.comic .k4 img{aspect-ratio:16/9;object-position:50% 66%}
.comic .k2 img{object-position:22% 50%}.comic .k3 img{object-position:50% 50%}
.comic .k2 p,.comic .k3 p,.comic .k5 p{flex-direction:column;gap:8px}
.comic .k5 img{aspect-ratio:1/.94;object-position:18% 50%}
.comic .k6{background:none;color:#fff;border-radius:0;overflow:visible}
.comic .k6{justify-content:space-between}
.comic .k6>p{display:block;font-weight:400;padding:4px 0 0 6px;line-height:1.4}
.comic .k6 .more{padding-left:6px;line-height:1.25}

/* 3. fees */
.s-fees h2{margin-bottom:14px}
.fee-words p+p{margin-top:10px}
.fee-card{background:#fff;border-radius:16px;padding:18px 16px 16px;margin:20px 0 12px;box-shadow:0 1px 2px rgba(16,19,31,.08),0 14px 34px rgba(16,19,31,.09)}
.fee-card h3{font-size:27px;line-height:1.05;letter-spacing:-.035em;margin-bottom:16px}
.board{background:var(--blue);color:#fff;border-radius:16px;padding:16px 16px 15px}
.board-n{display:flex;align-items:flex-end;gap:12px}
.board-n b{font:800 88px/.8 var(--big);letter-spacing:-.06em}
.board-n span{font:800 24px/1 var(--big);letter-spacing:-.03em}
.board-n small{display:block;font:400 16px/1.2 var(--text);letter-spacing:0;margin-top:5px;color:#dfe4ff}
.board-t{font-weight:700;font-size:18px;line-height:1.3;margin-top:10px}
.board.one .board-t{margin:0;font:800 26px/1.1 var(--big);letter-spacing:-.03em}
.gets{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:22px 0 18px}
.gets h3{font-size:19px;margin-bottom:8px}
.gets li{padding:7px 0;border-top:2px solid var(--line);line-height:1.25}
.refund p{padding-top:2px}
.refund .more{margin-top:8px}

/* 4. doctors: every face the same size */
.s-doctors{background:#fff}
.s-doctors .big{margin-top:14px}
.faces{display:grid;grid-template-columns:1fr 1fr;gap:15px 12px;margin:20px 0 22px}
.faces .face,.faces img{width:100%;aspect-ratio:5/2;border-radius:12px;object-fit:cover;object-position:50% 25%;margin-bottom:8px}
.faces .face{background:var(--blue);color:#fff;font:800 50px/1 var(--big);letter-spacing:-.05em;display:grid;place-items:center}
.faces strong{display:block;line-height:1.2}
.faces li>span:last-child{display:block;font-size:16px;line-height:1.25;color:var(--soft);margin-top:2px}
.counts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}
.counts p{background:var(--tint);border-radius:12px;padding:16px 16px 17px}
.counts p{display:flex;flex-direction:column;justify-content:flex-end}.counts b{display:block;font:800 50px/.9 var(--big);letter-spacing:-.05em;color:var(--blue);margin-bottom:8px}
.counts b small{display:block;font-size:20px;line-height:1.1;letter-spacing:-.03em;min-height:22px}

/* 5. college */
.s-college{background:#d8d0ff}
.letters{position:relative;height:158px;margin:20px 0 18px}
.paper{position:absolute;background:#fff;border-radius:4px;box-shadow:0 1px 2px rgba(16,19,31,.14),0 14px 30px rgba(52,34,140,.2);padding:14px 18px 0;width:222px;height:152px;color:var(--ink)}
.paper b{display:block;font:800 23px/1.05 var(--big);letter-spacing:-.03em;margin-bottom:14px}
.paper>i{display:block;height:7px;border-radius:4px;background:#d5dbf7;margin-bottom:10px}
.paper>i:nth-of-type(2){width:88%}.paper>i:nth-of-type(3){width:94%}.paper>i:nth-of-type(4){width:52%}.paper>i:nth-of-type(n+5){display:none}
.paper-a{left:0;top:4px;transform:rotate(-2.5deg)}
.paper-a>span{display:block;font:800 16px/1 var(--big);letter-spacing:-.04em;color:var(--blue);margin-bottom:9px}
.paper-a>em{position:absolute;right:16px;bottom:16px;width:44px;height:44px;border-radius:50%;border:5px solid var(--blue)}
.paper-a>em::after{content:"";position:absolute;left:10px;top:9px;width:15px;height:9px;border:solid var(--blue);border-width:0 0 5px 5px;transform:rotate(-45deg)}
.paper-b{right:0;top:0;transform:rotate(3deg)}
.paper-b{border:4px solid var(--blue);padding-left:22px;text-align:right}
.paper-b>i{margin-left:auto}.paper-b>i:nth-of-type(4){display:none}
.paper-b svg{margin:2px 0 0 auto;width:84px;height:35px}
.col-words p+p{margin-top:16px}

/* 6. safe */
.s-safe{background:#c3e4d8;padding-bottom:0}
.safe-list{margin:14px 0 4px}
.safe-list li{padding:11px 0;border-top:2px solid rgba(16,19,31,.16);font-size:17px;line-height:1.35}
.safe-list li:first-child{border-top:0;font:800 25px/1.12 var(--big);letter-spacing:-.03em}
.s-safe .more{--link:var(--ink)}
.safe-art{width:78%;height:auto;margin:6px auto 0}
.room-photo{width:100%;height:auto;border-radius:12px 12px 0 0;margin-top:20px}
.said{padding:28px 0 36px;display:grid;gap:14px}
.said figure{background:#fff;border-radius:12px;padding:16px}
.said figure>div+div{margin-top:12px}.said .soft{margin-bottom:2px}
.said figcaption{margin-top:12px;font-weight:700}

/* 7. questions */
.s-ask h2{margin-bottom:16px}
.folds details{border-top:2px solid var(--line)}
.folds details:last-child{border-bottom:2px solid var(--line)}
.folds summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;padding:9px 0}
.folds summary::-webkit-details-marker{display:none}
.folds h3{font:700 18px/1.25 var(--text);letter-spacing:0}
.folds summary::after{content:"";flex:none;width:12px;height:12px;border:solid var(--blue);border-width:0 3px 3px 0;transform:translateY(-3px) rotate(45deg);transition:transform .2s var(--out);margin-right:6px}
.folds details[open] summary::after{transform:translateY(3px) rotate(225deg)}
.folds details p{padding:0 40px 18px 0;max-width:38em}
@media(hover:hover) and (pointer:fine){.folds summary:hover{color:var(--blue)}}

/* the close */
.s-close{background:var(--blue);color:#fff;--words:#fff}
.s-close h2 span{display:block}
@media(max-width:699px){.s.s-close h2{font-size:7.95vw;line-height:1.02;white-space:nowrap}}
.close-words .btn{width:100%;margin-top:20px}
.close-art{width:100%;height:auto;margin-top:10px}
.call{background:#fff;color:var(--ink);border-radius:16px;padding:20px 16px 18px;--words:var(--blue);position:relative}
.call summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;margin:-8px 0;padding:4px 0}
.call summary::-webkit-details-marker{display:none}
.call summary::after{content:"";flex:none;width:12px;height:12px;border:solid var(--blue);border-width:0 3px 3px 0;transform:translateY(-3px) rotate(45deg);margin-right:6px}
.call[open] summary::after{transform:translateY(3px) rotate(225deg)}
.call h3{font-size:22px}
.call form{display:grid;gap:13px;margin-top:18px}
.call form>label>span{display:block;font-weight:700;margin-bottom:6px}
.call input[type=text],.call input[type=tel]{width:100%;height:54px;border:2px solid #8b91a3;border-radius:10px;padding:0 14px;font-size:18px;background:#fff;color:var(--ink)}
.call input:focus{outline:3px solid var(--blue);outline-offset:1px;border-color:var(--blue)}
.call input[aria-invalid]{border-color:#b3301c}
.call fieldset{border:0;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.call fieldset label{position:relative;cursor:pointer}
.call fieldset input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.call fieldset span{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:10px;background:var(--tint);color:var(--blue);font-weight:600;transition:background-color .15s ease,color .15s ease}
.call fieldset input:checked+span{background:var(--blue);color:#fff}
.call fieldset input:focus-visible+span{outline:3px solid var(--ink);outline-offset:2px}
.call .btn:disabled{background:#8b96ee}
.trap{position:absolute!important;left:-9999px;width:1px;height:1px;overflow:hidden}
.call-note{color:#93230f;font-weight:600;line-height:1.35}
.call-note a{white-space:nowrap}
.call-done{font:800 26px/1.12 var(--big);letter-spacing:-.03em;padding:4px 0 8px;outline:0}

/* the bottom */
.v-foot{background:var(--ink);color:#fff;padding:20px var(--gut) 20px;--words:#fff}
.v-foot address span{display:block;max-width:21em;line-height:1.4;color:#cdd1de}
.v-foot a{text-decoration:none}
.v-foot address a{display:inline-flex;align-items:center;min-height:48px;font-weight:700}
.v-foot nav{display:grid;grid-template-columns:1fr 1fr;margin-top:4px}
.v-foot nav a{min-height:48px;display:flex;align-items:center;font-weight:600}
.v-foot .v-help{grid-column:1/-1;display:flex;flex-wrap:wrap;column-gap:18px;font-size:16px;color:#cdd1de}.v-help a{display:inline-flex;align-items:center;min-height:48px;padding:0 9px;margin:0 -9px;color:#fff;font-weight:600;text-decoration:underline;text-underline-offset:5px}
@media(hover:hover) and (pointer:fine){.v-foot a:hover{text-decoration:underline;text-underline-offset:5px}}

@media(max-width:699px){.faces{gap:12px 10px}.faces li{display:grid;grid-template-columns:58px 1fr;column-gap:10px;align-content:start}.faces .face,.faces img{grid-row:1/3;width:58px;height:58px;aspect-ratio:1;margin:0}.faces .face{font-size:28px}.faces strong{font-size:16px;align-self:end}}
@media(max-width:374px){.s h2{font-size:35px}.comic li>p{font-size:16px}.fee-card h3{font-size:25px}.paper{width:200px}}

/* ------------------------------------------------ tablet: two sides */
@media(min-width:700px){
  .s{padding:76px var(--gut)}
  .s h2{font-size:60px}
  .big{font-size:22px}
  body{font-size:18px}
  .s-safe{padding-bottom:0}
  .s-how h2{display:flex;align-items:flex-end;gap:22px;margin-bottom:30px}
  .s-how h2 span{padding-bottom:8px;max-width:5.6em}
  .s-how h2 strong{font-size:230px;line-height:.72;margin:0}
  .comic{grid-template-columns:repeat(12,1fr);gap:14px}
  .comic li>p{font-size:19px;padding:14px 16px 17px;align-items:center;gap:12px}
  .comic .k2 p,.comic .k3 p,.comic .k5 p{flex-direction:row;gap:12px}
  .comic b{width:40px;height:40px;line-height:40px;font-size:23px;margin:0}
  .comic .k1{grid-column:span 6}.comic .k2{grid-column:span 6}
  .comic .k3{grid-column:span 5}.comic .k4{grid-column:span 7}
  .comic .k5{grid-column:span 7}.comic .k6{grid-column:span 5}
  .comic img,.comic .k1 img,.comic .k2 img,.comic .k3 img,.comic .k5 img{height:262px;aspect-ratio:auto;object-position:50% 40%}
  .comic .k4 img{height:290px;object-position:50% 90%}.comic .k3 img{height:290px}
  .comic .k6{justify-content:center}.comic .k6>p{font-size:20px;padding:0 0 10px 12px}.comic .k6 .more{padding-left:12px}

  .s-fees .in{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px;align-items:start}
  .fee-words{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 32px;align-items:start}
  .fee-words h2{grid-column:1/-1;margin:0}.fee-words p+p{margin:0;padding-top:3px}
  .fee-card{grid-row:2/span 3;padding:26px 24px 24px;margin:30px 0 0}
  .fee-card h3{font-size:32px}
  .board{margin-top:30px;padding:24px 24px 26px}
  .board-n b{font-size:132px}.board-n span{font-size:29px}
  .gets{margin:24px 0 18px}
  .s-doctors .in{display:block}
  .doc-words{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:end}
  .s-doctors .big{margin:0}
  .faces{grid-template-columns:repeat(4,minmax(0,1fr));gap:26px 16px;margin:34px 0 34px}
  .faces .face,.faces img{aspect-ratio:1}.faces .face{font-size:64px}
  .counts{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:16px}
  .counts p{padding:22px 24px 24px}.counts b{font-size:72px}.counts b small{font-size:30px}
  .s-college .in{display:grid;grid-template-columns:300px minmax(0,1fr);gap:26px 44px}
  .s-college h2{grid-column:1/-1}
  .letters{height:470px;margin:6px 0 0}
  .paper{width:250px;height:290px;padding:24px 24px 0}.paper b{font-size:27px;margin-bottom:20px}.paper>i{margin-bottom:14px}.paper>i:nth-of-type(n+5){display:block}.paper>i:nth-of-type(6){width:91%}.paper>i:nth-of-type(8){width:40%}
  .paper-b{top:176px;right:-6px}.paper-a{top:0;z-index:1}
  .paper-b{padding-top:108px;height:300px}.paper-b>i:nth-of-type(n+4){display:none}
  .col-words p+p{margin-top:20px}
  .s-safe .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 40px;align-items:start}
  .s-safe h2{grid-column:1/-1}
  .safe-list{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:0 40px;margin:26px 0 0}
  .safe-list li{font-size:19px;padding:17px 0}
  .safe-list li:first-child{grid-column:1/-1;font-size:36px;line-height:1.05;padding:0 0 20px;max-width:15em}
  .s-safe .more{align-self:center;font-size:20px}
  .safe-art{margin:0;width:100%}
  .room-photo,.said{grid-column:1/-1}.said{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.said h3{grid-column:1/-1}
  .folds summary{min-height:72px}.folds h3{font-size:21px}
  .s-close .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 40px}
  .close-words{grid-column:1/-1;display:flex;align-items:end;justify-content:space-between;gap:30px;margin-bottom:34px}
  .close-words .btn{width:auto;flex:none;margin:0 0 6px}
  .s-close h2{font-size:52px}
  .close-art{align-self:end;margin:0 0 -76px;width:112%;max-width:none}
  .call{padding:26px 24px 22px}.call summary{cursor:default;pointer-events:none;margin:0;min-height:0;padding:0}.call summary::after{display:none}
  .v-foot{padding:44px var(--gut)}
  .v-foot .in{display:grid;grid-template-columns:auto 1fr auto;gap:40px;align-items:start}
  .v-foot nav{margin-top:0;column-gap:34px}
  .v-foot address span{padding-top:12px}
}
@media(min-width:700px) and (max-width:1023px){
  .close-words h2{max-width:9em}
}

/* ------------------------------------------------ laptop */
@media(min-width:1024px){
  .s{padding:clamp(84px,8vw,124px) var(--gut)}
  .s-safe{padding-bottom:0}
  .s h2{font-size:clamp(60px,5.6vw,84px)}
  .big{font-size:clamp(21px,1.75vw,26px)}
  .s-how h2{margin-bottom:44px;gap:34px}
  .s-how h2 span{padding-bottom:6px;max-width:none}
  .s-how h2 strong{font-size:clamp(230px,23vw,340px);margin-left:auto;margin-right:-8px}
  .comic{gap:18px}
  .comic .k1{grid-column:span 5}.comic .k2{grid-column:span 7}
  .comic .k3{grid-column:span 4}.comic .k4{grid-column:span 4}.comic .k5{grid-column:span 4}
  .comic .k1 img,.comic .k2 img{height:clamp(300px,27vw,400px)}
  .comic .k2 img{object-position:50% 34%}
  .comic .k3 img,.comic .k4 img,.comic .k5 img{height:clamp(220px,19vw,280px)}
  .comic li>p{font-size:clamp(18px,1.5vw,22px)}
  .comic .k6{grid-column:1/-1;flex-direction:row;align-items:center;gap:40px}
  .comic .k6>p{font-size:clamp(20px,1.75vw,25px);padding-left:4px}.comic .k6 .more{padding-left:4px;font-size:20px;white-space:nowrap}

  .s-fees .in{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(400px,1.06fr);gap:0 36px}
  .fee-words{grid-column:1/3;grid-row:1;grid-template-columns:1fr 1fr;gap:22px 36px}
  .fee-card{grid-column:3;grid-row:1/span 3;margin:0;padding:30px 28px 28px}
  .fee-card h3{font-size:36px}
  .board{grid-column:1/3;grid-row:2;margin-top:36px;display:flex;align-items:center;justify-content:space-between;gap:28px;padding:30px 32px}
  .board-n b{font-size:150px}.board-n span{font-size:32px}
  .board-t{margin:0;font:800 25px/1.12 var(--big);letter-spacing:-.03em;max-width:14em}.board-t span{display:block}
  .gets{grid-column:1;margin:34px 0 0;gap:22px}
  .refund{grid-column:2;margin-top:32px}
  .s-doctors .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.05fr);gap:0 clamp(40px,5vw,84px);grid-template-rows:auto auto 1fr}
  .doc-words{display:block}.s-doctors .big{margin-top:22px}
  .faces{grid-column:2;grid-row:1/span 3;margin:0;align-content:start;gap:28px 18px}
  .counts{margin:34px 0 14px}.s-doctors .counts b{font-size:clamp(54px,4.6vw,72px)}
  .s-doctors .more{align-self:start}
  .s-college .in{grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:0 clamp(48px,7vw,110px);grid-template-rows:auto 1fr}
  .s-college h2{grid-column:1}
  .letters{grid-column:1;height:430px;margin-top:40px}
  .paper{width:min(290px,60%);height:340px}.paper-b{left:42%;right:auto;top:84px;height:330px;padding-top:30px;padding-left:24%}.paper-b>i:nth-of-type(n+4){display:block}.paper-b svg{position:absolute;right:26px;bottom:26px;width:120px;height:50px}
  .col-words{grid-column:2;grid-row:1/span 2;padding-top:8px}
  .col-words p{font-size:clamp(19px,1.55vw,23px);line-height:1.42}.col-words .big{font-size:clamp(24px,2.45vw,36px);line-height:1.26;letter-spacing:-.01em}
  .col-words p+p{margin-top:26px}
  .s-safe .in{grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);gap:0 clamp(40px,5vw,80px);grid-template-rows:auto 1fr auto}
  .s-safe h2{grid-column:1;grid-row:1}
  .safe-list{grid-column:2;grid-row:1/span 2;grid-template-columns:1fr;margin-top:8px}
  .safe-list li{padding:14px 0}.safe-list li:first-child{font-size:clamp(30px,2.6vw,38px);padding-bottom:18px}
  .s-safe .more{grid-column:2;grid-row:3;margin:8px 0 84px}
  .safe-art{grid-column:1;grid-row:2/span 2;align-self:end;margin-top:34px}
  .s-ask .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:0 clamp(48px,7vw,110px)}
  .folds summary{min-height:78px}.folds h3{font-size:23px}.folds details p{font-size:20px;padding-bottom:26px}
  .s-close{padding-bottom:0;overflow:hidden}
  .s-close .in{grid-template-columns:minmax(0,1.45fr) minmax(380px,1fr);gap:0 clamp(40px,5vw,80px)}
  .close-words{grid-column:1;display:block;margin:0}
  .s-close h2{font-size:clamp(56px,5.5vw,82px)}
  .close-words .btn{margin:30px 0 0;min-height:64px;font-size:20px;padding:0 28px}
  .close-art{grid-column:1;margin:26px 0 0;width:min(100%,640px)}
  .call{grid-column:2;grid-row:1/span 2;align-self:start;margin-bottom:84px;padding:30px 28px 26px}
  .call h3{font-size:30px}
}
@media(min-width:1024px) and (max-width:1199px){
  .s-fees .in{grid-template-columns:minmax(0,1fr) minmax(400px,1fr)}
  .fee-words{grid-column:1;display:block}.fee-words h2{margin-bottom:20px}.fee-words p+p{margin-top:14px}
  .s-fees .in{grid-template-rows:auto auto 1fr auto}
  .fee-card{grid-column:2;grid-row:1/span 3}
  .board{grid-column:1;padding:24px;display:block}.board-n b{font-size:112px}.board-n span{font-size:28px}.board-t{font-size:22px;max-width:none;margin-top:18px}
  .gets{grid-column:1;grid-row:3}.refund{grid-column:1/-1;grid-row:4;max-width:46em}
  .faces .face{font-size:52px}
}
@media print{.v-bar,.v-stick{display:none}}
`;
