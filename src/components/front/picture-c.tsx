import { Pen } from "../../../public/front/pen.js";
import { Cast } from "../../../public/front/people.js";
import { Scenes } from "../../../public/front/rooms.js";
import { seatText, withText } from "../../../public/front/fee.js";
import type { FrontView } from "@/lib/front/facts";
import { Tick } from "./icons";
import { rooms } from "./words";

/**
 * Version C of the first picture: the first case sheet. Seven numbered cards
 * (each the open window of a room) and a sheet that fills itself by hand.
 * Drawn here as it stands at rest, with every word; public/front/picture-c.js
 * makes it live later. The other six rooms are drawn by that file.
 */
const BLUE = "#1f35e0";
const RED = "#d8412a";
const raw = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } });

/** One line of handwriting as its own little picture. */
function Hand({ text, line, color = BLUE }: { text: string; line?: string; color?: string }) {
  const a = Pen.write(text, { x: 4, y: 54, color, w: 4.4 });
  return <svg data-line={line} viewBox={`0 0 ${Math.ceil(a.w + 10)} 78`} width={Math.ceil(a.w + 10)} height={78} aria-hidden {...raw(a.svg)} />;
}

const MOTTO = [
  '<g data-m="rule" stroke="#d5dbf7" stroke-width="2"><path d="M0,104H352M0,164H352"/></g>',
  `<g data-m="one">${Pen.write("I read about", { x: 14, y: 100, size: 1.12, w: 5.4 }).svg}</g>`,
  `<g data-m="two">${Pen.write("patients.", { x: 14, y: 160, size: 1.12, w: 5.4 }).svg}</g>`,
  `<g data-m="cross"><g fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"><path d="M44,90C120,78 230,92 322,76"/></g></g>`,
  `<g data-m="fix">${Pen.write("talk to", { x: 92, y: 47, size: 1.02, color: RED, w: 6.2, r: -3 }).svg}</g>`,
  '<g data-m="hand" style="visibility:hidden"></g>',
].join("");
const Motto = () => <svg viewBox="0 -8 352 192" width={352} height={192} aria-hidden {...raw(MOTTO)} />;

const Pick = ({ v, how, text }: { v: FrontView; how: "person" | "online"; text: string }) => (
  <a className="c-pick" target="_blank" rel="noopener" aria-label={`${text}, write on WhatsApp`} href={withText(v.whatsapp, seatText(v.batch, how))}>
    <Hand text={text} color="#10131f" />
  </a>
);

export function PictureC({ v }: { v: FrontView }) {
  Cast.ids("s");
  // No seats here: they stand only in the part about fees and dates.
  Scenes.board({ cohort: v.batch, seats: null });
  const first = Scenes.markup("reception", true);
  return (
    <div className="c">
      <i className="c-line" />
      {rooms(v).map((r, i) => (
        <article key={r.id} className={`c-card${i === 0 ? " now seen" : ""}${i === 1 ? " next" : ""}`} style={{ "--i": i } as React.CSSProperties} data-card={r.id}>
          <div className="c-box">
            <div className="c-pic" style={{ backgroundColor: r.wall }}>
              <svg className="room" viewBox="0 0 900 620" preserveAspectRatio="xMidYMin slice" aria-hidden {...raw(i === 0 ? first : "")} />
              {i === 0 ? (
                <div className="c-door" aria-hidden>
                  <b><i /></b>
                  <b><i /></b>
                  <span>VIBHA</span>
                </div>
              ) : null}
            </div>
            <div className="c-say">
              <h3>{r.q}</h3>
              <p>{r.a}</p>
            </div>
          </div>
          <button type="button" className="c-tab" data-room={r.id} aria-pressed={i === 0} aria-label={`${i + 1} ${r.short}`}>
            <span className="c-foot">
              <span className="c-num">
                <span className="n">{i + 1}</span>
                <Tick className="tick" />
                <i className="c-lamp" />
              </span>
              {" "}
              <span className="c-word">{r.short}</span>
            </span>
          </button>
        </article>
      ))}
      <section className="c-sheet" aria-label="My first day">
        <div>
          <p className="c-title">My first day</p>
          <div className="motto">
            <Motto />
            <p className="sr">I read about patients becomes: I talk to patients.</p>
          </div>
        </div>
        <dl>
          <div className="c-row">
            <dt>What I want</dt>
            <dd><Hand text="Meet real patients" line="want" /><span className="sr">Meet real patients</span></dd>
          </div>
          <div className="c-row">
            <dt>Who corrects me</dt>
            <dd><Hand text="A psychiatrist" line="who" /><span className="sr">A psychiatrist</span></dd>
          </div>
          <div className="c-row">
            <dt>What I must ask</dt>
            <dd className="c-ask"><Hand text="My exact fee. My college." line="ask" /><span className="sr">My exact fee. My college.</span></dd>
          </div>
          <div className="c-row join">
            <dt>How I join</dt>
            <dd><Pick v={v} how="person" text="In person" /><Pick v={v} how="online" text="Online" /></dd>
          </div>
        </dl>
      </section>
      <div className="c-big" aria-hidden>
        <Motto />
      </div>
    </div>
  );
}
