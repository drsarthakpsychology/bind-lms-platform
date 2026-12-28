import { withText } from "../../../../public/front/fee.js";
import { Frame, type V } from "../frame";
import { Head } from "../parts";
import { Photo } from "../photo";
import { PHOTOS, shows, type PhotoId } from "../photos";

type Pic = PhotoId | readonly [PhotoId, string];
type Row = readonly Pic[];
const idOf = (p: Pic): PhotoId => (typeof p === "string" ? p : p[0]);

const ratio = (p: Pic) => PHOTOS[idOf(p)].size[0] / PHOTOS[idOf(p)].size[1];
const breadth = (row: Row) => row.reduce((n, p) => n + ratio(p), 0);

/** The rows with whoever may be shown. A row that has become too short joins its neighbour. */
export function closeUp(rows: readonly Row[], may: (id: PhotoId) => boolean = shows): Row[] {
  const out: Row[] = [];
  let short = false;
  for (const row of rows) {
    const here = row.filter((p) => may(idOf(p)));
    if (!here.length) continue;
    const thin = here.length < row.length && breadth(here) < 2;
    if (out.length && (thin || short)) {
      const both = [...out.pop()!, ...here];
      // So many in one row would be small: two rows again.
      const half = breadth(both) > 5 ? Math.ceil(both.length / 2) : both.length;
      out.push(both.slice(0, half), ...(half < both.length ? [both.slice(half)] : []));
    } else out.push(here);
    short = breadth(out.at(-1)!) < 2 && (thin || short);
  }
  return out;
}

/** One row. Landscape pictures lead on a phone. */
function Pictures({ row: here }: { row: Row }) {
  const small = here.filter((p) => ratio(p) <= 1).length;
  const all = breadth(here);
  const kind = here.length === 1 ? (all < 1 ? " c-one" : "") : all < 2 ? " c-two" : "";
  let seen = 0;
  return (
    <div className={`c-row${kind}`}>
      {here.map((p) => {
        const r = ratio(p);
        // An odd one left over takes the whole width, so that every row of a phone is full.
        const wide = r > 1 || (++seen === small && small % 2 === 1);
        return (
          <div key={idOf(p)} className={`p-photo${wide ? " c-wide" : ""}`} style={{ "--r": r.toFixed(3) } as React.CSSProperties}>
            <Photo id={idOf(p)} sizes={`(max-width:699px) ${wide ? 83 : 50}vw, (min-width:1000px) ${Math.round((100 * r) / all)}vw, ${wide ? 100 : 50}vw`} caption={typeof p === "string" ? undefined : p[1]} />
          </div>
        );
      })}
    </div>
  );
}

const PARTS: readonly { id: string; title: string; text: string; rows: readonly Row[] }[] = [
  { id: "ask", title: "Ask.", text: "The microphone goes round. No question is too small.", rows: [["426", "476", "373"], ["412", "99", "653", "758"], ["386", "614", "592"]] },
  { id: "present", title: "Present.", text: "You stand in front, with a slide or with your notes.", rows: [["712", "733", "703"], [["731", "Students present to the class."]]] },
  { id: "learn", title: "Learn.", text: "Dr. Sarthak Dave, MD Psychiatry, leads the teaching.", rows: [["628", "745"]] },
  { id: "discuss", title: "Discuss.", text: "You say what you think, and hear what others saw.", rows: [["620", "433", "410"]] },
  { id: "write", title: "Listen. Write.", text: "You take your own notes, and keep them.", rows: [["784", "311", "567"], ["460", "399", "684"], ["570", "644"]] },
  { id: "taught", title: "Students we have taught.", text: "In our classroom and in full halls.", rows: [["276", "200", "203"], ["284", "202", "222"], ["212"], ["742"]] },
];

/** /class, "In class": what students do, shown with as many of them as possible. */
export function ClassPage({ v }: V) {
  return (
    <Frame v={v} path="/class">
      <Head path="/class" photo="562" caption="A full class." answer="You ask, you present, you discuss." lead="Two discussions every weekend, live, in person or online." />
      {PARTS.map((p) => ({ ...p, rows: closeUp(p.rows) })).map((p) => (
        <section key={p.id} id={p.id} className="c-part" aria-labelledby={`${p.id}-title`}>
          <div className="in"><h2 id={`${p.id}-title`}>{p.title}</h2><p>{p.text}</p></div>
          {p.rows.length ? <div className="c-rows">{p.rows.map((r) => <Pictures key={idOf(r[0]!)} row={r} />)}</div> : null}
        </section>
      ))}
      <section className="c-end in" aria-labelledby="see-title">
        <h2 id="see-title">Come and see the room</h2>
        <div>
          <a className="btn btn-blue" target="_blank" rel="noopener" href={withText(v.whatsapp, "Hi VIBHA, I want to visit you before I decide. My name is ")}>Ask for a free visit</a>
          <a className="p-go" href="/fees">Fees and dates</a>
        </div>
      </section>
    </Frame>
  );
}
