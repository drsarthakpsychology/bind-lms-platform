import { Ask, countOf, Find } from "../nav";
import { questionGroups } from "../questions";
import { Frame, type V } from "./frame";
import { Thing } from "../scene";
import { Head } from "./parts";

/** Every question, with a search. Without a script all of them can still be opened and read. */
export function QuestionsPage({ v }: V) {
  const groups = questionGroups(v);
  return (
    <Frame v={v} path="/questions">
      <Head scene="questions" small="All questions" title="Ask us anything" lead={`${countOf(groups)} answers. Type a word, or choose a topic.`} />
      <div className="p-asks" data-ask="">
        <Find v={v} id="all-find" />
        <div data-rest="">
          <nav className="p-chips p-askTo" aria-label="Topics">
            {groups.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}
          </nav>
          {groups.map((g) => (
            <section key={g.id} id={g.id} className="p-askPart" aria-labelledby={`${g.id}-title`}>
              <h2 id={`${g.id}-title`}><Thing id={g.art} />{g.title}</h2>
              <div>{g.items.map((x) => <Ask key={x.id} x={x} />)}</div>
            </section>
          ))}
        </div>
      </div>
    </Frame>
  );
}
