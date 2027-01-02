/**
 * Pages with one job of their own: log in, forgot password, set a password,
 * check a certificate, delete an account, the policies, the app, "Page not
 * found". The same frame and parts as every public page (./site.ts); here only
 * their form, their notices and the long text of a policy.
 */
export const PLAIN_CSS = String.raw`
.p-head+.p-part{padding-top:24px}
.f-form{display:grid;gap:16px;justify-items:stretch}
.f-form label{display:block;font-weight:600;margin-bottom:6px}
.f-form input:not([type=hidden]):not([hidden]){display:block;width:100%;min-height:52px;border:1.5px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);padding:0 14px;font-size:17px;margin:0;-webkit-appearance:none;appearance:none}
.f-form input:focus-visible{outline-offset:1px}
.f-form [aria-invalid=true]{border-width:3px!important}
.f-form .btn{width:100%}
.f-form .btn[aria-disabled=true],.f-form .btn:disabled{opacity:.6;cursor:default}
.f-secret{position:relative}
.f-form .f-secret input{padding-right:76px}
.f-secret button{position:absolute;right:2px;top:0;min-height:52px;min-width:64px;padding:0 12px;border:0;background:none;color:var(--blue);font-weight:650;font-size:16px;cursor:pointer}
.f-help{font-size:16px;color:var(--soft);margin-top:6px}
.f-fault{font-weight:600;line-height:1.4;border-left:4px solid var(--red);padding-left:10px}
.f-note{border:1.5px solid var(--deep);border-radius:3px;padding:12px 16px;line-height:1.4}
.f-note a{display:inline-flex;align-items:center;min-height:44px;font-weight:650}
.f-big{font-size:22px;line-height:1.3;font-weight:600}
.f-ways{border-top:1px solid var(--rule)}
.f-ways li{border-bottom:1px solid var(--rule)}
.f-ways a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:8px 0;font-weight:650;text-decoration:none}
.f-go{justify-self:start}
.f-wait{min-height:65px}

/* the check of a certificate */
.v-state{display:inline-flex;align-items:center;min-height:32px;padding:0 14px;border-radius:99px;font-weight:700;font-size:16px;justify-self:start;background:var(--pale);color:var(--deep)}
.v-state[data-tone=good]{background:var(--lime);color:var(--ink)}
.v-state[data-tone=wait]{background:var(--blue);color:#fff}
.v-state[data-tone=bad]{background:var(--red);color:#fff}
.v-name{font:750 34px/1.06 var(--title);font-stretch:84%;letter-spacing:-.018em;overflow-wrap:anywhere}
.v-what{font-size:20px;line-height:1.3;font-weight:650;overflow-wrap:anywhere}
.v-said{border-left:2px solid var(--rule);padding-left:16px;font-size:16px}
.p-facts dd{overflow-wrap:anywhere}
.v-paper{border:1.5px solid var(--deep);overflow:hidden;background:#fff}
.v-paper svg{width:100%;height:auto}

/* the policies */
.l-list{border-top:1.5px solid var(--deep)}
.l-list a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;align-items:center;min-height:64px;padding:12px 0;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink);line-height:1.4}
.l-list b{display:block;font-size:18px;color:var(--blue)}
.l-list small{display:block;font-size:16px;color:var(--soft)}
.l-list .i{color:var(--blue)}
.l-side .p-fold>summary{font-size:16px}
.l-side{display:grid;gap:0;border-top:1.5px solid var(--deep)}
.l-side ul a{display:flex;align-items:center;min-height:44px;padding:6px 0;line-height:1.3;font-size:16px;text-decoration:none}
.l-side a[aria-current]{color:var(--ink);font-weight:700}
.l-up{display:inline-flex;align-items:center;min-height:44px;margin:-10px 0;color:inherit}
.p-sign :focus-visible{outline-color:#fff}
.p-answer small{font-size:16px}
.l-body{margin-top:24px}
.l-text{min-width:0;max-width:44em}
.l-text>*+*{margin-top:14px}
.l-text h2{margin-top:44px;scroll-margin-top:96px;font-size:26px;line-height:1.12;text-wrap:balance}
.l-text h3{margin-top:28px;scroll-margin-top:96px}
.l-text>h2:first-child,.l-text>h3:first-child{margin-top:0}
.l-text :is(h2,h3)>a{text-decoration:none;font-weight:400;margin-left:8px;padding:8px;margin-block:-8px}
.l-text ul{list-style:disc;padding-left:22px}.l-text ol{list-style:decimal;padding-left:24px}
.l-text li+li{margin-top:6px}
.l-text li>ul,.l-text li>ol{margin-top:6px}
.l-text blockquote{border-left:3px solid var(--blue);padding-left:16px}
.l-text hr{border:0;border-top:1px solid var(--rule);margin:32px 0}
.l-table{overflow-x:auto;overscroll-behavior-x:contain}
.l-table table{border-collapse:collapse;width:100%;min-width:288px;font-size:16px;line-height:1.4}
.l-table th,.l-table td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-bottom:1px solid var(--rule)}
.l-table th{font-weight:650;color:var(--deep);border-bottom:1.5px solid var(--deep)}
/* on a phone one box needs no title above its own label */
@media(max-width:999px){.p-part:has(>.p-body>.f-form)>h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
@media(hover:hover) and (pointer:fine){.l-text :is(h2,h3)>a{opacity:0}.l-text :is(h2,h3):hover>a,.l-text :is(h2,h3)>a:focus-visible{opacity:1}.l-list a:hover b,.l-side ul a:hover{text-decoration:underline}}
@media print{.s-foot,.l-side{display:none!important}}
@media(min-width:1000px){
  .p-head+.p-part{padding-top:56px}
  .p-head:not(.p-pic) .p-sign{min-height:220px}
  .f-form{gap:20px}
  .f-form,.f-note,.f-ways{max-width:480px}
  .f-form .btn{width:auto;min-width:220px;justify-self:start}
  .v-name{font-size:52px}
  .l-side{grid-column:1;position:sticky;top:96px;max-height:calc(100vh - 120px);overflow:auto;padding-right:8px}
  .l-text h2{font-size:32px}.l-body{margin-top:0}
}
`;
