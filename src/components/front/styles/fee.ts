/** Styles of the fee helper. In a normal page it also brings the few colours and the button it needs (.f-scope). */
export const FEE_CSS = String.raw`
.f-scope{--blue:#1f35e0;--tint:#e9ecff;--ink:#10131f;--lime:#c9f04d;--soft:#555b6d;--out:cubic-bezier(.23,1,.32,1);color:var(--ink);font-size:17px;line-height:1.45}
.f-scope .btn{min-height:56px;padding:0 22px;border-radius:10px;font-weight:700;font-size:18px;display:flex;align-items:center;justify-content:center;gap:10px;text-decoration:none;background:var(--lime);color:var(--ink);transition:transform .14s var(--out)}
.f-scope .btn:active{transform:scale(.97)}
.f-fee{display:grid;gap:18px}
.f-fee fieldset{border:0;margin:0;padding:0;min-width:0}
.f-fee legend{font-weight:700;padding:0;margin-bottom:8px}
.f-fee fieldset>div{display:flex;flex-wrap:wrap;gap:8px}
.f-fee label{position:relative;flex:1 1 auto;cursor:pointer}
.f-fee input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.f-fee label span{display:flex;align-items:center;justify-content:center;min-height:50px;padding:0 14px;border-radius:10px;background:var(--tint);color:var(--blue);font-weight:600;white-space:nowrap;transition:background-color .15s ease,color .15s ease,transform .14s var(--out)}
.f-fee label:active span{transform:scale(.97)}
.f-fee input:checked+span{background:var(--blue);color:#fff}
.f-fee input:focus-visible+span{outline:3px solid var(--ink);outline-offset:2px}
@media(hover:hover) and (pointer:fine){.f-fee label:hover input:not(:checked)+span{background:#d9deff}}
.f-chat{background:#eef0f6;border-radius:12px;padding:12px 14px 14px}
.f-chat p{margin:0}
.f-chat-to{font-size:16px;color:var(--soft);margin-bottom:6px!important}
@media(max-width:559px){.f-chat{padding:10px}.f-chat-to{display:none}}
/* the longest message has its place from the start, so the button never moves */
.f-said{background:#fff;border-radius:12px 12px 3px 12px;padding:11px 14px;line-height:1.4;min-height:calc(5*1.4em + 22px);margin-left:18px!important}
@media(min-width:560px){.f-said{min-height:calc(4*1.4em + 22px)}}
@media(prefers-reduced-motion:reduce){.f-fee *{transition:none!important}}
`;
