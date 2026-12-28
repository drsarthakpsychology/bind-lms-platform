import { questionGroups } from "../questions";
import { Ask, Find, Frame, type V } from "../frame";
import { Head } from "../parts";
import { shows } from "../photos";

/** Every question, with a search. Without a script all of them can still be opened and read. */
export function QuestionsPage({ v }: V) {
  const groups = questionGroups(v);
  return (
    <Frame v={v} path="/questions">
      <Head path="/questions" photo="652w" caption="A question in class." answer="Type a word. Small spelling mistakes are fine." lead={shows("652w") ? undefined : "Or choose a topic."} />
      <div className="p-asks" data-ask="">
        <Find v={v} id="all-find" />
        <div data-rest="">
          <nav className="p-chips p-askTo" aria-label="Topics">
            {groups.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}
          </nav>
          <div>
            {groups.map((g) => (
              <section key={g.id} id={g.id} className="p-askPart" aria-labelledby={`${g.id}-title`}>
                <h2 id={`${g.id}-title`}>{g.title}</h2>
                <div>{g.items.map((x) => <Ask key={x.id} x={x} />)}</div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}
