/** The free pages: help first, self-checks, calm, three games; the way back in the sign of a page behind them. */
export const FREE_CSS = String.raw`
.p-crisis{border:1.5px solid var(--ink);border-radius:3px}
.p-crisis a{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 16px;min-height:56px;padding:12px 16px;text-decoration:none;color:var(--ink);line-height:1.4}
.p-crisis span{flex:1 1 100%}
.p-crisis a+a{border-top:1px solid var(--rule)}
.p-crisis b{font:750 28px/1.1 var(--title);font-stretch:84%;color:var(--blue);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.p-tools{border-top:1.5px solid var(--deep)}
.p-tools a{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:center;min-height:64px;padding:12px 0;border-bottom:1px solid var(--rule);text-decoration:none;color:var(--ink);line-height:1.4}
.p-tools b{display:block;font-size:18px}
.p-tools span span{display:block;max-width:34em;font-size:16px;color:var(--soft)}
.p-tools em{font-style:normal;font-weight:650;color:var(--blue)}
.p-tools a:active,.p-crisis a:active{background:var(--pale)}
.p-games{display:grid;grid-template-columns:minmax(0,1fr);gap:32px}
.p-game{min-width:0;overflow-wrap:anywhere;border:1.5px solid var(--deep);border-radius:3px;padding:16px;display:grid;gap:14px;align-content:start}
.p-gameTop{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:16px;color:var(--soft)}
.p-ask{font-weight:600;font-size:18px;line-height:1.4;min-height:3.9em}
.p-opts{display:grid;gap:8px}
.p-opts button,.p-match button{min-height:52px;border:0;border-radius:10px;background:var(--pale);color:var(--ink);font-weight:600;font-size:16px;line-height:1.3;padding:10px 14px;text-align:left;cursor:pointer}
.p-opts button:disabled{cursor:default;color:var(--soft)}
.p-opts button[data-is=right],.p-match button[data-is=picked]{background:var(--blue);color:#fff}
.p-opts button[data-is=wrong]{box-shadow:inset 0 0 0 2px var(--ink);background:none}
.p-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.p-match>div{display:grid;gap:8px;grid-auto-rows:1fr}
.p-match button[data-is=done]{background:none;box-shadow:inset 0 0 0 1px var(--rule);color:var(--soft)}
.p-match button[data-is=miss]{background:var(--ink);color:#fff}
/* the longest sign stays one word on the smallest phone */
@media(max-width:340px){.p-match button{padding:10px 8px;font-size:15px}}
.p-why{display:grid;gap:12px;justify-items:start}
.p-sign>p a{display:inline-flex;align-items:center;min-height:44px;margin:-10px 0;color:inherit;text-underline-offset:4px}
.p-head+.p-tool{padding-top:24px}
.p-sign :focus-visible{outline-color:#fff}
@media print{.s-foot,.p-sign>p a{display:none!important}}
@media(min-width:1000px){.p-head+.p-tool{padding-top:44px}.p-crisis a{padding:14px 20px}.p-crisis b{min-width:220px}.p-crisis span{flex-basis:0}.p-games{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto 1fr}.p-games>[data-match]{grid-column:2;grid-row:1/3;grid-template-rows:auto auto 1fr}.p-part.p-gamesPart{display:block}.p-gamesPart>h2{margin-bottom:24px}}
`;
