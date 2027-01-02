/**
 * THE RED PEN: one line of a case paper to try, and one corrected paper. The
 * only place on the website where anything is crossed out.
 *
 * It waits for Dr. Sarthak Dave: the invented patient's words and the red
 * corrections speak in his name. When he has said yes, write true. Until then
 * the page "Patients" is complete without this part. Any change of these words
 * needs his yes again. While developing, FRONT_CASE=show lets one look at it.
 * The pen writes four words at most; the longer reason is in black print.
 */
export const CASE_PAPER_AGREED: boolean = false;
export const casePaperShown = (env: Record<string, string | undefined> = process.env) => CASE_PAPER_AGREED || (env.NODE_ENV === "development" && env.FRONT_CASE === "show");

const Struck = ({ children }: { children: string }) => (
  <del><span className="sr">Crossed out: </span>{children}<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden><path d="M0 12C25 7 45 13 66 9S92 9 100 6" /></svg></del>
);
const Right = () => <svg className="x-tick" viewBox="0 0 26 22" width="26" height="22" role="img" aria-label="Correct"><path d="M3 12C6 14 8 17 10 20 13 12 18 6 25 2" /></svg>;

/** Works without a script: two radio buttons, and the styles show the answer. */
export function TryOne() {
  return (
    <form className="x-try" aria-labelledby="try-title">
      <p className="x-strip" id="try-title">Try one line of a case paper <span>Invented patient</span></p>
      <blockquote>{"\u201cI don\u2019t sleep. My mother says it is the phone. It is not the phone.\u201d"}</blockquote>
      <fieldset>
        <legend>What do you write down?</legend>
        <div>
          <label><input type="radio" name="line" value="1" /><span>Too much phone</span></label>
          <label><input type="radio" name="line" value="2" /><span>{"\u201cI don\u2019t sleep\u201d"}</span></label>
        </div>
      </fieldset>
      <div className="x-says">
        <p className="soft x-0">Choose one, and the red pen answers.</p>
        <div className="x-1"><p className="x-blue"><Struck>Too much phone</Struck></p><p className="x-red">Her mother says that.</p><p>What does she say herself? Try the other one.</p></div>
        <div className="x-2"><p className="x-blue">{"\u201cI don\u2019t sleep\u201d"} <Right /></p><p className="x-red">Good. Her own words.</p><p>Now ask her what happens at night.</p></div>
      </div>
    </form>
  );
}

const LINES = [
  { q: "What did she tell you?", wrote: "She is depressed", red: "Write her words:", why: "\u201cI have not slept for three weeks.\u201d" },
  { q: "How did she behave?", wrote: "She was difficult", red: "What did she do?", why: "She did not answer when you asked about work." },
  { q: "What did you see?", wrote: "Looked down, spoke slowly", ok: true, red: "Good.", why: "That is what you saw." },
] as const;

export function CasePaper() {
  return (
    <div className="x-paper">
      <dl className="x-boxes">
        <div><dt>Case paper</dt><dd>First interview</dd></div>
        <div><dt>Patient</dt><dd>Invented</dd></div>
        <div><dt>Written by</dt><dd className="x-blue">You</dd></div>
        <div><dt>Corrected by</dt><dd className="x-red">A psychiatrist or a clinical psychologist</dd></div>
      </dl>
      {LINES.map((x) => (
        <div key={x.q} className="x-line">
          <p className="x-q">{x.q}</p>
          <p className="x-blue">{"ok" in x ? <>{x.wrote} <Right /></> : <Struck>{x.wrote}</Struck>}</p>
          <p><span className="x-red">{x.red}</span> {x.why}</p>
        </div>
      ))}
    </div>
  );
}
