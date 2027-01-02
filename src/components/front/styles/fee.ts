/** The fee helper: a printed form, beside it the message. */
export const FEE_CSS = String.raw`
.p-fee .p-under{margin-bottom:16px}
.p-fee #fee{scroll-margin-top:16px}
.f-asks{border:1.5px solid var(--deep);border-radius:3px 3px 0 0}
.f-fee fieldset{border:0;margin:0;padding:12px 14px 14px;min-width:0}
.f-fee fieldset+fieldset{border-top:1px solid var(--rule)}
.f-fee legend{font-weight:700;font-size:18px;padding:0;float:left;width:100%;margin-bottom:8px}
.f-fee fieldset>div{clear:both;display:flex;flex-wrap:wrap;gap:8px}
.f-fee label{position:relative;cursor:pointer}
.f-fee input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.f-fee label span{display:flex;align-items:center;justify-content:center;min-height:48px;min-width:56px;padding:0 15px;border-radius:10px;background:var(--pale);color:var(--deep);font-weight:600}
.f-fee input:checked+span{background:var(--blue);color:#fff}
.f-fee input:not(:checked):active+span{background:#dde1fd}
.f-fee input:focus-visible+span{outline:3px solid var(--blue);outline-offset:3px}
/* the usual message has its place from the start, so the page hardly moves */
.f-chat{border:1.5px solid var(--deep);border-top:0;border-radius:0 0 3px 3px;padding:12px 14px 14px}
.f-chat-to{font-size:15px;color:var(--deep);font-weight:600}
.f-said{line-height:1.42;min-height:calc(3*1.42em);margin-top:2px}
.f-chat .btn{display:none}
.p-refund{margin-top:16px;max-width:38em}
@media(min-width:1000px){
  .p-fee.p-part{display:block}
  .p-fee>h2{margin:0}.p-fee .p-under{margin:12px 0 28px}
  /* three questions in one row, under them the message and its button: no empty corner */
  .f-asks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .f-fee fieldset{padding:18px 24px 22px}
  .f-fee fieldset+fieldset{border-top:0;border-left:1px solid var(--rule)}
  .f-fee legend{font-size:20px;margin-bottom:12px}
  .f-chat{padding:20px 24px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 40px;align-items:center}
  .f-chat-to{font-size:17px}.f-said{grid-column:1;font-size:20px;line-height:1.38;margin-top:4px;min-height:calc(2*1.38em)}
  .f-chat .btn{display:flex;grid-column:2;grid-row:1/3;min-height:56px;font-size:19px}
  .p-refund{margin-top:20px;max-width:680px}
}
@media(hover:hover) and (pointer:fine){.f-fee label:hover input:not(:checked)+span{background:#dde1fd}}
`;
