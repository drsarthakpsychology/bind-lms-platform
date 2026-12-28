/** The form "Ask for a call" (../call-form.tsx): on the homepage and on /waitlist. */
export const CALL_CSS = String.raw`
.c-call form{border:1.5px solid var(--deep);border-radius:3px;padding:16px;display:grid;gap:14px}
.c-call form>label>span,.c-call legend{display:block;font-weight:600;padding:0;margin-bottom:6px}
.c-call form>label input{display:block;width:100%;min-height:52px;border:1.5px solid var(--ink);border-radius:10px;background:#fff;padding:0 14px;font-size:17px}
.c-call form>label input:focus-visible{outline-offset:1px}
.c-call [aria-invalid]{border-width:3px!important}
.c-call [aria-invalid]:focus-visible{outline:0!important;border-color:var(--blue)}
.c-call fieldset{border:0;margin:0;padding:0;min-width:0}
.c-call .pick label{flex:1}
.c-fault{font-weight:600;line-height:1.4;border-left:4px solid var(--ink);padding-left:10px}
.c-fault a{display:inline-block;padding:11px 0;margin-right:16px;white-space:nowrap}
.c-fault [data-ways]:not([hidden]){display:block}
.c-trap{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.c-done{border:1.5px solid var(--deep);border-radius:3px;padding:24px 16px;font-size:22px;font-weight:600;line-height:1.3}
@media(min-width:1000px){.c-call form{padding:24px;gap:18px}}
`;
