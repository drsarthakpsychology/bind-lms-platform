/**
 * "In class": rows of pictures. On a laptop all pictures of a row are equally
 * high and as wide as their own shape (--r), so the rows have a rhythm and
 * nobody is cut. On a phone a wide one takes the whole width, the others stand in twos.
 */
export const CLASS_CSS = String.raw`
.c-part{padding-top:60px}.p-head+.c-part{padding-top:44px}
.c-part h2{font-size:34px}
.c-part .in p{margin-top:8px;max-width:30em}
.c-rows{display:grid;gap:4px;margin-top:16px}
.c-row{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:dense;gap:4px}
.c-row .p-photo{min-width:0}
.c-row img{aspect-ratio:4/5;height:100%}
.c-row .c-wide{grid-column:1/-1}
.c-row .c-wide img{aspect-ratio:var(--r);height:auto}
.c-row figcaption{padding-bottom:8px}
/* one upright picture is all that is left of a part: as large as a person looks at it, in line with the words */
@media(min-width:700px){.c-row.c-one{display:block;padding:0 var(--side)}.c-row.c-one .p-photo{max-width:560px}.c-row.c-one img{height:auto;aspect-ratio:var(--r)}}
.c-end{padding-top:60px}
.c-end>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;margin-top:16px}
@media(min-width:1000px){
  .c-part{padding-top:88px}.p-head+.c-part{padding-top:88px}
  .c-part .in{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:end}
  .c-part h2{font-size:clamp(44px,4.4vw,56px);line-height:1.04}
  .c-part .in p{margin:0;font-size:22px;line-height:1.36}
  .c-rows{margin-top:32px}
  .c-row{display:flex}
  .c-row .p-photo,.c-row .c-wide{flex:var(--r) 1 0}
  .c-row img,.c-row .c-wide img{aspect-ratio:var(--r);height:auto}
  .c-row:not(.c-one):has(>:only-child) img,.c-row.c-two img{height:min(82vh,860px);aspect-ratio:auto}
  .c-end{padding-top:88px}
}
/* a tablet: rows as on a laptop, so the page is half as long */
@media(min-width:700px) and (max-width:999px){.c-row:not(.c-one){display:flex}.c-row:not(.c-one) .p-photo{flex:var(--r) 1 0}.c-row:not(.c-one) img,.c-row:not(.c-one) .c-wide img{aspect-ratio:var(--r);height:auto}}
/* a phone held sideways: rows as on a laptop, and every picture can be seen whole */
@media(max-height:500px) and (max-width:999px) and (orientation:landscape){.c-row{display:flex}.c-row .p-photo,.c-row .c-wide{flex:var(--r) 1 0}.c-row img,.c-row .c-wide img{aspect-ratio:var(--r);height:auto}.c-row.c-two img,.c-row .c-wide:only-child img{aspect-ratio:auto;height:calc(-1*var(--bar) + 100svh - 16px)}.c-row.c-one{display:block}.c-row.c-one .p-photo{max-width:260px}}
`;
