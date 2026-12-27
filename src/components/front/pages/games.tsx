export type Round = { q: string; options: readonly string[]; a: number; why?: string };

/** A place for a game. The first question is there from the start, so nothing jumps; public/front/pages.js plays it. */
export function QuizGame({ title, rounds }: { title: string; rounds: readonly Round[] }) {
  return (
    <section className="p-game" aria-label={title} data-quiz={JSON.stringify(rounds)}>
      <h3>{title}</h3>
      <p className="p-gameTop"><span data-at="">Question 1 of {rounds.length}</span><span data-score="">0 right</span></p>
      <div data-body="">
        <p className="p-ask">{rounds[0].q}</p>
        <div className="p-opts">{rounds[0].options.map((o) => <button key={o} type="button">{o}</button>)}</div>
      </div>
      <div className="p-why" aria-live="polite" data-why="" />
    </section>
  );
}

const PER_GAME = 6;
/** The first board is always the same and never lines a sign up with its own meaning. */
const FIRST_ORDER = [3, 0, 4, 1, 5, 2];

/** Match the sign with what it looks like in the room. */
export function MatchGame({ pairs }: { pairs: readonly { term: string; meaning: string }[] }) {
  return (
    <section className="p-game" aria-label="Match the sign" data-match={JSON.stringify(pairs)}>
      <h3>Match the sign</h3>
      <p className="p-gameTop"><span>Tap a sign, then what it looks like.</span><span data-score="">0 of {PER_GAME}</span></p>
      <div className="p-match">
        <div role="group" aria-label="Signs" data-side="term">{pairs.slice(0, PER_GAME).map((p, i) => <button key={p.term} type="button" data-id={i}>{p.term}</button>)}</div>
        <div role="group" aria-label="What it looks like" data-side="meaning">{FIRST_ORDER.map((i) => <button key={i} type="button" data-id={i}>{pairs[i].meaning}</button>)}</div>
      </div>
      <div className="p-why" aria-live="polite" data-why="" />
    </section>
  );
}
